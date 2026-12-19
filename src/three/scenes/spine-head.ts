import type { Pose } from '../body';
import type { SceneSpec, View } from '../scene';
import { BUCKY, ROT, T, armsCrossed, lying, merge, seated, standing } from './kit';

const OVER: View = { az: 40, el: 16, dist: 3.6 };
export const atStand = (pose: Pose, rot: SceneSpec['rot'], centre: number, regions: string[], anchorZ = 0.3): Pick<SceneSpec, 'pose' | 'rot' | 'anchor' | 'contact' | 'equip' | 'det'> => ({
  pose,
  rot,
  anchor: ['root', [0, 1.0, anchorZ]],
  contact: [
    { regions: ['foot'], d: 0 },
    { regions, n: [0, 0, 1], d: 0.006 }
  ],
  equip: [{ k: 'stand', centre }],
  det: { at: [0, centre, 0], n: [0, 0, 1], up: [0, 1, 0], size: [0.24, 0.18], kind: 'hidden' }
});
const C4 = 'neck02';

export const spineScenes: Record<string, SceneSpec> = {
  'cspine-ap': {
    ...atStand(merge(standing, { head: { rot: [-14, 0, 0] } }), ROT.facePlusZ, 1.47, ['chest', 'neck', 'head']),
    cr: { dir: [0, 0.259, -0.966], through: { p: C4, off: [0, 0, 0.04] }, sid: 1.0 },
    angle: { ref: [0, 0, 1] },
    field: [0.2, 0.12],
    views: [OVER, { az: 75, el: 6, dist: 1.6 }]
  },
  'cspine-lat': {
    ...atStand(merge(standing, { head: { rot: [-8, 0, 0] }, 'clavicle.L': { rot: [0, 0, -8] }, 'clavicle.R': { rot: [0, 0, 8] } }), [['y', 90]], 1.47, ['shoulder', 'head', 'neck']),
    cr: { dir: [0, 0, -1], through: C4, sid: 1.5 },
    field: [0.22, 0.16],
    views: [OVER, { az: 62, el: 6, dist: 1.8 }]
  },
  'cspine-odontoid': {
    ...atStand(standing, ROT.facePlusZ, 1.52, ['chest', 'neck', 'head']),
    cr: { dir: [0, 0, -1], through: { p: '@acanthion', off: [0, -0.025, 0] }, sid: 1.0 },
    lines: [{ a: { p: '@acanthion', off: [0, -0.012, 0] }, b: { p: '@EAM.R', off: [0, -0.03, 0] } }],
    field: [0.12, 0.12],
    views: [OVER, { az: 70, el: 6, dist: 1.4 }]
  },
  'lspine-ap': {
    pose: merge(lying, armsCrossed),
    rot: ROT.supine,
    anchor: ['root', [0.05, T + 0.15, 0]],
    contact: { regions: ['chest', 'abdomen', 'hip', 'head'], d: T },
    ik: [
      { limb: 'leg.R', to: [0.48, T + 0.1, 0.12], pole: [0.3, 1, 0.05], end: { dir: [1, -0.35, 0], ref: [0.35, 1, 0] }, rest: { regions: ['foot.R'], d: T } },
      { limb: 'leg.L', to: [0.48, T + 0.1, -0.12], pole: [0.3, 1, -0.05], end: { dir: [1, -0.35, 0], ref: [0.35, 1, 0] }, rest: { regions: ['foot.L'], d: T } },
      
      
    ],
    equip: [{ k: 'table' }],
    det: { at: 'spine04', d: BUCKY, size: [0.43, 0.35], up: [1, 0, 0], kind: 'hidden' },
    cr: { dir: [0, -1, 0], through: 'spine04', sid: 1.1 },
    field: [0.4, 0.16],
    roi: { at: 'spine04', r: 0.18 },
    views: [{ az: 30, el: 26, dist: 3.4 }, { az: 25, el: 45, dist: 1.9 }]
  },
  'lspine-lat': {
    pose: merge(lying, {
      'thigh.L': { dir: [0.05, -0.5, 0.86], ref: [0, 0.86, 0.5] },
      'leg.L': { dir: [0, -1, 0.05], ref: [0, 0, 1] },
      'thigh.R': { dir: [-0.05, -0.5, 0.86], ref: [0, 0.86, 0.5] },
      'leg.R': { dir: [0, -1, 0.05], ref: [0, 0, 1] },
      'arm.L': { dir: [0.05, -0.1, 1], ref: [0, 1, 0] },
      'forearm.L': { dir: [-0.3, 0.6, 0.75], ref: [0, 0, -1] },
      'arm.R': { dir: [-0.05, -0.1, 1], ref: [0, 1, 0] },
      'forearm.R': { dir: [0.3, 0.6, 0.75], ref: [0, 0, -1] }
    }),
    rot: ROT.leftDown,
    anchor: ['root', [-0.05, T + 0.2, 0.1]],
    contact: { regions: ['chest', 'hip', 'thigh.L'], d: T },
    equip: [{ k: 'table' }, { k: 'pad', at: [0.62, T, 0], size: [0.22, 0.12, 0.3] }],
    det: { at: 'spine04', d: BUCKY, size: [0.43, 0.35], up: [1, 0, 0], kind: 'hidden' },
    cr: { dir: [0, -1, 0], through: 'spine04', sid: 1.1 },
    field: [0.4, 0.18],
    roi: { at: 'spine04', r: 0.18 },
    views: [{ az: 25, el: 24, dist: 3.4 }, { az: 10, el: 55, dist: 1.8 }]
  }
};

export const head = (s: Partial<SceneSpec> & Pick<SceneSpec, 'cr' | 'field' | 'views'>, pose: Pose, rot: SceneSpec['rot'], regions = ['head']): SceneSpec =>
  ({
    ...atStand(merge(standing, pose), rot, 1.52, regions),
    ...s
  }) as SceneSpec;

export const headScenes: Record<string, SceneSpec> = {
  'skull-pa': head(
    {
      cr: { dir: [0, 0, -1], through: '@nasion', sid: 1.0 },
      lines: [{ a: '@canthus.R', b: '@EAM.R' }],
      field: [0.26, 0.2],
      roi: { at: { lerp: ['@nasion', '@inion', 0.5] }, r: 0.14 },
      views: [OVER, { az: 92, el: 4, dist: 1.2 }]
    },
    { head: { rot: [6, 0, 0] } },
    ROT.faceMinusZ
  ),
  'skull-lat': head(
    {
      cr: { dir: [0, 0, -1], through: { p: '@EAM.R', off: [0, 0.05, 0] }, sid: 1.0 },
      lines: [{ a: { p: '@canthus.L', off: [0, -0.015, 0] }, b: '@EAM.L' }],
      field: [0.26, 0.22],
      roi: { at: { lerp: ['@nasion', '@inion', 0.5] }, r: 0.14 },
      views: [{ az: -50, el: 16, dist: 3.6 }, { az: -65, el: 6, dist: 1.4 }]
    },
    { trunk: { rot: [0, 0, 6] }, neck: { rot: [0, 0, 8] }, head: { rot: [0, 0, 6] } },
    [['y', -90]],
    ['head', 'shoulder.R']
  ),
  'sinus-blondeau': head(
    {
      cr: { dir: [0, 0, -1], through: '@acanthion', sid: 1.0 },
      lines: [{ a: '@EAM.R', b: '@canthus.R', extend: 0.1 }],
      angle: { ref: [0, 1, 0], to: ['@EAM.R', '@canthus.R'], at: '@EAM.R', r: 0.12, label: '45°' },
      field: [0.24, 0.18],
      roi: { at: '@acanthion', r: 0.1 },
      views: [OVER, { az: 90, el: 4, dist: 1.2 }]
    },
    { neck: { rot: [-22, 0, 0] }, head: { rot: [-22, 0, 0] } },
    ROT.faceMinusZ
  ),
  'skull-hirtz': {
    ...seated([0, 0.55, 0.62], { trunk: { rot: [-22, 0, 0] }, neck: { rot: [-38, 0, 0] }, head: { rot: [-36, 0, 0] } }, 1),
    equip: [{ k: 'stand', centre: 1.2 }, { k: 'stool' }],
    det: { at: [0, 1.2, 0], n: [0, 0, 1], up: [0, 1, 0], size: [0.3, 0.24], kind: 'hidden' },
    cr: { dir: [0, 0, -1], through: { lerp: ['@gonion.L', '@gonion.R', 0.5] }, sid: 1.0 },
    lines: [{ a: { p: '@canthus.R', off: [0, -0.015, 0] }, b: '@EAM.R' }],
    field: [0.26, 0.22],
    roi: { at: { lerp: ['@nasion', '@inion', 0.5] }, r: 0.14 },
    views: [OVER, { az: 90, el: 6, dist: 1.6 }]
  }
};
