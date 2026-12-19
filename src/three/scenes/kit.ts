import type { Pose, V3 } from '../body';
import type { IK, SceneSpec } from '../scene';

/** World conventions: metres, floor y=0, table long axis X (top at T), wall stand front face at z=0 facing +Z. */
export const T = 0.8;
/** Face of a cassette lying on the table top. */
export const DET = T + 0.0185;
/** Detector in the table Bucky, under the top. */
export const BUCKY = T - 0.075;

export const ROT = {
  faceMinusZ: [['y', 180]],
  facePlusZ: [],
  /** Supine on the table, head towards -X; patient's right side towards +Z (the viewer). */
  supine: [['x', -90], ['y', 90]],
  /** Prone, head towards -X; patient's left side towards +Z. */
  prone: [['x', 90], ['y', -90]],
  /** Lying on the right side, head towards -X, facing +Z. */
  rightDown: [['x', -90], ['y', 90], ['x', 90]],
  /** Lying on the left side, head towards +X, facing +Z. */
  leftDown: [['x', -90], ['y', -90], ['x', 90]]
} as Record<string, SceneSpec['rot']>;

/** Standing, arms along the body, palms against the thighs. */
export const standing: Pose = {
  'arm.L': { dir: [0.13, -1, 0], ref: [0, 0, 1] },
  'forearm.L': { dir: [0.08, -1, 0.06], ref: [-1, 0, 0.1] },
  'hand.L': { dir: [0.05, -1, 0.06], ref: [-1, 0, 0.1] },
  'arm.R': { dir: [-0.13, -1, 0], ref: [0, 0, 1] },
  'forearm.R': { dir: [-0.08, -1, 0.06], ref: [1, 0, 0.1] },
  'hand.R': { dir: [-0.05, -1, 0.06], ref: [1, 0, 0.1] },
  'thigh.L': { dir: [0.05, -1, 0], ref: [0, 0, 1] },
  'leg.L': { dir: [0.02, -1, -0.02], ref: [0, 0, 1] },
  'foot.L': { dir: [0.12, -0.4, 1], ref: [0, 1, 0.3] },
  'thigh.R': { dir: [-0.05, -1, 0], ref: [0, 0, 1] },
  'leg.R': { dir: [-0.02, -1, -0.02], ref: [0, 0, 1] },
  'foot.R': { dir: [-0.12, -0.4, 1], ref: [0, 1, 0.3] }
};

/** Lying (supine reference pose): arms along the body, legs extended, feet relaxed. */
export const lying: Pose = {
  ...standing,
  'foot.L': { dir: [0.15, -0.75, 0.6], ref: [0, 0.6, 0.75] },
  'foot.R': { dir: [-0.15, -0.75, 0.6], ref: [0, 0.6, 0.75] }
};

export const merge = (...p: Pose[]): Pose => Object.assign({}, ...p);

/** Seated on a stool at the long side of the table (z > 0), facing -Z. Feet on the floor. */
export function seated(root: V3, extra: Pose = {}, facing: 1 | -1 = -1): Pick<SceneSpec, 'pose' | 'rot' | 'anchor'> & { ik: IK[] } {
  const f = facing;
  return {
    pose: merge({ trunk: { rot: [8, 0, 0] }, head: { rot: [12, 0, 0] } }, standing, extra),
    rot: f < 0 ? ROT.faceMinusZ : ROT.facePlusZ,
    anchor: ['root', root],
    ik: [
      { limb: 'leg.L', to: [root[0] - 0.14 * -f, 0.08, root[2] + 0.5 * f], pole: [0, 0.6, f], end: { dir: [0.1 * f, -0.35, f], ref: [0, 1, 0.3 * f] }, rest: { regions: ['foot.L'], d: 0 } },
      { limb: 'leg.R', to: [root[0] + 0.14 * -f, 0.08, root[2] + 0.5 * f], pole: [0, 0.6, f], end: { dir: [-0.1 * f, -0.35, f], ref: [0, 1, 0.3 * f] }, rest: { regions: ['foot.R'], d: 0 } }
    ]
  };
}

/** Left forearm resting on the lap of a seated patient facing -Z. */
export const leftOnLap = (root: V3): IK => ({ limb: 'arm.L', to: [root[0] - 0.02, root[1] + 0.1, root[2] - 0.3], pole: [-0.4, -0.6, 0.6], end: { dir: [0.6, -0.2, -0.8], ref: [0, -1, 0] } });

export const hiddenBucky = (at: V3, size: [number, number], up: V3 = [1, 0, 0]): SceneSpec['det'] => ({ at, size, up, kind: 'hidden' });

/** Forearms crossed over the lower chest (lying patient), body space. */
export const armsCrossed: Pose = {
  'arm.R': { dir: [-0.25, -0.7, 0.55], ref: [0.4, 0, 0.6] },
  'forearm.R': { dir: [1, 0.35, 0.25], ref: [0, 0, -1] },
  'hand.R': { dir: [1, 0.3, 0], ref: [0, 0, -1] },
  'arm.L': { dir: [0.25, -0.8, 0.5], ref: [-0.4, 0, 0.6] },
  'forearm.L': { dir: [-1, 0.12, 0.25], ref: [0, 0, -1] },
  'hand.L': { dir: [-1, 0.3, 0], ref: [0, 0, -1] }
};
