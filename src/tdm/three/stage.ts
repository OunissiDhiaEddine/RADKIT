import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { loadBody, makeBody, type Body, type BodyData, type Pose } from '../../three/body';
import { levels, rois, type Enhance, type LevelId, type PoseId, type RoiId } from '../views';
import { anatomy, type PartId } from './anatomy';

/**
 * The 3D CT scanner: a glass patient on the table, schematic organs inside, the scan zone lit slice
 * by slice, and a gantry that travels over it. One canvas, no shadows; it only draws when something moves.
 */
export interface StageView {
  pose: PoseId;
  prone?: boolean;
  feetFirst?: boolean;
  child?: boolean;
  /** Scan zone. Without it the whole body is lit. */
  from?: LevelId;
  to?: LevelId;
  enh: Enhance;
  focus?: PartId[];
  roi?: RoiId;
  /** Single limb: only the right side, beyond this distance from the midline. */
  side?: number;
  /** Camera height in radians. */
  el?: number;
  /** Frame these levels instead of the scan zone. */
  frame?: [LevelId, LevelId];
}
export interface Anchors {
  from?: [number, number];
  to?: [number, number];
  roi?: [number, number];
}
export interface StageOptions {
  gantry?: boolean;
  still?: boolean;
  /** Pixels covered by controls at the bottom; the picture is centred above them. */
  bottom?: number;
  onAnchors?(a: Anchors): void;
  /** Tap on the body: height in body space, and distance from the midline. */
  onTap?(y: number, x: number): void;
}

const arms = (s: 'L' | 'R', up: boolean): Pose => {
  const k = s === 'L' ? 1 : -1;
  return up
    ? {
        [`clavicle.${s}`]: { dir: [k * 0.8, 0.62, -0.1] },
        [`arm.${s}`]: { dir: [k * 0.2, 1, 0.06], ref: [-k * 0.6, 0, 0.8] },
        [`forearm.${s}`]: { dir: [-k * 0.28, 1, 0.04], ref: [0, 0, 1] },
        [`hand.${s}`]: { dir: [-k * 0.12, 1, 0.02], ref: [0, 0, 1] }
      }
    : {
        [`arm.${s}`]: { dir: [k * 0.13, -1, 0], ref: [0, 0, 1] },
        [`forearm.${s}`]: { dir: [k * 0.05, -1, 0.05], ref: [-k, 0, 0.1] },
        [`hand.${s}`]: { dir: [k * 0.02, -1, 0.05], ref: [-k, 0, 0.1] }
      };
};
const legs: Pose = Object.assign(
  {},
  ...(['L', 'R'] as const).map((s) => {
    const k = s === 'L' ? 1 : -1;
    return {
      [`thigh.${s}`]: { dir: [k * 0.01, -1, 0], ref: [0, 0, 1] },
      [`leg.${s}`]: { dir: [-k * 0.02, -1, -0.02], ref: [0, 0, 1] },
      [`foot.${s}`]: { dir: [k * 0.16, -0.55, 0.8], ref: [0, 0.8, 0.55] }
    };
  })
);
const straightUp = (s: 'L' | 'R', palm: number): Pose => {
  const k = s === 'L' ? 1 : -1;
  return {
    [`clavicle.${s}`]: { dir: [k * 0.75, 0.68, -0.05] },
    [`arm.${s}`]: { dir: [k * 0.06, 1, 0.03], ref: [0, 0, palm] },
    [`forearm.${s}`]: { dir: [0, 1, 0.02], ref: [0, 0, palm] },
    [`hand.${s}`]: { dir: [0, 1, 0], ref: [0, 0, palm] }
  };
};
const POSES: Record<PoseId, Pose> = {
  armsUp: { ...legs, ...arms('L', true), ...arms('R', true) },
  armsDown: { ...legs, ...arms('L', false), ...arms('R', false) },
  oneArmUp: { ...legs, ...arms('L', false), ...straightUp('R', 1) },
  pronePalm: {
    ...legs,
    ...arms('L', false),
    ...straightUp('R', 1),
    'arm.R': { dir: [-0.12, 1, 0.42], ref: [0, 0, 1] },
    'forearm.R': { dir: [0.05, 1, 0.12], ref: [0, 0, 1] }
  }
};

/** Resting colours, close to anatomy books but muted; the contrast is always gold. */
const GOLD = new THREE.Color(1.0, 0.47, 0.035);
const COLOR: Record<PartId, number> = {
  brain: 0xa98681,
  eyes: 0xdfe8ec,
  sinuses: 0x74d3ea,
  petrous: 0xe6dcc6,
  lungs: 0x7fc6df,
  rightHeart: 0x9a5a6a,
  leftHeart: 0xa85856,
  coronaries: 0xd08a80,
  pulmonary: 0x6d86ad,
  svc: 0x5b7da8,
  aorta: 0xb0605a,
  headArteries: 0xb0605a,
  limbArteries: 0xb0605a,
  visceral: 0xb0605a,
  liver: 0x8d5347,
  portal: 0x6a7fa6,
  bileDucts: 0x6f9a5c,
  spleen: 0x7a4a5c,
  stomach: 0xb48a7e,
  pancreas: 0xc09a68,
  kidneys: 0x94554c,
  adrenals: 0xc7a15c,
  ureters: 0xb9a77c,
  bladder: 0xa9977a,
  bowel: 0xb78d84,
  colon: 0xa9857a,
  ivc: 0x5b7da8,
  legVeins: 0x5b7da8,
  armVein: 0x5b7da8,
  bones: 0xe9e0cc
};
/** Drawn as glass so that what is behind stays visible. */
const GLASS = new Set<PartId>(['lungs']);
/** Solid organs that would hide the ones the exam is about: glass unless they are in focus. */
const BULKY = new Set<PartId>(['brain', 'rightHeart', 'leftHeart', 'liver', 'spleen', 'stomach', 'pancreas', 'kidneys', 'adrenals', 'bladder', 'bowel', 'colon', 'eyes']);
/** Only drawn when lit or in focus, to keep the picture readable. */
const QUIET = new Set<PartId>(['eyes', 'bowel', 'colon', 'stomach', 'sinuses', 'petrous', 'legVeins', 'limbArteries', 'armVein', 'bileDucts', 'ureters', 'coronaries']);

const sharedUniforms = () => ({ uLo: { value: 0 }, uHi: { value: 1 }, uScan: { value: -9 }, uTime: { value: 0 }, /** Only the right side beyond this distance is in the scan zone (single limb). */ uSide: { value: -1 } });
type Shared = ReturnType<typeof sharedUniforms>;

/** Lit organ: full colour inside the scan zone, a dark outline outside, gold with contrast. */
function organMaterial(color: number, s: Shared) {
  const m = new THREE.MeshStandardMaterial({ color, roughness: 0.42, metalness: 0 });
  const own = { uE: { value: 0 }, uFocus: { value: 0 } };
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, s, own, { uGold: { value: GOLD } });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vY; varying float vX;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvY = position.y; vX = position.x;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vY; varying float vX; uniform float uLo, uHi, uScan, uE, uFocus, uSide; uniform vec3 uGold;')
      .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb * (0.62 + 0.38 * uFocus), uGold, smoothstep(0.15, 0.95, uE) * 0.95);')
      .replace(
        '#include <opaque_fragment>',
        `float inZone = smoothstep(uLo - 0.004, uLo + 0.004, vY) * (1.0 - smoothstep(uHi - 0.004, uHi + 0.004, vY)) * step(uSide, -vX);
        float rim = pow(1.0 - abs(dot(normalize(normal), normalize(vViewPosition))), 2.2);
        outgoingLight += uGold * uE * uE * uE * (0.16 + 0.5 * rim);
        outgoingLight += vec3(0.75, 0.95, 1.0) * exp(-pow((vY - uScan) * 90.0, 2.0)) * 0.8;
        vec3 ghost = mix(vec3(0.02, 0.065, 0.085), vec3(0.06, 0.18, 0.225), rim) + uGold * uE * 0.05;
        outgoingLight = mix(ghost, outgoingLight, inZone);
        #include <opaque_fragment>`
      );
  };
  m.customProgramCacheKey = () => 'ct-organ';
  return Object.assign(m, { own });
}

/** Glass shell (skin, lungs, faint bones): bright at the edges, with slice lines in the scan zone. */
function glassMaterial(color: number, s: Shared, o: { inside: number; outside: number; slices?: boolean; skinned?: boolean; power?: number }) {
  return new THREE.ShaderMaterial({
    uniforms: { ...s, uColor: { value: new THREE.Color(color) }, uIn: { value: o.inside }, uOut: { value: o.outside }, uSlices: { value: o.slices ? 1 : 0 }, uPow: { value: o.power ?? 2 }, uE: { value: 0 } },
    transparent: true,
    depthWrite: false,
    blending: THREE.CustomBlending,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneMinusSrcAlphaFactor,
    vertexShader: `#include <common>
      #include <skinning_pars_vertex>
      varying vec3 vN; varying vec3 vV; varying float vY; varying float vX;
      void main() {
        #include <skinbase_vertex>
        #include <beginnormal_vertex>
        #include <skinnormal_vertex>
        #include <begin_vertex>
        #include <skinning_vertex>
        vY = transformed.y; vX = transformed.x;
        vec4 mv = modelViewMatrix * vec4(transformed, 1.0);
        vN = normalMatrix * objectNormal;
        vV = -mv.xyz;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `uniform vec3 uColor; uniform float uLo, uHi, uScan, uTime, uIn, uOut, uSlices, uPow, uE, uSide;
      varying vec3 vN; varying vec3 vV; varying float vY; varying float vX;
      void main() {
        float f = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), uPow);
        float side = step(uSide, -vX);
        float zone = smoothstep(uLo - 0.002, uLo + 0.002, vY) * (1.0 - smoothstep(uHi - 0.002, uHi + 0.002, vY)) * side;
        float a = mix(uOut, uIn, zone) * (0.03 + f);
        vec3 c = mix(uColor, vec3(1.0, 0.47, 0.035) * 1.15, uE * mix(0.35, 1.0, zone)) * a * (1.0 + 0.5 * uE * zone);
        float w = fwidth(vY) * 1.2 + 0.0006;
        if (uSlices > 0.5) {
          float line = 1.0 - smoothstep(0.0, w * 1.4, abs(fract(vY / 0.02 + 0.5) - 0.5) * 0.02);
          c += uColor * line * zone * 0.045 * smoothstep(0.012, 0.004, fwidth(vY));
          float edge = exp(-pow(min(abs(vY - uLo), abs(vY - uHi)) / (w + 0.0016), 2.0)) * side;
          c += vec3(0.25, 0.95, 1.0) * edge * 0.55;
          a += edge * 0.5;
          float beam = exp(-pow((vY - uScan) * 70.0, 2.0));
          c += vec3(0.7, 0.97, 1.0) * beam * 0.75;
          a += beam * 0.3;
        }
        gl_FragColor = vec4(c, clamp(a * 0.55, 0.0, 1.0));
        #include <colorspace_fragment>
      }`
  });
}

/** Housing of the scanner: a rounded ring around the body axis (Y). */
function makeGantry(shared: Shared) {
  const g = new THREE.Group();
  const [ri, ro, h, r] = [0.36, 0.66, 0.15, 0.06];
  const pts: THREE.Vector2[] = [];
  const corner = (cx: number, cy: number, a0: number) => {
    for (let i = 0; i <= 8; i++) {
      const a = a0 + (i / 8) * Math.PI * 0.5;
      pts.push(new THREE.Vector2(cx + Math.cos(a) * r, cy + Math.sin(a) * r));
    }
  };
  corner(ro - r, -h + r, -Math.PI / 2);
  corner(ro - r, h - r, 0);
  corner(ri + r * 1.6, h - r, Math.PI / 2);
  corner(ri + r * 1.6, -h + r, Math.PI);
  pts.push(pts[0].clone());
  const shell = new THREE.Mesh(new THREE.LatheGeometry(pts, 96), new THREE.MeshPhysicalMaterial({ color: 0xdfeaf0, roughness: 0.32, clearcoat: 0.6, transparent: true, opacity: 0.09, side: THREE.DoubleSide, depthWrite: false }));
  const edge = glassMaterial(0x9fe6f7, shared, { inside: 0.2, outside: 0.2, power: 2.4 });
  const glow = new THREE.Mesh(shell.geometry, edge);
  const ringMat = new THREE.MeshBasicMaterial({ color: 0x46dcf5, transparent: true, opacity: 0.9, toneMapped: false });
  const ring = (y: number, rad: number, t: number) => {
    const m = new THREE.Mesh(new THREE.TorusGeometry(rad, t, 8, 120), ringMat);
    m.rotation.x = Math.PI / 2;
    m.position.y = y;
    return m;
  };
  const fan = new THREE.Mesh(
    new THREE.RingGeometry(0.0, ri + 0.02, 72, 1),
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      uniforms: { uOn: { value: 0 }, uTime: shared.uTime },
      vertexShader: 'varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `uniform float uOn, uTime; varying vec2 vP;
        void main(){ float r = length(vP) / 0.38; float a = atan(vP.y, vP.x); float sweep = pow(0.5 + 0.5 * cos(a - uTime * 7.0), 6.0);
          gl_FragColor = vec4(vec3(0.25, 0.9, 1.0), uOn * (0.07 + 0.2 * sweep) * smoothstep(0.1, 1.0, r)); }`
    })
  );
  fan.rotation.x = Math.PI / 2;
  g.add(shell, glow, ring(h - 0.004, ri + 0.05, 0.004), ring(-h + 0.004, ri + 0.05, 0.004), fan);
  shell.renderOrder = 6;
  glow.renderOrder = 7;
  fan.renderOrder = 5;
  return { group: g, fan: (fan.material as THREE.ShaderMaterial).uniforms.uOn, half: h };
}

/** Curved carbon table top, along the body axis; z = 0 is where the back rests. */
function makeTable() {
  const g = new THREE.Group();
  const shape = new THREE.Shape();
  const w = 0.23;
  shape.moveTo(-w, 0.045);
  shape.quadraticCurveTo(0, -0.045, w, 0.045);
  shape.lineTo(w, 0.03);
  shape.quadraticCurveTo(w * 0.8, -0.05, 0, -0.05);
  shape.quadraticCurveTo(-w * 0.8, -0.05, -w, 0.03);
  const L = 2.25;
  const geo = new THREE.ExtrudeGeometry(shape, { depth: L, bevelEnabled: false, curveSegments: 20 });
  geo.rotateX(Math.PI / 2).rotateY(Math.PI).translate(0, L / 2, 0);
  const top = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0x1b3743, roughness: 0.6, metalness: 0.1, side: THREE.DoubleSide }));
  const rail = new THREE.MeshBasicMaterial({ color: 0x2ba6bf, transparent: true, opacity: 0.35, toneMapped: false });
  for (const s of [1, -1]) {
    const r = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, L, 6), rail);
    r.position.set(s * w, 0, 0.044);
    g.add(r);
  }
  g.add(top);
  // Head holder: a narrow cradle in front of the table top.
  const holder = new THREE.Mesh(geo.clone().scale(0.52, 0.15, 0.8), top.material);
  holder.position.y = L / 2 + L * 0.075 - 0.02;
  g.add(holder);
  return { group: g, holder, length: L };
}

let dataPromise: Promise<BodyData> | undefined;
const getData = () => (dataPromise ??= loadBody().catch((e) => ((dataPromise = undefined), Promise.reject(e))));

interface Patient {
  body: Body;
  group: THREE.Group;
  parts: Map<PartId, THREE.Mesh>;
  /** Depth of the back and of the front (body z). */
  back: number;
  front: number;
  /** Extent of the posed body along its axis. */
  low: number;
  high: number;
}

const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
const clamp01 = (t: number) => Math.min(1, Math.max(0, t));

export interface Stage {
  setView(v: StageView, instant?: boolean): void;
  /** Runs the gantry over the scan zone. */
  scan(): void;
  resize(w: number, h: number): void;
  render(): void;
  dispose(): void;
}

export async function createStage(canvas: HTMLCanvasElement, opt: StageOptions = {}): Promise<Stage> {
  const data = await getData();
  const shared = sharedUniforms();
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, preserveDrawingBuffer: !!opt.still });
  renderer.setPixelRatio(opt.still ? 1 : Math.min(2, window.devicePixelRatio || 1));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  const scene = new THREE.Scene();
  const bg = document.createElement('canvas');
  bg.width = 256;
  bg.height = 256;
  const c2 = bg.getContext('2d')!;
  const grd = c2.createRadialGradient(128, 130, 10, 128, 130, 190);
  grd.addColorStop(0, '#0f3442');
  grd.addColorStop(0.55, '#0a212b');
  grd.addColorStop(1, '#061117');
  c2.fillStyle = grd;
  c2.fillRect(0, 0, 256, 256);
  const bgTex = new THREE.CanvasTexture(bg);
  bgTex.colorSpace = THREE.SRGBColorSpace;
  scene.background = bgTex;
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.28;
  pm.dispose();
  const key = new THREE.DirectionalLight(0xffffff, 1.5);
  const fill = new THREE.DirectionalLight(0x9fdcf0, 0.7);
  scene.add(key, fill, key.target, fill.target);
  const camera = new THREE.PerspectiveCamera(26, 1, 0.05, 30);

  // The body stays upright in its own frame; the rig lays it down, head to the left, face up.
  const rig = new THREE.Group();
  rig.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, -1), new THREE.Vector3(-1, 0, 0), new THREE.Vector3(0, 1, 0)));
  scene.add(rig);
  const table = makeTable();
  rig.add(table.group);
  const gantry = opt.gantry ? makeGantry(shared) : undefined;
  if (gantry) rig.add(gantry.group);

  const skin = glassMaterial(0x6fd2ea, shared, { inside: 0.3, outside: 0.13, slices: true, power: 2.2 });
  const mats = new Map<PartId, ReturnType<typeof organMaterial>>();
  for (const [id, c] of Object.entries(COLOR) as [PartId, number][]) if (!GLASS.has(id)) mats.set(id, organMaterial(c, shared));
  const lungGlass = glassMaterial(COLOR.lungs, shared, { inside: 0.2, outside: 0.03, power: 1.7 });
  const ghosts = new Map<PartId, THREE.ShaderMaterial>();
  for (const id of BULKY) ghosts.set(id, glassMaterial(COLOR[id], shared, { inside: 0.4, outside: 0.04, power: 1.4 }));
  const boneGlass = glassMaterial(0xd9e6e6, shared, { inside: 0.065, outside: 0.02, power: 1.3 });

  const patients = new Map<PoseId, Patient>();
  const patientOf = (pose: PoseId): Patient => {
    const old = patients.get(pose);
    if (old) return old;
    const body = makeBody(data, skin);
    body.setPose(POSES[pose]);
    body.mesh.renderOrder = 4;
    body.mesh.updateMatrixWorld(true);
    const all = body.points();
    const trunk = body.points(['chest', 'abdomen', 'hip']);
    const zs = trunk.map((p) => p.z);
    const ys = all.map((p) => p.y);
    const geo = anatomy(body, pose);
    const group = new THREE.Group();
    const parts = new Map<PartId, THREE.Mesh>();
    for (const [id, g] of Object.entries(geo) as [PartId, THREE.BufferGeometry][]) {
      const m = new THREE.Mesh(g, GLASS.has(id) ? lungGlass : mats.get(id)!);
      m.renderOrder = id === 'lungs' ? 3 : id === 'bones' ? 2 : 0;
      parts.set(id, m);
      group.add(m);
    }
    group.add(body.mesh);
    group.visible = false;
    rig.add(group);
    const p = { body, group, parts, back: Math.min(...zs), front: Math.max(...zs), low: Math.min(...ys), high: Math.max(...ys) };
    patients.set(pose, p);
    return p;
  };
  const heightOf = (p: Patient, id: LevelId) => {
    const y = levels[id].y;
    if (typeof y === 'number') return y;
    const inv = p.body.mesh.matrixWorld.clone().invert();
    return p.body.joint(y.joint).applyMatrix4(inv).y + y.off;
  };

  const roi = new THREE.Mesh(new THREE.RingGeometry(0.015, 0.019, 40), new THREE.MeshBasicMaterial({ color: 0x7dffb0, depthTest: false, transparent: true, side: THREE.DoubleSide, toneMapped: false }));
  roi.renderOrder = 20;
  scene.add(roi);

  let W = 1;
  let H = 1;
  let view: StageView | undefined;
  let cur: Patient | undefined;
  let lo = 0;
  let hi = 1;
  let first = 0;
  let last = 1;
  let scale = 1;
  // Camera state: target (world), distance, azimuth and elevation in radians.
  const cam = { x: 0, y: 0, z: 0, d: 4 };
  let camFrom = { ...cam };
  let camTo = { ...cam };
  let zoneFrom: [number, number] = [0, 1];
  let zoneTo: [number, number] = [0, 1];
  const enhNow: Enhance = {};
  let enhFrom: Enhance = {};
  let t0 = -1e9;
  let scan0 = -1e9;
  let az = 0.5;
  let el = 0.6;
  let gy = 0;
  let raf = 0;
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  const MOVE = 750;
  const v3 = new THREE.Vector3();

  const place = () => {
    const c = Math.cos(el);
    camera.position.set(cam.x + cam.d * c * Math.sin(az), cam.y + cam.d * Math.sin(el), cam.z + cam.d * c * Math.cos(az));
    camera.lookAt(cam.x, cam.y, cam.z);
    camera.updateMatrixWorld();
    key.position.set(cam.x + 0.6, cam.y + 2.4, cam.z + 1.8);
    key.target.position.set(cam.x, cam.y, cam.z);
    fill.position.set(cam.x - 2, cam.y + 0.5, cam.z - 1.5);
    fill.target.position.copy(key.target.position);
  };

  /** Camera distance that fits the framed length for the current screen shape. */
  const frameFor = (a: number, b: number) => {
    const mid = (a + b) / 2;
    const halfLen = Math.max((b - a) / 2 + 0.07, opt.still ? 0.15 : 0.27);
    const group = cur!.group;
    const at = (x: number, y: number, z: number) => rig.localToWorld(v3.set(x, y, z).multiplyScalar(1).applyMatrix4(group.matrix)).clone();
    group.updateMatrix();
    const centre = at(0, mid, 0.035);
    const pts: THREE.Vector3[] = [];
    for (const y of [mid - halfLen, mid + halfLen]) for (const x of [-0.19, 0.19]) for (const z of [-0.09, 0.15]) pts.push(at(x, y, z));
    const keep = { ...cam };
    /** Position of a point in the part of the canvas that no control covers, from -1 to 1. */
    const onScreen = (p: THREE.Vector3) => {
      v3.copy(p).project(camera);
      v3.y = 1 - ((1 - v3.y) * H) / Math.max(H * 0.5, H - (opt.bottom ?? 0));
    };
    const [mx, my] = opt.still ? [1.02, 0.98] : [0.94, 0.88];
    let d1 = 4;
    // Find the distance, then centre the box on the screen; perspective needs a few rounds.
    for (let round = 0; round < 4; round++) {
      let d0 = 0.4;
      d1 = 14;
      for (let i = 0; i < 16; i++) {
        const d = (d0 + d1) / 2;
        Object.assign(cam, { x: centre.x, y: centre.y, z: centre.z, d });
        place();
        const ok = pts.every((p) => {
          onScreen(p);
          return v3.z < 1 && Math.abs(v3.x) < mx && Math.abs(v3.y) < my;
        });
        if (ok) d1 = d;
        else d0 = d;
      }
      if (round === 3) break;
      cam.d = d1;
      place();
      const box = new THREE.Box2();
      for (const p of pts) {
        onScreen(p);
        box.expandByPoint(new THREE.Vector2(v3.x, v3.y));
      }
      const c = box.getCenter(new THREE.Vector2());
      const tan = Math.tan((camera.fov * Math.PI) / 360) * d1;
      centre.addScaledVector(new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0), c.x * tan * camera.aspect * 0.9);
      centre.addScaledVector(new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 1), c.y * tan * 0.9);
    }
    Object.assign(cam, keep);
    return { x: centre.x, y: centre.y, z: centre.z, d: d1 };
  };

  const applyEnh = () => {
    for (const [id, m] of mats) {
      m.own.uE.value = enhNow[id] ?? 0;
      m.own.uFocus.value = view?.focus?.includes(id) ? 1 : 0;
      const g = ghosts.get(id);
      if (g) g.uniforms.uE.value = enhNow[id] ?? 0;
    }
    if (!cur) return;
    const showBones = view?.focus?.includes('bones') ?? false;
    for (const [id, mesh] of cur.parts) {
      const ghost = ghosts.get(id);
      if (ghost) {
        const solid = !view?.focus || view.focus.includes(id);
        mesh.material = solid ? mats.get(id)! : ghost;
        mesh.renderOrder = solid ? 0 : 1;
      }
      if (id === 'bones') mesh.material = showBones ? mats.get('bones')! : boneGlass;
      else if (id === 'petrous') mesh.visible = !!view?.focus?.includes(id);
      else mesh.visible = showBones ? !!view?.focus?.includes(id) : !QUIET.has(id) || !!view?.focus?.includes(id) || (enhNow[id] ?? 0) > 0.02;
    }
  };

  const setAzimuth = () => {
    // Tall screens look more along the body, so that a long scan zone still fits.
    const long = Math.min(1, (hi - lo) / 0.9);
    const narrow = clamp01((1.7 - W / H) / 0.8);
    az = 0.42 + narrow * (0.12 + 0.36 * long);
    if (opt.still) az = 0.5;
  };

  const setView = (v: StageView, instant = false) => {
    const samePatient = view && view.pose === v.pose && !!view.prone === !!v.prone && !!view.child === !!v.child;
    view = v;
    const p = patientOf(v.pose);
    for (const q of patients.values()) q.group.visible = q === p;
    cur = p;
    scale = v.child ? 0.68 : 1;
    p.group.scale.setScalar(scale);
    p.group.rotation.y = v.prone ? Math.PI : 0;
    const under = v.prone ? p.front : -p.back;
    p.group.position.set(0, v.child ? 0.18 : 0, 0);
    // Head exams: the shoulders lie at the end of the table and the head in its holder.
    const headRest = v.pose === 'armsDown' && !v.feetFirst;
    table.holder.visible = headRest;
    const middle = headRest ? 0.6 * scale - table.length / 2 : ((p.low + p.high) / 2) * scale;
    table.group.position.set(0, middle + p.group.position.y, -under * scale + 0.004);
    scene.updateMatrixWorld(true);
    first = v.from ? heightOf(p, v.from) : p.low - 0.02;
    last = v.to ? heightOf(p, v.to) : p.high + 0.02;
    const zone: [number, number] = [Math.min(first, last), Math.max(first, last)];
    [lo, hi] = zone;
    shared.uSide.value = v.side ?? -1;
    const fr = v.frame ? v.frame.map((id) => heightOf(p, id)).sort((a, b) => a - b) : zone;
    if (!samePatient || instant) {
      setAzimuth();
      el = v.el ?? 0.6;
    }
    camTo = frameFor(fr[0], fr[1]);
    zoneTo = zone;
    enhFrom = { ...enhNow };
    for (const id of Object.keys(enhNow) as PartId[]) enhNow[id] = 0;
    if (!samePatient || instant || reduced) {
      Object.assign(cam, camTo);
      zoneFrom = [...zoneTo];
      if (instant || reduced) enhFrom = { ...v.enh };
    } else zoneFrom = [shared.uLo.value, shared.uHi.value];
    camFrom = { ...cam };
    t0 = instant || reduced ? -1e9 : performance.now();
    scan0 = -1e9;
    gy = parkAt();
    request();
  };
  /** The scanner waits on the side the patient comes in from: head first or feet first. */
  const parkAt = () => {
    const gap = ((gantry?.half ?? 0) + 0.06) / scale;
    return view?.feetFirst ? Math.min(first, last) - gap : Math.max(first, last) + gap;
  };

  const scanTime = () => 1300 + Math.abs(last - first) * 2200;
  const toScreen = (x: number, y: number, z: number): [number, number] => {
    v3.set(x, y, z).applyMatrix4(cur!.group.matrixWorld).project(camera);
    return [((v3.x + 1) / 2) * W, ((1 - v3.y) / 2) * H];
  };

  /** Draws the state at `now`; returns whether something is still moving. */
  const step = (now: number) => {
    if (!cur || !view) return false;
    const k = clamp01((now - t0) / MOVE);
    const e = ease(k);
    for (const a of ['x', 'y', 'z', 'd'] as const) cam[a] = camFrom[a] + (camTo[a] - camFrom[a]) * e;
    shared.uLo.value = zoneFrom[0] + (zoneTo[0] - zoneFrom[0]) * e;
    shared.uHi.value = zoneFrom[1] + (zoneTo[1] - zoneFrom[1]) * e;
    for (const id of new Set([...Object.keys(enhFrom), ...Object.keys(view.enh)]) as Set<PartId>) enhNow[id] = (enhFrom[id] ?? 0) + ((view.enh[id] ?? 0) - (enhFrom[id] ?? 0)) * e;
    applyEnh();
    let moving = k < 1;
    // Gantry: glide to the start, then over the zone, then back out of the way.
    shared.uTime.value = now / 1000;
    shared.uScan.value = -9;
    const park = parkAt();
    let y = park;
    const s = now - scan0;
    const T = scanTime();
    const glide = 700;
    let beam = 0;
    if (s >= 0 && s < T + 2 * glide) {
      moving = true;
      if (s < glide) y = park + (first - park) * ease(s / glide);
      else if (s < glide + T) {
        const u = (s - glide) / T;
        y = first + (last - first) * u;
        shared.uScan.value = y;
        beam = Math.min(1, u * 12, (1 - u) * 12);
      } else y = last + (park - last) * ease((s - glide - T) / glide);
    }
    if (gantry) gantry.fan.value = beam;
    gy = y;
    if (gantry) gantry.group.position.set(0, gy * scale + cur.group.position.y, 0.03);
    place();
    roi.visible = !!view.roi && k > 0.6;
    if (view.roi) {
      v3.set(...rois[view.roi]).applyMatrix4(cur.group.matrixWorld);
      roi.position.copy(v3);
      roi.quaternion.copy(camera.quaternion);
      roi.scale.setScalar(cam.d * 0.55);
    }
    renderer.render(scene, camera);
    opt.onAnchors?.({
      from: view.from && toScreen(0, first, view.prone ? cur.back : 0.15),
      to: view.to && toScreen(0, last, view.prone ? cur.back : 0.15),
      roi: view.roi && k > 0.6 ? toScreen(...rois[view.roi]) : undefined
    });
    return moving;
  };
  const loop = (now: number) => {
    raf = 0;
    if (step(now)) request();
  };
  const request = () => {
    if (!opt.still && !raf) raf = requestAnimationFrame(loop);
  };

  /* Drag to look around, tap to pick. Vertical swipes keep scrolling the page. */
  let down: { x: number; y: number; az: number; el: number; moved: boolean } | null = null;
  const onDown = (e: PointerEvent) => {
    down = { x: e.clientX, y: e.clientY, az, el, moved: false };
    canvas.setPointerCapture(e.pointerId);
  };
  const onMove = (e: PointerEvent) => {
    if (!down) return;
    const dx = e.clientX - down.x;
    const dy = e.clientY - down.y;
    if (Math.hypot(dx, dy) > 7) down.moved = true;
    if (!down.moved) return;
    az = down.az - dx * 0.008;
    if (e.pointerType === 'mouse') el = Math.min(1.45, Math.max(0.05, down.el + dy * 0.006));
    request();
  };
  const ray = new THREE.Raycaster();
  const onUp = (e: PointerEvent) => {
    if (down && !down.moved && opt.onTap && cur) {
      const r = canvas.getBoundingClientRect();
      ray.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2), camera);
      const hit = ray.intersectObject(cur.body.mesh, false)[0];
      if (hit) {
        const p = cur.group.worldToLocal(hit.point.clone());
        opt.onTap(p.y, Math.abs(p.x));
      }
    }
    down = null;
  };
  const onCancel = () => (down = null);
  if (!opt.still) {
    canvas.style.touchAction = 'pan-y';
    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerup', onUp);
    canvas.addEventListener('pointercancel', onCancel);
  }

  return {
    setView,
    scan() {
      if (reduced) return;
      scan0 = performance.now() + Math.max(0, MOVE - (performance.now() - t0));
      request();
    },
    resize(w, h) {
      W = w;
      H = h;
      renderer.setSize(w, h, false);
      const free = Math.max(h * 0.5, h - (opt.bottom ?? 0));
      camera.aspect = w / free;
      camera.setViewOffset(w, free, 0, 0, w, h);
      if (view) {
        setAzimuth();
        const v = view;
        const running = scan0;
        setView(v, true);
        scan0 = running;
      }
    },
    render: () => void step(1e12),
    dispose() {
      cancelAnimationFrame(raf);
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerup', onUp);
      canvas.removeEventListener('pointercancel', onCancel);
      scene.environment?.dispose();
      bgTex.dispose();
      renderer.dispose();
    }
  };
}
