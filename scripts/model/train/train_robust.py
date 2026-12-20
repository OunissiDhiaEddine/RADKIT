"""GPU fine-tuning: teach the app's chest X-ray models to give the same answer on a phone photo as on the film.

Teacher-student distillation. The original TorchXRayVision model (frozen teacher) reads the clean film; a copy
(student) reads a simulated phone photo of the same film (degrade.py), or the clean film itself for a share of
each batch (--clean-share) so it keeps its accuracy on films, and learns to match the teacher's 18 outputs. NIH labels, when present, are added with a small weight. No new labels are invented, so the student
keeps the teacher's knowledge and gains robustness. Evaluation on held-out patients and on the external TB sets,
clean and degraded; the student is kept only if it beats the teacher on photos without losing on clean films.

    python train_robust.py --model dense      # DenseNet-121, 224 px
    python train_robust.py --model res        # ResNet-50, 512 px (needs ~8 GB VRAM at batch 12)

Writes public/models/<name>-robust.v1.onnx (only if kept) and docs/MODEL_EVAL_ROBUST_<model>.md.
Progress is saved after every epoch in DATA/ckpt_<model>.<recipe>.pt; running the same command again resumes.
"""
import argparse
import csv
import datetime as dt
import json
import os
import random
import sys
import time

import numpy as np
import torch
import torch.nn.functional as F
from PIL import Image
from sklearn.metrics import roc_auc_score
from torch.utils.data import DataLoader, Dataset

sys.path.insert(0, os.path.dirname(__file__))
from common import DATA, LABELS, MODELS, ROOT, load_grey, nih_val  # noqa: E402
from degrade import degrade  # noqa: E402

NIH14 = ["Atelectasis", "Cardiomegaly", "Effusion", "Infiltration", "Mass", "Nodule", "Pneumonia", "Pneumothorax",
         "Consolidation", "Edema", "Emphysema", "Fibrosis", "Pleural_Thickening", "Hernia"]
LUNG = ["Atelectasis", "Consolidation", "Infiltration", "Pneumothorax", "Edema", "Emphysema", "Fibrosis",
        "Effusion", "Pneumonia", "Pleural_Thickening", "Nodule", "Mass", "Lung Lesion", "Lung Opacity"]


def load_model(kind):
    import torchxrayvision as xrv
    cache = os.environ.get("XRV_CACHE")  # keep downloaded weights inside the work folder
    if kind == "dense":
        m = xrv.models.DenseNet(weights="densenet121-res224-all", cache_dir=cache)
    else:
        m = xrv.models.ResNet(weights="resnet50-res512-all", cache_dir=cache)
    m.op_threshs = None
    m.apply_sigmoid = False
    return m


def logits(m, kind, x):
    if kind == "dense":
        return m.classifier(m.features2(x))
    return m.model(x)


def to_tensor(im, size):
    im = im.resize((size, size), Image.BILINEAR, reducing_gap=2.0)
    a = np.asarray(im, np.float32) / 255 * 2048 - 1024
    return torch.from_numpy(a)[None]


def square(im, zoom=1.0):
    w, h = im.size
    c = min(w, h) * zoom
    return im.crop(((w - c) / 2, (h - c) / 2, (w + c) / 2, (h + c) / 2))


class Cache:
    """Grey squares of every film in one uint8 file on disk, shared by the loader workers without copies."""

    def __init__(self, path, index, side):
        self.path, self.index, self.side, self.mm = path, index, side, None

    def __getitem__(self, name):
        if self.mm is None:
            self.mm = np.memmap(self.path, np.uint8, "r", shape=(len(self.index), self.side, self.side))
        return np.array(self.mm[self.index[name]])

    def __getstate__(self):
        return {**self.__dict__, "mm": None}


class Files:
    """Reads and squares each film on demand (used for 512 px, where a full cache would not fit on disk)."""

    def __init__(self, paths, side):
        self.paths = {os.path.basename(p): p for p in paths}
        self.side = side

    def __getitem__(self, name):
        im = load_grey(self.paths[name], self.side * 2)
        return np.asarray(square(im).resize((self.side, self.side), Image.BILINEAR))


class Films(Dataset):
    """Returns (clean, photo-like) tensors, the NIH labels and a label mask."""

    def __init__(self, items, cache, size, train, seed=0):
        self.items, self.cache, self.size, self.train, self.seed = items, cache, size, train, seed

    def __len__(self):
        return len(self.items)

    def __getitem__(self, i):
        name, y, mask = self.items[i]
        im = Image.fromarray(self.cache[name])
        rng = np.random.default_rng(None if self.train else self.seed * 100003 + i)
        clean = to_tensor(im, self.size)
        z = rng.uniform(0.88, 1.0) if self.train else 1.0
        photo = to_tensor(degrade(square(im, z), rng, level=1.0), self.size)
        return clean, photo, torch.tensor(y, dtype=torch.float32), torch.tensor(mask, dtype=torch.float32)


def build_cache(paths, side):
    path = os.path.join(DATA, f"cache_{side}.u8")
    names = [os.path.basename(p) for p in paths]
    index = {n: i for i, n in enumerate(names)}
    listing = path + ".txt"
    if os.path.exists(path) and os.path.exists(listing) and open(listing).read().split("\n") == names:
        return Cache(path, index, side)
    mm = np.memmap(path, np.uint8, "w+", shape=(len(paths), side, side))
    t0 = time.time()
    for i, p in enumerate(paths):
        mm[i] = np.asarray(square(load_grey(p, side * 2)).resize((side, side), Image.BILINEAR))
        if i % 2000 == 0:
            print(f"cache {i}/{len(paths)} {time.time() - t0:.0f}s", flush=True)
    mm.flush()
    del mm
    with open(listing, "w") as f:
        f.write("\n".join(names))
    return Cache(path, index, side)


def nih_items(d):
    lab = {}
    with open(os.path.join(d, "Data_Entry_2017.csv")) as f:
        for row in csv.DictReader(f):
            lab[row["Image Index"]] = set(row["Finding Labels"].split("|"))
    items = []
    for fn in sorted(os.listdir(d)):
        key = fn[:-4] + ".png"  # labels are keyed by the original .png name; films may be stored as .jpg
        if fn.endswith((".png", ".jpg")) and key in lab:
            y = [1.0 if L in lab[key] else 0.0 for L in LABELS]
            mask = [1.0 if L in NIH14 else 0.0 for L in LABELS]
            items.append((fn, y, mask, fn.split("_")[0]))
    return items


@torch.no_grad()
def predict(m, kind, loader, dev, which):
    m.eval()
    out = []
    for clean, photo, _y, _m in loader:
        x = (clean if which == "clean" else photo).to(dev, non_blocking=True)
        with torch.autocast(dev.type, dtype=torch.float16, enabled=dev.type == "cuda"):
            out.append(torch.sigmoid(logits(m, kind, x)).float().cpu())
    return torch.cat(out).numpy()


def mean_auc(P, Y):
    aucs = []
    for L in NIH14:
        j = LABELS.index(L)
        if 10 <= Y[:, j].sum() < len(Y) - 10:
            aucs.append(roc_auc_score(Y[:, j], P[:, j]))
    return float(np.mean(aucs)), aucs


def abnormal_auc(P, y, li):
    return float(roc_auc_score(y, P[:, li].max(1)))


def trained_lung(m, kind):
    """Lung findings the model was trained on. Untrained outputs have an all-zero classifier row, sit at 0.5 and
    would swamp the max (ResNet-50: Lung Lesion)."""
    fc = m.classifier if kind == "dense" else m.model.fc
    w = fc.weight.detach().abs().sum(1)
    live = w > 1e-3 * w.median()  # untrained rows are ~0, not exactly 0
    return [LABELS.index(L) for L in LUNG if live[LABELS.index(L)]]


LOGS = os.environ.get("RADKIT_LOGS", DATA)
CKPT = os.environ.get("RADKIT_CKPT", DATA)  # resume files; on Kaggle, a folder kept in the notebook's output
PAUSE = os.path.join(LOGS, "PAUSE")  # control.ps1 creates it; training saves and stops at the next step
PAUSED_EXIT = 3
DEADLINE = float(os.environ.get("RADKIT_DEADLINE", "0"))  # unix time; Kaggle sessions end after 12 h


def must_pause():
    return os.path.exists(PAUSE) or (DEADLINE and time.time() > DEADLINE)


def status(**kw):
    """Live progress for control.ps1 (the PC's progress window)."""
    path = os.path.join(LOGS, "status.json")
    kw["updated"] = time.time()
    clean = lambda v: (None if isinstance(v, float) and v != v else  # noqa: E731  (NaN is not valid JSON)
                       {k: clean(x) for k, x in v.items()} if isinstance(v, dict) else
                       [clean(x) for x in v] if isinstance(v, list) else v)
    try:  # best effort: the progress window may be reading the file (Windows locks it); never stop training
        with open(path + ".tmp", "w") as f:
            json.dump(clean(kw), f)
        os.replace(path + ".tmp", path)
    except OSError:
        pass


def replace_retry(src, dst, tries=20):
    for k in range(tries):
        try:
            return os.replace(src, dst)
        except PermissionError:
            if k == tries - 1:
                raise
            time.sleep(0.5)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--model", choices=["dense", "res"], default="dense")
    ap.add_argument("--epochs", type=int, default=4)
    ap.add_argument("--batch", type=int, default=0)
    ap.add_argument("--lr", type=float, default=2e-5)
    ap.add_argument("--label-weight", type=float, default=0.3)
    ap.add_argument("--workers", type=int, default=4)  # each worker is a full Python + torch (~2 GB on Windows)
    ap.add_argument("--clean-share", type=float, default=0.35, help="share of training films shown clean")
    ap.add_argument("--force-keep", action="store_true", help=argparse.SUPPRESS)  # smoke tests only
    a = ap.parse_args()
    kind = a.model
    size = 224 if kind == "dense" else 512
    batch = a.batch or (48 if kind == "dense" else 12)
    torch.manual_seed(0)
    random.seed(0)
    dev = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    print("device", dev, torch.cuda.get_device_name(0) if dev.type == "cuda" else "")

    nih = nih_items(os.path.join(DATA, "nih"))
    val_f = nih_val([n for n, *_ in nih])
    train = [(n, y, m) for n, y, m, _p in nih if n not in val_f]
    val = [(n, y, m) for n, y, m, _p in nih if n in val_f]
    tb = []
    for ds in ("shenzhen", "montgomery"):
        d = os.path.join(DATA, ds)
        if os.path.isdir(d):
            tb += [(os.path.join(d, f), int(f.rsplit(".", 1)[0][-1])) for f in sorted(os.listdir(d)) if f.endswith(".png")]
    print(f"train {len(train)}  val {len(val)}  tb-external {len(tb)}")

    side = int(size * 1.15)
    paths = [os.path.join(DATA, "nih", n) for n, *_ in train + val] + [p for p, _ in tb]
    # 224 px: one shared uint8 file (fast). 512 px: decode each film on the fly (the file would be ~40 GB).
    cache = build_cache(paths, side) if size <= 256 else Files(paths, side)
    zeros = [0.0] * len(LABELS)
    tb_items = [(os.path.basename(p), zeros, zeros) for p, _ in tb]
    tb_y = np.array([y for _, y in tb])

    # Only the training loader keeps its workers alive; the evaluation loaders start a few and release them, so
    # no more than `workers` loader processes exist at once (a 16 GB PC ran out of memory with 3 x 6 kept alive).
    def dl(items, tr, sd=0, order=None):
        n = a.workers if tr else min(2, a.workers)
        return DataLoader(Films(items, cache, size, tr, sd), batch_size=batch, sampler=order, num_workers=n,
                          pin_memory=True, drop_last=tr)
    val_dl, tb_dl = dl(val, False, 1), dl(tb_items, False, 2)
    per_epoch = len(train) // batch

    teacher = load_model(kind).to(dev).eval()
    for p in teacher.parameters():
        p.requires_grad_(False)
    student = load_model(kind).to(dev)

    Yv = np.array([y for _, y, _ in val])
    lung = trained_lung(teacher, kind)
    print("abnormal score uses", [LABELS[j] for j in lung])

    st = {"model": kind, "epochs": a.epochs, "steps": per_epoch, "epoch": 0, "step": 0, "rows": []}

    def show(phase, **kw):
        st.update(kw, phase=phase)
        status(**st)

    def evaluate(m, tag):
        show(f"testing {tag}")
        r = {}
        for which in ("clean", "photo"):
            r[f"nih_{which}"], _ = mean_auc(predict(m, kind, val_dl, dev, which), Yv)
            r[f"tb_{which}"] = abnormal_auc(predict(m, kind, tb_dl, dev, which), tb_y, lung)
        print(tag, {k: round(v, 4) for k, v in r.items()}, flush=True)
        return r

    opt = torch.optim.AdamW(student.parameters(), lr=a.lr, weight_decay=1e-4)
    steps = a.epochs * per_epoch
    sched = torch.optim.lr_scheduler.OneCycleLR(opt, max_lr=a.lr, total_steps=steps, pct_start=0.1)
    scaler = torch.amp.GradScaler(enabled=dev.type == "cuda")
    best, best_r, hist, start, skip, tot = None, None, [], 0, 0, 0.0
    # Recipe tag: a checkpoint is only resumed by the same settings.
    recipe = f"e{a.epochs}-lr{a.lr:g}-lw{a.label_weight:g}-cs{a.clean_share:g}-b{batch}-n{len(train)}"
    os.makedirs(CKPT, exist_ok=True)
    ckpt = os.path.join(CKPT, f"ckpt_{kind}.{recipe}.pt")
    if os.path.exists(ckpt):
        c = torch.load(ckpt, map_location="cpu", weights_only=False)
        student.load_state_dict(c["student"])
        opt.load_state_dict(c["opt"])
        sched.load_state_dict(c["sched"])
        scaler.load_state_dict(c["scaler"])
        torch.set_rng_state(c["rng"])
        base, hist, best_r, best, start = c["base"], c["hist"], c["best_r"], c["best"], c["epoch"]
        skip, tot = c.get("step", 0), c.get("loss_sum", 0.0)
        print(f"resumed {os.path.basename(ckpt)} at epoch {start + 1} step {skip}", flush=True)
    else:
        base = evaluate(teacher, "original model")
    st["rows"] = [{"name": "original", **base}] + [{"name": f"round {i + 1}", **r} for i, r in enumerate(hist)]

    def save(ep_done, step, loss_sum):
        torch.save({"student": student.state_dict(), "opt": opt.state_dict(), "sched": sched.state_dict(),
                    "scaler": scaler.state_dict(), "rng": torch.get_rng_state(), "base": base, "hist": hist,
                    "best_r": best_r, "best": best, "epoch": ep_done, "step": step, "loss_sum": loss_sum},
                   ckpt + ".tmp")
        replace_retry(ckpt + ".tmp", ckpt)

    def train_mode():
        # Batch-norm statistics stay the original multi-hospital ones; only the weights adapt.
        student.train()
        for mod in student.modules():
            if isinstance(mod, torch.nn.modules.batchnorm._BatchNorm):
                mod.eval()

    for ep in range(start, a.epochs):
        train_mode()
        # Same order for an epoch whatever the resume point, so a paused epoch continues where it stopped.
        order = torch.randperm(len(train), generator=torch.Generator().manual_seed(1000 + ep))[:per_epoch * batch]
        train_dl = dl(train, True, order=order[skip * batch:].tolist())
        t0 = time.time()
        for j, (clean, photo, y, mask) in enumerate(train_dl):
            i = skip + j
            if must_pause():
                save(ep, i, tot)
                show("paused", epoch=ep + 1, step=i)
                print(f"paused at epoch {ep + 1} step {i}; saved", flush=True)
                sys.exit(PAUSED_EXIT)
            clean, photo, y, mask = (t.to(dev, non_blocking=True) for t in (clean, photo, y, mask))
            as_clean = torch.rand(clean.shape[0], 1, 1, 1, device=dev) < a.clean_share
            inp = torch.where(as_clean, clean, photo)
            with torch.autocast(dev.type, dtype=torch.float16, enabled=dev.type == "cuda"):
                with torch.no_grad():
                    soft = torch.sigmoid(logits(teacher, kind, clean))
                out = logits(student, kind, inp)
                loss = F.binary_cross_entropy_with_logits(out.float(), soft.float())
                if a.label_weight:
                    lab = F.binary_cross_entropy_with_logits(out.float(), y, reduction="none")
                    loss = loss + a.label_weight * (lab * mask).sum() / mask.sum().clamp(min=1)
            opt.zero_grad(set_to_none=True)
            scaler.scale(loss).backward()
            scaler.step(opt)
            scaler.update()
            sched.step()
            tot += loss.item()
            if (i + 1) % 1000 == 0:  # crash safety: at most ~1000 steps are lost
                save(ep, i + 1, tot)
            if j % 20 == 0:
                rate = (time.time() - t0) / (j + 1)
                show("training", epoch=ep + 1, step=i + 1, loss=tot / (i + 1), sec_per_step=rate)
            if i % 100 == 0:
                print(f"ep {ep} step {i}/{per_epoch} loss {tot / (i + 1):.4f} {time.time() - t0:.0f}s", flush=True)
        skip, tot = 0, 0.0
        del train_dl
        r = evaluate(student, f"student ep{ep}")
        hist.append(r)
        st["rows"].append({"name": f"round {ep + 1}", **r})
        ok = r["nih_clean"] >= base["nih_clean"] - 0.005 and r["tb_clean"] >= base["tb_clean"] - 0.01
        if ok and (best_r is None or r["nih_photo"] > best_r["nih_photo"]):
            best_r = r
            best = {k: v.detach().cpu().clone() for k, v in student.state_dict().items()}
        # Save after every epoch (the weights of each epoch too), so a stopped run resumes and no epoch is lost.
        torch.save({k: v.detach().cpu() for k, v in student.state_dict().items()},
                   os.path.join(DATA, f"{kind}.{recipe}.ep{ep + 1}.pt"))
        save(ep + 1, 0, 0.0)
        print(f"saved epoch {ep + 1}", flush=True)

    keep = best_r is not None and best_r["nih_photo"] > base["nih_photo"] + 0.005
    if a.force_keep and best is None:
        best_r, best = hist[-1], {k: v.detach().cpu().clone() for k, v in student.state_dict().items()}
    keep = keep or a.force_keep
    name = {"dense": "xrv-densenet121", "res": "xrv-resnet50-512"}[kind]
    lines = [f"# Robust fine-tuning: {name}", "", f"Generated {dt.date.today().isoformat()} by train_robust.py on "
             f"{torch.cuda.get_device_name(0) if dev.type == 'cuda' else 'CPU'}.", "",
             f"Train: {len(train)} NIH films ({a.clean_share:.0%} clean, the rest simulated phone photos, distilled from the original model, NIH labels "
             f"weight {a.label_weight}). Validation: {len(val)} NIH films from held-out patients. External: "
             f"{len(tb)} Shenzhen + Montgomery films (abnormal vs normal; score = highest of the lung findings the "
             f"model was trained on: {', '.join(LABELS[j] for j in lung)}).", "",
             "| Model | NIH clean AUC | NIH photo AUC | TB-sets clean AUC | TB-sets photo AUC |", "| --- | --- | --- | --- | --- |",
             f"| original | {base['nih_clean']:.3f} | {base['nih_photo']:.3f} | {base['tb_clean']:.3f} | {base['tb_photo']:.3f} |"]
    for i, r in enumerate(hist):
        lines.append(f"| epoch {i + 1} | {r['nih_clean']:.3f} | {r['nih_photo']:.3f} | {r['tb_clean']:.3f} | {r['tb_photo']:.3f} |")
    lines += ["", "NIH numbers are optimistic (the original model saw NIH in training); compare rows, not absolute values.", ""]
    if keep:
        student.load_state_dict(best)
        student.eval().cpu()
        torch.save(best, os.path.join(DATA, f"{name}-robust.pt"))
        sys.path.insert(0, os.path.join(ROOT, "scripts", "model"))
        from export_xrv import DenseWrap, ResWrap, half_weights
        wrap = (DenseWrap if kind == "dense" else ResWrap)(student).eval()
        path = os.path.join(MODELS, f"{name}-robust.v1.onnx")
        torch.onnx.export(wrap, (torch.randn(1, 1, size, size) * 300,), path, input_names=["image"],
                          output_names=["probs", "cam", "feats"], opset_version=17, dynamo=False)
        half_weights(path)
        lines.append(f"**Kept**: best epoch improves photo AUC by {best_r['nih_photo'] - base['nih_photo']:+.3f} "
                     f"with clean AUC {best_r['nih_clean'] - base['nih_clean']:+.3f}. Exported to public/models/{os.path.basename(path)}.")
    else:
        lines.append("**Not kept**: no epoch improved photo robustness without losing accuracy on clean films.")
    out = os.path.join(ROOT, "docs", f"MODEL_EVAL_ROBUST_{kind}.md")
    with open(out, "w") as f:
        f.write("\n".join(lines) + "\n")
    print("\n".join(lines))
    show("done", kept=bool(keep))


if __name__ == "__main__":
    main()
