# Frontal chest film check (cxr-view.v1)

Generated 2026-12-22 on Kaggle (`radkit-view`, `scripts/model/train/fit_view.py`). It replaces the distance check `cxr-gate.v1`. That check had been fitted on clean NIH, Shenzhen and Montgomery films only, so it rejected real frontal chest films from other hospitals and phone photos of films.

Logistic regression on the DenseNet features the app already computes. The two classes are:
- **Frontal chest films:** NIH 5000, Shenzhen 662, Montgomery 138, CheXpert frontal 3000.
- **Everything else:** other radiographs (MURA elbow, finger, forearm, hand, humerus, shoulder and wrist, 700 each; CheXpert lateral 2500) and non-X-ray pictures (1500 Intel scene photos, 58 synthetic and scikit-image pictures).

Every image is used three ways: clean, as a simulated phone photo, and loosely framed. 80 % of each source is used for fitting and 20 % is held out.

The app uses this probability as follows:
- **≥ 0.5:** no message.
- **0.15 to 0.5:** results shown with a caution note.
- **< 0.15:** results hidden, with "Show anyway".

Kaggle picked cutoffs of 0.979 and 0.467. They were lowered because chest films from a new hospital land between 0.5 and 0.98, while held-out non-chest images almost never do (0–0.8 % above 0.467).

## Held-out images (Kaggle cutoffs 0.979 / 0.467)

| Source | Kind | Images | No message (clean / photo / loose) | Hidden (clean / photo / loose) |
| --- | --- | --- | --- | --- |
| NIH | chest | 993 | 98.8 / 96.7 / 96.5 % | 0.2 / 0.4 / 0.5 % |
| Shenzhen | chest | 126 | 97.6 / 99.2 / 96.8 % | 0 / 0 / 0 % |
| Montgomery | chest | 25 | 100 / 96.0 / 96.0 % | 0 / 0 / 0 % |
| CheXpert frontal | chest | 593 | 97.6 / 95.4 / 95.6 % | 0.3 / 0.2 / 0.3 % |
| CheXpert lateral | other | 505 | 0 / 0 / 0 % | 99.6 / 99.6 / 99.4 % |
| Scene photos | other | 282 | 0 / 0 / 0 % | 100 / 99.6 / 99.6 % |
| Synthetic | other | 14 | 7.1 / 7.1 / 7.1 % | 92.9 / 92.9 / 92.9 % |
| MURA, 7 regions | other | 131 each | 0 % | 99.2–100 % |

**New hospital:** with a check fitted without any CheXpert frontal film, 74.5 % (clean), 73.4 % (photo) and 77.2 % (loose) of CheXpert frontal films scored ≥ 0.979.

**RADKIT reference radiographs** (dense v2, app view):
- chest PA scores 1.000.
- The 19 others score ≤ 0.004: ankle, knee, hand, wrist, elbow, foot, thumb, shoulder Y, cervical spine, odontoid, sinus (Blondeau) and lateral chest.
- 30 simulated phone photos of the chest PA score 0.9975 to 1.000.
