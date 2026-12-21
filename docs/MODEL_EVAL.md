# RADKIT diagnosis camera: model evaluation

Generated 2026-12-21 by `scripts/model/train/fit.py` on Kaggle (radkit-train v3), with the original DenseNet and the fine-tuned ResNet (`xrv-resnet50-512-robust.v1.onnx`). Images go through the same ONNX models and the same preprocessing as the app.

> The "Flags" columns of the ResNet and Ensemble rows below were computed with the ResNet's old operating points, which did not fit (see [MODEL_CALIBRATION_res.md](MODEL_CALIBRATION_res.md)). With the new points, precision mode flags a TB-related finding on 71% of TB films and 33% of normal films. AUCs do not depend on the points.

## Findings: single model vs precision mode

### Abnormal-film detection on Shenzhen + Montgomery (external: neither model saw these sets)

Score = highest lung finding. Label = TB film vs normal film.

| Variant | AUC (95 % CI) | Flags normal films (≥ 0.5) | Flags TB films (≥ 0.5) |
| --- | --- | --- | --- |
| DenseNet | 0.723 (0.688–0.757) | 74% | 89% |
| DenseNet + TTA | 0.716 (0.680–0.752) | 78% | 89% |
| ResNet-512 + TTA | 0.747 (0.713–0.780) | (old points) | (old points) |
| Ensemble (both + TTA) | 0.733 (0.697–0.768) | (old points) | (old points) |

### NIH ChestX-ray14 held-out sample (3000 films)

Caution: both models were trained on parts of NIH, so these numbers are optimistic. They are useful to compare variants, not as an accuracy claim.

| Finding | Positives | DenseNet | DenseNet + TTA | ResNet-512 + TTA | Ensemble (both + TTA) |
| --- | --- | --- | --- | --- | --- |
| Atelectasis | 263 | 0.793 | 0.794 | 0.825 | 0.819 |
| Cardiomegaly | 78 | 0.910 | 0.913 | 0.948 | 0.926 |
| Effusion | 275 | 0.856 | 0.858 | 0.880 | 0.875 |
| Infiltration | 433 | 0.722 | 0.723 | 0.751 | 0.746 |
| Mass | 68 | 0.837 | 0.842 | 0.849 | 0.860 |
| Nodule | 133 | 0.675 | 0.678 | 0.782 | 0.737 |
| Pneumonia | 26 | 0.624 | 0.629 | 0.649 | 0.645 |
| Pneumothorax | 101 | 0.741 | 0.745 | 0.848 | 0.816 |
| Consolidation | 98 | 0.818 | 0.815 | 0.837 | 0.830 |
| Edema | 37 | 0.871 | 0.879 | 0.913 | 0.891 |
| Emphysema | 51 | 0.712 | 0.720 | 0.895 | 0.875 |
| Fibrosis | 56 | 0.741 | 0.735 | 0.808 | 0.789 |
| Pleural Thickening | 83 | 0.744 | 0.743 | 0.820 | 0.770 |
| Hernia | 10 | 0.932 | 0.945 | 0.990 | 0.950 |
| **Mean** | | **0.784** | **0.787** | **0.843** | **0.824** |

## Tuberculosis head

Data: Shenzhen (662 films, 336 TB) and Montgomery (138 films, 58 TB). Logistic regression on the pooled image features of each model; class-balanced, regularisation chosen by inner 5-fold CV.

| Features | 5-fold CV AUC (95 % CI) | Shenzhen → Montgomery | Montgomery → Shenzhen |
| --- | --- | --- | --- |
| dense | 0.922 (0.902–0.940) | 0.548 | 0.857 |
| res | 0.931 (0.911–0.947) | 0.895 | 0.835 |
| both | 0.938 (0.920–0.953) | 0.505 | 0.857 |

Threshold chosen for screening (about 90 % sensitivity on the CV predictions):

| Mode | AUC | Threshold | Sensitivity | Specificity |
| --- | --- | --- | --- | --- |
| fast | 0.922 | 0.289 | 0.90 | 0.70 |
| precision | 0.940 | 0.360 | 0.90 | 0.82 |

On 3000 NIH films (many other diseases, TB not labelled), the head flags 39% (fast) and 42% (precision). TB is a minority in NIH, so most of these are other abnormalities that look alike: the TB result must be read as “compatible with”, never as a diagnosis. The DenseNet head transfers poorly from Shenzhen to Montgomery (0.548): precision mode, which also uses the ResNet head, is the more trustworthy TB reading.

## “Is this a chest X-ray?” check

Distance to the chest-film feature distribution (PCA 32 components + residual, DenseNet features), fitted on 3040 films. Threshold = 99.5th percentile of the training films.

- Held-out chest films accepted: **99.2%** (760 films)
- Non-X-ray pictures rejected: **91%** (58 pictures: photos, microscopy, text, noise, gradients)

Closest non-X-ray pictures: skimage:moon:inv (1.47), skimage:clock:inv (1.48), skimage:moon (1.67), skimage:rocket:inv (1.85), gradient8 (1.87)

## Robust fine-tuning and operating points

- [MODEL_EVAL_ROBUST_res.md](MODEL_EVAL_ROBUST_res.md): ResNet, kept (phone photos 0.663 → 0.803).
- [MODEL_EVAL_ROBUST_dense.md](MODEL_EVAL_ROBUST_dense.md): DenseNet, not kept (lost 0.029 on clean TB films).
- [MODEL_CALIBRATION_res.md](MODEL_CALIBRATION_res.md): new ResNet operating points.

## Limits

- Public datasets, mostly digital radiographs. Phone photos are simulated in these tests, not real.
- TB data come from two sites (Shenzhen, Montgomery County). Performance elsewhere can be lower.
- Research tool, not a medical device: results must not guide clinical decisions.
