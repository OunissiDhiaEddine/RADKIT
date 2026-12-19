import type { Pose } from '../body';
import type { SceneSpec, View } from '../scene';
import { BUCKY, ROT, T, lying, merge, standing } from './kit';

const OVER: View = { az: 40, el: 18, dist: 4.2 };
export const handsOnHips: Pose = {
  'arm.L': { dir: [0.45, -0.8, 0.35], ref: [0.2, 0.3, 1] },
  'forearm.L': { dir: [-0.45, -0.7, -0.55], ref: [1, 0, 0] },
  'hand.L': { dir: [-0.2, -1, -0.3], ref: [1, 0, 0] },
  'arm.R': { dir: [-0.45, -0.8, 0.35], ref: [-0.2, 0.3, 1] },
  'forearm.R': { dir: [0.45, -0.7, -0.55], ref: [-1, 0, 0] },
  'hand.R': { dir: [0.2, -1, -0.3], ref: [-1, 0, 0] }
};
export const armsUp: Pose = {
  'arm.L': { dir: [0.25, 1, 0.12], ref: [0, 0, 1] },
  'forearm.L': { dir: [-1, 0.45, 0.05], ref: [0, -1, 0] },
  'hand.L': { dir: [-1, 0.3, 0], ref: [0, -1, 0] },
  'arm.R': { dir: [-0.25, 1, 0.12], ref: [0, 0, 1] },
  'forearm.R': { dir: [1, 0.55, 0.05], ref: [0, -1, 0] },
  'hand.R': { dir: [1, 0.3, 0], ref: [0, -1, 0] }
};
const T7 = { p: 'spine01', off: [0, -0.06, 0] as [number, number, number] };

export const trunkScenes: Record<string, SceneSpec> = {
  'chest-pa': {
    pose: merge(standing, handsOnHips, { head: { rot: [-12, 0, 0] } }),
    rot: ROT.faceMinusZ,
    anchor: ['root', [0, 1.0, 0.3]],
    contact: [
      { regions: ['foot'], d: 0 },
      { regions: ['chest'], n: [0, 0, 1], d: 0.006 }
    ],
    equip: [{ k: 'stand', centre: 1.3 }],
    det: { at: [0, 1.3, 0], n: [0, 0, 1], up: [0, 1, 0], size: [0.43, 0.35], kind: 'hidden' },
    cr: { dir: [0, 0, -1], through: T7, sid: 1.8 },
    field: [0.4, 0.36],
    roi: { at: T7, r: 0.22 },
    views: [OVER, { az: 90, el: 6, dist: 2.6, target: [0, 1.25, 0.5] }]
  },
  'chest-lat': {
    pose: merge(standing, armsUp, { head: { rot: [-8, 0, 0] } }),
    rot: [['y', 90]],
    anchor: ['root', [0, 1.0, 0.3]],
    contact: [
      { regions: ['foot'], d: 0 },
      { regions: ['chest', 'abdomen'], n: [0, 0, 1], d: 0.006 }
    ],
    equip: [{ k: 'stand', centre: 1.3 }],
    det: { at: [0, 1.3, 0], n: [0, 0, 1], up: [0, 1, 0], size: [0.43, 0.35], kind: 'hidden' },
    cr: { dir: [0, 0, -1], through: { p: 'spine01', off: [0.05, -0.06, 0] }, sid: 1.8 },
    field: [0.4, 0.32],
    roi: { at: { p: 'spine01', off: [0.05, -0.06, 0] }, r: 0.2 },
    views: [OVER, { az: 20, el: 8, dist: 2.4, target: [0, 1.3, 0.2] }]
  },
  'chest-ap-bed': {
    pose: merge(lying, {
      'thigh.L': { dir: [0.05, -0.5, 0.87], ref: [0, 0.87, 0.5] },
      'leg.L': { dir: [0.02, -0.5, 0.87], ref: [0, 0.87, 0.5] },
      'thigh.R': { dir: [-0.05, -0.5, 0.87], ref: [0, 0.87, 0.5] },
      'leg.R': { dir: [-0.02, -0.5, 0.87], ref: [0, 0.87, 0.5] },
      'foot.L': { dir: [0.1, 0.3, 1], ref: [0, 1, -0.3] },
      'foot.R': { dir: [-0.1, 0.3, 1], ref: [0, 1, -0.3] }
    }),
    rot: [['x', -30], ['y', 90]],
    anchor: ['root', [0.02, 0.8, 0]],
    contact: [
      { regions: ['chest', 'abdomen'], n: [0.866, 0.5, 0], d: 0.315 },
      { regions: ['hip', 'thigh'], d: 0.7 }
    ],
    equip: [
      { k: 'bed', at: [0.1, 0, 0], back: 60, h: 0.7 }
    ],
    det: { at: T7, n: [0.866, 0.5, 0], up: [-0.5, 0.866, 0], d: 0.333, size: [0.43, 0.35] },
    cr: { dir: [-0.82, -0.57, 0], through: T7, sid: 1.1 },
    field: [0.4, 0.36],
    roi: { at: T7, r: 0.22 },
    tube: 'mobile',
    views: [{ az: 60, el: 20, dist: 4.6 }, { az: 0, el: 12, dist: 2.6 }]
  },
  'abdomen-ap': {
    pose: lying,
    rot: ROT.supine,
    anchor: ['root', [0.05, T + 0.15, 0]],
    contact: { regions: ['chest', 'abdomen', 'hip', 'head'], d: T },
    equip: [{ k: 'table' }],
    det: { at: 'spine04', d: BUCKY, size: [0.43, 0.35], up: [1, 0, 0], kind: 'hidden' },
    cr: { dir: [0, -1, 0], through: 'spine04', sid: 1.1 },
    field: [0.42, 0.34],
    roi: { at: 'spine04', r: 0.22 },
    views: [{ az: 30, el: 26, dist: 3.6 }, { az: 20, el: 55, dist: 2.0 }]
  },
  'abdomen-erect': {
    pose: standing,
    rot: ROT.facePlusZ,
    anchor: ['root', [0, 1.0, 0.3]],
    contact: [
      { regions: ['foot'], d: 0 },
      { regions: ['hip', 'abdomen', 'chest'], n: [0, 0, 1], d: 0.006 }
    ],
    equip: [{ k: 'stand', centre: 1.1 }],
    det: { at: [0, 1.1, 0], n: [0, 0, 1], up: [0, 1, 0], size: [0.43, 0.35], kind: 'hidden' },
    cr: { dir: [0, 0, -1], through: 'spine03', sid: 1.1 },
    field: [0.42, 0.34],
    roi: { at: 'spine03', r: 0.22 },
    views: [OVER, { az: 70, el: 8, dist: 2.6, target: [0, 1.1, 0.2] }]
  }
};
