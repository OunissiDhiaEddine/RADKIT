# Operating points for xrv-resnet50-512-robust.v1.onnx (precision mode)

Generated 2026-12-21 with scripts/model/train/dump_scores.py (Kaggle, radkit-calibrate notebook) and pick_points.py. Data: all 11,701 held-out NIH films (patients never used in fine-tuning) and the 800 Shenzhen + Montgomery films, each scored clean and as a simulated phone photo (degrade.py), with the original ResNet, the fine-tuned ResNet and the DenseNet (one view each, the app's preprocessing). Patients are split in two halves: points are chosen on half A, every number below is measured on half B.

## Why

The app's ResNet points (0.502–0.538, from TorchXRayVision) do not fit the scores these ONNX models give with the app's preprocessing: at those points the original ResNet flags about 1% of NIH films. Precision mode averages the DenseNet and ResNet normalised scores, so the ResNet pulled every finding down: **precision mode found 14% of findings (mean sensitivity) against 74% for fast mode**, and flagged a TB-related finding on 11% of TB films.

## Method

Per finding with NIH labels: Youden's J (maximum sensitivity + specificity) on half A, clean and photo scores pooled. Fracture and Lung Opacity (no NIH label): the point at which the ResNet flags as many films as the DenseNet does at its own point. Lung Lesion and Enlarged Cardiomediastinum: no point (the ResNet was not trained on them), as before. The DenseNet keeps TorchXRayVision's published points (more sensitive, not Youden), so fast mode is tuned to catch more and precision mode to raise fewer false alarms.

## Results (half B, mean over the 14 NIH findings)

| App mode | Clean: sensitivity / specificity | Photo: sensitivity / specificity | Photo AUC |
| --- | --- | --- | --- |
| Fast (DenseNet) | 0.74 / 0.65 | 0.73 / 0.64 | 0.756 |
| Precision before (original ResNet, old points) | 0.14 / 0.99 | 0.11 / 0.99 | – |
| Precision, original ResNet, new points | 0.65 / 0.84 | 0.52 / 0.84 | 0.780 |
| **Precision, fine-tuned ResNet, new points** | **0.65 / 0.83** | **0.62 / 0.82** | **0.807** |

TB sets, any TB-related finding flagged (TB films / normal films): precision before 11% / 0% (clean), 17% / 3% (photo); **fine-tuned ResNet with new points 71% / 33% (clean), 69% / 27% (photo)**; fast mode 86% / 71%, 85% / 57%.

| Finding | Positives (half B) | ResNet photo AUC, original → fine-tuned | Precision, clean: sens / spec | Precision, photo: sens / spec | New point |
| --- | --- | --- | --- | --- | --- |
| Atelectasis | 537 | 0.723 → 0.784 | 0.67 / 0.74 | 0.69 / 0.72 | 0.09180 |
| Consolidation | 224 | 0.738 → 0.778 | 0.59 / 0.81 | 0.66 / 0.78 | 0.05602 |
| Infiltration | 1017 | 0.633 → 0.689 | 0.57 / 0.73 | 0.54 / 0.73 | 0.19187 |
| Pneumothorax | 282 | 0.742 → 0.886 | 0.76 / 0.86 | 0.69 / 0.86 | 0.04380 |
| Edema | 113 | 0.791 → 0.906 | 0.50 / 0.93 | 0.65 / 0.87 | 0.02314 |
| Emphysema | 104 | 0.724 → 0.855 | 0.62 / 0.90 | 0.55 / 0.89 | 0.02918 |
| Fibrosis | 81 | 0.579 → 0.684 | 0.72 / 0.67 | 0.56 / 0.74 | 0.01431 |
| Effusion | 630 | 0.769 → 0.868 | 0.74 / 0.82 | 0.73 / 0.81 | 0.10050 |
| Pneumonia | 65 | 0.686 → 0.717 | 0.31 / 0.89 | 0.40 / 0.81 | 0.02422 |
| Pleural thickening | 161 | 0.699 → 0.781 | 0.71 / 0.76 | 0.61 / 0.79 | 0.02193 |
| Cardiomegaly | 95 | 0.848 → 0.886 | 0.58 / 0.94 | 0.57 / 0.93 | 0.01713 |
| Nodule | 369 | 0.700 → 0.742 | 0.63 / 0.75 | 0.56 / 0.76 | 0.04250 |
| Mass | 288 | 0.759 → 0.815 | 0.73 / 0.80 | 0.70 / 0.79 | 0.04825 |
| Hernia | 11 | 0.815 → 0.975 | 1.00 / 1.00 | 0.73 / 1.00 | 0.01672 (few cases) |

op_threshs (LABELS order): [0.0918, 0.05602, 0.19187, 0.0438, 0.02314, 0.02918, 0.01431, 0.1005, 0.02422, 0.02193, 0.01713, 0.0425, 0.04825, 0.01672, null, 0.03556, 0.02152, null]

Limits: NIH labels are text-mined and noisy; the original ResNet saw NIH in training (its numbers are optimistic); single view (the app's precision mode averages 4 views); simulated, not real, phone photos. Research tool, not a medical device.
