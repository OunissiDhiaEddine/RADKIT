"""Refit the "is this a frontal chest X-ray?" check (cxr-gate) on more varied films.

The first check (fit.py, v1) was fitted on clean NIH + Shenzhen + Montgomery films only, at the 99.5th percentile.
Films from other hospitals and phone photos of films fell just outside it (a real PadChest film was rejected).
This version learns the chest-film feature distribution from each film three ways: clean, as a simulated phone
photo (degrade.py), and loosely framed (rotation, zoom in or out with a border, exposure changes). It also checks
each site with the check fitted on the other sites only, which is closer to a film from a new hospital.

    python fit_gate.py <input_root> <out_dir> <densenet.onnx> [nih_count]

Writes cxr-gate.v2.bin, cxr-gate.v2.json and MODEL_GATE.md in out_dir.
"""
import json
import os
import re
import sys
import time
from multiprocessing import Pool

import numpy as np
from PIL import Image, ImageEnhance

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from calibrate import find, session  # noqa: E402
from common import load_grey, view  # noqa: E402
from degrade import degrade  # noqa: E402
from extract import negatives  # noqa: E402

K = 32
Q = 0.995


def square(im):
    w, h = im.size
    c = min(w, h)
    return im.crop(((w - c) // 2, (h - c) // 2, (w - c) // 2 + c, (h - c) // 2 + c))


def loose(im, rng):
    """Framing and exposure a technician might give: small rotation, zoom in or out, brightness/contrast/gamma."""
    im = ImageEnhance.Brightness(im).enhance(rng.uniform(0.75, 1.25))
    im = ImageEnhance.Contrast(im).enhance(rng.uniform(0.7, 1.3))
    g = rng.uniform(0.75, 1.35)
    im = im.point(lambda v: int(255 * (v / 255) ** g))
    return view(im, 224, rng.uniform(-10, 10), rng.uniform(0.85, 1.2))


def prep(job):
    i, path = job
    rng = np.random.default_rng(7_000_003 + i)
    im = load_grey(path, 1024) if isinstance(path, str) else path
    sq = square(im)
    photo = degrade(sq, rng, level=rng.uniform(0.6, 1.2))
    return view(sq, 224), view(photo, 224), loose(sq, rng)


def feats(sess, items):
    out = np.zeros((len(items), 3, 1024), np.float32)
    t0 = time.time()
    with Pool(os.cpu_count() or 4) as pool:
        for i, views in enumerate(pool.imap(prep, list(enumerate(items)), chunksize=8)):
            for j, x in enumerate(views):
                out[i, j] = sess.run(["feats"], {"image": x})[0][0]
            if i % 1000 == 0:
                print(f"{i}/{len(items)} {time.time() - t0:.0f}s", flush=True)
    return out


class Gate:
    def __init__(self, X, k=K, q=Q):
        X = X.astype(np.float64)
        self.mu = X.mean(0)
        _U, S, Vt = np.linalg.svd(X - self.mu, full_matrices=False)
        self.k = k
        self.comps = Vt[:k]
        self.var = np.maximum(S[:k] ** 2 / (len(X) - 1), 1e-3 * S[0] ** 2 / (len(X) - 1))
        r = (X - self.mu) - (X - self.mu) @ self.comps.T @ self.comps
        self.resid_var = max(float(r.var(0).sum()), 1e-6)
        self.th = float(np.quantile(self.dist(X), q))

    def dist(self, F):
        F = F.astype(np.float64)
        c = (F - self.mu) @ self.comps.T
        r = (F - self.mu) - c @ self.comps
        return np.sqrt(((c ** 2) / self.var).sum(1) / self.k + (r ** 2).sum(1) / self.resid_var) / np.sqrt(2)

    def ok(self, F):
        return self.dist(F) <= self.th


def main():
    root, out = sys.argv[1], sys.argv[2]
    sess = session(sys.argv[3])
    n_nih = int(sys.argv[4]) if len(sys.argv) > 4 else 6000
    os.makedirs(out, exist_ok=True)
    nih = find(root, re.compile(r"^\d{8}_\d{3}\.png$"))
    tb = find(root, re.compile(r"^(CHNCXR|MCUCXR)_\d+_[01]\.png$"))
    rng = np.random.default_rng(11)
    nih_names = sorted(nih)
    nih_names = [nih_names[i] for i in sorted(rng.choice(len(nih_names), min(n_nih, len(nih_names)), replace=False))]
    site = {"nih": [nih[n] for n in nih_names],
            "shenzhen": [tb[n] for n in sorted(tb) if n.startswith("CHNCXR")],
            "montgomery": [tb[n] for n in sorted(tb) if n.startswith("MCUCXR")]}
    print({k: len(v) for k, v in site.items()}, flush=True)
    F = {k: feats(sess, v) for k, v in site.items() if v}
    neg = negatives()
    NF = feats(sess, [im for _n, im in neg])
    names = ["clean", "photo", "loose"]

    L = ["# Chest X-ray check (v2)", "",
         f"PCA {K} components + residual on DenseNet features, threshold = {Q:.1%} quantile of the fitting films. "
         "Each film is used three ways: clean, as a simulated phone photo, and loosely framed (rotation, zoom, "
         "exposure).", "", "## New hospital: each site checked with a gate fitted on the other sites", "",
         "| Left-out site | Films | Clean accepted | Photo accepted | Loose accepted |", "| --- | --- | --- | --- | --- |"]
    for s in F:
        others = [F[o] for o in F if o != s]
        if not others:
            continue
        g = Gate(np.concatenate([o.reshape(-1, 1024) for o in others]))
        L.append(f"| {s} | {len(F[s])} | " + " | ".join(f"{g.ok(F[s][:, j]).mean():.1%}" for j in range(3)) + " |")

    # final gate: 80 % of each site, test on the other 20 %
    tr, te = [], {}
    for s, X in F.items():
        idx = np.random.default_rng(3).permutation(len(X))
        cut = int(len(X) * 0.8)
        tr.append(X[idx[:cut]].reshape(-1, 1024))
        te[s] = X[idx[cut:]]
    g = Gate(np.concatenate(tr))
    L += ["", "## Final check", "", f"Fitted on {sum(len(t) for t in tr) // 3} films × 3 views. "
          f"Threshold {g.th:.3f}.", "", "| Held-out site | Films | Clean | Photo | Loose |", "| --- | --- | --- | --- | --- |"]
    acc = {}
    for s, X in te.items():
        a = [float(g.ok(X[:, j]).mean()) for j in range(3)]
        acc[s] = a
        L.append(f"| {s} | {len(X)} | " + " | ".join(f"{v:.1%}" for v in a) + " |")
    rej = [float((~g.ok(NF[:, j])).mean()) for j in range(3)]
    L += ["", f"Non-X-ray pictures rejected ({len(neg)} pictures: photos, microscopy, text, noise, gradients): "
          + ", ".join(f"{n} {v:.0%}" for n, v in zip(names, rej)), ""]
    d0 = g.dist(NF[:, 0])
    L.append("Closest non-X-ray pictures: " + ", ".join(f"{neg[i][0]} ({d0[i]:.2f})" for i in np.argsort(d0)[:6]))
    L.append("")
    np.concatenate([g.mu, g.comps.ravel(), g.var]).astype(np.float32).tofile(os.path.join(out, "cxr-gate.v2.bin"))
    all_acc = float(np.mean([v for a in acc.values() for v in a]))
    with open(os.path.join(out, "cxr-gate.v2.json"), "w") as f:
        json.dump({"dim": 1024, "k": K, "resid_var": g.resid_var, "threshold": g.th,
                   "accept_heldout": all_acc, "reject_negatives": rej[0]}, f)
    with open(os.path.join(out, "MODEL_GATE.md"), "w") as f:
        f.write("\n".join(L))
    np.savez_compressed(os.path.join(out, "gate_feats.npz"), **{k: v.astype(np.float16) for k, v in F.items()},
                        neg=NF.astype(np.float16), neg_names=np.array([n for n, _ in neg]))
    print("\n".join(L), flush=True)


if __name__ == "__main__":
    main()
