import { t } from '../content/t';
import type { TimingRow } from './types';

/** Bolus timing guide, from the earliest phase to the latest. */
export const timingRows: TimingRow[] = [
  {
    id: 'pulmonary',
    when: t('120 UH + 5 s', '120 HU + 5 s'),
    name: t('Artères pulmonaires', 'Pulmonary arteries'),
    shows: t('Embolie pulmonaire.', 'Pulmonary embolism.'),
    how: t('Suivi de bolus dans le tronc de l’artère pulmonaire, départ 5 s après le seuil. Débit de 4 à 5 mL/s.', 'Bolus tracking in the main pulmonary artery, start 5 s after the threshold. Flow of 4 to 5 mL/s.'),
    sources: ['utsw', 'dartmouth']
  },
  {
    id: 'coronary',
    when: t('Suivi de bolus', 'Bolus tracking'),
    name: t('Coronaires', 'Coronary arteries'),
    shows: t('Lumière des coronaires, sténoses.', 'Coronary lumen, stenoses.'),
    how: t(
      'Seuil de 100 à 150 UH, ou bolus test de 10 à 20 mL. Jamais de délai fixe : un faible débit cardiaque retarde le contraste.',
      'Threshold of 100 to 150 HU, or a test bolus of 10 to 20 mL. Never a fixed delay: low cardiac output delays the contrast.'
    ),
    sources: ['cardiac']
  },
  {
    id: 'neck-arteries',
    when: t('120 UH dans l’aorte', '120 HU in the aorta'),
    name: t('Artères du cou et du cerveau', 'Neck and brain arteries'),
    shows: t('Occlusion, sténose, anévrisme.', 'Occlusion, stenosis, aneurysm.'),
    how: t('Suivi de bolus dans l’aorte descendante, au sommet de la crosse. Débit de 4 mL/s, puis sérum.', 'Bolus tracking in the descending aorta, at the top of the arch. Flow of 4 mL/s, then saline.'),
    sources: ['utsw']
  },
  {
    id: 'aorta',
    when: t('100–150 UH + 8 s', '100–150 HU + 8 s'),
    name: t('Aorte et artères des membres', 'Aorta and limb arteries'),
    shows: t('Dissection, anévrisme, saignement, artériopathie.', 'Dissection, aneurysm, bleeding, arterial disease.'),
    how: t(
      'Suivi de bolus dans l’aorte, au début de la zone étudiée. Seuil et délai varient selon les centres. Débit de 4 à 5 mL/s.',
      'Bolus tracking in the aorta, at the start of the region studied. Threshold and delay vary between centres. Flow of 4 to 5 mL/s.'
    ),
    sources: ['utsw', 'dartmouth']
  },
  {
    id: 'late-arterial',
    when: t('40 s', '40 s'),
    name: t('Artériel tardif (foie)', 'Late arterial (liver)'),
    shows: t('Lésions hypervascularisées : CHC.', 'Hypervascular lesions: HCC.'),
    how: t('Suivi de bolus de préférence. À défaut, délai fixe de 40 s. Débit de 3 mL/s au minimum.', 'Bolus tracking preferred. Otherwise a fixed 40 s delay. Flow of at least 3 mL/s.'),
    sources: ['aapmLiver', 'dartmouth']
  },
  {
    id: 'pancreatic',
    when: t('100 UH + 20 s', '100 HU + 20 s'),
    name: t('Pancréatique', 'Pancreatic'),
    shows: t('Tumeur du pancréas, peu rehaussée par rapport à la glande.', 'Pancreatic tumour, which enhances less than the gland.'),
    how: t('Suivi de bolus dans l’aorte au-dessus du tronc cœliaque, départ 20 s après 100 UH. Débit de 4 à 5 mL/s.', 'Bolus tracking in the aorta above the coeliac trunk, start 20 s after 100 HU. Flow of 4 to 5 mL/s.'),
    sources: ['dartmouth', 'utsw']
  },
  {
    id: 'chest-venous',
    when: t('80 UH + 40 s', '80 HU + 40 s'),
    name: t('Thorax veineux', 'Chest, venous'),
    shows: t('Médiastin, ganglions, plèvre.', 'Mediastinum, lymph nodes, pleura.'),
    how: t('Suivi de bolus dans l’aorte descendante au niveau du diaphragme, départ 40 s après 80 UH.', 'Bolus tracking in the descending aorta at the level of the diaphragm, start 40 s after 80 HU.'),
    sources: ['utsw']
  },
  {
    id: 'enteric',
    when: t('45–50 s', '45–50 s'),
    name: t('Entérique', 'Enteric'),
    shows: t('Paroi de l’intestin grêle : maladie de Crohn.', 'Small bowel wall: Crohn’s disease.'),
    how: t('Délai fixe, débit de 4 mL/s, après la préparation orale neutre.', 'Fixed delay, flow of 4 mL/s, after neutral oral preparation.'),
    sources: ['dartmouth', 'utsw']
  },
  {
    id: 'brain',
    when: t('60 s à 4 min', '60 s to 4 min'),
    name: t('Cerveau et orbites', 'Brain and orbits'),
    shows: t('Tumeur, métastases, abcès.', 'Tumour, metastases, abscess.'),
    how: t('60 s avec un débit de 3 mL/s, ou 4 min avec un débit de 1 mL/s.', '60 s with a flow of 3 mL/s, or 4 min with a flow of 1 mL/s.'),
    sources: ['utsw', 'aapmHead']
  },
  {
    id: 'portal',
    when: t('70 s', '70 s'),
    name: t('Portal', 'Portal venous'),
    shows: t('Le temps de base de l’abdomen : foie, organes, tube digestif, métastases.', 'The standard abdominal phase: liver, organs, bowel, metastases.'),
    how: t('Délai fixe de 60 à 70 s, débit de 3 mL/s.', 'Fixed delay of 60 to 70 s, flow of 3 mL/s.'),
    sources: ['dartmouth', 'aapmAbdomen', 'aapmLiver']
  },
  {
    id: 'nephrographic',
    when: t('100 s', '100 s'),
    name: t('Néphrographique', 'Nephrographic'),
    shows: t('Rein rehaussé de façon homogène : masse rénale.', 'Evenly enhanced kidney: renal mass.'),
    how: t('Délai fixe, débit de 4 mL/s.', 'Fixed delay, flow of 4 mL/s.'),
    sources: ['dartmouth', 'utsw']
  },
  {
    id: 'neck-split',
    when: t('110 s', '110 s'),
    name: t('Cou, double bolus', 'Neck, split bolus'),
    shows: t('Muqueuses et vaisseaux du cou sur un seul passage.', 'Mucosa and vessels of the neck in a single scan.'),
    how: t('75 mL, pause de 60 s, 25 mL puis sérum, à 3 mL/s. Départ 110 s après le début de la première injection.', '75 mL, 60 s pause, 25 mL then saline, at 3 mL/s. Start 110 s after the beginning of the first injection.'),
    sources: ['utsw']
  },
  {
    id: 'venous',
    when: t('120 s', '120 s'),
    name: t('Veines du pelvis et des jambes', 'Pelvic and leg veins'),
    shows: t('Thrombose, compression veineuse.', 'Thrombosis, venous compression.'),
    how: t('Délai fixe, 100 mL à 4 à 5 mL/s.', 'Fixed delay, 100 mL at 4 to 5 mL/s.'),
    sources: ['dartmouth', 'utsw']
  },
  {
    id: 'stent-delayed',
    when: t('120 s', '120 s'),
    name: t('Tardif d’endoprothèse', 'Stent graft, delayed'),
    shows: t('Endofuite de remplissage lent.', 'Slow-filling endoleak.'),
    how: t('Second passage limité à l’endoprothèse.', 'Second scan limited to the stent graft.'),
    sources: ['dartmouth']
  },
  {
    id: 'liver-delayed',
    when: t('4–5 min', '4–5 min'),
    name: t('Tardif du foie', 'Liver, delayed'),
    shows: t('Lavage (wash-out) et capsule du CHC.', 'Washout and capsule of HCC.'),
    how: t('Indispensable dans la cirrhose, limité au foie.', 'Required in cirrhosis, limited to the liver.'),
    sources: ['aapmLiver']
  },
  {
    id: 'renal-delayed',
    when: t('7 min', '7 min'),
    name: t('Tardif du rein', 'Kidney, delayed'),
    shows: t('Masse rénale et cavités.', 'Renal mass and collecting system.'),
    how: t('Limité aux reins.', 'Limited to the kidneys.'),
    sources: ['dartmouth']
  },
  {
    id: 'excretory',
    when: t('10 min', '10 min'),
    name: t('Excréteur', 'Excretory'),
    shows: t('Bassinets, uretères et vessie opacifiés.', 'Opacified renal pelvis, ureters and bladder.'),
    how: t('Faites tourner le patient sur lui-même juste avant.', 'Roll the patient over just before.'),
    sources: ['dartmouth', 'utsw']
  },
  {
    id: 'bile-delayed',
    when: t('10 min', '10 min'),
    name: t('Tardif des voies biliaires', 'Bile ducts, delayed'),
    shows: t('Cholangiocarcinome, qui se rehausse tardivement.', 'Cholangiocarcinoma, which enhances late.'),
    how: t('Limité à l’abdomen supérieur.', 'Limited to the upper abdomen.'),
    sources: ['dartmouth']
  },
  {
    id: 'adrenal-delayed',
    when: t('15 min', '15 min'),
    name: t('Tardif des surrénales', 'Adrenals, delayed'),
    shows: t('Calcul du wash-out d’un nodule.', 'Washout calculation of a nodule.'),
    how: t('Même machine et mêmes paramètres que les autres phases.', 'Same scanner and same settings as the other phases.'),
    sources: ['utsw', 'dartmouth']
  }
];

export const timingById = Object.fromEntries(timingRows.map((r) => [r.id, r])) as Record<string, TimingRow>;
