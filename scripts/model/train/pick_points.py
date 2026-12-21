"""Choose the fine-tuned ResNet's operating points from dump_scores.py output and check them like the app does.

Patients of the held-out NIH films are split in two halves (seed 7): points are chosen on half A, everything is
measured on half B. NIH findings: Youden's J (sensitivity + specificity), clean and phone-photo scores pooled.
Fracture and Lung Opacity (no NIH label): the point where the ResNet flags as many films as the DenseNet does at
its own point. Precision mode = mean of the two operating-point-normalised scores, flagged at >= 0.5.

    python pick_points.py scores.npz [model=res_tuned]

Prints the summary and writes <model>.op.json next to scores.npz.
"""
import json
import os
import sys

import numpy as np
from sklearn.metrics import roc_auc_score

from common import OP

NIH14 = {"Atelectasis", "Cardiomegaly", "Effusion", "Infiltration", "Mass", "Nodule", "Pneumonia", "Pneumothorax",
         "Consolidation", "Edema", "Emphysema", "Fibrosis", "Pleural_Thickening", "Hernia"}
TB_RELATED = ["Consolidation", "Infiltration", "Fibrosis", "Lung Opacity", "Nodule", "Effusion", "Pneumonia"]
DENSE_TH, RES_OLD = OP["dense"], OP["res"]


def opn(p, t):
    return np.where(p < t, p / (t * 2), 1 - (1 - p) / ((1 - t) * 2))


def youden(p, y):
    ts = np.unique(np.quantile(p, np.linspace(0.001, 0.999, 999)))
    j = [(p[y] >= t).mean() + (p[~y] < t).mean() for t in ts]
    return float(ts[int(np.argmax(j))])


def main():
    d = np.load(sys.argv[1])
    model = sys.argv[2] if len(sys.argv) > 2 else "res_tuned"
    L = list(d["labels"])
    Y = d["nih_y"].astype(bool)
    pat = np.array([n.split("_")[0] for n in d["nih_names"]])
    up = np.unique(pat)
    np.random.default_rng(7).shuffle(up)
    A = np.isin(pat, up[: len(up) // 2])
    B = ~A

    th = []
    for j, lab in enumerate(L):
        if RES_OLD[j] is None:
            th.append(None)
            continue
        p = np.concatenate([d[f"nih_{model}_clean"][A, j], d[f"nih_{model}_photo"][A, j]])
        if lab in NIH14:
            th.append(youden(p, np.concatenate([Y[A, j]] * 2)))
        else:
            dp = np.concatenate([d["nih_dense_clean"][A, j], d["nih_dense_photo"][A, j]])
            th.append(float(np.quantile(p, 1 - (dp >= DENSE_TH[j]).mean())))

    def precision(src, cond, rows=slice(None)):
        D, R = d[f"{src}_dense_{cond}"][rows], d[f"{src}_{model}_{cond}"][rows]
        f = np.stack([opn(D[:, j], DENSE_TH[j]) for j in range(len(L))], 1)
        r = np.stack([opn(R[:, j], th[j]) if th[j] is not None else f[:, j] for j in range(len(L))], 1)
        return f, (f + r) / 2

    idx = [L.index(x) for x in sorted(NIH14)]
    for cond in ("clean", "photo"):
        f, s = precision("nih", cond, B)
        for name, sc in (("fast", f), ("precision", s)):
            sens = np.mean([(sc[Y[B, j], j] >= 0.5).mean() for j in idx])
            spec = np.mean([(sc[~Y[B, j], j] < 0.5).mean() for j in idx])
            auc = np.mean([roc_auc_score(Y[B, j], sc[:, j]) for j in idx if Y[B, j].sum() >= 5])
            print(f"half B {cond:5s} {name:9s} sens {sens:.2f} spec {spec:.2f} mean AUC {auc:.3f}")
        tb_f, tb_s = precision("tb", cond)
        ty = d["tb_y"].astype(bool)
        tj = [L.index(x) for x in TB_RELATED]
        for name, sc in (("fast", tb_f), ("precision", tb_s)):
            flag = (sc[:, tj] >= 0.5).any(1)
            print(f"TB sets {cond:5s} {name:9s} TB-related finding on TB films {flag[ty].mean():.0%}, "
                  f"on normal films {flag[~ty].mean():.0%}")

    final = [None if t is None else round(min(max(t, 1e-4), 1 - 1e-4), 5) for t in th]
    out = os.path.join(os.path.dirname(os.path.abspath(sys.argv[1])), f"{model}.op.json")
    with open(out, "w") as fh:
        json.dump({"labels": L, "op_threshs": final, "method": "Youden J on held-out NIH (patient half A), clean + "
                   "simulated phone photos pooled; Fracture and Lung Opacity: DenseNet flag rate"}, fh, indent=1)
    print("op_threshs", json.dumps(final))


if __name__ == "__main__":
    main()
