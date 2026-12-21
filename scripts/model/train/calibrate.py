"""Operating points for a fine-tuned model, so the app flags findings as often as it did with the original.

The app turns each raw score into "present / borderline / absent" with a per-finding operating point (op_norm:
the point maps to 0.5). Fine-tuning shifts a model's raw scores, so the original model's points no longer fit.
For every finding that has a point, this picks the new model's point so that it flags the same share of held-out
NIH films as the original did at its own point (quantile matching), then checks both on NIH and the TB sets.

    python calibrate.py <nih_root> <tb_root> --original X.onnx --tuned Y.onnx --key res [--n 4000]

<nih_root> holds the NIH PNGs (any folder depth) and Data_Entry_2017*.csv; <tb_root> the Shenzhen and Montgomery
PNGs. Writes docs/MODEL_CALIBRATION_<key>.md and public/models/<tuned>.op.json.
"""
import argparse
import csv
import datetime as dt
import json
import os
import re
import time

import numpy as np
from sklearn.metrics import roc_auc_score

from common import LABELS, MODELS, OP, ROOT, load_grey, nih_val, view

SIZE = {"dense": 224, "res": 512}
NIH14 = ["Atelectasis", "Cardiomegaly", "Effusion", "Infiltration", "Mass", "Nodule", "Pneumonia", "Pneumothorax",
         "Consolidation", "Edema", "Emphysema", "Fibrosis", "Pleural_Thickening", "Hernia"]


def find(root, rx):
    out = {}
    for d, _dirs, files in os.walk(root, followlinks=True):
        for f in files:
            if rx.match(f):
                out.setdefault(f, os.path.join(d, f))
    return out


def session(path):
    import onnxruntime as ort
    prov = [p for p in ("CUDAExecutionProvider", "CPUExecutionProvider") if p in ort.get_available_providers()]
    s = ort.InferenceSession(path, providers=prov)
    print(os.path.basename(path), "on", s.get_providers()[0], flush=True)
    return s


def score(sessions, paths, size):
    P = [[] for _ in sessions]
    t0 = time.time()
    for i, p in enumerate(paths):
        x = view(load_grey(p, 1024), size)
        for k, s in enumerate(sessions):
            P[k].append(s.run(["probs"], {"image": x})[0][0])
        if i % 500 == 0:
            print(f"{i}/{len(paths)} {time.time() - t0:.0f}s", flush=True)
    return [np.array(p) for p in P]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("nih_root")
    ap.add_argument("tb_root")
    ap.add_argument("--original", required=True)
    ap.add_argument("--tuned", required=True)
    ap.add_argument("--key", choices=["dense", "res"], default="res")
    ap.add_argument("--n", type=int, default=4000)
    a = ap.parse_args()
    size = SIZE[a.key]

    nih = find(a.nih_root, re.compile(r"^\d{8}_\d{3}\.png$"))
    csvs = find(a.nih_root, re.compile(r"^Data_Entry_2017.*\.csv$"))
    lab = {}
    with open(next(iter(csvs.values())), newline="") as f:
        for row in csv.DictReader(f):
            lab[row["Image Index"]] = set(row["Finding Labels"].split("|"))
    held = sorted(nih_val(list(nih)))  # same held-out patients as training: never seen by the tuned model
    held = [n for n in held if n in lab][: a.n]
    tb = find(a.tb_root, re.compile(r"^(CHNCXR|MCUCXR)_\d+_[01]\.png$"))
    tb_names = sorted(tb)
    tb_y = np.array([int(n[-5]) for n in tb_names])
    print(f"NIH held-out {len(held)}, TB films {len(tb_names)}", flush=True)

    s_orig, s_tuned = session(a.original), session(a.tuned)
    Po, Pt = score([s_orig, s_tuned], [nih[n] for n in held], size)
    To, Tt = score([s_orig, s_tuned], [tb[n] for n in tb_names], size)

    old = OP[a.key]
    new = []
    for j, t in enumerate(old):
        if t is None:
            new.append(None)
            continue
        rate = float((Po[:, j] > t).mean())
        q = float(np.quantile(Pt[:, j], 1 - rate)) if 0 < rate < 1 else t
        new.append(round(min(max(q, 1e-4), 1 - 1e-4), 5))

    Y = np.array([[1.0 if L in lab[n] else 0.0 for L in LABELS] for n in held])
    lines = [f"# Operating points for {os.path.basename(a.tuned)}", "",
             f"Generated {dt.date.today().isoformat()} by calibrate.py. {len(held)} held-out NIH films (patients "
             f"never used in training) and {len(tb_names)} Shenzhen + Montgomery films; one view each.", "",
             "Each new point makes the tuned model flag the same share of NIH films as the original did at its own "
             "point. AUC does not depend on the point.", "",
             "| Finding | Old point | New point | NIH flagged (orig / tuned) | NIH AUC (orig / tuned) | "
             "TB normal flagged (orig / tuned) | TB disease flagged (orig / tuned) |",
             "| --- | --- | --- | --- | --- | --- | --- |"]
    for j, L in enumerate(LABELS):
        if old[j] is None:
            lines.append(f"| {L} | – | – | – | – | – | – |")
            continue
        fo, ft = (Po[:, j] > old[j]).mean(), (Pt[:, j] > new[j]).mean()
        auc = "–"
        if L in NIH14 and 10 <= Y[:, j].sum() <= len(Y) - 10:
            auc = f"{roc_auc_score(Y[:, j], Po[:, j]):.3f} / {roc_auc_score(Y[:, j], Pt[:, j]):.3f}"
        n0 = f"{(To[tb_y == 0, j] > old[j]).mean():.0%} / {(Tt[tb_y == 0, j] > new[j]).mean():.0%}"
        n1 = f"{(To[tb_y == 1, j] > old[j]).mean():.0%} / {(Tt[tb_y == 1, j] > new[j]).mean():.0%}"
        lines.append(f"| {L} | {old[j]:.4f} | {new[j]:.4f} | {fo:.1%} / {ft:.1%} | {auc} | {n0} | {n1} |")

    def any_flag(P, th):
        m = np.array([t is not None for t in th])
        t = np.array([t if t is not None else 1.0 for t in th])
        return (P[:, m] > t[m]).any(1)
    lines += ["", f"Any finding flagged, TB-set normal films: original {any_flag(To, old)[tb_y == 0].mean():.0%}, "
              f"tuned {any_flag(Tt, new)[tb_y == 0].mean():.0%}. TB films: original "
              f"{any_flag(To, old)[tb_y == 1].mean():.0%}, tuned {any_flag(Tt, new)[tb_y == 1].mean():.0%}."]
    out_md = os.path.join(ROOT, "docs", f"MODEL_CALIBRATION_{a.key}.md")
    with open(out_md, "w") as f:
        f.write("\n".join(lines) + "\n")
    out_json = os.path.join(MODELS, os.path.basename(a.tuned).replace(".onnx", ".op.json"))
    with open(out_json, "w") as f:
        json.dump({"labels": LABELS, "op_threshs": new, "method": "flag-rate matched to original on NIH held-out"},
                  f, indent=1)
    print("\n".join(lines))
    print("op_threshs", json.dumps(new))


if __name__ == "__main__":
    main()
