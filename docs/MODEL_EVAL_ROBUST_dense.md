# Robust fine-tuning: xrv-densenet121

Generated 2026-12-21 by train_robust.py on Tesla T4.

Train: 100419 NIH films (35% clean, the rest simulated phone photos, distilled from the original model, NIH labels weight 0.3). Validation: 11701 NIH films from held-out patients. External: 800 Shenzhen + Montgomery films (abnormal vs normal; score = highest of the lung findings the model was trained on: Atelectasis, Consolidation, Infiltration, Pneumothorax, Edema, Emphysema, Fibrosis, Effusion, Pneumonia, Pleural_Thickening, Nodule, Mass, Lung Lesion, Lung Opacity).

| Model | NIH clean AUC | NIH photo AUC | TB-sets clean AUC | TB-sets photo AUC |
| --- | --- | --- | --- | --- |
| original | 0.769 | 0.717 | 0.794 | 0.672 |
| epoch 1 | 0.778 | 0.764 | 0.763 | 0.691 |
| epoch 2 | 0.782 | 0.771 | 0.766 | 0.706 |
| epoch 3 | 0.784 | 0.773 | 0.766 | 0.714 |
| epoch 4 | 0.784 | 0.773 | 0.765 | 0.711 |

NIH numbers are optimistic (the original model saw NIH in training); compare rows, not absolute values.

**Not kept**: no epoch improved photo robustness without losing accuracy on clean films.
