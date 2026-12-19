import type { Pose, V3 } from '../body';
import type { P, SceneSpec, View } from '../scene';
import { BUCKY, DET, ROT, T, lying, merge, standing } from './kit';
import { FOREARM, HAND, close, limb } from './upper';
import { LEG_R, rightSideDown, supine } from './lower';
import { atStand, head } from './spine-head';
import { armsUp, handsOnHips } from './trunk';

const OVER: View = { az: 38, el: 22, dist: 3.5 };
const PRONE_PALM: V3 = [0, -1, 0];
const mid = (a: P, b: P, t = 0.5): P => ({ lerp: [a, b, t] });
const MIDSTERNUM: P = mid('@jugular', '@xiphoid');
const FEMUR_R = mid('upperleg01.R', 'lowerleg01.R');
const HUM = mid('upperarm01.R', 'lowerarm01.R', 0.5);
const TIBIA_R = mid('lowerleg01.R', 'foot.R');
const leftLegBack: Pose = { 'thigh.L': { dir: [0.05, -0.95, -0.3], ref: [0, 0, 1] }, 'leg.L': { dir: [0, -1, -0.15], ref: [0, 0, 1] } };
const kneesUp = [
  { limb: 'leg.R' as const, to: [0.48, T + 0.1, 0.12] as V3, pole: [0.3, 1, 0.05] as V3, end: { dir: [1, -0.35, 0] as V3, ref: [0.35, 1, 0] as V3 }, rest: { regions: ['foot.R'], d: T } },
  { limb: 'leg.L' as const, to: [0.48, T + 0.1, -0.12] as V3, pole: [0.3, 1, -0.05] as V3, end: { dir: [1, -0.35, 0] as V3, ref: [0.35, 1, 0] as V3 }, rest: { regions: ['foot.L'], d: T } }
];
/** Lying on the left side, head towards +X, facing +Z, knees bent, arms forward (lateral spine). */
const leftSide = (extra: Pose = {}): Pick<SceneSpec, 'pose' | 'rot' | 'anchor' | 'contact' | 'equip'> => ({
  pose: merge(
    lying,
    {
      'thigh.L': { dir: [0.05, -0.5, 0.86], ref: [0, 0.86, 0.5] },
      'leg.L': { dir: [0, -1, 0.05], ref: [0, 0, 1] },
      'thigh.R': { dir: [-0.05, -0.5, 0.86], ref: [0, 0.86, 0.5] },
      'leg.R': { dir: [0, -1, 0.05], ref: [0, 0, 1] },
      'arm.L': { dir: [0.05, -0.1, 1], ref: [0, 1, 0] },
      'forearm.L': { dir: [-0.3, 0.6, 0.75], ref: [0, 0, -1] },
      'arm.R': { dir: [-0.05, -0.1, 1], ref: [0, 1, 0] },
      'forearm.R': { dir: [0.3, 0.6, 0.75], ref: [0, 0, -1] }
    },
    extra
  ),
  rot: ROT.leftDown,
  anchor: ['root', [-0.05, T + 0.2, 0.1]],
  contact: { regions: ['chest', 'hip', 'thigh.L'], d: T },
  equip: [{ k: 'table' }, { k: 'pad', at: [0.62, T, 0], size: [0.22, 0.12, 0.3] }]
});
const standBack = (pose: Pose, centre: number, regions: string[], rot: SceneSpec['rot'] = ROT.facePlusZ, z = 0.3): Pick<SceneSpec, 'pose' | 'rot' | 'anchor' | 'contact' | 'equip'> => ({
  pose,
  rot,
  anchor: ['root', [0, 1.0, z]],
  contact: [
    { regions: ['foot'], d: 0 },
    { regions, n: [0, 0, 1], d: 0.006 }
  ],
  equip: [{ k: 'stand', centre }]
});
const wallDet = (at: P, size: [number, number], up: V3 = [0, 1, 0]): SceneSpec['det'] => ({ at, n: [0, 0, 1], d: 0, up, size, kind: 'hidden' });
const SIDE: View = { az: 70, el: 10, dist: 1.8 };

export const moreScenes: Record<string, SceneSpec> = {
  // ───────────── Hand, wrist, elbow ─────────────
  'hand-lat': limb({
    low: true,
    w: [0.56, DET + 0.03, 0.14],
    palm: [-1, 0, 0],
    pole: [0.6, -0.4, 0.7],
    digits: { spread: -3, curl: 4, thumb: 14 },
    through: 'finger2-1.R',
    det: 'finger3-1.R',
    size: [0.3, 0.24],
    long: HAND,
    field: [0.22, 0.12]
  }),
  'thumb-ap': limb({
    low: true,
    trunk: [10, 0, -16],
    w: [0.6, DET + 0.04, 0.1],
    palm: [0.6, 0.8, 0],
    fingers: [0.1, -0.05, -1],
    pole: [0.3, -1, 0.3],
    digits: { spread: 4, thumb: 30, curl: 10 },
    rest: ['hand.R'],
    through: 'finger1-2.R',
    det: 'finger1-2.R',
    size: [0.24, 0.18],
    long: ['finger1-1.R', 'finger1-3.R'],
    field: [0.12, 0.07],
    close: close(30, 45, 0.8)
  }),
  'thumb-lat': limb({
    w: [0.56, DET + 0.04, 0.16],
    palm: PRONE_PALM,
    pole: [0.35, -1, 0.5],
    fingers: [0, -0.1, -1],
    digits: { curl: 30, thumb: 4, thumbCurl: 6 },
    through: 'finger1-2.R',
    det: 'finger1-2.R',
    size: [0.24, 0.18],
    long: ['finger1-1.R', 'finger1-3.R'],
    field: [0.12, 0.07],
    close: close(30, 45, 0.8)
  }),
  'wrist-tunnel': limb({
    low: true,
    w: [0.56, DET + 0.02, 0.06],
    palm: [0, -0.17, -0.985],
    fingers: [0, 0.985, -0.17],
    pole: [0.3, -1, 0.4],
    digits: { curl: 6, thumb: 12 },
    rest: ['forearm.R'],
    through: mid('wrist.R', 'finger3-1.R', 0.15),
    det: 'wrist.R',
    size: [0.24, 0.18],
    long: FOREARM,
    field: [0.09, 0.09],
    cr: [0, -0.8, 0.6],
    angle: { ref: [0, 0.985, -0.17], label: '27°' },
    close: close(80, 18, 1.0)
  }),
  'elbow-radial-head': limb({
    low: true,
    w: [0.56, DET + 0.03, 0.04],
    palm: [-1, 0, 0],
    pole: [0.8, -0.2, 0.6],
    digits: { spread: -3, curl: 8 },
    rest: ['forearm.R', 'arm.R'],
    through: { p: 'lowerarm01.R', off: [0, 0.01, -0.02] },
    det: 'lowerarm01.R',
    size: [0.24, 0.18],
    long: FOREARM,
    field: [0.14, 0.1],
    cr: [-0.32, -0.707, 0.63],
    angle: { ref: [0, 1, 0], label: '45°' },
    close: close(110, 25, 1.1)
  }),
  // ───────────── Arm ─────────────
  'humerus-ap': {
    ...standBack(
      merge(standing, {
        'arm.R': { dir: [-0.28, -1, 0.02], ref: [0, 0, 1] },
        'forearm.R': { dir: [-0.3, -1, 0.05], ref: [0, 0, 1] },
        'hand.R': { dir: [-0.3, -1, 0.05], ref: [0, 0, 1] }
      }),
      1.28,
      ['shoulder.R', 'arm.R'],
      [['y', -15]]
    ),
    anchor: ['upperarm01.R', [0.08, 1.45, 0.15]],
    det: wallDet(HUM, [0.43, 0.35]),
    cr: { dir: [0, 0, -1], through: HUM, sid: 1.1 },
    field: [0.42, 0.14],
    roi: { at: HUM, r: 0.15 },
    views: [OVER, { ...SIDE, az: 55, dist: 2.2, target: [0, 1.2, 0.15] }]
  },
  'humerus-lat': {
    ...standBack(
      merge(standing, {
        'arm.R': { dir: [-0.12, -1, 0.05], ref: [1, 0, 0.6] },
        'forearm.R': { dir: [1, -0.1, 0.55], ref: [0, 0, 1] },
        'hand.R': { dir: [1, -0.2, 0.2], ref: [0, 0, 1] }
      }),
      1.28,
      ['shoulder.R', 'arm.R'],
      [['y', -15]]
    ),
    anchor: ['upperarm01.R', [0.08, 1.45, 0.15]],
    det: wallDet(HUM, [0.43, 0.35]),
    cr: { dir: [0, 0, -1], through: HUM, sid: 1.1 },
    field: [0.42, 0.14],
    roi: { at: HUM, r: 0.15 },
    views: [OVER, { ...SIDE, az: 55, dist: 2.2, target: [0, 1.2, 0.15] }]
  },
  // ───────────── Shoulder girdle ─────────────
  'shoulder-axillary': {
    ...supine({
      'arm.R': { dir: [-1, 0.05, 0.12], ref: [0, 0, 1] },
      'forearm.R': { dir: [-1, 0.05, 0.12], ref: [0, 0, 1] },
      'hand.R': { dir: [-1, 0.05, 0.1], ref: [0, 0, 1] },
      head: { rot: [0, -20, 0] }
    }),
    equip: [{ k: 'table' }],
    det: { at: { p: 'upperarm01.R', off: [-0.14, 0.04, -0.05] }, n: [0.94, 0, 0.34], up: [0, 0, 1], size: [0.24, 0.3] },
    cr: { dir: [-0.94, 0, -0.34], through: 'upperarm01.R', sid: 1.0 },
    angle: { ref: [-1, 0, 0], label: '20°' },
    field: [0.16, 0.16],
    views: [{ az: 70, el: 30, dist: 3.3 }, { az: 90, el: 45, dist: 1.4 }]
  },
  'ac-joints': {
    ...standBack(standing, 1.45, ['chest', 'shoulder']),
    det: wallDet({ p: '@jugular', off: [0, 0.03, 0] }, [0.43, 0.35], [1, 0, 0]),
    cr: { dir: [0, 0.174, -0.985], through: { p: '@jugular', off: [0, 0.03, 0] }, sid: 1.8 },
    angle: { ref: [0, 0, 1] },
    field: [0.42, 0.12],
    roi: { at: { p: '@jugular', off: [0, 0.03, 0] }, r: 0.22 },
    views: [{ az: 40, el: 14, dist: 3.8 }, { az: 70, el: 8, dist: 2.0, target: [0, 1.42, 0.2] }]
  },
  'clavicle-axial': {
    ...standBack(merge(standing, { head: { rot: [0, 25, 0] } }), 1.45, ['chest', 'shoulder']),
    anchor: ['clavicle.R>', [0, 1.45, 0.2]],
    det: wallDet({ p: 'clavicle.R>', off: [0, 0.05, 0] }, [0.3, 0.24], [1, 0, 0]),
    cr: { dir: [0, 0.423, -0.906], through: 'clavicle.R>', sid: 1.0 },
    angle: { ref: [0, 0, 1], label: '25°' },
    field: [0.24, 0.12],
    views: [{ az: 40, el: 14, dist: 3.4 }, { az: 72, el: 6, dist: 1.6, target: [0, 1.45, 0.15] }]
  },
  // ───────────── Bony thorax, chest, abdomen ─────────────
  'ribs-ap': {
    ...standBack(merge(standing, handsOnHips), 1.3, ['chest']),
    det: wallDet({ p: 'spine02', off: [-0.09, 0.08, 0] }, [0.43, 0.35]),
    cr: { dir: [0, 0, -1], through: { p: 'spine02', off: [-0.09, 0.08, 0] }, sid: 1.1 },
    field: [0.4, 0.22],
    roi: { at: { p: 'spine02', off: [-0.09, 0.08, 0.1] }, r: 0.16 },
    views: [OVER, { az: 70, el: 10, dist: 2.4, target: [0, 1.3, 0.2] }]
  },
  'ribs-oblique': {
    ...standBack(merge(standing, { 'arm.R': armsUp['arm.R'], 'forearm.R': armsUp['forearm.R'], 'hand.R': armsUp['hand.R'] }), 1.3, ['chest'], [['y', -45]]),
    det: wallDet({ p: 'spine02', off: [-0.06, 0.08, 0] }, [0.43, 0.35]),
    cr: { dir: [0, 0, -1], through: { p: 'spine02', off: [-0.06, 0.08, 0] }, sid: 1.1 },
    field: [0.4, 0.22],
    roi: { at: { p: 'spine02', off: [-0.06, 0.08, 0.1] }, r: 0.16 },
    views: [OVER, { az: 70, el: 10, dist: 2.4, target: [0, 1.3, 0.2] }]
  },
  'sternum-lat': {
    ...standBack(
      merge(standing, {
        'arm.L': { dir: [0.1, -0.9, -0.42], ref: [-1, 0, -0.3] },
        'forearm.L': { dir: [-0.9, -0.2, -0.4], ref: [0, 0, -1] },
        'hand.L': { dir: [-0.9, -0.3, -0.2], ref: [0, 1, 0] },
        'arm.R': { dir: [-0.1, -0.9, -0.42], ref: [1, 0, -0.3] },
        'forearm.R': { dir: [0.9, -0.2, -0.4], ref: [0, 0, -1] },
        'hand.R': { dir: [0.9, -0.3, -0.2], ref: [0, 1, 0] },
        head: { rot: [-8, 0, 0] }
      }),
      1.3,
      ['chest', 'shoulder'],
      [['y', 90]]
    ),
    det: wallDet(MIDSTERNUM, [0.3, 0.24]),
    cr: { dir: [0, 0, -1], through: MIDSTERNUM, sid: 1.5 },
    field: [0.26, 0.12],
    roi: { at: MIDSTERNUM, r: 0.12 },
    views: [{ az: -40, el: 16, dist: 3.4 }, { az: 20, el: 8, dist: 2.0, target: [0, 1.3, 0.2] }]
  },
  'chest-lordotic': {
    ...standBack(merge(standing, handsOnHips, { trunk: { rot: [-22, 0, 0] }, head: { rot: [12, 0, 0] } }), 1.35, ['shoulder', 'chest'], ROT.facePlusZ, 0.45),
    det: wallDet(MIDSTERNUM, [0.43, 0.35], [1, 0, 0]),
    cr: { dir: [0, 0, -1], through: MIDSTERNUM, sid: 1.8 },
    field: [0.4, 0.28],
    roi: { at: MIDSTERNUM, r: 0.2 },
    views: [{ az: 60, el: 14, dist: 4.0 }, { az: 88, el: 6, dist: 2.6, target: [0, 1.2, 0.3] }]
  },
  'abdomen-decubitus': {
    pose: merge(lying, armsUp, {
      'thigh.L': { dir: [0.05, -0.9, 0.42], ref: [0, 0.42, 0.9] },
      'leg.L': { dir: [0, -0.95, -0.3], ref: [0, 0, 1] },
      'thigh.R': { dir: [-0.05, -0.9, 0.42], ref: [0, 0.42, 0.9] },
      'leg.R': { dir: [0, -0.95, -0.3], ref: [0, 0, 1] }
    }),
    rot: ROT.leftDown,
    anchor: ['root', [-0.1, T + 0.2, 0.06]],
    contact: { regions: ['chest', 'hip', 'thigh.L'], d: T },
    equip: [{ k: 'table' }],
    det: { at: 'spine04', n: [0, 0, 1], d: -0.13, up: [1, 0, 0], size: [0.43, 0.35] },
    cr: { dir: [0, 0, -1], through: 'spine04', sid: 1.1 },
    field: [0.42, 0.34],
    roi: { at: 'spine04', r: 0.22 },
    views: [{ az: 30, el: 22, dist: 3.8 }, { az: 15, el: 12, dist: 2.4 }]
  },
  // ───────────── Femur, leg, knee, foot ─────────────
  'femur-ap': {
    ...supine({ 'thigh.R': { dir: [-0.04, -1, 0], ref: [0.26, 0, 1] }, 'leg.R': { dir: [-0.02, -1, 0], ref: [0.26, 0, 1] }, 'foot.R': { dir: [0.3, -0.7, 0.6], ref: [0.2, 0.6, 0.75] } }),
    equip: [{ k: 'table' }],
    det: { at: FEMUR_R, d: BUCKY, size: [0.43, 0.35], up: [1, 0, 0], kind: 'hidden' },
    cr: { dir: [0, -1, 0], through: FEMUR_R, sid: 1.1 },
    field: [0.42, 0.16],
    roi: { at: FEMUR_R, r: 0.2 },
    views: [OVER, { az: 30, el: 50, dist: 1.8 }]
  },
  'femur-lat': {
    ...rightSideDown({ 'thigh.R': { dir: [-0.05, -0.95, 0.3], ref: [0, 0, 1] }, 'leg.R': { dir: [-0.03, -0.85, -0.52], ref: [0, 0, 1] }, ...leftLegBack }),
    equip: [{ k: 'table' }],
    det: { at: FEMUR_R, d: BUCKY, size: [0.43, 0.35], upFrom: ['upperleg01.R', 'lowerleg01.R'], kind: 'hidden' },
    cr: { dir: [0, -1, 0], through: FEMUR_R, sid: 1.1 },
    field: [0.42, 0.16],
    roi: { at: FEMUR_R, r: 0.2 },
    views: [OVER, { az: 20, el: 45, dist: 1.8 }]
  },
  'leg-ap': {
    ...supine({ 'thigh.R': { dir: [-0.04, -1, 0], ref: [0.05, 0, 1] }, 'leg.R': { dir: [-0.02, -1, 0], ref: [0.05, 0, 1] }, 'foot.R': { dir: [0, -0.3, 1], ref: [0, 1, 0.3] } }),
    equip: [{ k: 'table' }],
    det: { at: TIBIA_R, d: BUCKY, size: [0.43, 0.35], up: [1, 0, 0], kind: 'hidden' },
    cr: { dir: [0, -1, 0], through: TIBIA_R, sid: 1.0 },
    field: [0.42, 0.13],
    roi: { at: TIBIA_R, r: 0.18 },
    views: [OVER, { az: 35, el: 45, dist: 1.6 }]
  },
  'leg-lat': {
    ...rightSideDown({ 'thigh.R': { dir: [-0.05, -0.8, 0.6], ref: [0, 0, 1] }, 'leg.R': { dir: [-0.03, -0.99, 0.1], ref: [0, 0, 1] }, ...leftLegBack }),
    equip: [{ k: 'table' }],
    det: { at: TIBIA_R, d: BUCKY, size: [0.43, 0.35], upFrom: LEG_R, kind: 'hidden' },
    cr: { dir: [0, -1, 0], through: TIBIA_R, sid: 1.0 },
    field: [0.42, 0.13],
    roi: { at: TIBIA_R, r: 0.18 },
    views: [OVER, { az: 20, el: 45, dist: 1.6 }]
  },
  'knee-notch': {
    pose: merge(lying, {
      'leg.R': { dir: [-0.02, -0.7, -0.7], ref: [0, -0.7, 0.7] },
      'foot.R': { dir: [-0.05, 0.3, -1], ref: [0, -1, -0.3] }
    }),
    rot: ROT.prone,
    anchor: ['root', [0.05, T + 0.15, 0]],
    contact: { regions: ['chest', 'abdomen', 'hip', 'thigh'], d: T },
    equip: [{ k: 'table' }],
    det: { at: 'lowerleg01.R', d: BUCKY, size: [0.3, 0.24], up: [1, 0, 0], kind: 'hidden' },
    cr: { dir: [0.707, -0.707, 0], through: 'lowerleg01.R', sid: 1.0 },
    angle: { ref: [0, 1, 0], label: '45°' },
    field: [0.22, 0.14],
    views: [{ az: 10, el: 22, dist: 3.4 }, { az: 0, el: 12, dist: 1.4 }]
  },
  'foot-lat-wb': {
    pose: merge(standing, { 'foot.R': { dir: [0, -0.1, 1], ref: [0, 1, 0.1] }, 'foot.L': { dir: [0, -0.1, 1], ref: [0, 1, 0.1] } }),
    rot: ROT.facePlusZ,
    anchor: ['root', [0.06, 1.1, 0]],
    contact: { regions: ['foot'], d: 0.15 },
    equip: [{ k: 'step', at: [0, 0, 0.05] }],
    det: { at: { p: mid('foot.R', 'toe3-1.R', 0.35), off: [0, 0.02, 0] }, n: [-1, 0, 0], d: -0.005, up: [0, 0, 1], size: [0.3, 0.24] },
    cr: { dir: [1, 0, 0], through: { p: mid('foot.R', 'toe3-1.R', 0.35), off: [0, -0.01, 0] }, sid: 1.0 },
    field: [0.26, 0.14],
    roi: { at: mid('foot.R', 'toe3-1.R', 0.35), r: 0.1 },
    views: [{ az: -60, el: 14, dist: 3.0 }, { az: -80, el: 10, dist: 1.2, target: [0, 0.25, 0.08] }]
  },
  // ───────────── Pelvis ─────────────
  'sacroiliac': {
    ...supine({}, kneesUp),
    equip: [{ k: 'table' }],
    det: { at: { p: mid('@ASIS.L', '@ASIS.R'), off: [-0.08, 0, 0] }, d: BUCKY, size: [0.3, 0.24], up: [0, 0, 1], kind: 'hidden' },
    cr: { dir: [-0.47, -0.883, 0], through: { p: mid('@ASIS.L', '@ASIS.R'), off: [0.05, -0.04, 0] }, sid: 1.1 },
    angle: { ref: [0, 1, 0], label: '28°' },
    field: [0.18, 0.22],
    roi: { at: { p: mid('@ASIS.L', '@ASIS.R'), off: [0.02, -0.06, 0] }, r: 0.13 },
    views: [OVER, { az: 10, el: 18, dist: 1.8 }]
  },
  'hip-crosstable': {
    ...supine({
      'thigh.R': { dir: [-0.05, -1, 0], ref: [0.26, 0, 1] },
      'leg.R': { dir: [-0.02, -1, 0], ref: [0.26, 0, 1] },
    }, [{ limb: 'leg.L', to: [0.48, T + 0.5, -0.12], pole: [0.5, 1, 0], end: { dir: [0.2, 1, 0], ref: [-1, 0.2, 0] } }]),
    equip: [{ k: 'table' }, { k: 'pad', at: [0.46, T, -0.12], size: [0.22, 0.45, 0.24] }],
    det: { at: { p: 'upperleg01.R', off: [-0.13, 0.05, 0.13] }, n: [0.707, 0, -0.707], up: [0, 1, 0], size: [0.24, 0.3] },
    cr: { dir: [-0.707, 0, 0.707], through: { p: 'upperleg01.R', off: [0.02, 0.01, 0.02] }, sid: 1.1 },
    angle: { ref: [-1, 0, 0], label: '45°' },
    field: [0.2, 0.2],
    roi: { at: 'upperleg01.R', r: 0.12 },
    views: [{ az: 60, el: 30, dist: 3.4 }, { az: 100, el: 40, dist: 1.9 }]
  },
  // ───────────── Spine ─────────────
  'cspine-oblique': {
    ...atStand(standing, [['y', -45]], 1.47, ['shoulder', 'head', 'neck']),
    cr: { dir: [0, 0.259, -0.966], through: { p: 'neck02', off: [0, 0, 0.03] }, sid: 1.5 },
    angle: { ref: [0, 0, 1] },
    field: [0.22, 0.12],
    views: [OVER, { az: 80, el: 6, dist: 1.6 }]
  },
  'cspine-dynamic': {
    ...atStand(merge(standing, { neck: { rot: [26, 0, 0] }, head: { rot: [24, 0, 0] }, 'clavicle.L': { rot: [0, 0, -8] }, 'clavicle.R': { rot: [0, 0, 8] } }), [['y', 90]], 1.45, ['shoulder', 'head']),
    cr: { dir: [0, 0, -1], through: 'neck02', sid: 1.5 },
    field: [0.24, 0.18],
    views: [OVER, { az: 62, el: 6, dist: 1.8 }]
  },
  'cspine-swimmer': {
    ...atStand(
      merge(standing, {
        'arm.L': { dir: [0.15, 1, 0.1], ref: [0, 0, 1] },
        'forearm.L': { dir: [-1, 0.2, 0.1], ref: [0, -1, 0] },
        'hand.L': { dir: [-1, 0, 0.1], ref: [0, -1, 0] },
        'clavicle.R': { rot: [0, 0, 12] },
        'arm.R': { dir: [-0.12, -1, -0.15], ref: [0, 0, 1] }
      }),
      [['y', 90]],
      1.4,
      ['shoulder.L', 'chest', 'head']
    ),
    cr: { dir: [0, 0, -1], through: { p: 'neck01', off: [0, -0.02, 0] }, sid: 1.5 },
    field: [0.2, 0.16],
    views: [OVER, { az: 62, el: 6, dist: 2.0 }]
  },
  'tspine-ap': {
    ...supine({}, kneesUp),
    equip: [{ k: 'table' }],
    det: { at: mid('spine01', 'spine02', 0.3), d: BUCKY, size: [0.43, 0.35], up: [1, 0, 0], kind: 'hidden' },
    cr: { dir: [0, -1, 0], through: mid('spine01', 'spine02', 0.3), sid: 1.1 },
    field: [0.42, 0.15],
    roi: { at: mid('spine01', 'spine02', 0.3), r: 0.2 },
    views: [{ az: 30, el: 26, dist: 3.4 }, { az: 25, el: 45, dist: 1.9 }]
  },
  'tspine-lat': {
    ...leftSide(),
    det: { at: mid('spine01', 'spine02', 0.3), d: BUCKY, size: [0.43, 0.35], up: [1, 0, 0], kind: 'hidden' },
    cr: { dir: [0, -1, 0], through: mid('spine01', 'spine02', 0.3), sid: 1.1 },
    field: [0.42, 0.16],
    roi: { at: mid('spine01', 'spine02', 0.3), r: 0.2 },
    views: [{ az: 25, el: 24, dist: 3.4 }, { az: 10, el: 55, dist: 1.8 }]
  },
  'lspine-oblique': {
    ...supine({ 'thigh.L': { dir: [0.05, -0.85, 0.5], ref: [0, 0.5, 0.85] }, 'leg.L': { dir: [0, -0.95, -0.3], ref: [0, 0, 1] } }),
    rot: [...ROT.supine!, ['x', 45]],
    contact: { regions: ['chest', 'hip', 'abdomen'], d: T },
    equip: [{ k: 'table' }, { k: 'wedge', angle: 40, at: { p: 'spine03', off: [0, 0, -0.14] }, y: T, len: 0.3, width: 0.3, rotY: 90 }],
    det: { at: 'spine04', d: BUCKY, size: [0.4, 0.3], up: [1, 0, 0], kind: 'hidden' },
    cr: { dir: [0, -1, 0], through: 'spine04', sid: 1.1 },
    field: [0.38, 0.16],
    roi: { at: 'spine04', r: 0.18 },
    views: [{ az: 30, el: 26, dist: 3.4 }, { az: 70, el: 40, dist: 1.9 }]
  },
  'l5s1-lat': {
    ...leftSide(),
    det: { at: mid('spine05', 'root'), d: BUCKY, size: [0.3, 0.24], up: [1, 0, 0], kind: 'hidden' },
    cr: { dir: [0, -1, 0], through: mid('spine05', 'root'), sid: 1.1 },
    field: [0.13, 0.13],
    roi: { at: mid('spine05', 'root'), r: 0.1 },
    views: [{ az: 25, el: 24, dist: 3.4 }, { az: 10, el: 55, dist: 1.6 }]
  },
  'sacrum-lat': {
    ...leftSide(),
    det: { at: { p: 'root', off: [-0.03, 0, -0.07] }, d: BUCKY, size: [0.3, 0.24], up: [1, 0, 0], kind: 'hidden' },
    cr: { dir: [0, -1, 0], through: { p: 'root', off: [-0.03, 0, -0.07] }, sid: 1.1 },
    field: [0.22, 0.12],
    roi: { at: { p: 'root', off: [-0.03, 0, -0.07] }, r: 0.1 },
    views: [{ az: 25, el: 24, dist: 3.4 }, { az: 10, el: 55, dist: 1.6 }]
  },
  // ───────────── Head ─────────────
  'skull-towne': head(
    {
      det: wallDet({ p: '@glabella', off: [0, -0.06, 0] }, [0.3, 0.24]),
      cr: { dir: [0, -0.5, -0.866], through: { p: '@glabella', off: [0, 0.06, 0] }, sid: 1.0 },
      lines: [{ a: '@canthus.R', b: '@EAM.R', extend: 0.05 }],
      angle: { ref: [0, 0, 1], label: '30°' },
      field: [0.26, 0.22],
      roi: { at: { lerp: ['@nasion', '@inion', 0.5] }, r: 0.14 },
      views: [OVER, { az: 88, el: 6, dist: 1.4 }]
    },
    { neck: { rot: [8, 0, 0] }, head: { rot: [12, 0, 0] } },
    ROT.facePlusZ,
    ['head', 'shoulder']
  ),
  'nasal-lat': head(
    {
      cr: { dir: [0, 0, -1], through: { p: '@nasion', off: [0, -0.015, 0] }, sid: 1.0 },
      field: [0.07, 0.07],
      roi: { at: '@nasion', r: 0.04 },
      views: [{ az: -50, el: 16, dist: 3.6 }, { az: -75, el: 6, dist: 0.9 }]
    },
    { trunk: { rot: [0, 0, 6] }, neck: { rot: [0, 0, 8] }, head: { rot: [0, 0, 6] } },
    [['y', -90]],
    ['head', 'shoulder.R']
  ),
  'mandible-pa': head(
    {
      cr: { dir: [0, 0, -1], through: mid('@acanthion', '@chin', 0.4), sid: 1.0 },
      lines: [{ a: '@canthus.R', b: '@EAM.R' }],
      field: [0.2, 0.16],
      roi: { at: mid('@gonion.L', '@gonion.R'), r: 0.1 },
      views: [OVER, { az: 92, el: 4, dist: 1.2 }]
    },
    { head: { rot: [6, 0, 0] } },
    ROT.faceMinusZ
  )
};
