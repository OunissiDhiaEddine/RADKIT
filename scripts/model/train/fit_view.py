"""Is this a frontal chest film?" check, v3: a classifier instead of a distance.

The distance checks (fit.py v1, fit_gate.py v2) only model what chest films look like. Other radiographs (knee,
hand, lateral chest) sit about as close to that model as chest films from another hospital, and widening the model to
accept phone photos also let grey natural pictures in. This version learns the boundary from both sides:

  frontal chest films (NIH, Shenzhen, Montgomery, CheXpert frontal)   vs
  other radiographs (MURA: 7 upper-limb regions, CheXpert lateral chest) and non-X-ray pictures
  (scene photos, scikit-image samples, synthetic patterns),

each image used clean, as a simulated phone photo and loosely framed. Logistic regression on the DenseNet features
the app already computes. CheXpert frontal films are also held out entirely once, to measure a new hospital.

    python fit_view.py <input_root> <out_dir> <densenet.onnx>

Writes cxr-view.v1.json (weights + two thresholds) and MODEL_VIEW.md in out_dir.
"""
import json
import os
import re
import sys
import time
from multiprocessing import Pool

import numpy as np
from PIL import Image
from sklearn.linear_model import LogisticRegression

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from calibrate import find, session  # noqa: E402
from common import load_grey, view  # noqa: E402
from degrade import degrade  # noqa: E402
from extract import negatives  # noqa: E402
from fit_gate import loose, square  # noqa: E402

OK_Q = 0.03     # below this quantile of held-out chest views: results shown with a warning
BLOCK_Q = 0.003  # below this one: results hidden ("show anyway" still possible)


_FILES = None


def walk(root, rx, limit=None):
    """Files under root whose path matches rx (the tree is listed once: /kaggle/input holds ~400k files)."""
    global _FILES
    if _FILES is None:
        _FILES = [os.path.join(d, f) for d, _dirs, fs in os.walk(root, followlinks=True) for f in fs]
        print(f"{len(_FILES)} input files", flush=True)
    out = sorted(p for p in _FILES if rx.search(p))
    if limit and len(out) > limit:
        idx = np.random.default_rng(len(out)).choice(len(out), limit, replace=False)
        out = [out[i] for i in sorted(idx)]
    return out


def prep(job):
    i, src = job
    rng = np.random.default_rng(9_000_011 + i)
    try:
        im = load_grey(src, 1024) if isinstance(src, str) else src
    except Exception:
        return None
    sq = square(im)
    return view(sq, 224), view(degrade(sq, rng, level=rng.uniform(0.6, 1.2)), 224), loose(sq, rng)


def feats(sess, items):
    out = np.zeros((len(items), 3, 1024), np.float32)
    ok = np.ones(len(items), bool)
    t0 = time.time()
    with Pool(os.cpu_count() or 4) as pool:
        for i, views in enumerate(pool.imap(prep, list(enumerate(items)), chunksize=8)):
            if views is None:
                ok[i] = False
                continue
            for j, x in enumerate(views):
                out[i, j] = sess.run(["feats"], {"image": x})[0][0]
            if i % 1000 == 0:
                print(f"{i}/{len(items)} {time.time() - t0:.0f}s", flush=True)
    return out[ok]


def fit_lr(X, y, C):
    mu, sd = X.mean(0), X.std(0) + 1e-6
    m = LogisticRegression(C=C, max_iter=5000, class_weight="balanced").fit((X - mu) / sd, y)
    w = m.coef_[0] / sd
    return w, float(m.intercept_[0] - (m.coef_[0] * mu / sd).sum())


def prob(wb, X):
    return 1 / (1 + np.exp(-(X.astype(np.float64) @ wb[0] + wb[1])))


def main():
    root, out = sys.argv[1], sys.argv[2]
    sess = session(sys.argv[3])
    os.makedirs(out, exist_ok=True)
    nih = sorted(find(root, re.compile(r"^\d{8}_\d{3}\.png$")).values())
    nih = [nih[i] for i in sorted(np.random.default_rng(23).choice(len(nih), min(5000, len(nih)), replace=False))]
    tb = find(root, re.compile(r"^(CHNCXR|MCUCXR)_\d+_[01]\.png$"))
    sources = {
        # positives
        "nih": (1, nih),
        "shenzhen": (1, [tb[n] for n in sorted(tb) if n.startswith("CHNCXR")]),
        "montgomery": (1, [tb[n] for n in sorted(tb) if n.startswith("MCUCXR")]),
        "chexpert-frontal": (1, walk(root, re.compile(r"CheXpert.*/view\d+_frontal\.jpg$", re.I), 3000)),
        # negatives
        "chexpert-lateral": (0, walk(root, re.compile(r"CheXpert.*/view\d+_lateral\.jpg$", re.I), 2500)),
        "scenes": (0, walk(root, re.compile(r"seg_train/.*\.jpg$"), 1500)),
        "synthetic": (0, [im for _n, im in negatives()]),
    }
    for part in ("ELBOW", "FINGER", "FOREARM", "HAND", "HUMERUS", "SHOULDER", "WRIST"):
        sources[f"mura-{part.lower()}"] = (0, walk(root, re.compile(rf"MURA.*/XR_{part}/.*\.png$", re.I), 700))
    sources = {k: v for k, v in sources.items() if v[1]}
    print({k: len(v[1]) for k, v in sources.items()}, flush=True)
    F = {k: feats(sess, v[1]) for k, v in sources.items()}
    lab = {k: v[0] for k, v in sources.items()}

    split = {k: np.random.default_rng(29).random(len(F[k])) < 0.8 for k in F}

    def stack(keys, part):
        X = [F[k][split[k] if part == "tr" else ~split[k]].reshape(-1, 1024) for k in keys]
        y = [np.full(len(x), lab[k]) for k, x in zip(keys, X)]
        return np.concatenate(X), np.concatenate(y)

    keys = list(F)
    Xtr, ytr = stack(keys, "tr")
    Xte, yte = stack(keys, "te")
    best = None
    for C in (0.003, 0.01, 0.03, 0.1):
        wb = fit_lr(Xtr, ytr, C)
        p = prob(wb, Xte)
        bal = ((p[yte == 1] >= 0.5).mean() + (p[yte == 0] < 0.5).mean()) / 2
        print("C", C, round(float(bal), 4), flush=True)
        if best is None or bal > best[0]:
            best = (bal, C, wb)
    _, C, wb = best
    pos = np.concatenate([prob(wb, F[k][~split[k]].reshape(-1, 1024)) for k in keys if lab[k] == 1])
    ok_th, block_th = float(np.quantile(pos, OK_Q)), float(np.quantile(pos, BLOCK_Q))

    L = ["# Frontal chest film check (v3, classifier)", "",
         "Logistic regression on DenseNet features: frontal chest films vs other radiographs and non-X-ray pictures. "
         "Every image is used clean, as a simulated phone photo and loosely framed. 80 % of each source for fitting, "
         f"20 % held out. C = {C}.", "",
         f"- Probability ≥ **{ok_th:.3f}**: no message ({1 - OK_Q:.0%} of held-out chest views).",
         f"- Between {block_th:.3f} and {ok_th:.3f}: results shown with a warning.",
         f"- Below **{block_th:.3f}**: results hidden, \"show anyway\" available.", "",
         "## Held-out images", "", "| Source | Kind | Images | View | No message | Warning | Hidden |",
         "| --- | --- | --- | --- | --- | --- | --- |"]
    for k in keys:
        Xk = F[k][~split[k]]
        for j, v in enumerate(("clean", "photo", "loose")):
            p = prob(wb, Xk[:, j])
            L.append(f"| {k} | {'chest' if lab[k] else 'other'} | {len(Xk)} | {v} | {(p >= ok_th).mean():.1%} | "
                     f"{((p < ok_th) & (p >= block_th)).mean():.1%} | {(p < block_th).mean():.1%} |")
    if "chexpert-frontal" in F:
        rest = [k for k in keys if k != "chexpert-frontal"]
        wb2 = fit_lr(*stack(rest, "tr"), C)
        pos2 = np.concatenate([prob(wb2, F[k][~split[k]].reshape(-1, 1024)) for k in rest if lab[k] == 1])
        ok2 = float(np.quantile(pos2, OK_Q))
        L += ["", "## New hospital: CheXpert frontal films scored by a check fitted without any CheXpert frontal film", "",
              "| View | No message |", "| --- | --- |"]
        for j, v in enumerate(("clean", "photo", "loose")):
            L.append(f"| {v} | {(prob(wb2, F['chexpert-frontal'][:, j]) >= ok2).mean():.1%} |")
    with open(os.path.join(out, "cxr-view.v1.json"), "w") as f:
        json.dump({"version": 1, "w": [round(float(v), 7) for v in wb[0]], "b": wb[1], "ok": ok_th, "block": block_th,
                   "sources": {k: len(F[k]) for k in keys}}, f)
    with open(os.path.join(out, "MODEL_VIEW.md"), "w") as f:
        f.write("\n".join(L) + "\n")
    print("\n".join(L), flush=True)


if __name__ == "__main__":
    main()
