import type { L } from '../content/types';

/**
 * The 18 outputs shared by TorchXRayVision DenseNet-121 "all" and ResNet-50 "res512-all", in model order.
 * `th` is the model's published operating point for that output: the score is
 * rescaled so that the operating point becomes 0.5 (same as xrv's op_norm).
 */
export interface Finding {
  key: string;
  /** DenseNet-121 (224 px) operating point. */
  th: number;
  /** ResNet-50 (512 px) operating point; null where that model has no usable output. */
  thRes: number | null;
  name: L;
  hint: L;
}

const f = (key: string, th: number, fr: string, en: string, hfr: string, hen: string): Finding => ({
  key,
  th,
  thRes: null,
  name: { fr, en },
  hint: { fr: hfr, en: hen }
});

export const FINDINGS: Finding[] = [
  f('Atelectasis', 0.07423, 'Atélectasie', 'Atelectasis',
    'Perte de volume d’un territoire pulmonaire : opacité rétractile, déplacement des scissures ou du médiastin.',
    'Loss of lung volume: collapsing opacity, displaced fissures or mediastinal shift.'),
  f('Consolidation', 0.03829, 'Condensation', 'Consolidation',
    'Comblement alvéolaire : opacité dense, homogène, parfois avec bronchogramme aérique.',
    'Air spaces filled with fluid or cells: dense homogeneous opacity, sometimes with air bronchograms.'),
  f('Infiltration', 0.09815, 'Infiltrat', 'Infiltration',
    'Opacités pulmonaires mal limitées, interstitielles ou alvéolaires.',
    'Ill-defined interstitial or alveolar lung opacities.'),
  f('Pneumothorax', 0.00981, 'Pneumothorax', 'Pneumothorax',
    'Air dans la cavité pleurale : ligne pleurale viscérale visible, sans trame pulmonaire au-delà.',
    'Air in the pleural space: visible visceral pleural line with no lung markings beyond it.'),
  f('Edema', 0.0236, 'Œdème pulmonaire', 'Pulmonary oedema',
    'Redistribution vasculaire, lignes de Kerley, opacités péri-hilaires « en ailes de papillon ».',
    'Vascular redistribution, Kerley lines, perihilar “bat-wing” opacities.'),
  f('Emphysema', 0.00225, 'Emphysème', 'Emphysema',
    'Distension thoracique : hyperclarté, coupoles aplaties, raréfaction de la trame.',
    'Hyperinflation: increased lucency, flattened diaphragm, reduced lung markings.'),
  f('Fibrosis', 0.01006, 'Fibrose', 'Fibrosis',
    'Opacités réticulaires rétractiles, souvent périphériques et basales.',
    'Reticular, volume-losing opacities, often peripheral and basal.'),
  f('Effusion', 0.10325, 'Épanchement pleural', 'Pleural effusion',
    'Liquide pleural : comblement du cul-de-sac costodiaphragmatique, ménisque.',
    'Pleural fluid: blunted costophrenic angle, meniscus sign.'),
  f('Pneumonia', 0.05681, 'Pneumopathie', 'Pneumonia',
    'Opacité d’allure infectieuse (condensation ou infiltrat).',
    'Opacity suggesting infection (consolidation or infiltrate).'),
  f('Pleural_Thickening', 0.02679, 'Épaississement pleural', 'Pleural thickening',
    'Épaississement de la plèvre, séquellaire ou tumoral, parfois calcifié.',
    'Thickened pleura, post-inflammatory or tumoural, sometimes calcified.'),
  f('Cardiomegaly', 0.05032, 'Cardiomégalie', 'Cardiomegaly',
    'Silhouette cardiaque élargie : index cardiothoracique > 0,5 sur un cliché de face en PA.',
    'Enlarged cardiac silhouette: cardiothoracic ratio > 0.5 on a PA view.'),
  f('Nodule', 0.02399, 'Nodule', 'Nodule',
    'Opacité arrondie de 3 cm ou moins.',
    'Round opacity 3 cm or smaller.'),
  f('Mass', 0.0194, 'Masse', 'Mass',
    'Opacité de plus de 3 cm.',
    'Opacity larger than 3 cm.'),
  f('Hernia', 0.04289, 'Hernie (hiatale)', 'Hernia (hiatal)',
    'Le plus souvent hernie hiatale : clarté ou niveau hydro-aérique rétrocardiaque.',
    'Most often a hiatal hernia: retrocardiac lucency or air-fluid level.'),
  f('Lung Lesion', 0.05337, 'Lésion pulmonaire', 'Lung lesion',
    'Lésion focale du parenchyme (nodule, masse, cavité…).',
    'Focal parenchymal lesion (nodule, mass, cavity…).'),
  f('Fracture', 0.03598, 'Fracture', 'Fracture',
    'Fracture osseuse visible sur le thorax (côtes, clavicule…).',
    'Bone fracture visible on the chest film (ribs, clavicle…).'),
  f('Lung Opacity', 0.20205, 'Opacité pulmonaire', 'Lung opacity',
    'Toute zone anormalement dense du poumon.',
    'Any abnormally dense area of the lung.'),
  f('Enlarged Cardiomediastinum', 0.05015, 'Élargissement cardiomédiastinal', 'Enlarged cardiomediastinum',
    'Silhouette cardiomédiastinale élargie (médiastin, aorte, cœur).',
    'Widened cardiomediastinal silhouette (mediastinum, aorta, heart).')
];

/** Operating points of the fine-tuned ResNet, set on held-out NIH films (clean + phone-photo-like) at the best
 *  balance of found vs cleared (Youden), measured on other patients: docs/MODEL_CALIBRATION_res.md. The original
 *  TorchXRayVision points (~0.5) did not fit this pipeline and made precision mode miss most findings. Fracture
 *  and Lung Opacity have no NIH label: their points match the DenseNet's flag rate. */
const RES_TH = [0.0918, 0.05602, 0.19187, 0.0438, 0.02314, 0.02918, 0.01431, 0.1005, 0.02422, 0.02193, 0.01713, 0.0425, 0.04825, 0.01672, null, 0.03556, 0.02152, null];
FINDINGS.forEach((fd, i) => (fd.thRes = RES_TH[i]));

/** Rescales a raw sigmoid score so that the operating point maps to 0.5 (xrv op_norm). */
export function opNorm(p: number, th: number) {
  return p < th ? p / (th * 2) : 1 - (1 - p) / ((1 - th) * 2);
}

export type Level = 'high' | 'borderline' | 'low';

/** Bands on the normalised score. 0.5 is the model's operating point. */
export function levelOf(score: number): Level {
  if (score >= 0.6) return 'high';
  if (score >= 0.5) return 'borderline';
  return 'low';
}

/** Findings that are also seen in pulmonary tuberculosis, among many other causes. */
export const TB_RELATED = new Set(['Consolidation', 'Infiltration', 'Fibrosis', 'Lung Opacity', 'Nodule', 'Lung Lesion', 'Effusion', 'Pneumonia']);
