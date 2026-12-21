import type { DigitPose, Pose, V3 } from '../body';
import type { Equip, P, SceneSpec, View } from '../scene';
import { DET, ROT, leftOnLap, merge, seated, standing } from './kit';

export const OVER: View = { az: 58, el: 24, dist: 2.7 };
export const close = (az = 30, el = 55, dist = 0.9): View => ({ az, el, dist });

interface LimbOpts {
  /** Seat: normal, or low so that the shoulder is at table height. */
  low?: boolean;
  trunk?: V3;
  /** Wrist target on the table. */
  w: V3;
  palm: V3;
  /** Where the point of the elbow goes. */
  pole: V3;
  /** Fingers direction (defaults to the forearm axis). */
  fingers?: V3;
  digits?: DigitPose;
  rest?: string[];
  through: P;
  /** Detector centre (snapped to the cassette plane), size, and the two points its long side follows. */
  det: P;
  size: [number, number];
  long: [P, P];
  field: [number, number];
  cr?: V3;
  angle?: SceneSpec['angle'];
  equip?: Equip[];
  close?: View;
}

/** Seated patient, right upper limb on a cassette on the table. */
export function limb(o: LimbOpts): SceneSpec {
  const root: V3 = o.low ? [0.5, 0.5, 0.6] : [0.5, 0.58, 0.64];
  const base = seated(root, { trunk: { rot: o.trunk ?? (o.low ? [12, 0, -12] : [8, 0, 0]) } } as Pose);
  if (o.digits) base.pose = merge(base.pose, { fingers: { R: o.digits } });
  return {
    ...base,
    ik: [
      ...base.ik,
      leftOnLap(root),
      { limb: 'arm.R', to: o.w, pole: o.pole, end: { dir: o.fingers, ref: o.palm }, rest: { regions: o.rest ?? ['hand.R', 'forearm.R'], d: DET } }
    ],
    equip: [{ k: 'table' }, { k: 'stool' }, ...(o.equip ?? [])],
    det: { at: o.det, d: DET, size: o.size, upFrom: o.long },
    cr: { dir: o.cr ?? [0, -1, 0], through: o.through, sid: 1.0 },
    angle: o.angle,
    field: o.field,
    views: [OVER, o.close ?? close()]
  };
}

export const FOREARM: [P, P] = ['lowerarm01.R', 'wrist.R'];
export const HAND: [P, P] = ['wrist.R', 'finger3-1.R'];
const PRONE_PALM: V3 = [0, -1, 0];
const FLAT_POLE: V3 = [0.35, -1, 0.5];

export const upperScenes: Record<string, SceneSpec> = {
  'hand-pa': limb({
    w: [0.56, DET + 0.03, 0.16],
    palm: PRONE_PALM,
    pole: FLAT_POLE,
    digits: { spread: 6, thumb: 16 },
    through: 'finger3-1.R',
    det: 'finger3-1.R',
    size: [0.3, 0.24],
    long: HAND,
    field: [0.21, 0.14]
  }),
  'hand-oblique': limb({
    w: [0.56, DET + 0.03, 0.16],
    palm: [0.7, -0.7, 0],
    pole: FLAT_POLE,
    digits: { spread: 4, thumb: 10, curl: 4 },
    through: 'finger3-1.R',
    det: 'finger3-1.R',
    size: [0.3, 0.24],
    long: HAND,
    field: [0.21, 0.14],
    equip: [{ k: 'wedge', angle: 40, at: { p: 'finger2-2.R', off: [0.02, 0, 0] }, y: DET, alignTo: ['finger5-1.R', 'finger2-1.R'], len: 0.1, width: 0.11, rotY: 0 }]
  }),
  'wrist-pa': limb({
    low: true,
    w: [0.56, DET + 0.03, 0.12],
    palm: PRONE_PALM,
    pole: [0.6, -0.6, 0.6],
    digits: { curl: 28, thumb: 10, thumbCurl: 15 },
    rest: ['forearm.R', 'hand.R'],
    through: { p: 'wrist.R', off: [0, 0, -0.012] },
    det: 'wrist.R',
    size: [0.24, 0.18],
    long: FOREARM,
    field: [0.14, 0.1]
  }),
  'wrist-lat': limb({
    low: true,
    w: [0.56, DET + 0.03, 0.12],
    palm: [-1, 0, 0],
    pole: [0.6, -0.4, 0.7],
    digits: { spread: -3, curl: 8, thumb: -6 },
    through: 'wrist.R',
    det: 'wrist.R',
    size: [0.24, 0.18],
    long: FOREARM,
    field: [0.14, 0.1]
  }),
  'wrist-scaphoid': limb({
    low: true,
    w: [0.56, DET + 0.03, 0.12],
    palm: PRONE_PALM,
    pole: [0.6, -0.6, 0.6],
    fingers: [0.45, -0.05, -0.9],
    digits: { spread: 4, thumb: 12 },
    through: { p: 'wrist.R', off: [-0.012, 0, -0.008] },
    det: 'wrist.R',
    size: [0.24, 0.18],
    long: FOREARM,
    field: [0.1, 0.08],
    cr: [0, -0.966, 0.259],
    angle: { ref: [0, 1, 0] },
    close: close(80, 25, 1.0)
  }),
  'forearm-ap': limb({
    low: true,
    trunk: [6, 0, -22],
    w: [0.62, DET + 0.03, -0.02],
    palm: [0, 1, 0],
    pole: [0, -1, 0.15],
    through: 'lowerarm02.R',
    det: 'lowerarm02.R',
    size: [0.4, 0.3],
    long: FOREARM,
    field: [0.34, 0.12],
    close: close(40, 50, 1.25)
  }),
  'forearm-lat': limb({
    low: true,
    w: [0.62, DET + 0.03, 0.04],
    palm: [-1, 0, 0],
    pole: [0.8, -0.3, 0.6],
    digits: { spread: -3, curl: 8 },
    rest: ['forearm.R'],
    through: 'lowerarm02.R',
    det: 'lowerarm02.R',
    size: [0.4, 0.3],
    long: FOREARM,
    field: [0.34, 0.12],
    close: close(40, 50, 1.25)
  }),
  'elbow-ap': limb({
    low: true,
    trunk: [6, 0, -22],
    w: [0.62, DET + 0.03, -0.02],
    palm: [0, 1, 0],
    pole: [0, -1, 0.15],
    through: { p: 'lowerarm01.R', off: [0, 0, -0.015] },
    det: 'lowerarm01.R',
    size: [0.24, 0.18],
    long: FOREARM,
    field: [0.16, 0.1]
  }),
  'elbow-lat': limb({
    low: true,
    w: [0.56, DET + 0.03, 0.04],
    palm: [-1, 0, 0],
    pole: [0.8, -0.2, 0.6],
    digits: { spread: -3, curl: 8 },
    rest: ['forearm.R', 'arm.R'],
    through: 'lowerarm01.R',
    det: 'lowerarm01.R',
    size: [0.24, 0.18],
    long: FOREARM,
    field: [0.16, 0.1]
  }),
  'shoulder-ap': {
    pose: standing,
    rot: ROT.facePlusZ,
    anchor: ['upperarm01.R', [0.05, 1.42, 0.2]],
    contact: [
      { regions: ['foot'], d: 0 },
      { regions: ['chest', 'shoulder.R'], n: [0, 0, 1], d: 0.006 }
    ],
    equip: [{ k: 'stand', centre: 1.4 }],
    det: { at: [0, 1.4, 0], n: [0, 0, 1], up: [0, 1, 0], size: [0.3, 0.24], kind: 'hidden' },
    cr: { dir: [0, 0, -1], through: { p: 'upperarm01.R', off: [0.02, -0.02, 0] }, sid: 1.0 },
    field: [0.22, 0.2],
    views: [
      { az: 40, el: 14, dist: 3.4 },
      { az: 65, el: 10, dist: 1.5, target: [0, 1.38, 0.15] }
    ]
  },
  'shoulder-y': {
    pose: standing,
    rot: [['y', 230]],
    anchor: ['upperarm01.R', [0, 1.42, 0.2]],
    contact: [
      { regions: ['foot'], d: 0 },
      { regions: ['shoulder.R', 'arm.R', 'chest'], n: [0, 0, 1], d: 0.006 }
    ],
    equip: [{ k: 'stand', centre: 1.4 }],
    det: { at: [0, 1.4, 0], n: [0, 0, 1], up: [0, 1, 0], size: [0.3, 0.24], kind: 'hidden' },
    cr: { dir: [0, 0, -1], through: 'upperarm01.R', sid: 1.0 },
    field: [0.26, 0.2],
    views: [
      { az: 25, el: 30, dist: 3.4 },
      { az: 30, el: 62, dist: 1.8, target: [0, 1.35, 0.2] }
    ]
  },
  'clavicle-ap': {
    pose: merge(standing, { head: { rot: [0, 25, 0] } }),
    rot: ROT.facePlusZ,
    anchor: ['clavicle.R>', [0, 1.45, 0.2]],
    contact: [
      { regions: ['foot'], d: 0 },
      { regions: ['chest', 'shoulder'], n: [0, 0, 1], d: 0.006 }
    ],
    equip: [{ k: 'stand', centre: 1.42 }],
    det: { at: [0, 1.42, 0], n: [0, 0, 1], up: [1, 0, 0], size: [0.3, 0.24], kind: 'hidden' },
    cr: { dir: [0, 0, -1], through: 'clavicle.R>', sid: 1.0 },
    field: [0.24, 0.12],
    views: [
      { az: 40, el: 14, dist: 3.4 },
      { az: 65, el: 10, dist: 1.5, target: [0, 1.42, 0.15] }
    ]
  }
};
