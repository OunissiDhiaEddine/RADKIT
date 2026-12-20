"""Score the app's models on REAL smartphone photos of chest films (Stanford CheXphoto), if that set is available.

CheXphoto needs a (free) registration at Stanford AIMI; it is not downloaded here. Point this script at the
folder that holds its CSV (valid.csv or train.csv with a "Path" column and CheXpert label columns) and images.
Only frontal views are scored; uncertain labels (-1) and blanks are left out of each finding's AUC.

    python eval_photos.py <chexphoto_root> [max_images]

Compares the original and the robust ONNX models (when present in public/models) one by one and as the app's
precision ensemble (mean of operating-point-normalised scores). Writes docs/MODEL_EVAL_PHOTOS.md.
"""
import csv
import datetime as dt
import os
import sys
import time

import numpy as np
from sklearn.metrics import roc_auc_score

from common import LABELS, MODELS, OP, ROOT, load_grey, view

# CheXpert column -> app label
MAP = {"Atelectasis": "Atelectasis", "Cardiomegaly": "Cardiomegaly", "Consolidation": "Consolidation",
       "Edema": "Edema", "Pleural Effusion": "Effusion", "Pneumonia": "Pneumonia", "Pneumothorax": "Pneumothorax",
       "Lung Opacity": "Lung Opacity", "Lung Lesion": "Lung Lesion", "Fracture": "Fracture",
       "Enlarged Cardiomediastinum": "Enlarged Cardiomediastinum"}
VARIANTS = {
    "dense": [("original", "xrv-densenet121-all.v2.onnx"), ("robust", "xrv-densenet121-robust.v1.onnx")],
    "res": [("original", "xrv-resnet50-512-all.v1.onnx"), ("robust", "xrv-resnet50-512-robust.v1.onnx")],
}
SIZE = {"dense": 224, "res": 512}


def find_csv(root):
    best = None
    for d, _dirs, files in os.walk(root, followlinks=True):
        for f in files:
            if f.endswith(".csv"):
                p = os.path.join(d, f)
                with open(p, newline="") as fh:
                    head = next(csv.reader(fh), [])
                if "Path" in head and "Pleural Effusion" in head:
                    if best is None or "valid" in f.lower():
                        best = p
    return best


def index_images(root):
    """Last three path parts (patient/study/view.jpg) -> file, so the CSV's prefix does not matter."""
    idx = {}
    for d, _dirs, files in os.walk(root, followlinks=True):
        for f in files:
            if f.lower().endswith((".jpg", ".jpeg", ".png")):
                p = os.path.join(d, f)
                idx["/".join(p.split(os.sep)[-3:])] = p
    return idx


def op_norm(p, key):
    th = np.array([np.nan if t is None else t for t in OP[key]], np.float32)
    out = np.where(p < th, p / (2 * th), 0.5 + (p - th) / (2 * (1 - th)))
    return np.where(np.isnan(th), p, out)


def main():
    import onnxruntime as ort
    root = sys.argv[1]
    limit = int(sys.argv[2]) if len(sys.argv) > 2 else 3000
    path = find_csv(root)
    if not path:
        sys.exit(f"No CheXphoto CSV (with Path and Pleural Effusion columns) under {root}")
    idx = index_images(root)
    rows = []
    with open(path, newline="") as f:
        for r in csv.DictReader(f):
            if r.get("Frontal/Lateral", "Frontal") != "Frontal":
                continue
            key = "/".join(r["Path"].replace("\\", "/").split("/")[-3:])
            if key in idx:
                rows.append((idx[key], r))
    rows = rows[:limit]
    print(f"{path}: {len(rows)} frontal photos found", flush=True)
    if len(rows) < 50:
        sys.exit("Too few CheXphoto images matched the CSV.")

    providers = [p for p in ("CUDAExecutionProvider", "CPUExecutionProvider") if p in ort.get_available_providers()]
    runs = {}
    for kind, vs in VARIANTS.items():
        for name, fn in vs:
            fp = os.path.join(MODELS, fn)
            if os.path.exists(fp):
                runs[(kind, name)] = ort.InferenceSession(fp, providers=providers)
    P = {k: [] for k in runs}
    t0 = time.time()
    for i, (fp, _r) in enumerate(rows):
        im = load_grey(fp)
        for (kind, name), s in runs.items():
            P[(kind, name)].append(s.run(["probs"], {"image": view(im, SIZE[kind])})[0][0])
        if i % 200 == 0:
            print(f"{i}/{len(rows)} {time.time() - t0:.0f}s", flush=True)
    P = {k: np.array(v) for k, v in P.items()}
    for name in ("original", "robust"):
        if ("dense", name) in P and ("res", name) in P:
            P[("ensemble", name)] = (op_norm(P[("dense", name)], "dense") + op_norm(P[("res", name)], "res")) / 2

    cols = [c for c in MAP if c in rows[0][1]]
    lines = ["# Real phone photos (CheXphoto)", "", f"Generated {dt.date.today().isoformat()} by eval_photos.py on "
             f"{len(rows)} frontal smartphone photos of chest films ({os.path.basename(path)}). AUC per finding; "
             "higher is better, 0.5 = guessing. Uncertain labels left out.", "",
             "| Model | " + " | ".join(cols) + " | Mean |", "| --- |" + " --- |" * (len(cols) + 1)]
    for key, p in P.items():
        cells, aucs = [], []
        for c in cols:
            y = np.array([float(r[c]) if r[c] not in ("", None) else np.nan for _fp, r in rows])
            ok = (y == 0) | (y == 1)
            j = LABELS.index(MAP[c])
            if ok.sum() and 10 <= y[ok].sum() <= ok.sum() - 10 and np.std(p[ok, j]) > 1e-6:
                a = roc_auc_score(y[ok], p[ok, j])
                aucs.append(a)
                cells.append(f"{a:.3f}")
            else:
                cells.append("–")
        lines.append(f"| {key[0]} {key[1]} | " + " | ".join(cells) + f" | **{np.mean(aucs):.3f}** |")
    out = os.path.join(ROOT, "docs", "MODEL_EVAL_PHOTOS.md")
    with open(out, "w") as f:
        f.write("\n".join(lines) + "\n")
    print("\n".join(lines))


if __name__ == "__main__":
    main()
