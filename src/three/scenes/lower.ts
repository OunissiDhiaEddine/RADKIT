import type { Pose, V3 } from '../body';
import type { IK, P, SceneSpec, View } from '../scene';
import { BUCKY, DET, ROT, T, armsCrossed, lying, merge, standing } from './kit';

const OVER: View = { az: 35, el: 26, dist: 3.4 };
const close = (az = 25, el = 45, dist = 1.0): View => ({ az, el, dist });
const table = { k: 'table' as const };

/** Supine on the table, head towards -X, pelvis near x = 0. */
export const supine = (pose: Pose, ik: IK[] = []): Pick<SceneSpec, 'pose' | 'rot' | 'anchor' | 'contact' | 'ik'> => ({
  pose: merge(lying, pose),
  rot: ROT.supine,
  anchor: ['root', [0.05, T + 0.15, 0]],
  contact: { regions: ['chest', 'abdomen', 'hip', 'head'], d: T },
  ik
});
export const rightSideDown = (pose: Pose, ik: IK[] = []): Pick<SceneSpec, 'pose' | 'rot' | 'anchor' | 'contact' | 'ik'> => ({
  pose: merge(lying, pose),
  rot: ROT.rightDown,
  anchor: ['root', [0.05, T + 0.2, -0.05]],
  contact: { regions: ['chest', 'hip', 'thigh.R', 'leg.R'], d: T },
  ik
});
export const LEG_R: [P, P] = ['lowerleg01.R', 'foot.R'];
export const FOOT_R: [P, P] = ['foot.R', 'toe3-1.R'];
export const MT3: P = { lerp: ['foot.R', 'toe3-1.R', 0.62] };

/** Knee bent, sole flat on a cassette at the foot end. */
const kneeUp = (dorsum: V3, pole: V3): IK => ({
  limb: 'leg.R',
  to: [0.6, DET + 0.07, 0.12],
  pole,
  end: { dir: [1, -0.35, dorsum[2] * -0.2], ref: dorsum },
  rest: { regions: ['foot.R'], d: DET }
});

export const lowerScenes: Record<string, SceneSpec> = {
  'foot-dp': {
    ...supine({}, [kneeUp([0.35, 1, 0], [0.4, 1, 0.05])]),
    equip: [table],
    det: { at: MT3, d: DET, size: [0.3, 0.24], upFrom: FOOT_R },
    cr: { dir: [-0.174, -0.985, 0], through: MT3, sid: 1.0 },
    angle: { ref: [0, 1, 0] },
    field: [0.26, 0.12],
    views: [OVER, close(10, 30, 1.1)]
  },
  'foot-oblique': {
    ...supine({}, [kneeUp([0.3, 0.75, -0.6], [0.4, 0.9, -0.45])]),
    equip: [table, { k: 'wedge', angle: 35, at: MT3, y: DET, alignTo: [{ p: MT3, off: [0, 0, 0.1] }, MT3], len: 0.12, width: 0.16 }],
    det: { at: MT3, d: DET, size: [0.3, 0.24], upFrom: FOOT_R },
    cr: { dir: [0, -1, 0], through: MT3, sid: 1.0 },
    field: [0.26, 0.12],
    views: [OVER, close(10, 30, 1.1)]
  },
  'foot-lat': {
    ...rightSideDown(
      { 'thigh.L': { dir: [0.05, -0.95, -0.3], ref: [0, 0, 1] }, 'leg.L': { dir: [0, -1, -0.15], ref: [0, 0, 1] } },
      [{ limb: 'leg.R', to: [0.55, DET + 0.08, 0.1], pole: [0, 0.1, 1], end: { dir: [0, 0, 1], ref: [-1, 0, 0] }, rest: { regions: ['foot.R'], d: DET } }]
    ),
    contact: { regions: ['chest', 'hip'], d: T },
    equip: [table],
    det: { at: MT3, d: DET, size: [0.3, 0.24], upFrom: FOOT_R },
    cr: { dir: [0, -1, 0], through: MT3, sid: 1.0 },
    field: [0.26, 0.16],
    views: [OVER, close(30, 40, 1.1)]
  },
  'calcaneus-axial': {
    ...supine({}, [{ limb: 'leg.R', to: [0.66, DET + 0.07, 0.11], pole: [0, 1, 0], end: { dir: [0.15, 1, 0], ref: [-1, 0.15, 0] }, rest: { regions: ['foot.R', 'leg.R'], d: DET } }]),
    equip: [table],
    det: { at: { p: 'foot.R', off: [0.02, 0, 0] }, d: DET, size: [0.24, 0.18], up: [1, 0, 0] },
    cr: { dir: [-0.643, -0.766, 0], through: { p: 'foot.R', off: [0.03, -0.03, 0] }, sid: 1.0 },
    angle: { ref: [0, 1, 0] },
    field: [0.12, 0.1],
    views: [OVER, close(20, 15, 1.1)]
  },
  'ankle-ap': {
    ...supine({}, [{ limb: 'leg.R', to: [0.66, DET + 0.07, 0.11], pole: [0, 0.966, -0.259], end: { dir: [0.05, 0.966, -0.259], ref: [-1, 0.05, 0] }, rest: { regions: ['foot.R', 'leg.R'], d: DET } }]),
    equip: [table],
    det: { at: 'foot.R', d: DET, size: [0.3, 0.24], upFrom: LEG_R },
    cr: { dir: [0, -1, 0], through: 'foot.R', sid: 1.0 },
    field: [0.2, 0.12],
    views: [OVER, close(70, 30, 1.0)]
  },
  'ankle-lat': {
    ...rightSideDown(
      { 'thigh.L': { dir: [0.05, -0.95, -0.3], ref: [0, 0, 1] }, 'leg.L': { dir: [0, -1, -0.15], ref: [0, 0, 1] } },
      [{ limb: 'leg.R', to: [0.6, DET + 0.06, 0.04], pole: [0, 0.1, 1], end: { dir: [0, 0, 1], ref: [-1, 0, 0] }, rest: { regions: ['foot.R', 'leg.R'], d: DET } }]
    ),
    contact: { regions: ['chest', 'hip'], d: T },
    equip: [table],
    det: { at: 'foot.R', d: DET, size: [0.3, 0.24], upFrom: LEG_R },
    cr: { dir: [0, -1, 0], through: 'foot.R', sid: 1.0 },
    field: [0.22, 0.14],
    views: [OVER, close(30, 40, 1.1)]
  },
  'knee-ap': {
    ...supine({ 'thigh.R': { dir: [-0.04, -1, 0], ref: [0.06, 0, 1] }, 'leg.R': { dir: [-0.02, -1, 0], ref: [0.06, 0, 1] } }),
    equip: [table],
    det: { at: 'lowerleg01.R', d: BUCKY, size: [0.3, 0.24], up: [1, 0, 0], kind: 'hidden' },
    cr: { dir: [0, -1, 0], through: 'lowerleg01.R', sid: 1.0 },
    field: [0.22, 0.14],
    views: [OVER, close(35, 35, 1.2)]
  },
  'knee-lat': {
    ...rightSideDown({
      'thigh.R': { dir: [-0.05, -0.97, 0.25], ref: [0, 0, 1] },
      'leg.R': { dir: [-0.03, -0.985, -0.17], ref: [0, 0, 1] },
      'thigh.L': { dir: [0.05, -0.95, -0.3], ref: [0, 0, 1] },
      'leg.L': { dir: [0, -1, -0.2], ref: [0, 0, 1] }
    }),
    equip: [table],
    det: { at: 'lowerleg01.R', d: BUCKY, size: [0.3, 0.24], up: [1, 0, 0], kind: 'hidden' },
    cr: { dir: [-0.105, -0.995, 0], through: 'lowerleg01.R', sid: 1.0 },
    angle: { ref: [0, 1, 0] },
    field: [0.22, 0.16],
    views: [OVER, close(20, 30, 1.2)]
  },
  'knee-skyline': {
    ...supine({}, [
      { limb: 'leg.R', to: [1.32, T - 0.2, 0.1], pole: [1, 1, 0], end: { dir: [0.5, 0.7, 0], ref: [-0.7, 0.5, 0] } },
      { limb: 'leg.L', to: [1.32, T - 0.2, -0.1], pole: [1, 1, 0], end: { dir: [0.5, 0.7, 0], ref: [-0.7, 0.5, 0] } }
    ]),
    anchor: ['root', [0.6, T + 0.15, 0]],
    equip: [table, { k: 'pad', at: [1.36, 0.27, 0], size: [0.24, 0.54, 0.46] }],
    det: { at: { p: { lerp: ['lowerleg01.L', 'lowerleg01.R', 0.5] }, off: [0.26, -0.15, 0] }, n: [-0.866, 0.5, 0], up: [0, 0, 1], size: [0.3, 0.24] },
    cr: { dir: [0.866, -0.5, 0], through: { p: { lerp: ['lowerleg01.L', 'lowerleg01.R', 0.5] }, off: [-0.02, 0.03, 0] }, sid: 1.0 },
    angle: { ref: [-1, 0, 0], label: '30°' },
    field: [0.24, 0.1],
    views: [{ az: 10, el: 18, dist: 3.2 }, close(0, 10, 1.3)]
  },
  'knee-schuss': {
    pose: merge(standing, {
      trunk: { rot: [12, 0, 0] },
      'thigh.L': { dir: [0.06, -0.97, 0.26], ref: [0, 0.26, 1] },
      'leg.L': { dir: [0.02, -0.97, -0.26], ref: [0, -0.26, 1] },
      'thigh.R': { dir: [-0.06, -0.97, 0.26], ref: [0, 0.26, 1] },
      'leg.R': { dir: [-0.02, -0.97, -0.26], ref: [0, -0.26, 1] },
      'foot.L': { dir: [0.05, -0.4, 1], ref: [0, 1, 0.4] },
      'foot.R': { dir: [-0.05, -0.4, 1], ref: [0, 1, 0.4] }
    }),
    rot: ROT.faceMinusZ,
    anchor: ['root', [0, 0.9, 0.3]],
    contact: [
      { regions: ['foot'], d: 0 },
      { regions: ['leg', 'thigh'], n: [0, 0, 1], d: 0.006 }
    ],
    equip: [{ k: 'stand', centre: 0.5 }],
    det: { at: [0, 0.5, 0], n: [0, 0, 1], up: [1, 0, 0], size: [0.43, 0.35], kind: 'hidden' },
    cr: { dir: [0, -0.174, -0.985], through: { lerp: ['lowerleg01.L', 'lowerleg01.R', 0.5] }, sid: 1.0 },
    angle: { ref: [0, 0, 1] },
    field: [0.36, 0.22],
    views: [{ az: 60, el: 12, dist: 3.3 }, close(88, 5, 1.4)]
  },
  'pelvis-ap': {
    ...supine(
      {
        'thigh.R': { dir: [-0.05, -1, 0], ref: [0.3, 0, 1] },
        'thigh.L': { dir: [0.05, -1, 0], ref: [-0.3, 0, 1] },
        'leg.R': { dir: [-0.02, -1, 0], ref: [0.3, 0, 1] },
        'leg.L': { dir: [0.02, -1, 0], ref: [-0.3, 0, 1] },
        'foot.R': { dir: [0.3, -0.7, 0.6], ref: [0.2, 0.6, 0.75] },
        'foot.L': { dir: [-0.3, -0.7, 0.6], ref: [-0.2, 0.6, 0.75] },
        ...armsCrossed
      },
      [
        
        
      ]
    ),
    equip: [table],
    det: { at: { p: { lerp: ['@ASIS.L', '@ASIS.R', 0.5] }, off: [0.05, 0, 0] }, d: BUCKY, size: [0.43, 0.35], up: [0, 0, 1], kind: 'hidden' },
    cr: { dir: [0, -1, 0], through: { p: { lerp: ['@ASIS.L', '@ASIS.R', 0.5] }, off: [0.05, 0, 0] }, sid: 1.1 },
    lines: [{ a: '@ASIS.R', b: '@ASIS.L', extend: 0.05 }],
    roi: { at: { p: { lerp: ['@ASIS.L', '@ASIS.R', 0.5] }, off: [0.05, 0, 0] }, r: 0.2 },
    field: [0.38, 0.28],
    views: [OVER, { az: 20, el: 55, dist: 1.8 }]
  },
  'hip-ap': {
    ...supine({ 'thigh.R': { dir: [-0.05, -1, 0], ref: [0.3, 0, 1] }, 'leg.R': { dir: [-0.02, -1, 0], ref: [0.3, 0, 1] }, 'foot.R': { dir: [0.3, -0.7, 0.6], ref: [0.2, 0.6, 0.75] } }),
    equip: [table],
    det: { at: { p: 'upperleg01.R', off: [0.04, 0, 0.02] }, d: BUCKY, size: [0.3, 0.24], up: [1, 0, 0], kind: 'hidden' },
    cr: { dir: [0, -1, 0], through: { p: 'upperleg01.R', off: [0.04, 0, 0.02] }, sid: 1.1 },
    lines: [{ a: '@ASIS.R', b: '@symphysis', extend: 0.03 }],
    roi: { at: { p: 'upperleg01.R', off: [0.04, 0, 0.02] }, r: 0.12 },
    field: [0.24, 0.2],
    views: [OVER, { az: 30, el: 50, dist: 1.4 }]
  },
  'hip-lauenstein': {
    ...supine({}, [{ limb: 'leg.R', to: { p: 'lowerleg01.L', off: [0, 0.06, 0.07] }, pole: [0.5, 0.6, 0.7], end: { dir: [1, -0.2, -0.2], ref: [0, 0.3, 1] } }]),
    equip: [table],
    det: { at: { p: 'upperleg01.R', off: [0.04, 0, 0.02] }, d: BUCKY, size: [0.3, 0.24], up: [1, 0, 0], kind: 'hidden' },
    cr: { dir: [0, -1, 0], through: { p: 'upperleg01.R', off: [0.04, 0, 0.02] }, sid: 1.1 },
    roi: { at: { p: 'upperleg01.R', off: [0.04, 0, 0.02] }, r: 0.12 },
    field: [0.24, 0.2],
    views: [OVER, { az: 30, el: 50, dist: 1.6 }]
  },
  'hip-lequesne': {
    pose: standing,
    rot: [['y', 245]],
    anchor: ['upperleg01.R', [0, 0.95, 0.2]],
    contact: [
      { regions: ['foot'], d: 0 },
      { regions: ['hip', 'thigh.R', 'abdomen'], n: [0, 0, 1], d: 0.006 }
    ],
    equip: [{ k: 'stand', centre: 0.95 }],
    det: { at: [0, 0.95, 0], n: [0, 0, 1], up: [0, 1, 0], size: [0.3, 0.24], kind: 'hidden' },
    cr: { dir: [0, 0, -1], through: 'upperleg01.R', sid: 1.0 },
    roi: { at: 'upperleg01.R', r: 0.12 },
    field: [0.26, 0.22],
    views: [
      { az: 30, el: 22, dist: 3.4 },
      { az: 70, el: 38, dist: 2.2, target: [0, 0.95, 0.25] }
    ]
  }
};
