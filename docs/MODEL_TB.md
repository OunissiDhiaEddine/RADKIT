# Tuberculosis head v2 (tb-head.v2)

Generated 2026-12-22 on Kaggle (`radkit-tb`, `scripts/model/train/fit_tb.py`). It replaces v1, which had been fitted on Shenzhen and Montgomery films only with a 90 %-sensitivity cutoff. v1 flagged about 40 % of NIH films, including normal ones.

**Method:**
- Logistic regression on each model's pooled features.
- TB films: Shenzhen, Montgomery and the TB Chest X-ray Database (Rahman et al., several countries), 1094 in total.
- Non-TB films: those sites' normals, plus 8000 NIH films (No Finding and every other disease), split by patient.
- Every site weighs the same. Each film is used clean and as a simulated phone photo.
- The film-level duplicate check between the TB database and the NLM sets found no copies (largest feature cosine 0.979).

**Cutoff:** 85 % specificity averaged over sites, on out-of-fold scores. The lower targets were measured, from 0.70 up: they barely raise sensitivity at a new hospital, and they double or triple the false flags on NIH films.

| Mode | Threshold | AUC | Sensitivity (clean / photo) | Specificity Shenzhen / Montgomery / TB DB (clean) | NIH No Finding flagged (clean / photo) | NIH other diseases flagged (clean / photo) |
| --- | --- | --- | --- | --- | --- | --- |
| Fast | 0.353 | 0.978 | 0.91 / 0.88 | 0.80 / 0.78 / 0.97 | 5 % / 11 % | 8 % / 15 % |
| Precision | 0.392 | 0.983 | 0.93 / 0.91 | 0.83 / 0.78 / 0.97 | 6 % / 10 % | 13 % / 18 % |

## New hospital (known limit)

Each TB site was scored by a head trained without it, at a cutoff chosen on the other sites only.

| Left-out site | AUC (fast / precision) | Sensitivity at 85 % (fast / precision) | Specificity |
| --- | --- | --- | --- |
| Shenzhen | 0.79 / 0.81 | 0.14 / 0.26 | 0.98–0.99 |
| Montgomery | 0.78 / 0.81 | 0.26 / 0.38 | 0.97–0.99 |
| TB Chest X-ray DB | 0.81 / 0.88 | 0.36 / 0.50 | 0.98 |

At a new hospital the ranking still works, but the whole score distribution shifts down. The head then stays quiet when it should flag TB. The app therefore presents the result as a screening hint and says that a clear result does not rule TB out. Fixing this needs more TB sites or fine-tuning, not another cutoff.
