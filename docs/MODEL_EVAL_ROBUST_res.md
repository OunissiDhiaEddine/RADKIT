# Robust fine-tuning: xrv-resnet50-512

Generated 2026-12-21 by train_robust.py on Tesla T4.

Train: 100419 NIH films (35% clean, the rest simulated phone photos, distilled from the original model, NIH labels weight 0.3). Validation: 11701 NIH films from held-out patients. External: 800 Shenzhen + Montgomery films (abnormal vs normal; score = highest of the lung findings the model was trained on: Atelectasis, Consolidation, Infiltration, Pneumothorax, Edema, Emphysema, Fibrosis, Effusion, Pneumonia, Pleural_Thickening, Nodule, Mass, Lung Opacity).

| Model | NIH clean AUC | NIH photo AUC | TB-sets clean AUC | TB-sets photo AUC |
| --- | --- | --- | --- | --- |
| original | 0.831 | 0.663 | 0.734 | 0.609 |
| epoch 1 | 0.831 | 0.786 | 0.720 | 0.674 |
| epoch 2 | 0.833 | 0.800 | 0.735 | 0.685 |
| epoch 3 | 0.834 | 0.802 | 0.735 | 0.686 |
| epoch 4 | 0.834 | 0.803 | 0.737 | 0.687 |

NIH numbers are optimistic (the original model saw NIH in training); compare rows, not absolute values.

**Kept**: best epoch improves photo AUC by +0.140 with clean AUC +0.003. Exported to public/models/xrv-resnet50-512-robust.v1.onnx. Its operating points: [MODEL_CALIBRATION_res.md](MODEL_CALIBRATION_res.md).
