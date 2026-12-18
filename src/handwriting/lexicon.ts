import type { L, PartId } from '../content/types';
import { t } from '../content/t';

/**
 * Vocabulary used to read an exam request. Terms are written already normalised
 * (lower case, no accents, punctuation turned into spaces) — see normalize() in match.ts.
 */

/** Finer than PartId: the request may name the scaphoid, the patella, the sinuses… */
export type Anatomy =
  | 'chest'
  | 'abdomen'
  | 'shoulder'
  | 'clavicle'
  | 'elbow'
  | 'forearm'
  | 'wrist'
  | 'scaphoid'
  | 'hand'
  | 'finger'
  | 'pelvis'
  | 'hip'
  | 'knee'
  | 'patella'
  | 'ankle'
  | 'foot'
  | 'calcaneus'
  | 'cspine'
  | 'lspine'
  | 'skull'
  | 'sinus';

export const anatomyPart: Record<Anatomy, PartId> = {
  chest: 'chest',
  abdomen: 'abdomen',
  shoulder: 'shoulder',
  clavicle: 'shoulder',
  elbow: 'elbow',
  forearm: 'forearm',
  wrist: 'wrist',
  scaphoid: 'wrist',
  hand: 'hand',
  finger: 'hand',
  pelvis: 'hip',
  hip: 'hip',
  knee: 'knee',
  patella: 'knee',
  ankle: 'ankle',
  foot: 'foot',
  calcaneus: 'foot',
  cspine: 'cspine',
  lspine: 'lspine',
  skull: 'skull',
  sinus: 'skull'
};

/** Words that name a body part. `exact` terms are abbreviations: never fuzzy-matched. */
export const anatomyTerms: { term: string; a: Anatomy; exact?: boolean; plural?: boolean }[] = [
  // Chest
  { term: 'thorax', a: 'chest' },
  { term: 'thoracique', a: 'chest' },
  { term: 'telethorax', a: 'chest' },
  { term: 'poumon', a: 'chest' },
  { term: 'poumons', a: 'chest' },
  { term: 'pulmonaire', a: 'chest' },
  { term: 'radio pulmonaire', a: 'chest' },
  { term: 'cliche pulmonaire', a: 'chest' },
  { term: 'chest', a: 'chest' },
  { term: 'lungs', a: 'chest' },
  { term: 'cxr', a: 'chest', exact: true },
  { term: 'rp', a: 'chest', exact: true },
  { term: 'thx', a: 'chest', exact: true },
  // Abdomen
  { term: 'asp', a: 'abdomen' },
  { term: 'ausp', a: 'abdomen', exact: true },
  { term: 'kub', a: 'abdomen', exact: true },
  { term: 'abdomen', a: 'abdomen' },
  { term: 'abdominal', a: 'abdomen' },
  { term: 'abdominale', a: 'abdomen' },
  { term: 'abdomen sans preparation', a: 'abdomen' },
  { term: 'arbre urinaire', a: 'abdomen' },
  // Shoulder girdle
  { term: 'epaule', a: 'shoulder' },
  { term: 'epaules', a: 'shoulder', plural: true },
  { term: 'shoulder', a: 'shoulder' },
  { term: 'shoulders', a: 'shoulder', plural: true },
  { term: 'clavicule', a: 'clavicle' },
  { term: 'clavicules', a: 'clavicle', plural: true },
  { term: 'clavicle', a: 'clavicle' },
  // Upper limb
  { term: 'coude', a: 'elbow' },
  { term: 'coudes', a: 'elbow', plural: true },
  { term: 'elbow', a: 'elbow' },
  { term: 'avant bras', a: 'forearm' },
  { term: 'avantbras', a: 'forearm' },
  { term: 'forearm', a: 'forearm' },
  { term: 'poignet', a: 'wrist' },
  { term: 'poignets', a: 'wrist', plural: true },
  { term: 'wrist', a: 'wrist' },
  { term: 'wrists', a: 'wrist', plural: true },
  { term: 'carpe', a: 'wrist' },
  { term: 'scaphoide', a: 'scaphoid' },
  { term: 'scaphoid', a: 'scaphoid' },
  { term: 'main', a: 'hand' },
  { term: 'mains', a: 'hand', plural: true },
  { term: 'hand', a: 'hand' },
  { term: 'hands', a: 'hand', plural: true },
  { term: 'doigt', a: 'finger' },
  { term: 'doigts', a: 'finger' },
  { term: 'pouce', a: 'finger' },
  { term: 'finger', a: 'finger' },
  { term: 'fingers', a: 'finger' },
  { term: 'thumb', a: 'finger' },
  // Pelvis and hip
  { term: 'bassin', a: 'pelvis' },
  { term: 'pelvis', a: 'pelvis' },
  { term: 'hanche', a: 'hip' },
  { term: 'hanches', a: 'hip', plural: true },
  { term: 'hip', a: 'hip' },
  { term: 'hips', a: 'hip', plural: true },
  { term: 'col femoral', a: 'hip' },
  { term: 'coxo femorale', a: 'hip' },
  // Knee
  { term: 'genou', a: 'knee' },
  { term: 'genoux', a: 'knee', plural: true },
  { term: 'knee', a: 'knee' },
  { term: 'knees', a: 'knee', plural: true },
  { term: 'rotule', a: 'patella' },
  { term: 'rotules', a: 'patella', plural: true },
  { term: 'patella', a: 'patella' },
  // Ankle and foot
  { term: 'cheville', a: 'ankle' },
  { term: 'chevilles', a: 'ankle', plural: true },
  { term: 'ankle', a: 'ankle' },
  { term: 'ankles', a: 'ankle', plural: true },
  { term: 'pied', a: 'foot' },
  { term: 'pieds', a: 'foot', plural: true },
  { term: 'foot', a: 'foot' },
  { term: 'feet', a: 'foot', plural: true },
  { term: 'avant pied', a: 'foot' },
  { term: 'orteil', a: 'foot' },
  { term: 'orteils', a: 'foot' },
  { term: 'hallux', a: 'foot' },
  { term: 'calcaneum', a: 'calcaneus' },
  { term: 'calcaneus', a: 'calcaneus' },
  { term: 'talon', a: 'calcaneus' },
  { term: 'heel', a: 'calcaneus' },
  // Spine
  { term: 'rachis cervical', a: 'cspine' },
  { term: 'colonne cervicale', a: 'cspine' },
  { term: 'cervical', a: 'cspine' },
  { term: 'cervicale', a: 'cspine' },
  { term: 'cervicales', a: 'cspine' },
  { term: 'c spine', a: 'cspine' },
  { term: 'cervical spine', a: 'cspine' },
  { term: 'rc', a: 'cspine', exact: true },
  { term: 'rachis lombaire', a: 'lspine' },
  { term: 'colonne lombaire', a: 'lspine' },
  { term: 'lombaire', a: 'lspine' },
  { term: 'lombaires', a: 'lspine' },
  { term: 'lombo sacre', a: 'lspine' },
  { term: 'lombosacre', a: 'lspine' },
  { term: 'lumbar', a: 'lspine' },
  { term: 'lumbar spine', a: 'lspine' },
  { term: 'l spine', a: 'lspine' },
  { term: 'rl', a: 'lspine', exact: true },
  // Head
  { term: 'crane', a: 'skull' },
  { term: 'skull', a: 'skull' },
  { term: 'sinus', a: 'sinus' },
  { term: 'sinuses', a: 'sinus' },
  { term: 'massif facial', a: 'sinus' },
  { term: 'sinus de la face', a: 'sinus' }
];

/** Requested views, written as words or as the usual abbreviations. */
export type View = 'front' | 'lateral' | 'oblique' | 'axial';

export const viewTerms: { term: string; v: View[]; exact?: boolean; letter?: boolean }[] = [
  { term: 'face', v: ['front'] },
  { term: 'de face', v: ['front'] },
  { term: 'frontal', v: ['front'] },
  { term: 'frontale', v: ['front'] },
  { term: 'ap', v: ['front'], exact: true },
  { term: 'pa', v: ['front'], exact: true },
  { term: 'profil', v: ['lateral'] },
  { term: 'profils', v: ['lateral'] },
  { term: 'prof', v: ['lateral'], exact: true },
  { term: 'lateral', v: ['lateral'] },
  { term: 'laterale', v: ['lateral'] },
  { term: 'lat', v: ['lateral'], exact: true },
  { term: 'oblique', v: ['oblique'] },
  { term: 'obliques', v: ['oblique'] },
  { term: 'obl', v: ['oblique'], exact: true },
  { term: '3/4', v: ['oblique'], exact: true },
  { term: 'trois quarts', v: ['oblique'] },
  { term: 'axial', v: ['axial'] },
  { term: 'axiale', v: ['axial'] },
  { term: 'dorso plantaire', v: ['front'] },
  { term: 'dp', v: ['front'], exact: true },
  // "F+P", "AP/Lat"… are split on "+" and "/", so each side is read on its own.
  { term: 'fp', v: ['front', 'lateral'], exact: true },
  { term: 'face et profil', v: ['front', 'lateral'] },
  // Single letters only count next to "+", "/" or a body part (handled in match.ts).
  { term: 'f', v: ['front'], exact: true, letter: true },
  { term: 'p', v: ['lateral'], exact: true, letter: true }
];

/** Named projections (eponyms and technique names) that point straight at one incidence. */
export const namedTerms: { term: string; a: Anatomy; id: string; exact?: boolean }[] = [
  { term: 'blondeau', a: 'sinus', id: 'sinus-blondeau' },
  { term: 'incidence de blondeau', a: 'sinus', id: 'sinus-blondeau' },
  { term: 'waters', a: 'sinus', id: 'sinus-blondeau' },
  { term: 'nez menton plaque', a: 'sinus', id: 'sinus-blondeau' },
  { term: 'occipitomental', a: 'sinus', id: 'sinus-blondeau' },
  { term: 'hirtz', a: 'skull', id: 'skull-hirtz' },
  { term: 'submentovertex', a: 'skull', id: 'skull-hirtz' },
  { term: 'smv', a: 'skull', id: 'skull-hirtz', exact: true },
  { term: 'caldwell', a: 'skull', id: 'skull-pa' },
  { term: 'selle turcique', a: 'skull', id: 'skull-lat' },
  { term: 'lamy', a: 'shoulder', id: 'shoulder-y' },
  { term: 'profil de lamy', a: 'shoulder', id: 'shoulder-y' },
  { term: 'profil omoplate', a: 'shoulder', id: 'shoulder-y' },
  { term: 'profil d omoplate', a: 'shoulder', id: 'shoulder-y' },
  { term: 'scapular y', a: 'shoulder', id: 'shoulder-y' },
  { term: 'y view', a: 'shoulder', id: 'shoulder-y' },
  { term: 'neer', a: 'shoulder', id: 'shoulder-y' },
  { term: 'outlet', a: 'shoulder', id: 'shoulder-y' },
  { term: 'grashey', a: 'shoulder', id: 'shoulder-ap' },
  { term: 'schuss', a: 'knee', id: 'knee-schuss' },
  { term: 'en schuss', a: 'knee', id: 'knee-schuss' },
  { term: 'rosenberg', a: 'knee', id: 'knee-schuss' },
  { term: 'dfp', a: 'knee', id: 'knee-skyline', exact: true },
  { term: 'defile', a: 'knee', id: 'knee-skyline' },
  { term: 'defile femoro patellaire', a: 'knee', id: 'knee-skyline' },
  { term: 'defile femoropatellaire', a: 'knee', id: 'knee-skyline' },
  { term: 'merchant', a: 'knee', id: 'knee-skyline' },
  { term: 'skyline', a: 'knee', id: 'knee-skyline' },
  { term: 'sunrise', a: 'knee', id: 'knee-skyline' },
  { term: 'lequesne', a: 'hip', id: 'hip-lequesne' },
  { term: 'faux profil', a: 'hip', id: 'hip-lequesne' },
  { term: 'faux profil de lequesne', a: 'hip', id: 'hip-lequesne' },
  { term: 'false profile', a: 'hip', id: 'hip-lequesne' },
  { term: 'lauenstein', a: 'hip', id: 'hip-lauenstein' },
  { term: 'frog leg', a: 'hip', id: 'hip-lauenstein' },
  { term: 'grenouille', a: 'hip', id: 'hip-lauenstein' },
  { term: 'bouche ouverte', a: 'cspine', id: 'cspine-odontoid' },
  { term: 'open mouth', a: 'cspine', id: 'cspine-odontoid' },
  { term: 'odontoide', a: 'cspine', id: 'cspine-odontoid' },
  { term: 'odontoid', a: 'cspine', id: 'cspine-odontoid' },
  { term: 'c1 c2', a: 'cspine', id: 'cspine-odontoid', exact: true },
  { term: 'c1c2', a: 'cspine', id: 'cspine-odontoid', exact: true },
  { term: 'c1/c2', a: 'cspine', id: 'cspine-odontoid', exact: true },
  { term: 'retro tibial', a: 'calcaneus', id: 'calcaneus-axial' },
  { term: 'retrotibial', a: 'calcaneus', id: 'calcaneus-axial' },
  { term: 'harris', a: 'calcaneus', id: 'calcaneus-axial' },
  { term: 'mortaise', a: 'ankle', id: 'ankle-ap' },
  { term: 'mortise', a: 'ankle', id: 'ankle-ap' },
  { term: 'stecher', a: 'scaphoid', id: 'wrist-scaphoid' },
  { term: 'schneck', a: 'scaphoid', id: 'wrist-scaphoid' },
  { term: 'serie scaphoide', a: 'scaphoid', id: 'wrist-scaphoid' },
  { term: 'age osseux', a: 'hand', id: 'hand-pa' },
  { term: 'bone age', a: 'hand', id: 'hand-pa' }
];

/** Modifiers that change which incidence fits (chest at the bedside, erect abdomen…). */
export type Modifier = 'bedside' | 'erect' | 'supine' | 'weightBearing' | 'rotation';

export const modifierTerms: { term: string; m: Modifier; exact?: boolean }[] = [
  { term: 'au lit', m: 'bedside' },
  { term: 'lit', m: 'bedside', exact: true },
  { term: 'mobile', m: 'bedside' },
  { term: 'portable', m: 'bedside' },
  { term: 'reanimation', m: 'bedside' },
  { term: 'rea', m: 'bedside', exact: true },
  { term: 'semi assis', m: 'bedside' },
  { term: 'bedside', m: 'bedside' },
  { term: 'icu', m: 'bedside', exact: true },
  { term: 'debout', m: 'erect' },
  { term: 'erect', m: 'erect' },
  { term: 'upright', m: 'erect' },
  { term: 'standing', m: 'erect' },
  { term: 'couche', m: 'supine' },
  { term: 'decubitus', m: 'supine' },
  { term: 'supine', m: 'supine' },
  { term: 'en charge', m: 'weightBearing' },
  { term: 'weight bearing', m: 'weightBearing' },
  { term: 'mise en charge', m: 'weightBearing' },
  { term: 'rotation interne', m: 'rotation' },
  { term: 'rotation externe', m: 'rotation' },
  { term: 'ri re', m: 'rotation', exact: true },
  { term: 'ri', m: 'rotation', exact: true },
  { term: 'internal rotation', m: 'rotation' },
  { term: 'external rotation', m: 'rotation' }
];

export type Side = 'right' | 'left' | 'both';

export const sideTerms: { term: string; s: Side; exact?: boolean; letter?: boolean }[] = [
  { term: 'droit', s: 'right' },
  { term: 'droite', s: 'right' },
  { term: 'droits', s: 'right' },
  { term: 'dt', s: 'right', exact: true },
  { term: 'dte', s: 'right', exact: true },
  { term: 'right', s: 'right' },
  { term: 'rt', s: 'right', exact: true },
  { term: 'gauche', s: 'left' },
  { term: 'gauches', s: 'left' },
  { term: 'gche', s: 'left', exact: true },
  { term: 'left', s: 'left' },
  { term: 'lt', s: 'left', exact: true },
  { term: 'bilateral', s: 'both' },
  { term: 'bilaterale', s: 'both' },
  { term: 'bilaterales', s: 'both' },
  { term: 'bilateraux', s: 'both' },
  { term: 'bilat', s: 'both', exact: true },
  { term: 'comparatif', s: 'both' },
  { term: 'comparative', s: 'both' },
  { term: 'comparatives', s: 'both' },
  { term: 'des deux cotes', s: 'both' },
  { term: 'both', s: 'both' },
  // Single letters are only read right next to a body part (handled in match.ts).
  { term: 'd', s: 'right', exact: true, letter: true },
  { term: 'g', s: 'left', exact: true, letter: true },
  { term: '6', s: 'left', exact: true, letter: true },
  { term: 'r', s: 'right', exact: true, letter: true },
  { term: 'l', s: 'left', exact: true, letter: true }
];

/** Body parts RADKIT does not cover yet: say so instead of guessing a neighbour. */
export const notCoveredTerms: { term: string; label: L; exact?: boolean }[] = [
  { term: 'rachis dorsal', label: t('Rachis dorsal', 'Thoracic spine') },
  { term: 'colonne dorsale', label: t('Rachis dorsal', 'Thoracic spine') },
  { term: 'rd', label: t('Rachis dorsal', 'Thoracic spine'), exact: true },
  { term: 'thoracic spine', label: t('Rachis dorsal', 'Thoracic spine') },
  { term: 'femur', label: t('Fémur', 'Femur') },
  { term: 'cuisse', label: t('Fémur', 'Femur') },
  { term: 'jambe', label: t('Jambe', 'Tibia and fibula') },
  { term: 'tibia', label: t('Jambe', 'Tibia and fibula') },
  { term: 'humerus', label: t('Humérus', 'Humerus') },
  { term: 'bras', label: t('Humérus', 'Humerus'), exact: true },
  { term: 'gril costal', label: t('Gril costal', 'Ribs') },
  { term: 'grill costal', label: t('Gril costal', 'Ribs') },
  { term: 'ribs', label: t('Gril costal', 'Ribs') },
  { term: 'sternum', label: t('Sternum', 'Sternum') },
  { term: 'sacrum', label: t('Sacrum et coccyx', 'Sacrum and coccyx') },
  { term: 'coccyx', label: t('Sacrum et coccyx', 'Sacrum and coccyx') },
  { term: 'sacro iliaques', label: t('Sacro-iliaques (incidence dédiée)', 'Sacroiliac joints (dedicated view)') },
  { term: 'panoramique dentaire', label: t('Panoramique dentaire', 'Dental panoramic') },
  { term: 'orthopantomogramme', label: t('Panoramique dentaire', 'Dental panoramic') },
  { term: 'opt', label: t('Panoramique dentaire', 'Dental panoramic'), exact: true },
  { term: 'mandibule', label: t('Mandibule', 'Mandible') },
  { term: 'os propres du nez', label: t('Os propres du nez', 'Nasal bones') },
  { term: 'opn', label: t('Os propres du nez', 'Nasal bones'), exact: true },
  { term: 'atm', label: t('ATM', 'TMJ'), exact: true },
  { term: 'pangonogramme', label: t('Pangonogramme (goniométrie)', 'Long-leg alignment view') },
  { term: 'goniometrie', label: t('Pangonogramme (goniométrie)', 'Long-leg alignment view') },
  { term: 'telemetrie', label: t('Télémétrie des membres inférieurs', 'Leg-length radiograph') },
  { term: 'eos', label: t('EOS', 'EOS'), exact: true },
  { term: 'scoliose', label: t('Rachis entier (scoliose)', 'Whole spine (scoliosis)') },
  { term: 'rachis entier', label: t('Rachis entier', 'Whole spine') }
];

/** Requests for another modality: not a plain radiograph at all. */
export const otherModalityTerms: { term: string; label: L; exact?: boolean }[] = [
  { term: 'tdm', label: t('Scanner (TDM)', 'CT scan'), exact: true },
  { term: 'scanner', label: t('Scanner (TDM)', 'CT scan') },
  { term: 'scannographie', label: t('Scanner (TDM)', 'CT scan') },
  { term: 'ct', label: t('Scanner (TDM)', 'CT scan'), exact: true },
  { term: 'angioscanner', label: t('Scanner (TDM)', 'CT scan') },
  { term: 'uroscanner', label: t('Scanner (TDM)', 'CT scan') },
  { term: 'irm', label: t('IRM', 'MRI'), exact: true },
  { term: 'mri', label: t('IRM', 'MRI'), exact: true },
  { term: 'echographie', label: t('Échographie', 'Ultrasound') },
  { term: 'echo', label: t('Échographie', 'Ultrasound'), exact: true },
  { term: 'doppler', label: t('Échographie', 'Ultrasound') },
  { term: 'ultrasound', label: t('Échographie', 'Ultrasound') },
  { term: 'mammographie', label: t('Mammographie', 'Mammography') },
  { term: 'mammo', label: t('Mammographie', 'Mammography'), exact: true },
  { term: 'scintigraphie', label: t('Scintigraphie', 'Nuclear medicine') },
  { term: 'uiv', label: t('Examen avec contraste (UIV)', 'Contrast study (IVU)'), exact: true },
  { term: 'togd', label: t('Examen avec contraste (TOGD)', 'Contrast study (upper GI)'), exact: true },
  { term: 'hysterographie', label: t('Examen avec contraste', 'Contrast study') },
  { term: 'hysterosalpingographie', label: t('Examen avec contraste', 'Contrast study') },
  { term: 'arthrographie', label: t('Examen avec contraste', 'Contrast study') }
];

/**
 * Words that are common on a request but never name an exam. They are never
 * fuzzy-matched, so "mais" cannot turn into "main" and "radio" into anything.
 */
export const stopWords = new Set(
  (
    'de du des la le les l d un une et en a au aux avec pour par sur sous dans ou est sont ce cet cette ' +
    'the of and with for to on in at an or is please ' +
    'rx radio radiographie radiographies radiologie radiologique radiologiques xray x ray cliche cliches examen examens ' +
    'demande demandee demandes faire realiser merci svp dr docteur pr professeur service urgence urgences ' +
    'consultation hopital chu clinique patient patiente nom prenom age ans date signature cachet medecin ' +
    'renseignements cliniques indication motif bilan controle suivi post op operatoire ' +
    'douleur douleurs fracture fractures suspicion suspecte entorse luxation chute traumatisme trauma traumato ' +
    'tumefaction oedeme impotence fonctionnelle toux fievre dyspnee occlusion sinusite lombalgie lombalgies cervicalgie ' +
    'cervicalgies gonalgie coxalgie dorsalgie arthrose recherche eliminer rechercher ' +
    'cerebral cerebrale encephale encephalique abdomino pelvien pelvienne injecte injection contraste aigu aigue aigues chronique chroniques recent ancien ancienne mais tres plus moins pain chronic acute fall injury rule out request'
  ).split(' ')
);
