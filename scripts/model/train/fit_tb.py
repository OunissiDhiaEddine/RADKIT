"""Refit the tuberculosis head so it stops firing on ordinary films and on phone photos.

The first head (fit.py, v1) learned TB vs normal from Shenzhen + Montgomery clean films only, with a screening
threshold (90 % sensitivity). On NIH films, which come from another hospital and contain almost no TB, it fired on
about 40 % of films. This version:
  - adds NIH films as non-TB examples (No Finding and every other disease), split by patient,
  - uses each film twice: clean and as a simulated phone photo (degrade.py),
  - adds the TB Chest X-ray Database (Rahman et al., Kaggle: TB films from the NIAID TB portal, several countries,
    and normal films), so TB is seen from more than two hospitals,
  - weights every site equally (TB films: half the weight, split by site; non-TB: the other half, split by site),
  - picks the threshold on out-of-fold predictions for 90 % specificity averaged over sites (each site counts the
    same, however many films it has), clean and photo, and reports the sensitivity that leaves,
  - checks each TB site with a head trained without it (new hospital), at a threshold chosen without it.

    python fit_tb.py <input_root> <out_dir> <densenet.onnx> <resnet-robust.onnx> [nih_count]

Writes tb-head.v2.json and MODEL_TB.md in out_dir (and tb_feats.npz with every feature, for offline checks).
"""
import csv
import datetime as dt
import json
import os
import re
import sys
import time
from multiprocessing import Pool

import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from calibrate import find, session  # noqa: E402
from common import load_grey, view  # noqa: E402
from degrade import degrade  # noqa: E402

TARGET_SPEC = 0.90
FOLDS = 5


def prep(job):
    i, path = job
    im = load_grey(path, 1024)
    w, h = im.size
    c = min(w, h)
    sq = im.crop(((w - c) // 2, (h - c) // 2, (w - c) // 2 + c, (h - c) // 2 + c))
    photo = degrade(sq, np.random.default_rng(5_000_011 + i), level=1.0)
    return [view(sq, 224), view(photo, 224)], [view(sq, 512), view(photo, 512)]


def extract(dense, res, paths):
    D = np.zeros((len(paths), 2, 1024), np.float32)
    R = np.zeros((len(paths), 2, 2048), np.float32)
    t0 = time.time()
    with Pool(os.cpu_count() or 4) as pool:
        for i, (dv, rv) in enumerate(pool.imap(prep, list(enumerate(paths)), chunksize=8)):
            for j in range(2):
                D[i, j] = dense.run(["feats"], {"image": dv[j]})[0][0]
                R[i, j] = res.run(["feats"], {"image": rv[j]})[0][0]
            if i % 1000 == 0:
                print(f"{i}/{len(paths)} {time.time() - t0:.0f}s", flush=True)
    return D, R


def thumb(path):
    """Tiny grey fingerprint, robust to resizing and recompression."""
    a = np.asarray(load_grey(path, 256).resize((16, 16)), np.float32)
    return tuple((a > a.mean()).ravel())


def fit_lr(X, y, sw, C):
    mu, sd = X.mean(0), X.std(0) + 1e-6
    m = LogisticRegression(C=C, max_iter=5000).fit((X - mu) / sd, y, sample_weight=sw)
    w = m.coef_[0] / sd
    return w, float(m.intercept_[0] - (m.coef_[0] * mu / sd).sum())


def predict(wb, X):
    return 1 / (1 + np.exp(-(X @ wb[0] + wb[1])))


def weights(y, site):
    """TB films = half of the weight, non-TB films = the other half; within each, every site counts the same."""
    sw = np.zeros(len(y))
    for lbl in (0, 1):
        sites = sorted(set(site[y == lbl]))
        for st in sites:
            m = (y == lbl) & (site == st)
            sw[m] = 0.5 / len(sites) / m.sum()
    return sw * len(y)


def balanced_threshold(p, y, site, target=None):
    """Lowest threshold whose specificity, averaged over sites (clean and photo rows), reaches the target."""
    target = TARGET_SPEC if target is None else target
    neg = y == 0
    sites = sorted(set(site[neg]))
    cand = np.unique(np.quantile(p[neg].ravel(), np.linspace(0.3, 0.999, 700)))
    for th in cand:
        if np.mean([(p[neg & (site == st)] < th).mean() for st in sites]) >= target:
            return float(th)
    return float(cand[-1])


def rows(F, idx):
    """Clean and photo rows of the films in idx."""
    return np.concatenate([F[idx, 0], F[idx, 1]]).astype(np.float64)


def main():
    root, out = sys.argv[1], sys.argv[2]
    dense, res = session(sys.argv[3]), session(sys.argv[4])
    n_nih = int(sys.argv[5]) if len(sys.argv) > 5 else 8000
    os.makedirs(out, exist_ok=True)
    nih = find(root, re.compile(r"^\d{8}_\d{3}\.png$"))
    csvs = find(root, re.compile(r"^Data_Entry_2017.*\.csv$"))
    lab = {}
    with open(next(iter(csvs.values())), newline="") as f:
        for row in csv.DictReader(f):
            lab[row["Image Index"]] = row["Finding Labels"]
    tb = find(root, re.compile(r"^(CHNCXR|MCUCXR)_\d+_[01]\.png$"))
    rah_tb = find(root, re.compile(r"^Tuberculosis-\d+\.png$"))
    rah_n = find(root, re.compile(r"^Normal-\d+\.png$"))
    rah_n = {k: rah_n[k] for k in sorted(rah_n)[:: max(1, len(rah_n) // 1500)]}
    names_nih = sorted(n for n in nih if n in lab)
    pick = np.random.default_rng(13).choice(len(names_nih), min(n_nih, len(names_nih)), replace=False)
    names_nih = [names_nih[i] for i in sorted(pick)]
    names_tb = sorted(tb)
    # Rahman's database re-hosts the NLM Shenzhen + Montgomery films: drop its copies (same picture at 16x16)
    seen = {thumb(tb[n]) for n in tb}
    dup = {n for n, p_ in {**rah_tb, **rah_n}.items() if thumb(p_) in seen}
    rah_tb = {k: v for k, v in rah_tb.items() if k not in dup}
    rah_n = {k: v for k, v in rah_n.items() if k not in dup}
    print(f"dropped {len(dup)} TB-database films that copy Shenzhen/Montgomery", flush=True)
    names_rah = sorted(rah_tb) + sorted(rah_n)
    names = names_tb + names_rah + names_nih
    paths = [tb[n] for n in names_tb] + [{**rah_tb, **rah_n}[n] for n in names_rah] + [nih[n] for n in names_nih]
    site = np.array(["shenzhen" if n.startswith("CHNCXR") else "montgomery" if n.startswith("MCUCXR") else
                     "tbdb" if n.startswith(("Tuberculosis-", "Normal-")) else "nih" for n in names])
    y = np.array([int(n[-5]) if s in ("shenzhen", "montgomery") else int(n.startswith("Tuberculosis-")) if s == "tbdb"
                  else 0 for n, s in zip(names, site)])
    nofind = np.array([s == "nih" and lab[n] == "No Finding" for n, s in zip(names, site)])
    print(f"TB sets {len(names_tb) + len(names_rah)} ({y.sum()} TB), NIH {len(names_nih)} ({nofind.sum()} No Finding)", flush=True)
    D, R = extract(dense, res, paths)
    np.savez_compressed(os.path.join(out, "tb_feats.npz"), names=np.array(names), site=site, y=y, nofind=nofind,
                        dense=D.astype(np.float16), res=R.astype(np.float16))

    # folds: TB films stratified by site and label, NIH films by patient
    fold = np.zeros(len(names), int)
    rng = np.random.default_rng(17)
    tb_sites = [st for st in ("shenzhen", "montgomery", "tbdb") if (site == st).any()]
    for s in tb_sites:
        for lbl in (0, 1):
            idx = np.where((site == s) & (y == lbl))[0]
            fold[rng.permutation(idx)] = np.arange(len(idx)) % FOLDS
    pats = sorted({n[:8] for n in names_nih})
    pf = {p: i % FOLDS for i, p in enumerate(np.random.default_rng(19).permutation(pats))}
    for i in np.where(site == "nih")[0]:
        fold[i] = pf[names[i][:8]]

    feats = {"dense": D, "res": R}
    L = ["# Tuberculosis head (v2)", "",
         f"Logistic regression on each model's pooled features. TB sites: {', '.join(tb_sites)} "
         f"({int(y.sum())} TB films). Non-TB: their normals and {len(names_nih)} NIH films (No Finding and every other "
         f"disease, split by patient). Every site weighs the same. Each film is used clean and as a simulated phone "
         f"photo. Threshold: {TARGET_SPEC:.0%} specificity averaged over sites, out of fold.", ""]

    oof, Cs = {}, {}
    for key, F in feats.items():
        best = None
        for C in (0.001, 0.003, 0.01, 0.03):
            p = np.zeros((len(names), 2))
            for k in range(FOLDS):
                tr, te = np.where(fold != k)[0], np.where(fold == k)[0]
                wb = fit_lr(rows(F, tr), np.concatenate([y[tr], y[tr]]), np.tile(weights(y[tr], site[tr]), 2), C)
                p[te, 0], p[te, 1] = predict(wb, F[te, 0].astype(np.float64)), predict(wb, F[te, 1].astype(np.float64))
            a = roc_auc_score(np.concatenate([y, y]), p.T.ravel())
            print(key, C, round(a, 4), flush=True)
            if best is None or a > best[0]:
                best = (a, C, p)
        oof[key], Cs[key] = best[2], best[1]

    modes = {"fast": oof["dense"], "precision": (oof["dense"] + oof["res"]) / 2}
    neg = y == 0
    stats = {}
    L += ["## Out-of-fold results", "",
          "| Mode | View | AUC TB vs normal (TB sites) | Sensitivity | " + " | ".join(f"Spec. {st}" for st in tb_sites)
          + " | NIH No Finding flagged | NIH other diseases flagged |",
          "| --- | --- | --- | --- | " + " | ".join("---" for _ in tb_sites) + " | --- | --- |"]
    for mode, p in modes.items():
        th = balanced_threshold(p, y, site)
        st = {"threshold": th}
        for j, v in enumerate(("clean", "photo")):
            tbs = site != "nih"
            auc = roc_auc_score(y[tbs], p[tbs, j])
            se = float((p[y == 1, j] >= th).mean())
            sps = [float((p[(site == s_) & neg, j] < th).mean()) for s_ in tb_sites]
            nf = float((p[nofind, j] >= th).mean())
            od = float((p[(site == "nih") & ~nofind, j] >= th).mean())
            L.append(f"| {mode} | {v} | {auc:.3f} | {se:.2f} | " + " | ".join(f"{x:.2f}" for x in sps)
                     + f" | {nf:.0%} | {od:.0%} |")
            st[v] = {"auc": auc, "sens": se, "spec": float(np.mean(sps)), "nih_nofind_flag": nf, "nih_other_flag": od}
        stats[mode] = {"auc": st["clean"]["auc"], "threshold": th, "sens": st["clean"]["sens"],
                       "spec": st["clean"]["spec"], "photo": st["photo"], "nih_flag_rate": st["clean"]["nih_nofind_flag"]}

    L += ["", "## New hospital: each TB site scored by heads trained without it (NIH films kept), at a threshold chosen "
          "on the other sites only", "",
          "| Left-out site | Mode | AUC clean | AUC photo | Sensitivity clean | Specificity clean |", "| --- | --- | --- | --- | --- | --- |"]
    for s in tb_sites:
        tr, te = np.where(site != s)[0], np.where(site == s)[0]
        ps, pt = {}, {}
        for key, F in feats.items():
            wb = fit_lr(rows(F, tr), np.concatenate([y[tr], y[tr]]), np.tile(weights(y[tr], site[tr]), 2), Cs[key])
            ps[key] = np.stack([predict(wb, F[te, j].astype(np.float64)) for j in range(2)], 1)
            pt[key] = oof[key][tr]  # out-of-fold scores of the training sites (from the main CV)
        for mode, p, ptr in (("fast", ps["dense"], pt["dense"]),
                             ("precision", (ps["dense"] + ps["res"]) / 2, (pt["dense"] + pt["res"]) / 2)):
            th = balanced_threshold(ptr, y[tr], site[tr])
            yt = y[te]
            L.append(f"| {s} | {mode} | {roc_auc_score(yt, p[:, 0]):.3f} | {roc_auc_score(yt, p[:, 1]):.3f} | "
                     f"{(p[yt == 1, 0] >= th).mean():.2f} | {(p[yt == 0, 0] < th).mean():.2f} |")

    head = {"version": 2, "trained": dt.date.today().isoformat(),
            "data": "Shenzhen + Montgomery (NLM)" + (" + TB Chest X-ray Database" if len(names_rah) else "")
                    + f" + {len(names_nih)} NIH films"}
    for key, F in feats.items():
        idx = np.arange(len(names))
        w, b = fit_lr(rows(F, idx), np.concatenate([y, y]), np.tile(weights(y, site), 2), Cs[key])
        head[key] = {"w": [round(float(v), 7) for v in w], "b": b}
    head["fast"], head["precision"] = stats["fast"], stats["precision"]
    with open(os.path.join(out, "tb-head.v2.json"), "w") as f:
        json.dump(head, f)
    with open(os.path.join(out, "MODEL_TB.md"), "w") as f:
        f.write("\n".join(L) + "\n")
    print("\n".join(L), flush=True)


if __name__ == "__main__":
    main()
