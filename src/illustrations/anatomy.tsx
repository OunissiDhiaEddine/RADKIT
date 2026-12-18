/**
 * Anatomy builders for RADKIT plates. All coordinates are local; each builder
 * takes a placement (position, rotation, scale, mirror) and returns shapes plus
 * a function P() mapping local landmarks to plate coordinates.
 */
import { circ, ell, path, poly, seg, chain, type Pt, type Shape } from './kit';

export interface Place {
  at: Pt;
  deg?: number;
  k?: number;
  /** Mirror horizontally (face left instead of right). */
  flip?: boolean;
}

export function placer({ at, deg = 0, k = 1, flip = false }: Place) {
  const c = Math.cos((deg * Math.PI) / 180);
  const s = Math.sin((deg * Math.PI) / 180);
  return (p: Pt): Pt => {
    const x = (flip ? -p[0] : p[0]) * k;
    const y = p[1] * k;
    return [at[0] + x * c - y * s, at[1] + x * s + y * c];
  };
}

/** Transform every point of a shape. Widths and radii are scaled by k. */
export function mapShapes(shapes: Shape[], P: (p: Pt) => Pt, k: number, deg = 0, flip = false): Shape[] {
  return shapes.map((sh) => {
    switch (sh.s) {
      case 'seg':
        return seg(P(sh.a), P(sh.b), sh.w * k);
      case 'circ':
        return circ(P(sh.c), sh.r * k);
      case 'ell':
        return ell(P(sh.c), sh.rx * k, sh.ry * k, (flip ? -(sh.deg ?? 0) : sh.deg ?? 0) + deg);
      case 'poly':
        return poly(sh.p.map(P));
      case 'path':
        return sh;
    }
  });
}

/* ───────────────────────── Path helper ───────────────────────── */

type Cmd = ['M', Pt] | ['L', Pt] | ['C', Pt, Pt, Pt] | ['Q', Pt, Pt] | ['Z'];
const r1 = (n: number) => Math.round(n * 10) / 10;
export function pathD(cmds: Cmd[], P: (p: Pt) => Pt): string {
  return cmds
    .map((c) => {
      if (c[0] === 'Z') return 'Z';
      const ps = (c.slice(1) as Pt[]).map(P).map((p) => `${r1(p[0])},${r1(p[1])}`);
      return c[0] + ps.join(' ');
    })
    .join(' ');
}
const rotAround = (p: Pt, o: Pt, deg: number): Pt => {
  const c = Math.cos((deg * Math.PI) / 180);
  const s = Math.sin((deg * Math.PI) / 180);
  const x = p[0] - o[0];
  const y = p[1] - o[1];
  return [o[0] + x * c - y * s, o[1] + x * s + y * c];
};

/* ───────────────────────── Head (profile) ───────────────────────── */
/*
 * Local frame: facing +x, origin at mid-cranium, ~130 units vertex→chin.
 * The infraorbitomeatal line (IOML) is horizontal (y = 10); the
 * orbitomeatal line (OML) is ~7° steeper, as in real anatomy.
 */
export const HEAD = {
  vertex: [-2, -62] as Pt,
  glabella: [49, -12] as Pt,
  nasion: [46, -4] as Pt,
  canthus: [32, 4] as Pt,
  infraorbital: [36, 10] as Pt,
  eam: [-16, 10] as Pt,
  mastoid: [-18, 31] as Pt,
  noseTip: [67, 22] as Pt,
  acanthion: [49, 30] as Pt,
  upperIncisor: [46, 40] as Pt,
  chin: [44, 64] as Pt,
  gnathion: [38, 71] as Pt,
  gonion: [-6, 50] as Pt,
  tmj: [-11, 18] as Pt,
  occiput: [-62, -6] as Pt,
  c4: [-8, 74] as Pt,
  thyroid: [17, 76] as Pt,
  skullBase: [-22, 42] as Pt
};

const CRANIUM: Cmd[] = [
  ['M', [-2, -62]],
  ['C', [22, -62], [40, -48], [46, -28]],
  ['C', [49, -20], [50, -15], [49, -11]],
  ['C', [47, -7], [46, -5], [46, -4]],
  ['C', [53, 4], [61, 13], [67, 21]],
  ['C', [69, 26], [62, 29], [54, 29]],
  ['C', [51, 29], [49, 30], [49, 31]],
  ['C', [52, 34], [53, 37], [51, 40]],
  ['L', [46, 41]],
  ['L', [14, 40]],
  ['L', [-4, 34]],
  ['L', [-30, 58]],
  ['C', [-46, 42], [-60, 22], [-62, -6]],
  ['C', [-60, -40], [-34, -62], [-2, -62]],
  ['Z']
];
const MANDIBLE: Cmd[] = [
  ['M', [46, 41]],
  ['C', [51, 43], [52, 47], [48, 50]],
  ['C', [43, 53], [43, 58], [45, 62]],
  ['C', [47, 68], [44, 72], [38, 72]],
  ['C', [27, 73], [16, 68], [6, 62]],
  ['L', [-6, 50]],
  ['L', [-12, 18]],
  ['L', [14, 40]],
  ['Z']
];
const NECK: Pt[] = [
  [14, 60],
  [19, 106],
  [22, 128],
  [-34, 128],
  [-32, 106],
  [-31, 56],
  [-8, 46]
];

export interface HeadOpts extends Place {
  /** Jaw opening in degrees (0 = closed). */
  jaw?: number;
  /** Draw the neck (default true). */
  neck?: boolean;
}

export function head(o: HeadOpts) {
  const k = o.k ?? 1;
  const P = placer(o);
  const jaw = o.jaw ?? 0;
  const J = (p: Pt) => P(jaw ? rotAround(p, HEAD.tmj, jaw * (1)) : p);
  const shapes: Shape[] = [path(pathD(CRANIUM, P)), path(pathD(MANDIBLE, J))];
  if (o.neck !== false) shapes.push(poly(NECK.map(P)));
  const L = (p: Pt) => P(p);
  const lm = {
    ...Object.fromEntries(Object.entries(HEAD).map(([n, p]) => [n, L(p)])),
    chin: J(HEAD.chin),
    gnathion: J(HEAD.gnathion),
    gonion: J(HEAD.gonion)
  } as Record<keyof typeof HEAD, Pt>;
  const details = (
    <g className="fig-detail">
      <ellipse cx={0} cy={0} rx={6 * k} ry={10 * k} transform={`translate(${P([-16, 8])[0]} ${P([-16, 8])[1]}) rotate(${(o.deg ?? 0) + (o.flip ? 8 : -8)})`} />
      <path d={pathD([['M', [27, 2]], ['Q', [32, -1], [37, 3]]], P)} />
      <path d={pathD([['M', [56, 27]], ['Q', [59, 25], [61, 27]]], P)} />
    </g>
  );
  return { shapes, P, lm, details, k };
}

/* ───────────────────────── Side mannequin ───────────────────────── */
/*
 * Local frame: standing, facing +x, origin on the floor under the hips,
 * height ≈ 195 units. Override any joint to pose the figure.
 */
export interface SideJoints {
  shoulder: Pt;
  elbow: Pt;
  wrist: Pt;
  hand: Pt;
  shoulderF: Pt;
  elbowF: Pt;
  wristF: Pt;
  handF: Pt;
  hip: Pt;
  knee: Pt;
  ankle: Pt;
  toe: Pt;
  heel: Pt;
  kneeF: Pt;
  ankleF: Pt;
  toeF: Pt;
  heelF: Pt;
  neckTop: Pt;
  headAt: Pt;
  headDeg: number;
  /** Torso lean in degrees around the hip (negative = backwards when facing +x). */
  lean: number;
  /** Lowers the torso, neck and head by this amount (sitting). Arm joints are not shifted. */
  rise: number;
}

const SIDE: SideJoints = {
  shoulder: [1, -150],
  elbow: [2, -119],
  wrist: [4, -91],
  hand: [5, -81],
  shoulderF: [-2, -150],
  elbowF: [-1, -119],
  wristF: [1, -91],
  handF: [2, -81],
  hip: [-1, -98],
  knee: [2, -52],
  ankle: [0, -8],
  toe: [17, -3],
  heel: [-5, -3],
  kneeF: [-1, -52],
  ankleF: [-3, -8],
  toeF: [14, -3],
  heelF: [-8, -3],
  neckTop: [2, -170],
  headAt: [3, -183],
  headDeg: 0,
  lean: 0,
  rise: 0
};

const TORSO: Pt[] = [
  [-11, -164],
  [9, -164],
  [16, -149],
  [17, -127],
  [12, -109],
  [14, -94],
  [7, -86],
  [-12, -86],
  [-18, -96],
  [-15, -114],
  [-14, -140],
  [-16, -155]
];

export interface SideOpts extends Place {
  j?: Partial<SideJoints>;
  /** Hide the far-side arm (e.g. when hidden behind the body). */
  noFarArm?: boolean;
  jaw?: number;
}

export function sideFigure(o: SideOpts) {
  const j: SideJoints = { ...SIDE, ...o.j };
  const k = o.k ?? 1;
  const deg = o.deg ?? 0;
  const P = placer(o);
  // torso lean: rotate upper-body points around the hip
  const U = (p: Pt) => (j.lean ? rotAround(p, j.hip, o.flip ? -j.lean : j.lean) : p);
  const PU = (p: Pt) => P(U(p));
  const far: Shape[] = [];
  const near: Shape[] = [];
  far.push(...chain([j.hip, j.kneeF, j.ankleF], [17, 13]).map((s) => mapShapes([s], P, k)[0]));
  far.push(...mapShapes([seg(j.heelF, j.toeF, 8)], P, k));
  if (!o.noFarArm) far.push(...mapShapes(chain([j.shoulderF, j.elbowF, j.wristF, j.handF], [10, 8.5, 9]), PU, k));
  near.push(...mapShapes(chain([j.hip, j.knee, j.ankle], [18, 14]), P, k));
  near.push(...mapShapes([seg(j.heel, j.toe, 8.5)], P, k));
  const R = (p: Pt): Pt => [p[0], p[1] + j.rise];
  near.push(poly(TORSO.map((p) => PU(R(p)))));
  near.push(...mapShapes([seg(R([0, -160]), R(j.neckTop), 11)], PU, k));
  const headDeg = deg + (o.flip ? -j.headDeg - j.lean : j.headDeg + j.lean);
  const h = head({ at: PU(R(j.headAt)), deg: headDeg, k: 0.2 * k, flip: o.flip, jaw: o.jaw, neck: false });
  near.push(...h.shapes);
  const arm = mapShapes(chain([j.shoulder, j.elbow, j.wrist, j.hand], [10.5, 9, 9.5]), PU, k);
  return { far, near, arm, P, PU, head: h, j };
}

/* ───────────────────────── Front mannequin ───────────────────────── */
/* Local frame: standing, facing the viewer, origin on the floor at the midline. */

export interface FrontJoints {
  shoulderR: Pt; // patient's right = viewer's left
  elbowR: Pt;
  wristR: Pt;
  handR: Pt;
  shoulderL: Pt;
  elbowL: Pt;
  wristL: Pt;
  handL: Pt;
  hipR: Pt;
  kneeR: Pt;
  ankleR: Pt;
  footR: Pt;
  hipL: Pt;
  kneeL: Pt;
  ankleL: Pt;
  footL: Pt;
}

const FRONT: FrontJoints = {
  shoulderR: [-21, -152],
  elbowR: [-27, -120],
  wristR: [-30, -92],
  handR: [-31, -80],
  shoulderL: [21, -152],
  elbowL: [27, -120],
  wristL: [30, -92],
  handL: [31, -80],
  hipR: [-10, -96],
  kneeR: [-11, -52],
  ankleR: [-11, -9],
  footR: [-15, -3],
  hipL: [10, -96],
  kneeL: [11, -52],
  ankleL: [11, -9],
  footL: [15, -3]
};

export const FRONT_TORSO: Pt[] = [
  [-8, -166],
  [8, -166],
  [22, -158],
  [26, -150],
  [22, -126],
  [17, -110],
  [20, -96],
  [17, -86],
  [-17, -86],
  [-20, -96],
  [-17, -110],
  [-22, -126],
  [-26, -150],
  [-22, -158]
];

/** Landmarks on the front torso (local). */
export const FRONT_LM = {
  jugular: [0, -158] as Pt,
  t7: [0, -133] as Pt,
  xiphoid: [0, -122] as Pt,
  crest: [0, -104] as Pt,
  asisR: [-15, -97] as Pt,
  asisL: [15, -97] as Pt,
  symphysis: [0, -86] as Pt,
  coracoidR: [-17, -151] as Pt,
  coracoidL: [17, -151] as Pt,
  c4: [0, -170] as Pt
};

export function frontFigure(o: Place & { j?: Partial<FrontJoints>; headTurn?: number }) {
  const j: FrontJoints = { ...FRONT, ...o.j };
  const k = o.k ?? 1;
  const P = placer(o);
  const shapes: Shape[] = [];
  shapes.push(...mapShapes(chain([j.hipR, j.kneeR, j.ankleR], [18, 14]), P, k));
  shapes.push(...mapShapes(chain([j.hipL, j.kneeL, j.ankleL], [18, 14]), P, k));
  shapes.push(...mapShapes([seg(j.ankleR, j.footR, 9), seg(j.ankleL, j.footL, 9)], P, k));
  shapes.push(poly(FRONT_TORSO.map(P)));
  shapes.push(...mapShapes([seg([0, -160], [0, -172], 13), ell([0, -183], 11.5, 13.5)], P, k, o.deg ?? 0));
  const arms = mapShapes(
    [...chain([j.shoulderR, j.elbowR, j.wristR, j.handR], [10.5, 9, 9.5]), ...chain([j.shoulderL, j.elbowL, j.wristL, j.handL], [10.5, 9, 9.5])],
    P,
    k
  );
  const lm = Object.fromEntries(Object.entries(FRONT_LM).map(([n, p]) => [n, P(p)])) as Record<keyof typeof FRONT_LM, Pt>;
  return { shapes, arms, P, lm, j };
}

/* ───────────────────────── Hand (top view) ───────────────────────── */
/*
 * Right hand seen from the tube, fingers pointing up (−y), origin at the head
 * of the 3rd metacarpal. `palmUp` mirrors the thumb side (supination).
 * Scale: about 5.4 units per cm.
 */
export const HAND_LM = {
  mcp3: [0, 0] as Pt,
  midcarpal: [2, 47] as Pt,
  scaphoid: [-12, 47] as Pt,
  radialStyloid: [-18, 57] as Pt,
  wrist: [2, 56] as Pt
};

export function handPA(o: Place & { spread?: number; narrow?: number }) {
  const k = o.k ?? 1;
  const n = o.narrow ?? 1;
  const P0 = placer(o);
  const P = (p: Pt) => P0([p[0] * n, p[1]]);
  const s = o.spread ?? 1;
  const shapes: Shape[] = [
    poly([
      [-20, 2],
      [-6, -2],
      [8, 0],
      [21, 6],
      [23, 30],
      [18, 54],
      [-14, 56],
      [-22, 36]
    ]),
    ...chain([[-14, 0], [-16 - 2 * s, -22], [-17 - 3 * s, -42]], [10, 9]),
    ...chain([[-3, -2], [-3, -26], [-3, -49]], [10.5, 9.5]),
    ...chain([[8, 0], [9 + 1 * s, -24], [10 + 2 * s, -44]], [10, 9]),
    ...chain([[18, 5], [21 + 2 * s, -12], [24 + 3 * s, -28]], [9, 8]),
    ...chain([[-19, 36], [-31, 20], [-40, 2]], [12, 10])
  ];
  return { shapes: mapShapes(shapes, P, k), P };
}

/** Hand in true lateral (thumb towards the tube), fingers up. */
export function handLat(o: Place) {
  const k = o.k ?? 1;
  const P = placer(o);
  const back: Shape[] = [
    poly([
      [-9, -2],
      [9, 2],
      [10, 30],
      [9, 56],
      [-9, 56],
      [-10, 30]
    ]),
    ...chain([[0, 0], [1, -24], [2, -46]], [15, 13])
  ];
  const thumb: Shape[] = chain([[-4, 44], [-8, 22], [-10, 6]], [11, 10]);
  return { back: mapShapes(back, P, k), thumb: mapShapes(thumb, P, k), P };
}

/** Forearm + elbow + arm, straight (top view), along +y from wrist at origin. */
export function armStraight(o: Place & { forearm?: number; upper?: number }) {
  const k = o.k ?? 1;
  const P = placer(o);
  const fa = o.forearm ?? 140;
  const ua = o.upper ?? 80;
  const shapes: Shape[] = [seg([0, 0], [0, fa], 28), seg([0, fa], [0, fa + ua], 34), ell([0, fa], 22, 15)];
  return { shapes: mapShapes(shapes, P, k), P, elbow: P([0, fa]), mid: P([0, fa / 2]) };
}

/* ───────────────────────── Foot (top view) ───────────────────────── */
/* Right foot seen from above, toes up (−y), origin at base of 3rd metatarsal. ~5 units/cm. */
export function footDP(o: Place & { narrow?: number }) {
  const k = o.k ?? 1;
  const n = o.narrow ?? 1;
  const P0 = placer(o);
  const P = (p: Pt) => P0([p[0] * n, p[1]]);
  const shapes: Shape[] = [
    poly([
      [-24, -38],
      [-8, -44],
      [10, -42],
      [26, -30],
      [24, 0],
      [18, 32],
      [14, 60],
      [0, 72],
      [-14, 62],
      [-20, 30],
      [-26, 0]
    ]),
    seg([-18, -40], [-21, -66], 15),
    seg([-6, -44], [-6, -64], 9),
    seg([4, -42], [6, -60], 8.5),
    seg([13, -38], [15, -54], 8),
    seg([21, -32], [24, -46], 7.5)
  ];
  return { shapes: mapShapes(shapes, P, k), P };
}

/** Foot and ankle in lateral (medial side towards the tube), toes to +x. */
export function footLat(o: Place) {
  const k = o.k ?? 1;
  const P = placer(o);
  const shapes: Shape[] = [
    poly([
      [-36, 0],
      [-40, -14],
      [-30, -26],
      [-16, -30],
      [10, -22],
      [44, -10],
      [62, -6],
      [66, 2],
      [40, 4],
      [0, 6],
      [-30, 6]
    ]),
    seg([-18, -24], [-14, -120], 24),
    ell([-22, -34], 7, 7)
  ];
  return { shapes: mapShapes(shapes, P, k), P, lm: { medMalleolus: P([-17, -34]), cuneiform: P([18, -12]), calc: P([-24, -6]) } };
}
