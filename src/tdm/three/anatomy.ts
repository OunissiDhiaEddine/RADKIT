import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { Body } from '../../three/body';
import { chain, cone, ellipsoid, half, minus, mirror, polygonise, relief, tube, union, type P3, type Sdf } from './sdf';

/**
 * Schematic organs drawn inside RADKIT's own body mesh, in body space: metres, +Y towards the head,
 * +Z towards the front, +X the patient's left. Each part can be lit on its own to show where the
 * contrast is at a given phase.
 */
export type PartId =
  | 'brain'
  | 'eyes'
  | 'sinuses'
  | 'petrous'
  | 'lungs'
  | 'rightHeart'
  | 'leftHeart'
  | 'coronaries'
  | 'pulmonary'
  | 'svc'
  | 'aorta'
  | 'headArteries'
  | 'limbArteries'
  | 'visceral'
  | 'liver'
  | 'portal'
  | 'bileDucts'
  | 'spleen'
  | 'stomach'
  | 'pancreas'
  | 'kidneys'
  | 'adrenals'
  | 'ureters'
  | 'bladder'
  | 'bowel'
  | 'colon'
  | 'ivc'
  | 'legVeins'
  | 'armVein'
  | 'bones';

type P4 = [number, number, number, number];
const both = (pts: P4[]): P4[][] => [pts, pts.map(([x, y, z, r]) => [-x, y, z, r])];
const tubes = (list: P4[][], seg = 6, radial = 8) => mergeGeometries(list.map((p) => tube(p, seg, radial)));
const merge = (...g: THREE.BufferGeometry[]) => mergeGeometries(g);

/** Centre of the vertebral bodies: height → depth. */
const SPINE: [number, number][] = [
  [0.7, 0.03],
  [0.66, 0.032],
  [0.62, 0.028],
  [0.58, 0.014],
  [0.54, 0.002],
  [0.48, -0.006],
  [0.42, -0.002],
  [0.36, 0.01],
  [0.3, 0.026],
  [0.25, 0.034],
  [0.2, 0.03],
  [0.16, 0.018],
  [0.12, 0]
];
const spineZ = (y: number) => {
  const i = SPINE.findIndex((p) => p[0] <= y);
  if (i <= 0) return i ? SPINE[SPINE.length - 1][1] : SPINE[0][1];
  const [a, b] = [SPINE[i - 1], SPINE[i]];
  const t = (a[0] - y) / (a[0] - b[0]);
  return a[1] + (b[1] - a[1]) * (t * t * (3 - 2 * t));
};

function solids(): Partial<Record<PartId, THREE.BufferGeometry>> {
  const dome = (s: 1 | -1): Sdf => ellipsoid([s * 0.062, 0.3, 0.062], [0.075, s < 0 ? 0.093 : 0.083, 0.082]);
  const heartHole = ellipsoid([0.03, 0.42, 0.095], [0.056, 0.055, 0.055], [0, 0, -35]);
  const lung = (s: 1 | -1) =>
    minus(
      0.014,
      union(0.05, ellipsoid([s * 0.066, 0.42, 0.046], [0.056, 0.13, 0.076]), ellipsoid([s * 0.052, 0.5, 0.032], [0.042, 0.07, 0.05])),
      dome(s),
      heartHole,
      cone([0, 0.3, 0.02], [0, 0.6, 0.03], 0.018)
    );
  const lo = (x0: number): P3 => [x0, 0.27, -0.05];
  const lungs = merge(polygonise(lung(1), lo(0.0), [0.14, 0.59, 0.14], 0.0055), polygonise(lung(-1), lo(-0.14), [0.0, 0.59, 0.14], 0.0055));

  const leftHeart = polygonise(
    union(0.02, cone([0.012, 0.44, 0.07], [0.058, 0.4, 0.1], 0.031, 0.017), ellipsoid([0.004, 0.45, 0.046], [0.03, 0.022, 0.02])),
    [-0.04, 0.36, 0.01],
    [0.09, 0.49, 0.13],
    0.0045
  );
  const rightHeart = polygonise(
    union(0.02, ellipsoid([-0.026, 0.43, 0.078], [0.024, 0.032, 0.025]), cone([-0.016, 0.415, 0.096], [0.036, 0.398, 0.114], 0.024, 0.014), cone([0.004, 0.425, 0.108], [0.012, 0.455, 0.1], 0.02, 0.013)),
    [-0.065, 0.36, 0.03],
    [0.07, 0.49, 0.145],
    0.0045
  );

  const liver = polygonise(
    minus(
      0.018,
      union(0.03, ellipsoid([-0.06, 0.325, 0.058], [0.062, 0.064, 0.072]), ellipsoid([0.012, 0.35, 0.09], [0.058, 0.027, 0.036], [0, 0, 8])),
      half([-0.55, -1, 0.3], -0.225),
      ellipsoid([-0.012, 0.29, 0.05], [0.035, 0.03, 0.04])
    ),
    [-0.135, 0.24, -0.03],
    [0.085, 0.4, 0.14],
    0.005
  );
  const spleen = polygonise(minus(0.012, ellipsoid([0.089, 0.332, 0.004], [0.024, 0.046, 0.034], [0, 0, 14]), ellipsoid([0.055, 0.33, 0.025], [0.026, 0.04, 0.03])), [0.05, 0.27, -0.05], [0.13, 0.39, 0.06], 0.0045);
  const stomach = polygonise(
    chain([
      [0.05, 0.362, 0.045, 0.027],
      [0.063, 0.325, 0.07, 0.028],
      [0.05, 0.285, 0.092, 0.024],
      [0.014, 0.268, 0.096, 0.015],
      [-0.012, 0.274, 0.088, 0.01]
    ], 0.012),
    [-0.035, 0.24, 0.005],
    [0.105, 0.4, 0.13],
    0.005
  );
  const pancreas = polygonise(
    relief(
      chain([
        [-0.03, 0.238, 0.076, 0.013],
        [-0.016, 0.255, 0.08, 0.013],
        [0.012, 0.264, 0.08, 0.0095],
        [0.045, 0.28, 0.058, 0.0095],
        [0.074, 0.3, 0.03, 0.007]
      ], 0.008),
      (x, y, z) => 0.0012 * Math.sin(x * 520) * Math.sin(y * 480 + z * 300)
    ),
    [-0.05, 0.215, 0.01],
    [0.09, 0.315, 0.1],
    0.0038
  );
  const kidney = (s: 1 | -1, y: number) => minus(0.012, ellipsoid([s * 0.06, y, 0.012], [0.025, 0.052, 0.022], [0, 0, s * 12]), ellipsoid([s * 0.031, y - 0.002, 0.018], [0.018, 0.018, 0.016]));
  const kidneys = merge(
    polygonise(kidney(1, 0.25), [0.02, 0.185, -0.02], [0.1, 0.315, 0.045], 0.0042),
    polygonise(kidney(-1, 0.237), [-0.1, 0.172, -0.02], [-0.02, 0.302, 0.045], 0.0042)
  );
  const adrenal = (s: 1 | -1, y: number) =>
    union(0.004, cone([s * 0.042, y, 0.018], [s * 0.05, y - 0.02, 0.014], 0.005, 0.0035), cone([s * 0.042, y, 0.018], [s * 0.036, y - 0.022, 0.022], 0.005, 0.0035));
  const adrenals = merge(
    polygonise(adrenal(1, 0.316), [0.02, 0.28, 0], [0.065, 0.33, 0.035], 0.003),
    polygonise(adrenal(-1, 0.306), [-0.065, 0.27, 0], [-0.02, 0.32, 0.035], 0.003)
  );
  const bladder = polygonise(ellipsoid([0, 0.028, 0.052], [0.037, 0.028, 0.033]), [-0.05, -0.01, 0.01], [0.05, 0.07, 0.095], 0.005);

  const gyri = (x: number, y: number, z: number) => 0.0024 * Math.sin(x * 190 + 3 * Math.sin(y * 90)) * Math.sin(y * 175 + 2.4 * Math.sin(z * 80)) * Math.sin(z * 165 + 2 * Math.sin(x * 100));
  const hemi = (s: 1 | -1): Sdf => ellipsoid([s * 0.026, 0.768, 0.056], [0.042, 0.053, 0.076]);
  const brain = polygonise(
    relief(
      union(
        0.006,
        minus(0.01, union(0.004, hemi(1), hemi(-1), ellipsoid([0.038, 0.738, 0.066], [0.026, 0.024, 0.044]), ellipsoid([-0.038, 0.738, 0.066], [0.026, 0.024, 0.044])), half([0, -1, 0.12], -0.717)),
        ellipsoid([0.02, 0.722, 0.012], [0.03, 0.02, 0.026]),
        ellipsoid([-0.02, 0.722, 0.012], [0.03, 0.02, 0.026]),
        cone([0, 0.74, 0.042], [0, 0.69, 0.03], 0.012, 0.007)
      ),
      gyri
    ),
    [-0.08, 0.68, -0.035],
    [0.08, 0.835, 0.145],
    0.0042
  );
  const ball = (x: number, y: number, z: number, r: P3) => {
    const g = new THREE.SphereGeometry(1, 16, 12);
    g.scale(...r);
    g.translate(x, y, z);
    g.deleteAttribute('uv');
    return g;
  };
  const eyes = merge(...[1, -1].map((s) => ball(s * 0.031, 0.733, 0.122, [0.0125, 0.0125, 0.0125])));
  const sinuses = merge(
    ...[1, -1].flatMap((s) => [ball(s * 0.026, 0.699, 0.112, [0.013, 0.016, 0.014]), ball(s * 0.012, 0.757, 0.133, [0.01, 0.01, 0.006]), ball(s * 0.007, 0.73, 0.115, [0.005, 0.011, 0.016]), ball(s * 0.008, 0.725, 0.083, [0.007, 0.008, 0.009])])
  );
  const petrousHalf = union(0.01, cone([0.058, 0.713, 0.035], [0.02, 0.717, 0.056], 0.012, 0.005), ellipsoid([0.062, 0.7, 0.03], [0.009, 0.018, 0.012]));
  const petrous = merge(
    polygonise(petrousHalf, [0.01, 0.675, 0.01], [0.08, 0.735, 0.07], 0.0035),
    polygonise(mirror(petrousHalf), [-0.08, 0.675, 0.01], [-0.01, 0.735, 0.07], 0.0035)
  );
  return { lungs, leftHeart, rightHeart, liver, spleen, stomach, pancreas, kidneys, adrenals, bladder, brain, eyes, sinuses, petrous };
}

function vessels(): Partial<Record<PartId, THREE.BufferGeometry>> {
  const az = (y: number) => spineZ(y) + 0.03;
  const aorta = tubes(
    [
      [
        [0.006, 0.45, 0.075, 0.0135],
        [-0.012, 0.478, 0.079, 0.0135],
        [-0.004, 0.505, 0.066, 0.013],
        [0.014, 0.511, 0.043, 0.0125],
        [0.024, 0.492, 0.024, 0.012],
        [0.024, 0.45, 0.02, 0.0115],
        [0.019, 0.39, 0.03, 0.011],
        [0.008, 0.33, az(0.33), 0.0105],
        [0.006, 0.26, az(0.26), 0.0098],
        [0.005, 0.2, az(0.2), 0.0094],
        [0.004, 0.148, az(0.148), 0.009]
      ],
      ...both([
        [0.004, 0.152, az(0.15), 0.0065],
        [0.028, 0.118, 0.036, 0.0062],
        [0.055, 0.08, 0.03, 0.0056],
        [0.078, 0.036, 0.055, 0.0054],
        [0.088, 0.004, 0.072, 0.0052]
      ])
    ],
    8,
    12
  );
  const visceral = tubes([
    [[0.006, 0.283, az(0.283), 0.0042], [0.004, 0.284, 0.082, 0.004], [0.03, 0.29, 0.07, 0.0032], [0.078, 0.322, 0.022, 0.0026]],
    [[0.004, 0.284, 0.08, 0.0034], [-0.025, 0.29, 0.078, 0.003], [-0.045, 0.312, 0.07, 0.0022]],
    [[0.006, 0.268, az(0.268), 0.0042], [0.004, 0.245, 0.092, 0.0038], [-0.004, 0.2, 0.092, 0.003], [-0.03, 0.15, 0.09, 0.0018]],
    [[0.002, 0.23, 0.092, 0.0026], [0.03, 0.195, 0.095, 0.002], [0.045, 0.16, 0.095, 0.0014]],
    [[0.006, 0.252, az(0.252), 0.0034], [0.04, 0.25, 0.028, 0.003]],
    [[0.004, 0.246, az(0.246), 0.0034], [-0.04, 0.238, 0.026, 0.003]]
  ]);
  const headArteries = tubes(
    [
      ...both([
        [0.012, 0.51, 0.05, 0.0052],
        [0.024, 0.55, 0.045, 0.0046],
        [0.03, 0.61, 0.055, 0.0042],
        [0.032, 0.66, 0.058, 0.0044],
        [0.027, 0.7, 0.055, 0.0032],
        [0.012, 0.722, 0.062, 0.003],
        [0.014, 0.736, 0.068, 0.0028],
        [0.036, 0.742, 0.068, 0.0025],
        [0.055, 0.762, 0.055, 0.0018],
        [0.058, 0.785, 0.03, 0.001]
      ]),
      ...both([[0.032, 0.655, 0.06, 0.003], [0.046, 0.69, 0.07, 0.0024], [0.058, 0.74, 0.066, 0.0016], [0.062, 0.78, 0.07, 0.001]]),
      ...both([[0.04, 0.545, 0.03, 0.0028], [0.018, 0.6, 0.03, 0.0026], [0.02, 0.68, 0.036, 0.0026], [0.003, 0.71, 0.05, 0.0026], [0.0015, 0.73, 0.055, 0.0024], [0.03, 0.742, 0.03, 0.0016], [0.022, 0.755, -0.004, 0.001]]),
      ...both([[0.012, 0.736, 0.07, 0.0022], [0.003, 0.752, 0.095, 0.002], [0.002, 0.788, 0.104, 0.0016], [0.002, 0.808, 0.07, 0.0012], [0.002, 0.8, 0.03, 0.0008]])
    ],
    6,
    7
  );
  const pulmonary = tubes(
    [
      [[0.014, 0.452, 0.092, 0.0125], [0.016, 0.472, 0.078, 0.0125], [0.012, 0.48, 0.058, 0.0115]],
      [[0.014, 0.477, 0.066, 0.0105], [-0.015, 0.47, 0.046, 0.0095], [-0.045, 0.462, 0.042, 0.0075], [-0.07, 0.43, 0.034, 0.005], [-0.082, 0.39, 0.02, 0.0025], [-0.085, 0.35, 0, 0.001]],
      [[0.014, 0.478, 0.06, 0.0105], [0.04, 0.476, 0.042, 0.0085], [0.062, 0.455, 0.034, 0.0065], [0.076, 0.42, 0.024, 0.004], [0.084, 0.375, 0.008, 0.002], [0.086, 0.34, -0.004, 0.001]],
      ...both([[0.048, 0.468, 0.042, 0.005], [0.062, 0.495, 0.045, 0.0036], [0.066, 0.53, 0.036, 0.0018], [0.064, 0.552, 0.03, 0.001]]),
      ...both([[0.056, 0.462, 0.04, 0.0044], [0.08, 0.465, 0.06, 0.003], [0.098, 0.46, 0.078, 0.0014], [0.104, 0.452, 0.088, 0.0008]]),
      ...both([[0.066, 0.44, 0.036, 0.0036], [0.09, 0.425, 0.045, 0.0026], [0.104, 0.405, 0.06, 0.001]]),
      ...both([[0.05, 0.466, 0.04, 0.004], [0.07, 0.48, 0.012, 0.0026], [0.085, 0.495, -0.006, 0.001]]),
      ...both([[0.07, 0.43, 0.032, 0.0034], [0.066, 0.4, 0.002, 0.002], [0.06, 0.37, -0.014, 0.001]])
    ],
    6,
    8
  );
  const coronaries = tubes([
    [[0.008, 0.456, 0.09, 0.0024], [-0.016, 0.445, 0.112, 0.0024], [-0.024, 0.42, 0.119, 0.0022], [-0.01, 0.392, 0.116, 0.0018], [0.02, 0.383, 0.108, 0.0012]],
    [[0.012, 0.458, 0.086, 0.0026], [0.03, 0.452, 0.104, 0.0024], [0.043, 0.428, 0.119, 0.002], [0.058, 0.4, 0.121, 0.0015], [0.068, 0.386, 0.112, 0.001]],
    [[0.02, 0.456, 0.094, 0.0022], [0.045, 0.448, 0.082, 0.002], [0.058, 0.425, 0.072, 0.0016], [0.062, 0.4, 0.078, 0.001]]
  ]);
  const svc = tubes(
    [
      [[-0.06, 0.532, 0.05, 0.007], [-0.03, 0.525, 0.062, 0.008], [-0.024, 0.49, 0.062, 0.0092], [-0.026, 0.452, 0.068, 0.0098]],
      [[0.055, 0.535, 0.05, 0.0062], [0.015, 0.524, 0.074, 0.007], [-0.024, 0.508, 0.064, 0.0075]],
      ...both([[0.036, 0.54, 0.056, 0.0062], [0.038, 0.6, 0.05, 0.0058], [0.04, 0.66, 0.045, 0.005], [0.036, 0.705, 0.034, 0.004]])
    ],
    6,
    9
  );
  const ivc = tubes(
    [
      [[-0.024, 0.41, 0.066, 0.0108], [-0.02, 0.37, 0.05, 0.0108], [-0.02, 0.32, 0.045, 0.0108], [-0.02, 0.25, az(0.25) - 0.004, 0.0102], [-0.018, 0.19, az(0.19) - 0.004, 0.01], [-0.012, 0.135, 0.042, 0.0095]],
      [[-0.012, 0.142, 0.043, 0.007], [-0.034, 0.105, 0.026, 0.0066], [-0.058, 0.066, 0.022, 0.0062], [-0.072, 0.03, 0.048, 0.006], [-0.078, 0.002, 0.066, 0.0058]],
      [[-0.012, 0.142, 0.043, 0.007], [0.022, 0.108, 0.024, 0.0066], [0.052, 0.068, 0.02, 0.0062], [0.068, 0.03, 0.046, 0.006], [0.074, 0.002, 0.064, 0.0058]]
    ],
    7,
    10
  );
  const portal = tubes([
    [[-0.004, 0.225, 0.088, 0.005], [-0.008, 0.262, 0.074, 0.0064], [-0.026, 0.296, 0.066, 0.0066], [-0.04, 0.318, 0.062, 0.0058], [-0.066, 0.336, 0.056, 0.0036], [-0.092, 0.345, 0.05, 0.0016]],
    [[-0.04, 0.317, 0.062, 0.005], [-0.012, 0.34, 0.08, 0.0036], [0.018, 0.35, 0.09, 0.0016]],
    [[-0.056, 0.33, 0.058, 0.0036], [-0.072, 0.306, 0.07, 0.0024], [-0.086, 0.285, 0.076, 0.0012]],
    [[-0.008, 0.264, 0.072, 0.005], [0.03, 0.28, 0.058, 0.0046], [0.076, 0.312, 0.018, 0.0034]],
    [[-0.004, 0.226, 0.088, 0.0044], [-0.016, 0.18, 0.09, 0.003], [-0.045, 0.14, 0.088, 0.0016]]
  ]);
  const bileDucts = tubes([
    [[-0.03, 0.236, 0.082, 0.0024], [-0.024, 0.27, 0.082, 0.003], [-0.034, 0.305, 0.074, 0.003], [-0.058, 0.33, 0.07, 0.002], [-0.084, 0.34, 0.066, 0.001]],
    [[-0.034, 0.306, 0.074, 0.0026], [-0.006, 0.338, 0.088, 0.0016], [0.016, 0.348, 0.096, 0.0009]],
    [[-0.028, 0.284, 0.08, 0.0016], [-0.05, 0.284, 0.096, 0.006], [-0.06, 0.262, 0.108, 0.0105], [-0.062, 0.25, 0.11, 0.008]]
  ]);
  const ureters = tubes(
    [
      [[0.058, 0.272, 0.014, 0.0035], [0.044, 0.25, 0.022, 0.0075], [0.036, 0.232, 0.03, 0.0042], [0.036, 0.17, 0.046, 0.0024], [0.05, 0.09, 0.018, 0.0024], [0.044, 0.045, 0.02, 0.0024], [0.022, 0.026, 0.036, 0.0024]],
      [[0.058, 0.23, 0.014, 0.0035], [0.044, 0.248, 0.022, 0.005]],
      [[-0.058, 0.259, 0.014, 0.0035], [-0.044, 0.237, 0.022, 0.0075], [-0.036, 0.219, 0.03, 0.0042], [-0.036, 0.165, 0.046, 0.0024], [-0.05, 0.09, 0.018, 0.0024], [-0.044, 0.045, 0.02, 0.0024], [-0.022, 0.026, 0.036, 0.0024]],
      [[-0.058, 0.217, 0.014, 0.0035], [-0.044, 0.235, 0.022, 0.005]]
    ],
    7,
    8
  );
  const colon = tube(
    [
      [0, 0.0, 0, 0.012],
      [0, 0.05, -0.012, 0.015],
      [0.012, 0.09, 0.012, 0.013],
      [0.04, 0.07, 0.05, 0.0125],
      [0.07, 0.095, 0.06, 0.0125],
      [0.096, 0.14, 0.04, 0.0135],
      [0.1, 0.2, 0.034, 0.014],
      [0.098, 0.262, 0.04, 0.0145],
      [0.088, 0.29, 0.062, 0.0145],
      [0.05, 0.238, 0.108, 0.0155],
      [0, 0.212, 0.12, 0.016],
      [-0.05, 0.226, 0.112, 0.016],
      [-0.092, 0.25, 0.068, 0.0165],
      [-0.1, 0.2, 0.044, 0.0175],
      [-0.098, 0.14, 0.046, 0.019],
      [-0.09, 0.1, 0.056, 0.018]
    ],
    22,
    12,
    (s) => 1 + 0.13 * Math.sin(s * 290)
  );
  const coil: P4[] = [];
  for (let i = 0; i <= 90; i++) {
    const u = i / 90;
    const a = u * Math.PI * 15;
    coil.push([0.063 * Math.sin(a) * (0.75 + 0.25 * Math.cos(a * 0.37)), 0.2 - u * 0.125 + 0.011 * Math.sin(a * 2.1), 0.082 + 0.017 * Math.cos(a * 1.31) - 0.012 * u, 0.0092]);
  }
  const bowel = tube(coil, 5, 9);
  return { aorta, visceral, headArteries, pulmonary, coronaries, svc, ivc, portal, bileDucts, ureters, colon, bowel };
}

/** Trunk skeleton: vertebrae, ribs, sternum, pelvis. */
function skeleton(): THREE.BufferGeometry[] {
  const out: THREE.BufferGeometry[] = [];
  const add = (g: THREE.BufferGeometry) => {
    g.deleteAttribute('uv');
    out.push(g.index ? g : g);
  };
  // 24 vertebrae, growing from C1 to L5.
  let y = 0.697;
  const m = new THREE.Matrix4();
  for (let i = 0; i < 24; i++) {
    const h = i < 7 ? 0.0168 : i < 19 ? 0.0235 : 0.031;
    const w = i < 7 ? 0.0105 : i < 19 ? 0.0125 + (i - 7) * 0.0004 : 0.021;
    const c = y - h / 2;
    const z = spineZ(c);
    const tilt = Math.atan2(spineZ(c + 0.01) - spineZ(c - 0.01), 0.02);
    const parts = [new THREE.CylinderGeometry(w * 0.94, w, h * 0.74, 14), new THREE.CapsuleGeometry(w * 0.2, w * 2.7, 3, 8), new THREE.CapsuleGeometry(w * 0.22, w * 1.2, 3, 8)];
    parts[0].scale(1, 1, 0.78);
    parts[1].rotateZ(Math.PI / 2).translate(0, 0, -w * 1.25);
    parts[2].rotateX(-1.05).translate(0, -h * 0.22, -w * 2.05);
    for (const p of parts) add(p.applyMatrix4(m.makeRotationX(tilt)).translate(0, c, z));
    y -= h;
  }
  // Ribs: from the spine, around the trunk, down and forward to the sternum.
  for (let i = 0; i < 12; i++) {
    const t = i / 11;
    const yb = 0.548 - i * 0.0232;
    const zb = spineZ(yb) - 0.012;
    const w = 0.06 + 0.062 * Math.sin(Math.min(1, (i + 0.6) / 6.5) * Math.PI * 0.5);
    const drop = 0.03 + 0.05 * t;
    const front = i < 10 ? 0.1 + 0.035 * Math.min(1, i / 6) : 0.06 - (i - 10) * 0.05;
    const reach = i < 7 ? 0.022 : i < 10 ? 0.036 + (i - 7) * 0.014 : 0.1;
    for (const s of [1, -1]) {
      const pts: P4[] = [
        [s * 0.014, yb, zb, 0.0042],
        [s * w * 0.6, yb - drop * 0.12, zb - 0.022, 0.0042],
        [s * w, yb - drop * 0.5, zb + 0.035, 0.004]
      ];
      if (i < 11) pts.push([s * w * 0.88, yb - drop * 0.95, (zb + front) * 0.62 + 0.012, 0.0038]);
      if (i < 10) pts.push([s * reach, yb - drop * (i < 7 ? 1 : 0.95), front, 0.0034]);
      add(tube(pts, 7, 6));
    }
  }
  const sternum = union(0.01, cone([0, 0.528, 0.082], [0, 0.5, 0.098], 0.013, 0.011), cone([0, 0.495, 0.1], [0, 0.4, 0.128], 0.0095, 0.0105));
  add(polygonise(sternum, [-0.03, 0.38, 0.06], [0.03, 0.55, 0.15], 0.005));
  for (const s of [1, -1])
    add(tube([[s * 0.016, 0.527, 0.078, 0.0062], [s * 0.06, 0.538, 0.074, 0.0052], [s * 0.105, 0.552, 0.05, 0.0052], [s * 0.145, 0.555, 0.026, 0.006]], 6, 7));
  // Scapulae
  const scap = union(0.006, minus(0.004, ellipsoid([0.088, 0.475, -0.026], [0.042, 0.075, 0.007], [6, -28, 14]), half([-1, 0.62, 0], 0.235)), cone([0.07, 0.522, -0.034], [0.148, 0.548, 0.008], 0.005, 0.0075), cone([0.12, 0.52, -0.012], [0.146, 0.522, 0.004], 0.008, 0.011));
  add(polygonise(scap, [0.03, 0.39, -0.07], [0.17, 0.57, 0.03], 0.0048));
  add(polygonise(mirror(scap), [-0.17, 0.39, -0.07], [-0.03, 0.57, 0.03], 0.0048));
  // Pelvis: iliac wings cut from a tilted shell, sacrum, pubic and ischial rami.
  const shell = minus(0.004, ellipsoid([0.045, 0.092, 0.0], [0.098, 0.078, 0.082], [0, 18, -10]), ellipsoid([0.032, 0.1, 0.01], [0.09, 0.078, 0.072], [0, 18, -10]), half([-1, 0, 0], -0.046), half([0, -1, 0.1], -0.052), half([0, -0.3, -1], -0.052));
  const hipBone = minus(
    0.004,
    union(
      0.012,
      shell,
      ellipsoid([0.1, 0.052, 0.012], [0.024, 0.03, 0.028]),
      cone([0.092, 0.05, 0.03], [0.012, 0.008, 0.072], 0.0095, 0.0085),
      cone([0.098, 0.036, -0.002], [0.066, -0.052, 0.0], 0.0125, 0.0125),
      cone([0.066, -0.052, 0.002], [0.014, -0.006, 0.066], 0.008, 0.0075)
    ),
    ellipsoid([0.116, 0.048, 0.014], [0.021, 0.021, 0.021])
  );
  add(polygonise(hipBone, [0.0, -0.075, -0.1], [0.16, 0.18, 0.1], 0.005));
  add(polygonise(mirror(hipBone), [-0.16, -0.075, -0.1], [0.0, 0.18, 0.1], 0.005));
  const sacrum = union(0.012, ellipsoid([0, 0.088, -0.024], [0.046, 0.028, 0.019], [24, 0, 0]), cone([0, 0.078, -0.03], [0, 0.0, -0.05], 0.022, 0.006));
  add(polygonise(sacrum, [-0.06, -0.02, -0.08], [0.06, 0.13, 0.02], 0.005));
  // Skull: a thin vault and the jaw.
  const jaw = union(0.006, ...[1, -1].flatMap((s) => [cone([s * 0.05, 0.69, 0.05], [s * 0.046, 0.645, 0.062], 0.006, 0.0075), cone([s * 0.046, 0.645, 0.062], [s * 0.01, 0.622, 0.122], 0.0075, 0.009)]), cone([0.01, 0.622, 0.122], [-0.01, 0.622, 0.122], 0.009));
  add(polygonise(jaw, [-0.07, 0.6, 0.03], [0.07, 0.71, 0.14], 0.0045));
  const eye = (k: 1 | -1) => ellipsoid([k * 0.0315, 0.733, 0.135], [0.0195, 0.0165, 0.036], [0, k * 14, 0]);
  const skull = union(
    0.004,
    minus(
      0.005,
      union(0.016, ellipsoid([0, 0.764, 0.053], [0.072, 0.075, 0.083]), ellipsoid([0, 0.692, 0.094], [0.041, 0.04, 0.042]), ellipsoid([0, 0.7, 0.03], [0.058, 0.022, 0.05])),
      ellipsoid([0, 0.766, 0.052], [0.0655, 0.0685, 0.0765]),
      eye(1),
      eye(-1),
      ellipsoid([0, 0.697, 0.135], [0.0105, 0.018, 0.03]),
      ellipsoid([0, 0.655, 0.082], [0.026, 0.022, 0.034]),
      ellipsoid([0, 0.69, 0.028], [0.017, 0.02, 0.016])
    ),
    ...[1, -1].map((k) => union(0.004, cone([k * 0.034, 0.702, 0.122], [k * 0.056, 0.711, 0.1], 0.0072, 0.006), cone([k * 0.056, 0.711, 0.1], [k * 0.07, 0.712, 0.05], 0.0048, 0.0042), cone([k * 0.053, 0.714, 0.104], [k * 0.052, 0.752, 0.11], 0.0045, 0.0045)))
  );
  add(polygonise(skull, [-0.086, 0.62, -0.045], [0.086, 0.85, 0.155], 0.0036));
  return out;
}

export type Side = 'L' | 'R';
type V = THREE.Vector3;
const p4 = (v: V, r: number): P4 => [v.x, v.y, v.z, r];

/** Limb bones and vessels follow the pose, so they are built from the posed joints (body space). */
function limbs(body: Body): Partial<Record<PartId, THREE.BufferGeometry>> {
  const inv = body.mesh.matrixWorld.clone().invert();
  const j = (n: string) => body.joint(n).applyMatrix4(inv);
  const bones: THREE.BufferGeometry[] = [];
  const arteries: P4[][] = [];
  const veins: P4[][] = [];
  const arm: P4[][] = [];
  const long = (a: V, b: V, r: number, ea = 1.9, eb = 1.9) => {
    const d = b.clone().sub(a);
    const at = (t: number, k: number) => p4(a.clone().addScaledVector(d, t), r * k);
    bones.push(tube([at(0.0, ea * 0.8), at(0.05, ea), at(0.18, 1.1), at(0.5, 0.95), at(0.82, 1.1), at(0.95, eb), at(1, eb * 0.8)], 4, 9));
  };
  for (const s of ['L', 'R'] as Side[]) {
    const k = s === 'L' ? 1 : -1;
    // Leg
    const hip = j(`upperleg01.${s}`);
    const knee = j(`lowerleg01.${s}`);
    const ankle = j(`foot.${s}`);
    const toe = j(`toe3-1.${s}`);
    const fwd = toe.clone().sub(ankle);
    const axis = ankle.clone().sub(hip).normalize();
    fwd.addScaledVector(axis, -fwd.dot(axis)).normalize();
    const out = new THREE.Vector3(k, 0, 0);
    const head = new THREE.Vector3(k * 0.114, 0.048, 0.014);
    const troch = hip.clone().add(new THREE.Vector3(k * 0.04, -0.012, -0.004));
    const kneeUp = knee.clone().addScaledVector(axis, -0.002);
    const kneeLo = knee.clone().addScaledVector(axis, 0.004);
    const ball = new THREE.SphereGeometry(0.0205, 16, 12).translate(head.x, head.y, head.z);
    ball.deleteAttribute('uv');
    bones.push(ball, tube([p4(head, 0.012), p4(head.clone().lerp(troch, 0.55), 0.0115), p4(troch, 0.017), p4(troch.clone().lerp(kneeUp, 0.14), 0.0145), p4(troch.clone().lerp(kneeUp, 0.5), 0.0122), p4(troch.clone().lerp(kneeUp, 0.8), 0.0145), p4(troch.clone().lerp(kneeUp, 0.95), 0.027), p4(kneeUp, 0.024)], 5, 12));
    const patella = new THREE.SphereGeometry(0.019, 14, 10).scale(1, 1.05, 0.5).translate(...kneeUp.clone().addScaledVector(axis, -0.012).addScaledVector(fwd, 0.032).toArray());
    patella.deleteAttribute('uv');
    bones.push(patella);
    bones.push(tube([p4(kneeLo, 0.024), p4(kneeLo.clone().lerp(ankle, 0.06), 0.026), p4(kneeLo.clone().lerp(ankle, 0.2), 0.0145), p4(kneeLo.clone().lerp(ankle, 0.6), 0.0115), p4(kneeLo.clone().lerp(ankle, 0.92), 0.0155), p4(ankle.clone().addScaledVector(axis, -0.008), 0.0165)], 5, 10));
    const f0 = kneeLo.clone().addScaledVector(axis, 0.022).addScaledVector(out, 0.024).addScaledVector(fwd, -0.01);
    const f1 = ankle.clone().addScaledVector(axis, 0.012).addScaledVector(out, 0.022).addScaledVector(fwd, -0.006);
    long(f0, f1, 0.0052, 1.7, 1.7);
    // Foot: talus and heel, then five rays.
    const heel = ankle.clone().addScaledVector(axis, 0.036).addScaledVector(fwd, -0.03);
    bones.push(tube([p4(ankle.clone().addScaledVector(axis, 0.014), 0.014), p4(ankle.clone().addScaledVector(axis, 0.026), 0.017), p4(heel, 0.017)], 4, 9));
    for (let d = 1; d <= 5; d++) {
      const a = j(`toe${d}-1.${s}`);
      const b = j(`toe${d}-${d === 1 ? 2 : 3}.${s}>`);
      const from = ankle.clone().addScaledVector(axis, 0.026).lerp(a, 0.12);
      bones.push(tube([p4(from, 0.012), p4(from.clone().lerp(a, 0.35), 0.0095), p4(from.clone().lerp(a, 0.6), 0.0052), p4(a, 0.0066)], 4, 7), tube([p4(a, 0.0055), p4(a.clone().lerp(b, 0.5), 0.0036), p4(b, 0.0035)], 3, 6));
    }
    const med = (p: V, back: number, m: number, r: number) => p4(p.clone().addScaledVector(fwd, back).addScaledVector(out, m), r);
    for (const [list, dx, r] of [[arteries, 0, 1], [veins, -0.013, 1.25]] as const) {
      const groin = new THREE.Vector3(k * (0.088 + dx * 1), 0.004, dx ? 0.066 : 0.072);
      list.push([p4(groin, 0.0052 * r), med(hip.clone().lerp(knee, 0.35), 0.03, -0.004 + dx, 0.0046 * r), med(hip.clone().lerp(knee, 0.75), 0.002, -0.022 + dx * 0.6, 0.0042 * r), med(knee, -0.03, dx * 0.6, 0.0038 * r), med(knee.clone().lerp(ankle, 0.18), -0.024, dx * 0.6, 0.0034 * r)]);
      list.push([med(knee.clone().lerp(ankle, 0.17), -0.024, dx * 0.6, 0.0032 * r), med(knee.clone().lerp(ankle, 0.6), -0.026, -0.012 + dx * 0.6, 0.0024 * r), med(ankle, -0.016, -0.018 + dx * 0.4, 0.002 * r), p4(ankle.clone().addScaledVector(axis, 0.03).lerp(toe, 0.7), 0.0012 * r)]);
      list.push([med(knee.clone().lerp(ankle, 0.18), -0.018, 0.004 + dx * 0.6, 0.0028 * r), med(knee.clone().lerp(ankle, 0.4), 0.016, 0.016 + dx * 0.6, 0.0022 * r), med(ankle, 0.02, 0.002 + dx * 0.4, 0.0018 * r), p4(toe.clone().addScaledVector(axis, -0.008), 0.001 * r)]);
    }
    // Arm
    const sh = j(`upperarm01.${s}`);
    const el = j(`lowerarm01.${s}`);
    const wr = j(`wrist.${s}`);
    const mid = j(`finger3-1.${s}`);
    long(sh, el, 0.0098, 2.1, 1.9);
    const across = j(`finger2-1.${s}`).sub(j(`finger5-1.${s}`)).normalize();
    const fa = wr.clone().sub(el).normalize();
    long(el.clone().addScaledVector(across, 0.008), wr.clone().addScaledVector(across, 0.011), 0.0055, 1.5, 2.1);
    long(el.clone().addScaledVector(across, -0.008).addScaledVector(fa, -0.012), wr.clone().addScaledVector(across, -0.013), 0.0053, 2, 1.3);
    for (let i = 0; i < 8; i++) {
      const g = new THREE.SphereGeometry(0.0068, 8, 6);
      const p = wr.clone().lerp(mid, i < 4 ? 0.12 : 0.27).addScaledVector(across, ((i % 4) - 1.5) * 0.011);
      g.translate(p.x, p.y, p.z);
      g.deleteAttribute('uv');
      bones.push(g);
    }
    for (let d = 1; d <= 5; d++) {
      const a = j(`finger${d}-1.${s}`);
      const from = wr.clone().lerp(mid, 0.33).addScaledVector(across, (d === 1 ? 1.7 : 3.5 - d) * 0.0105);
      if (d > 1) bones.push(tube([p4(from, 0.0052), p4(from.clone().lerp(a, 0.5), 0.0034), p4(a, 0.0056)], 4, 7));
      for (let q = 1; q <= 3; q++) {
        const b = j(`finger${d}-${q}.${s}`);
        const e = j(`finger${d}-${q}.${s}>`);
        bones.push(tube([p4(d === 1 && q === 1 ? from : b, 0.0046), p4(b.clone().lerp(e, 0.5), 0.003), p4(e, 0.0038)], 3, 6));
      }
    }
    const palm = across.clone().cross(fa).multiplyScalar(k).normalize();
    const a0 = new THREE.Vector3(k * 0.016, 0.514, 0.05);
    const a1 = new THREE.Vector3(k * 0.075, 0.54, 0.034);
    const a2 = sh.clone().add(new THREE.Vector3(-k * 0.024, -0.012, 0.012));
    const inner = (p: V, r: number, c = 0) => p4(p.clone().addScaledVector(palm, 0.012).addScaledVector(across, c), r);
    arteries.push([p4(a0, 0.0048), p4(a1, 0.0044), p4(a2, 0.004), inner(sh.clone().lerp(el, 0.5), 0.0036, -0.012), inner(el, 0.0032)]);
    arteries.push([inner(el, 0.003), inner(el.clone().lerp(wr, 0.5), 0.0022, 0.014), inner(wr, 0.0018, 0.013), inner(mid, 0.0012, 0.008), p4(j(`finger2-3.${s}`), 0.0008)]);
    arteries.push([inner(el, 0.0028), inner(el.clone().lerp(wr, 0.5), 0.0022, -0.014), inner(wr, 0.0018, -0.013), inner(mid, 0.0012, -0.012), p4(j(`finger4-3.${s}`), 0.0008)]);
    if (s === 'R') arm.push([inner(el, 0.0036, 0.004), inner(sh.clone().lerp(el, 0.5), 0.0042, -0.004), p4(sh.clone().add(new THREE.Vector3(0.022, -0.006, 0.022)), 0.005), p4(new THREE.Vector3(-0.085, 0.536, 0.046), 0.006), p4(new THREE.Vector3(-0.058, 0.532, 0.051), 0.0066)]);
  }
  return { bones: merge(...bones), limbArteries: tubes(arteries, 6, 7), legVeins: tubes(veins, 6, 7), armVein: tubes(arm, 8, 8) };
}

let fixed: Partial<Record<PartId, THREE.BufferGeometry>> | undefined;
let trunkBones: THREE.BufferGeometry | undefined;
const byPose = new Map<string, Record<PartId, THREE.BufferGeometry>>();

/** Geometry of every part for a posed body. The trunk is shared, the limbs are cached per pose. */
export function anatomy(body: Body, pose: string): Record<PartId, THREE.BufferGeometry> {
  const hit = byPose.get(pose);
  if (hit) return hit;
  fixed ??= { ...solids(), ...vessels() };
  trunkBones ??= merge(...skeleton());
  const l = limbs(body);
  const g = { ...fixed, ...l, bones: merge(trunkBones, l.bones!) } as Record<PartId, THREE.BufferGeometry>;
  byPose.set(pose, g);
  return g;
}
