"""Train the TB head and the chest-X-ray check, measure everything, write the app files and the report.

Inputs:  .data/features.npz (extract.py), .data/nih/Data_Entry_2017.csv
Outputs: public/models/tb-head.v1.json, public/models/cxr-gate.v1.bin (+ .json), docs/MODEL_EVAL.md
"""
import csv
import datetime as dt
import os

import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score
from sklearn.model_selection import StratifiedKFold

from common import DATA, LABELS, MODELS, ROOT, op_norm, save_json

RNG = 0
# Findings in the lung fields: used for the "abnormal film" check on the TB sets.
LUNG = ["Atelectasis", "Consolidation", "Infiltration", "Pneumothorax", "Edema", "Emphysema", "Fibrosis",
        "Effusion", "Pneumonia", "Pleural_Thickening", "Nodule", "Mass", "Lung Lesion", "Lung Opacity"]
NIH14 = ["Atelectasis", "Cardiomegaly", "Effusion", "Infiltration", "Mass", "Nodule", "Pneumonia", "Pneumothorax",
         "Consolidation", "Edema", "Emphysema", "Fibrosis", "Pleural_Thickening", "Hernia"]
TARGET_SENS = 0.90  # TB screening threshold: catch 9 TB films in 10


def auc(y, s):
    y = np.asarray(y)
    ok = ~np.isnan(s)
    if ok.sum() < 10 or len(set(y[ok])) < 2:
        return float("nan")
    return float(roc_auc_score(y[ok], s[ok]))


def ci(y, s, n=1000):
    """Bootstrap 95 % interval of the AUC."""
    rng = np.random.default_rng(RNG)
    y, s = np.asarray(y), np.asarray(s)
    vals = []
    for _ in range(n):
        i = rng.integers(0, len(y), len(y))
        if len(set(y[i])) == 2:
            vals.append(roc_auc_score(y[i], s[i]))
    return float(np.percentile(vals, 2.5)), float(np.percentile(vals, 97.5))


def sens_spec(y, s, th):
    y = np.asarray(y).astype(bool)
    p = np.asarray(s) >= th
    return float((p & y).sum() / max(1, y.sum())), float((~p & ~y).sum() / max(1, (~y).sum()))


def load():
    z = np.load(os.path.join(DATA, "features.npz"))
    d = {k: z[k] for k in z.files}
    d["names"] = d["names"].astype(str)
    d["dsets"] = d["dsets"].astype(str)
    return d


def scores(d):
    """Operating-point-normalised scores per variant, [n, 18]."""
    s = {
        "DenseNet": op_norm(d["dense_p1"].astype(np.float64), "dense"),
        "DenseNet + TTA": op_norm(d["dense_pt"].astype(np.float64), "dense"),
        "ResNet-512 + TTA": op_norm(d["res_pt"].astype(np.float64), "res"),
    }
    s["Ensemble (both + TTA)"] = np.nanmean(np.stack([s["DenseNet + TTA"], s["ResNet-512 + TTA"]]), 0)
    return s


# ───────────────────────── TB head ─────────────────────────

def fit_lr(X, y, C):
    mu, sd = X.mean(0), X.std(0) + 1e-6
    m = LogisticRegression(C=C, max_iter=5000, class_weight="balanced").fit((X - mu) / sd, y)
    w = m.coef_[0] / sd
    b = float(m.intercept_[0] - (m.coef_[0] * mu / sd).sum())
    return w, b


def predict(w, b, X):
    return 1 / (1 + np.exp(-(X @ w + b)))


def pick_C(X, y):
    best, bestC = -1, 0.1
    for C in (0.003, 0.01, 0.03, 0.1, 0.3):
        p = np.zeros(len(y))
        for tr, te in StratifiedKFold(5, shuffle=True, random_state=RNG).split(X, y):
            w, b = fit_lr(X[tr], y[tr], C)
            p[te] = predict(w, b, X[te])
        a = roc_auc_score(y, p)
        if a > best:
            best, bestC = a, C
    return bestC


def tb(d, lines):
    m = np.isin(d["dsets"], ["shenzhen", "montgomery"])
    names, ds = d["names"][m], d["dsets"][m]
    y = np.array([int(n.rsplit(".", 1)[0][-1]) for n in names])
    feats = {"dense": d["dense_f"][m].astype(np.float64), "res": d["res_f"][m].astype(np.float64)}
    lines += ["## Tuberculosis head", "",
              f"Data: Shenzhen ({(ds == 'shenzhen').sum()} films, {y[ds == 'shenzhen'].sum()} TB) and Montgomery "
              f"({(ds == 'montgomery').sum()} films, {y[ds == 'montgomery'].sum()} TB). Logistic regression on the "
              "pooled image features of each model; class-balanced, regularisation chosen by inner 5-fold CV.", "",
              "| Features | 5-fold CV AUC (95 % CI) | Shenzhen → Montgomery | Montgomery → Shenzhen |",
              "| --- | --- | --- | --- |"]
    out, cvp = {}, {}
    for key in ("dense", "res", "both"):
        X = np.hstack([feats["dense"], feats["res"]]) if key == "both" else feats[key]
        C = pick_C(X, y)
        p = np.zeros(len(y))
        for tr, te in StratifiedKFold(5, shuffle=True, random_state=RNG).split(X, y):
            w, b = fit_lr(X[tr], y[tr], C)
            p[te] = predict(w, b, X[te])
        cvp[key] = p
        cross = []
        for a, bset in (("shenzhen", "montgomery"), ("montgomery", "shenzhen")):
            tr, te = ds == a, ds == bset
            w, b = fit_lr(X[tr], y[tr], C)
            cross.append(roc_auc_score(y[te], predict(w, b, X[te])))
        lo, hi = ci(y, p)
        lines.append(f"| {key} | {roc_auc_score(y, p):.3f} ({lo:.3f}–{hi:.3f}) | {cross[0]:.3f} | {cross[1]:.3f} |")
        w, b = fit_lr(X, y, C)
        out[key] = {"w": w, "b": b, "C": C}
    # App heads: DenseNet head (fast mode) and ResNet head (precision mode, averaged with the DenseNet head).
    res = {}
    for mode, p in (("fast", cvp["dense"]), ("precision", (cvp["dense"] + cvp["res"]) / 2)):
        th = float(np.quantile(p[y == 1], 1 - TARGET_SENS))
        se, sp = sens_spec(y, p, th)
        res[mode] = {"auc": float(roc_auc_score(y, p)), "threshold": th, "sens": se, "spec": sp}
    lines += ["", "Threshold chosen for screening (about 90 % sensitivity on the CV predictions):", "",
              "| Mode | AUC | Threshold | Sensitivity | Specificity |", "| --- | --- | --- | --- | --- |"]
    for mode, r in res.items():
        lines.append(f"| {mode} | {r['auc']:.3f} | {r['threshold']:.3f} | {r['sens']:.2f} | {r['spec']:.2f} |")
    # How often does it fire on NIH films (other diseases, no TB label)?
    n = d["dsets"] == "nih"
    if n.any():
        pf = predict(out["dense"]["w"], out["dense"]["b"], d["dense_f"][n].astype(np.float64))
        pr = predict(out["res"]["w"], out["res"]["b"], d["res_f"][n].astype(np.float64))
        fr = float((pf >= res["fast"]["threshold"]).mean())
        prr = float(((pf + pr) / 2 >= res["precision"]["threshold"]).mean())
        lines += ["", f"On {n.sum()} NIH films (many other diseases, TB not labelled), the head flags "
                      f"{fr:.0%} (fast) and {prr:.0%} (precision). TB is a minority in NIH, so most of these "
                      "are other abnormalities that look alike: the TB result must be read as “compatible "
                      "with”, never as a diagnosis."]
        res["fast"]["nih_flag_rate"] = fr
        res["precision"]["nih_flag_rate"] = prr
    head = {
        "version": 1,
        "trained": dt.date.today().isoformat(),
        "data": "Shenzhen + Montgomery (NLM)",
        "dense": {"w": [round(float(v), 7) for v in out["dense"]["w"]], "b": out["dense"]["b"]},
        "res": {"w": [round(float(v), 7) for v in out["res"]["w"]], "b": out["res"]["b"]},
        "fast": res["fast"],
        "precision": res["precision"],
    }
    save_json(os.path.join(MODELS, "tb-head.v1.json"), head)
    lines.append("")


# ───────────────────────── Chest X-ray check ─────────────────────────

def gate(d, lines, k=32):
    X = d["dense_f"].astype(np.float64)
    rng = np.random.default_rng(RNG)
    idx = rng.permutation(len(X))
    cut = int(len(X) * 0.8)
    tr, te = X[idx[:cut]], X[idx[cut:]]
    k = int(min(k, max(2, len(tr) // 20)))
    mu = tr.mean(0)
    U, S, Vt = np.linalg.svd(tr - mu, full_matrices=False)
    comps = Vt[:k]
    var = np.maximum((S[:k] ** 2) / (len(tr) - 1), 1e-3 * (S[0] ** 2) / (len(tr) - 1))
    resid_var = max(float(((tr - mu) - (tr - mu) @ comps.T @ comps).var(0).sum()), 1e-6)

    def dist(F):
        c = (F - mu) @ comps.T
        r = (F - mu) - c @ comps
        return np.sqrt(((c ** 2) / var).sum(1) / k + (r ** 2).sum(1) / resid_var) / np.sqrt(2)

    th = float(np.quantile(dist(tr), 0.995))
    acc = float((dist(te) <= th).mean())
    neg = d["neg_f"].astype(np.float64)
    rej = float((dist(neg) > th).mean()) if len(neg) else float("nan")
    lines += ["## “Is this a chest X-ray?” check", "",
              f"Distance to the chest-film feature distribution (PCA {k} components + residual, DenseNet features), "
              f"fitted on {cut} films. Threshold = 99.5th percentile of the training films.", "",
              f"- Held-out chest films accepted: **{acc:.1%}** ({len(te)} films)",
              f"- Non-X-ray pictures rejected: **{rej:.0%}** ({len(neg)} pictures: photos, microscopy, text, "
              "noise, gradients)", ""]
    worst = sorted(zip(dist(neg), d["neg_names"].astype(str)))[:5]
    if worst:
        lines.append("Closest non-X-ray pictures: " + ", ".join(f"{n} ({v:.2f})" for v, n in worst) + "")
    lines.append("")
    blob = np.concatenate([mu, comps.ravel(), var]).astype(np.float32)
    blob.tofile(os.path.join(MODELS, "cxr-gate.v1.bin"))
    save_json(os.path.join(MODELS, "cxr-gate.v1.json"),
              {"dim": int(X.shape[1]), "k": k, "resid_var": resid_var, "threshold": th,
               "accept_heldout": acc, "reject_negatives": rej})


# ───────────────────────── Findings evaluation ─────────────────────────

def nih_labels(names):
    path = os.path.join(DATA, "nih", "Data_Entry_2017.csv")
    lab = {}
    with open(path) as f:
        for row in csv.DictReader(f):
            lab[row["Image Index"]] = set(row["Finding Labels"].split("|"))
    keys = [n[:-4] + ".png" for n in names]  # films may be stored as .jpg
    return np.array([[1 if L in lab.get(k, set()) else 0 for L in NIH14] for k in keys]), \
        np.array([k in lab for k in keys])


def findings(d, S, lines):
    lines += ["## Findings: single model vs precision mode", ""]
    m = np.isin(d["dsets"], ["shenzhen", "montgomery"])
    if m.any():
        y = np.array([int(n.rsplit(".", 1)[0][-1]) for n in d["names"][m]])
        li = [LABELS.index(L) for L in LUNG]
        lines += ["### Abnormal-film detection on Shenzhen + Montgomery (external: neither model saw these sets)", "",
                  "Score = highest lung finding. Label = TB film vs normal film.", "",
                  "| Variant | AUC (95 % CI) | Flags normal films (≥ 0.5) | Flags TB films (≥ 0.5) |",
                  "| --- | --- | --- | --- |"]
        for name, s in S.items():
            sc = np.nanmax(s[m][:, li], 1)
            lo, hi = ci(y, sc)
            fp = (sc[y == 0] >= 0.5).mean()
            tp = (sc[y == 1] >= 0.5).mean()
            lines.append(f"| {name} | {roc_auc_score(y, sc):.3f} ({lo:.3f}–{hi:.3f}) | {fp:.0%} | {tp:.0%} |")
        lines.append("")
    n = d["dsets"] == "nih"
    if n.any():
        Y, ok = nih_labels(d["names"][n])
        lines += [f"### NIH ChestX-ray14 sample ({ok.sum()} films)", "",
                  "Caution: both models were trained on parts of NIH, so these numbers are optimistic. "
                  "They are useful to compare variants, not as an accuracy claim.", "",
                  "| Finding | Positives | " + " | ".join(S) + " |",
                  "| --- | --- | " + " | ".join("---" for _ in S) + " |"]
        means = {k: [] for k in S}
        for j, L in enumerate(NIH14):
            y = Y[ok, j]
            if y.sum() < 10:
                continue
            row = [L.replace("_", " "), str(int(y.sum()))]
            for k, s in S.items():
                a = auc(y, s[n][ok][:, LABELS.index(L)])
                means[k].append(a)
                row.append("–" if np.isnan(a) else f"{a:.3f}")
            lines.append("| " + " | ".join(row) + " |")
        lines.append("| **Mean** | | " + " | ".join(f"**{np.nanmean(v):.3f}**" for v in means.values()) + " |")
        lines.append("")


def main():
    d = load()
    S = scores(d)
    lines = ["# RADKIT diagnosis camera: model evaluation", "",
             f"Generated {dt.date.today().isoformat()} by `scripts/model/train/fit.py`. "
             "Images go through the same ONNX models and the same preprocessing as the app.", ""]
    findings(d, S, lines)
    tb(d, lines)
    gate(d, lines)
    lines += ["## Limits", "",
              "- Public datasets, mostly digital radiographs. Phone photos of screens or films lose detail; "
              "the app's quality checks exist for this reason.",
              "- TB data come from two sites (Shenzhen, Montgomery County). Performance elsewhere can be lower.",
              "- Research tool, not a medical device: results must not guide clinical decisions.", ""]
    with open(os.path.join(ROOT, "docs", "MODEL_EVAL.md"), "w") as f:
        f.write("\n".join(lines))
    print("\n".join(lines))


if __name__ == "__main__":
    main()
