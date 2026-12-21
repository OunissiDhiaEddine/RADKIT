import { t } from '../content/t';
import type { L } from '../content/types';
import type { PartId } from './three/anatomy';

/**
 * What the 3D scanner shows for each protocol: patient position, scan zone and the organs where the
 * contrast is. The texts and their sources stay in protocols.ts; the colours here are a schematic.
 */

/** Height in body space (metres, see src/three/body.ts), or a joint of the posed body plus an offset. */
type Height = number | { joint: string; off: number };
interface Level {
  name: L;
  y: Height;
}
const lv = (fr: string, en: string, y: Height): Level => ({ name: t(fr, en), y });

/** Landmarks where a scan starts or ends, from head to toe. */
export const levels = {
  fingertips: lv('Bout des doigts', 'Fingertips', { joint: 'finger3-3.R>', off: 0.012 }),
  metacarpals: lv('Métacarpiens', 'Metacarpals', { joint: 'finger3-1.R', off: -0.035 }),
  wristTop: lv('Radius distal', 'Distal radius', { joint: 'wrist.R', off: -0.05 }),
  elbowAbove: lv('Sous la tubérosité', 'Below tuberosity', { joint: 'lowerarm01.R', off: 0.075 }),
  elbowBelow: lv('Humérus distal', 'Distal humerus', { joint: 'lowerarm01.R', off: -0.08 }),
  vertex: lv('Vertex', 'Vertex', 0.862),
  frontal: lv('Sinus frontaux', 'Frontal sinuses', 0.776),
  canals: lv('Canaux', 'Canals', 0.738),
  sella: lv('Selle turcique', 'Sella turcica', 0.732),
  skullBase: lv('Base du crâne', 'Skull base', 0.692),
  occiput: lv('Occiput', 'Occiput', 0.712),
  mastoid: lv('Mastoïdes', 'Mastoids', 0.676),
  maxillary: lv('Sinus maxillaires', 'Maxillary sinuses', 0.678),
  teeth: lv('Dents du haut', 'Upper teeth', 0.655),
  mandible: lv('Mandibule', 'Mandible', 0.607),
  neckBase: lv('Base du cou', 'Base of neck', 0.588),
  acromion: lv('Acromion', 'Acromion', 0.578),
  c7: lv('C7', 'C7', 0.592),
  apex: lv('Apex', 'Apices', 0.578),
  t2: lv('T2', 'T2', 0.532),
  clavicles: lv('Clavicules', 'Clavicles', 0.516),
  archTop: lv('Crosse', 'Arch', 0.524),
  archBottom: lv('Sous la crosse', 'Below the arch', 0.474),
  carina: lv('Carène', 'Carina', 0.482),
  scapulaTip: lv('Pointe scapula', 'Scapular tip', 0.395),
  dome: lv('Coupoles', 'Diaphragm', 0.402),
  heartApex: lv('Apex du cœur', 'Heart apex', 0.374),
  adrenalTop: lv('Surrénales', 'Adrenals', 0.33),
  kidneyTop: lv('Reins', 'Kidneys', 0.316),
  adrenalLow: lv('Sous les surrénales', 'Below adrenals', 0.27),
  t12: lv('T12', 'T12', 0.312),
  lungBase: lv('Bases', 'Bases', 0.29),
  l1: lv('L1', 'L1', 0.268),
  liverLow: lv('Bas du foie', 'Liver tip', 0.252),
  kidneyLow: lv('Bas des reins', 'Lower poles', 0.175),
  crest: lv('Crêtes iliaques', 'Iliac crests', 0.158),
  l5: lv('L5', 'L5', 0.138),
  acetabulum: lv('Toit du cotyle', 'Acetabular roof', 0.092),
  s2: lv('S2', 'S2', 0.052),
  symphysis: lv('Symphyse', 'Symphysis', -0.012),
  bladderLow: lv('Sous la vessie', 'Below bladder', -0.012),
  trochanter: lv('Petits trochanters', 'Lesser trochanters', -0.045),
  ischium: lv('Ischions', 'Ischia', -0.075),
  kneeAbove: lv('Fémur distal', 'Distal femur', { joint: 'lowerleg01.R', off: 0.1 }),
  kneeBelow: lv('Tibia proximal', 'Proximal tibia', { joint: 'lowerleg01.R', off: -0.09 }),
  knees: lv('Genoux', 'Knees', { joint: 'lowerleg01.R', off: 0.06 }),
  tibia: lv('Tibia distal', 'Distal tibia', { joint: 'foot.R', off: 0.085 }),
  toes: lv('Orteils', 'Toes', { joint: 'toe1-2.R>', off: -0.02 })
} satisfies Record<string, Level>;
export type LevelId = keyof typeof levels;

export type Enhance = Partial<Record<PartId, number>>;

/** Where the contrast is, from 0 (none) to 1 (brightest), at the usual phases. */
export const enhance = {
  none: {},
  pulmonary: { armVein: 1, svc: 1, rightHeart: 1, pulmonary: 1, leftHeart: 0.35, aorta: 0.2 },
  cardiac: { leftHeart: 1, aorta: 1, coronaries: 1, pulmonary: 0.4, rightHeart: 0.2, headArteries: 0.8 },
  arterial: { leftHeart: 1, aorta: 1, headArteries: 1, limbArteries: 1, visceral: 1, coronaries: 0.8, kidneys: 0.35, spleen: 0.3, pulmonary: 0.35 },
  lateArterial: { aorta: 1, visceral: 1, leftHeart: 0.7, kidneys: 0.75, spleen: 0.75, pancreas: 0.65, stomach: 0.3, bowel: 0.3, portal: 0.45, liver: 0.15 },
  pancreatic: { pancreas: 1, aorta: 0.85, visceral: 0.85, leftHeart: 0.6, kidneys: 0.75, spleen: 0.75, portal: 0.55, bowel: 0.4, liver: 0.2 },
  enteric: { bowel: 1, stomach: 0.55, aorta: 0.6, visceral: 0.6, portal: 0.75, kidneys: 0.8, spleen: 0.7, pancreas: 0.65, liver: 0.45, colon: 0.4 },
  chestVenous: { leftHeart: 0.75, rightHeart: 0.75, aorta: 0.75, pulmonary: 0.75, svc: 0.75, liver: 0.45, spleen: 0.6, kidneys: 0.7 },
  portal: { liver: 0.9, portal: 1, spleen: 0.8, kidneys: 0.85, ivc: 0.65, aorta: 0.6, visceral: 0.55, pancreas: 0.6, bowel: 0.6, stomach: 0.4, colon: 0.4, leftHeart: 0.5, rightHeart: 0.5, pulmonary: 0.5, svc: 0.5 },
  brain: { headArteries: 0.6, brain: 0.35, eyes: 0.35, svc: 0.6 },
  perfusion: { headArteries: 1, brain: 0.65 },
  nephrographic: { kidneys: 1, liver: 0.65, portal: 0.6, ivc: 0.65, spleen: 0.6, aorta: 0.45, bowel: 0.4, pancreas: 0.4 },
  neckSplit: { headArteries: 1, svc: 0.85, aorta: 0.6, leftHeart: 0.5, rightHeart: 0.5 },
  venous: { legVeins: 1, ivc: 1, aorta: 0.45, limbArteries: 0.35, kidneys: 0.9, liver: 0.6, portal: 0.6 },
  stentDelayed: { aorta: 0.55, ivc: 0.55, kidneys: 0.9, liver: 0.6, portal: 0.5 },
  liverDelayed: { liver: 0.4, kidneys: 0.6, ureters: 0.7, aorta: 0.3, portal: 0.3, ivc: 0.3, bladder: 0.3 },
  renalDelayed: { kidneys: 0.6, ureters: 1, bladder: 0.6, liver: 0.25 },
  excretory: { ureters: 1, bladder: 1, kidneys: 0.45 },
  bileDelayed: { bileDucts: 0.8, liver: 0.3, kidneys: 0.4, ureters: 1, bladder: 0.8 },
  adrenalDelayed: { adrenals: 0.6, kidneys: 0.35, ureters: 1, bladder: 1 },
  bladder: { bladder: 1 }
} satisfies Record<string, Enhance>;
export type EnhanceId = keyof typeof enhance;

export type PoseId = 'armsUp' | 'armsDown' | 'oneArmUp' | 'pronePalm';
/** Places where a bolus tracking region of interest is drawn. Only used when the source names the vessel. */
export type RoiId = 'pulmonaryTrunk' | 'descendingTop' | 'descendingLow' | 'arch' | 'coeliac' | 'renal';
/** Height of each region of interest: level the vessel is measured at, with its centre. */
export const rois: Record<RoiId, [number, number, number]> = {
  pulmonaryTrunk: [0.016, 0.47, 0.08],
  descendingTop: [0.024, 0.492, 0.024],
  descendingLow: [0.016, 0.375, 0.036],
  arch: [0.006, 0.51, 0.056],
  coeliac: [0.007, 0.3, 0.056],
  renal: [0.006, 0.262, 0.063]
};

export interface PhaseView {
  /** Short label on the timeline: "70 s", "120 UH"… */
  big: L;
  from: LevelId;
  to: LevelId;
  enh: EnhanceId;
  roi?: RoiId;
  prone?: boolean;
}
export interface CtView {
  pose: PoseId;
  /** The table brings the feet in first. */
  feetFirst?: boolean;
  child?: boolean;
  /** Single limb: only the right side, beyond this distance from the midline (m). */
  side?: number;
  /** Parts drawn brighter because the exam is about them. */
  focus?: PartId[];
  phases: PhaseView[];
}

const plain = t('Sans', 'Plain');
const sec = (s: string) => t(`${s} s`, `${s} s`);
const mn = (s: string) => t(`${s} min`, `${s} min`);
const hu = (s: string) => t(`${s} UH`, `${s} HU`);
const track = t('Bolus', 'Bolus');
const ph = (big: L, from: LevelId, to: LevelId, enh: EnhanceId = 'none', extra?: Partial<PhaseView>): PhaseView => ({ big, from, to, enh, ...extra });
const head = (focus: PartId[], ...phases: PhaseView[]): CtView => ({ pose: 'armsDown', focus, phases });
const up = (focus: PartId[], ...phases: PhaseView[]): CtView => ({ pose: 'armsUp', focus, phases });
const bone = (from: LevelId, to: LevelId, extra?: Partial<CtView>): CtView => ({ pose: 'armsDown', focus: ['bones'], phases: [ph(plain, from, to)], ...extra });

export const views: Record<string, CtView> = {
  head: head(['brain'], ph(plain, 'skullBase', 'vertex')),
  'head-contrast': head(['brain'], ph(plain, 'skullBase', 'vertex'), ph(sec('60'), 'skullBase', 'vertex', 'brain')),
  'cta-head-neck': head(['headArteries', 'aorta'], ph(hu('120'), 'archBottom', 'vertex', 'arterial', { roi: 'descendingTop' })),
  stroke: head(
    ['brain', 'headArteries'],
    ph(plain, 'skullBase', 'vertex'),
    ph(hu('120'), 'archBottom', 'vertex', 'arterial', { roi: 'descendingTop' }),
    ph(sec('5–7'), 'skullBase', 'vertex', 'perfusion')
  ),
  sinus: head(['sinuses', 'bones'], ph(plain, 'frontal', 'teeth')),
  face: head(['bones', 'sinuses'], ph(plain, 'frontal', 'mandible')),
  temporal: head(['petrous'], ph(plain, 'mastoid', 'canals')),
  orbits: head(['eyes'], ph(sec('60'), 'frontal', 'maxillary', 'brain')),
  neck: head(['headArteries', 'svc'], ph(sec('110'), 'sella', 'clavicles', 'neckSplit')),
  chest: up(['lungs'], ph(plain, 'neckBase', 'l1')),
  'chest-contrast': up(['lungs', 'aorta', 'leftHeart', 'rightHeart'], ph(t('80 UH + 40 s', '80 HU + 40 s'), 'neckBase', 'l1', 'chestVenous', { roi: 'descendingLow' })),
  'chest-low-dose': up(['lungs'], ph(plain, 'apex', 'lungBase')),
  'chest-hr': up(['lungs'], ph(t('Inspiration', 'Inspiration'), 'neckBase', 'l1'), ph(t('Expiration', 'Expiration'), 'apex', 'lungBase'), ph(t('Procubitus', 'Prone'), 'apex', 'lungBase', 'none', { prone: true })),
  pe: up(['pulmonary'], ph(t('120 UH + 5 s', '120 HU + 5 s'), 'apex', 'lungBase', 'pulmonary', { roi: 'pulmonaryTrunk' })),
  coronary: up(['coronaries', 'leftHeart'], ph(hu('100–150'), 'carina', 'heartApex', 'cardiac')),
  calcium: up(['coronaries', 'leftHeart', 'rightHeart'], ph(plain, 'carina', 'heartApex')),
  'abdomen-pelvis': up(['liver', 'spleen', 'kidneys', 'bowel'], ph(sec('70'), 'dome', 'symphysis', 'portal')),
  cap: up(['lungs', 'liver', 'spleen', 'kidneys', 'bowel'], ph(sec('70'), 'apex', 'trochanter', 'portal')),
  liver: up(['liver'], ph(plain, 'dome', 'liverLow'), ph(sec('40'), 'dome', 'crest', 'lateArterial'), ph(sec('70'), 'dome', 'crest', 'portal'), ph(mn('4–5'), 'dome', 'liverLow', 'liverDelayed')),
  'bile-ducts': up(['liver', 'bileDucts'], ph(sec('40'), 'dome', 'crest', 'lateArterial'), ph(sec('70'), 'dome', 'crest', 'portal'), ph(mn('10'), 'dome', 'crest', 'bileDelayed')),
  pancreas: up(['pancreas'], ph(t('100 UH + 20 s', '100 HU + 20 s'), 'dome', 'crest', 'pancreatic', { roi: 'coeliac' }), ph(t('+ 25 s', '+ 25 s'), 'dome', 'crest', 'portal')),
  adrenals: up(['adrenals', 'kidneys'], ph(plain, 'adrenalTop', 'adrenalLow'), ph(sec('70'), 'dome', 'crest', 'portal'), ph(mn('15'), 'adrenalTop', 'adrenalLow', 'adrenalDelayed')),
  'renal-colic': up(['kidneys', 'ureters', 'bladder'], ph(plain, 'kidneyTop', 'bladderLow')),
  'renal-mass': up(['kidneys'], ph(plain, 'kidneyTop', 'kidneyLow'), ph(sec('100'), 'dome', 'crest', 'nephrographic'), ph(mn('7'), 'kidneyTop', 'kidneyLow', 'renalDelayed')),
  urography: up(['kidneys', 'ureters', 'bladder'], ph(plain, 'kidneyTop', 'bladderLow'), ph(sec('100'), 'dome', 'symphysis', 'nephrographic'), ph(mn('10'), 'kidneyTop', 'bladderLow', 'excretory')),
  enterography: up(['bowel', 'colon'], ph(sec('45–50'), 'dome', 'symphysis', 'enteric')),
  colonography: up(['colon'], ph(t('Dorsal', 'Supine'), 'dome', 'ischium'), ph(t('Procubitus', 'Prone'), 'dome', 'ischium', 'none', { prone: true })),
  cystography: up(['bladder'], ph(plain, 'crest', 'symphysis'), ph(t('Pleine', 'Full'), 'crest', 'symphysis', 'bladder'), ph(t('Vidée', 'Emptied'), 'crest', 'symphysis')),
  trauma: up(['aorta', 'liver', 'spleen', 'kidneys', 'lungs'], ph(sec('25'), 'apex', 'kidneyLow', 'arterial'), ph(t('+ 30 s', '+ 30 s'), 'dome', 'symphysis', 'portal')),
  'aorta-dissection': up(['aorta'], ph(plain, 'apex', 'dome'), ph(track, 'apex', 'symphysis', 'arterial'), ph(t('Tardif', 'Delayed'), 'apex', 'dome', 'stentDelayed')),
  'aorta-abdominal': up(['aorta', 'visceral'], ph(track, 'dome', 'symphysis', 'arterial', { roi: 'coeliac' }), ph(sec('120'), 'l1', 'crest', 'stentDelayed')),
  'gi-bleed': up(['bowel', 'colon', 'visceral'], ph(plain, 'dome', 'symphysis'), ph(track, 'dome', 'symphysis', 'arterial', { roi: 'coeliac' }), ph(t('+ 45 s', '+ 45 s'), 'dome', 'symphysis', 'portal')),
  mesenteric: up(['visceral', 'portal', 'bowel'], ph(hu('100'), 'dome', 'symphysis', 'pancreatic', { roi: 'coeliac' })),
  runoff: { pose: 'armsUp', feetFirst: true, focus: ['limbArteries', 'aorta'], phases: [ph(t('150 UH + 8 s', '150 HU + 8 s'), 'dome', 'toes', 'arterial', { roi: 'renal' }), ph(t('2ᵉ passage', '2nd pass'), 'knees', 'toes', 'arterial')] },
  'upper-limb-artery': { pose: 'oneArmUp', focus: ['limbArteries', 'aorta'], phases: [ph(track, 'archBottom', 'fingertips', 'arterial', { roi: 'arch' })] },
  ctv: { pose: 'armsUp', feetFirst: true, focus: ['legVeins', 'ivc'], phases: [ph(sec('120'), 'crest', 'knees', 'venous')] },
  cspine: bone('occiput', 't2'),
  tlspine: bone('c7', 's2', { pose: 'armsUp' }),
  lspine: bone('t12', 's2', { pose: 'armsUp' }),
  pelvis: bone('l5', 'trochanter', { pose: 'armsUp' }),
  hip: bone('acetabulum', 'trochanter', { pose: 'armsUp' }),
  knee: bone('kneeAbove', 'kneeBelow', { feetFirst: true }),
  'ankle-foot': bone('tibia', 'toes', { feetFirst: true }),
  shoulder: bone('acromion', 'scapulaTip', { side: 0.035 }),
  elbow: bone('elbowBelow', 'elbowAbove', { pose: 'oneArmUp', side: 0.1 }),
  wrist: { pose: 'pronePalm', side: 0.1, focus: ['bones'], phases: [ph(plain, 'metacarpals', 'wristTop', 'none', { prone: true })] },
  'child-head': { pose: 'armsDown', child: true, focus: ['brain'], phases: [ph(plain, 'skullBase', 'vertex')] },
  'child-chest': { pose: 'armsUp', child: true, focus: ['lungs'], phases: [ph(t('1 passage', '1 scan'), 'apex', 'lungBase')] },
  'child-abdomen': { pose: 'armsUp', child: true, focus: ['liver', 'spleen', 'kidneys', 'bowel'], phases: [ph(t('1 passage', '1 scan'), 'dome', 'symphysis')] }
};

/** Phase shown on the small picture of a protocol: the injected one that tells the most. */
export const coverPhase = (v: CtView) => {
  const i = v.phases.findIndex((p) => p.enh !== 'none');
  return i < 0 ? 0 : i;
};

/** Contrast picture of each row of the timing guide. */
export const timingEnhance: Record<string, EnhanceId> = {
  pulmonary: 'pulmonary',
  coronary: 'cardiac',
  'neck-arteries': 'arterial',
  aorta: 'arterial',
  'late-arterial': 'lateArterial',
  pancreatic: 'pancreatic',
  'chest-venous': 'chestVenous',
  enteric: 'enteric',
  brain: 'brain',
  portal: 'portal',
  nephrographic: 'nephrographic',
  'neck-split': 'neckSplit',
  venous: 'venous',
  'stent-delayed': 'stentDelayed',
  'liver-delayed': 'liverDelayed',
  'renal-delayed': 'renalDelayed',
  excretory: 'excretory',
  'bile-delayed': 'bileDelayed',
  'adrenal-delayed': 'adrenalDelayed'
};

/** Names of the parts, for the legend under the picture. */
export const partNames: Partial<Record<PartId, L>> = {
  brain: t('cerveau', 'brain'),
  rightHeart: t('cœur droit', 'right heart'),
  leftHeart: t('cœur gauche', 'left heart'),
  coronaries: t('coronaires', 'coronary arteries'),
  pulmonary: t('artères pulmonaires', 'pulmonary arteries'),
  aorta: t('aorte', 'aorta'),
  headArteries: t('artères du cou et du cerveau', 'neck and brain arteries'),
  limbArteries: t('artères des membres', 'limb arteries'),
  visceral: t('artères digestives', 'visceral arteries'),
  liver: t('foie', 'liver'),
  portal: t('veine porte', 'portal vein'),
  bileDucts: t('voies biliaires', 'bile ducts'),
  spleen: t('rate', 'spleen'),
  pancreas: t('pancréas', 'pancreas'),
  kidneys: t('reins', 'kidneys'),
  adrenals: t('surrénales', 'adrenals'),
  ureters: t('uretères', 'ureters'),
  bladder: t('vessie', 'bladder'),
  bowel: t('intestin grêle', 'small bowel'),
  ivc: t('veine cave', 'vena cava'),
  legVeins: t('veines des jambes', 'leg veins'),
  svc: t('veines du cou et du thorax', 'neck and chest veins')
};
