import * as THREE from 'three';
import { Line2 } from 'three/examples/jsm/lines/Line2.js';
import { LineGeometry } from 'three/examples/jsm/lines/LineGeometry.js';
import { LineMaterial } from 'three/examples/jsm/lines/LineMaterial.js';
import { makeBody, type BodyData, type Pose, type V3 } from './body';
import * as EQ from './equipment';

/** A point: world coordinates, a joint ('wrist.L', 'wrist.L>' = tail) or a named landmark ('@EAM.L'). */
export type P = V3 | string | { p: P; off: V3 } | { lerp: [P, P, number] };

export type Equip = EquipKind & { at?: P; /** Turn about Y so local +X follows this direction (projected on the floor). */ alignTo?: [P, P]; /** Snap `at` to this height. */ y?: number };
type EquipKind =
  | { k: 'table'; rotY?: number; h?: number }
  | { k: 'stand'; rotY?: number; centre: number }
  | { k: 'stool'; h?: number }
  | { k: 'wedge'; angle: number; rotY?: number; len?: number; width?: number; rot?: [string, number][] }
  | { k: 'pad'; size: V3; rotY?: number; rot?: [string, number][] }
  | { k: 'sandbag'; rotY?: number }
  | { k: 'bed'; back?: number; h?: number; rotY?: number }
  | { k: 'step'; size?: V3 }
  | { k: 'mobile'; rotY?: number };

export interface View {
  /** Azimuth in degrees around +Y, 0 = looking from +Z, 90 = from +X. */
  az: number;
  /** Elevation in degrees. */
  el: number;
  dist: number;
  target?: V3;
  fov?: number;
}

/**
 * Two-bone IK: put the wrist (arm) or the ankle (leg) at `to`, the elbow / knee bending towards `pole`
 * (arm: where the point of the elbow goes; leg: where the kneecap faces). `end` orients the hand or foot
 * (world directions: fingers or toes, and palm or dorsum). `rest` then slides the target so the given
 * regions just touch a plane (palm on the detector, sole on the floor).
 */
export interface IK {
  limb: 'arm.L' | 'arm.R' | 'leg.L' | 'leg.R';
  to: P;
  pole: V3;
  end?: { dir?: V3; ref: V3 };
  rest?: { regions: string[]; n?: V3; d: number };
}

export interface SceneSpec {
  pose: Pose;
  ik?: IK[];
  /** Whole-body rotations applied in order, about world axes. */
  rot?: [('x' | 'y' | 'z'), number][];
  /** Put this joint or landmark at this world point. */
  anchor: [string, V3];
  /** Then slide the body along `n` (default +Y) so that these regions just rest on the plane n·p = d. */
  contact?: { regions: string[]; n?: V3; d: number } | { regions: string[]; n?: V3; d: number }[];
  equip?: Equip[];
  /** Detector: centre of its face, face normal (towards the tube), long-side direction, size in metres. */
  det: { at: P; n?: V3; up?: V3; /** Long side along the direction from the first point to the second. */ upFrom?: [P, P]; size: [number, number]; kind?: 'cassette' | 'hidden'; /** Project `at` onto the plane n·p = d. */ d?: number };
  /** Central ray: direction of travel, a point it passes through, source-to-image distance (m). */
  cr: { dir: V3; through: P; sid: number };
  /** Collimated field at the detector, along the detector axes (m). */
  field: [number, number];
  /** Angle arc between a reference direction and the central ray (towards the tube), drawn at the detector hit point unless `at`. */
  angle?: { ref: V3; /** Second direction (default: towards the tube), or the direction between two points. */ to?: V3 | [P, P]; at?: P; label?: string; r?: number };
  /** Anatomical baselines (dashed teal) and extra angle-free guides. */
  lines?: { a: P; b: P; extend?: number }[];
  /** Region of interest glow: centre and radius (m). Defaults to the central-ray entry. */
  roi?: { at: P; r: number } | false;
  tube?: 'ceiling' | 'mobile' | 'none';
  views: View[];
}

/** Landmarks on the head and body in rest (body) space, carried by a bone. */
const LANDMARKS: Record<string, [string, V3]> = {
  vertex: ['head', [0, 0.849, 0.07]],
  glabella: ['head', [0, 0.748, 0.152]],
  nasion: ['head', [0, 0.738, 0.148]],
  acanthion: ['head', [0, 0.676, 0.15]],
  chin: ['head', [0, 0.612, 0.135]],
  inion: ['head', [0, 0.74, -0.04]],
  'EAM.L': ['head', [0.068, 0.718, 0.045]],
  'EAM.R': ['head', [-0.068, 0.718, 0.045]],
  'canthus.L': ['head', [0.047, 0.728, 0.118]],
  'canthus.R': ['head', [-0.047, 0.728, 0.118]],
  'gonion.L': ['head', [0.055, 0.64, 0.05]],
  'gonion.R': ['head', [-0.055, 0.64, 0.05]],
  jugular: ['spine01', [0, 0.535, 0.085]],
  xiphoid: ['spine02', [0, 0.37, 0.15]],
  'ASIS.L': ['root', [0.1, 0.1, 0.11]],
  'ASIS.R': ['root', [-0.1, 0.1, 0.11]],
  navel: ['spine04', [0, 0.17, 0.135]],
  symphysis: ['root', [0, 0.0, 0.11]],
  C7: ['neck01', [0, 0.575, -0.06]]
};

export const COLORS = { cr: 0xd1293d, beam: 0xf0a824, field: 0xd98a12, base: 0x0e8fa8, roi: 0x2fb5d3 };

const V = (a: V3) => new THREE.Vector3(a[0], a[1], a[2]);
const AX = { x: new THREE.Vector3(1, 0, 0), y: new THREE.Vector3(0, 1, 0), z: new THREE.Vector3(0, 0, 1) };

function textSprite(text: string, color: string) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const g = c.getContext('2d')!;
  g.font = '700 64px Inter, "Segoe UI", Roboto, Arial, sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  const w = g.measureText(text).width + 36;
  g.fillStyle = 'rgba(255,255,255,0.92)';
  g.beginPath();
  g.roundRect(128 - w / 2, 24, w, 80, 40);
  g.fill();
  g.lineWidth = 5;
  g.strokeStyle = color;
  g.stroke();
  g.fillStyle = color;
  g.fillText(text, 128, 66);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, toneMapped: false }));
  s.renderOrder = 10;
  s.scale.set(0.16, 0.08, 1);
  return s;
}

/** Skin material with a soft teal glow around the region of interest (world-space sphere). */
export function skinMaterial() {
  const m = new THREE.MeshPhysicalMaterial({ color: 0xe3c7b4, roughness: 0.58, sheen: 0.5, sheenColor: new THREE.Color(0xffe2d2), sheenRoughness: 0.55 });
  const u = { uRoi: { value: new THREE.Vector4(0, -100, 0, 0.001) }, uRoiColor: { value: new THREE.Color(COLORS.roi) } };
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vWorldPos;\nattribute float cloth;\nvarying float vCloth;')
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;\nvCloth = cloth;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vWorldPos;\nvarying float vCloth;\nuniform vec4 uRoi;\nuniform vec3 uRoiColor;')
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.85, smoothstep(0.35, 0.65, vCloth));')
      .replace(
        '#include <color_fragment>',
        '#include <color_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.55, 0.72, 0.8), smoothstep(0.35, 0.65, vCloth));\nfloat roiD = distance(vWorldPos, uRoi.xyz) / uRoi.w;\nfloat roiK = (1.0 - smoothstep(0.55, 1.0, roiD)) * 0.55;\ndiffuseColor.rgb = mix(diffuseColor.rgb, uRoiColor, roiK);'
      );
  };
  m.customProgramCacheKey = () => 'radkit-skin';
  return Object.assign(m, { roi: u.uRoi.value });
}

export interface Built {
  root: THREE.Group;
  lineMats: LineMaterial[];
  views: View[];
  /** Default orbit target (between the entry point and the tube). */
  focus: THREE.Vector3;
  hit: THREE.Vector3;
  source: THREE.Vector3;
  through: THREE.Vector3;
}

/** Builds a positioning scene: patient, equipment, tube, beam, central ray and guides. */
export function buildScene(spec: SceneSpec, data: BodyData, skin = skinMaterial()): Built {
  const root = new THREE.Group();
  const lineMats: LineMaterial[] = [];
  const body = makeBody(data, skin);
  body.setPose(spec.pose);
  const mesh = body.mesh;
  for (const [a, deg] of spec.rot ?? []) mesh.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(AX[a], (deg * Math.PI) / 180));
  mesh.updateMatrixWorld(true);

  const pt = (p: P): THREE.Vector3 => {
    if (Array.isArray(p)) return V(p);
    if (typeof p === 'object') return 'lerp' in p ? pt(p.lerp[0]).lerp(pt(p.lerp[1]), p.lerp[2]) : pt(p.p).add(V(p.off));
    if (p.startsWith('@')) {
      const [bone, rest] = LANDMARKS[p.slice(1)];
      const b = body.bones[bone];
      mesh.updateMatrixWorld(true);
      const restHead = new THREE.Vector3();
      // Rest head of the bone: walk parents' rest offsets.
      for (let o: THREE.Object3D | null = b; o && o !== mesh; o = o.parent) restHead.add(o.position);
      return V(rest).sub(restHead).applyMatrix4(b.matrixWorld);
    }
    return body.joint(p);
  };
  // The rest offsets above are only valid because bones carry no rest rotation (see body.ts).

  const [aName, aTo] = spec.anchor;
  const shift = V(aTo).sub(pt(aName));
  mesh.position.add(shift);
  mesh.updateMatrixWorld(true);
  for (const c of [spec.contact ?? []].flat()) {
    const n = V(c.n ?? [0, 1, 0]).normalize();
    let min = Infinity;
    for (const p of body.points(c.regions)) min = Math.min(min, p.dot(n));
    mesh.position.addScaledVector(n, c.d - min);
    mesh.updateMatrixWorld(true);
  }
  // Limbs by inverse kinematics, in world space.
  if (spec.ik?.length) {
    const pose: Pose = JSON.parse(JSON.stringify(spec.pose));
    const inv = mesh.quaternion.clone().invert();
    const toBody = (w: THREE.Vector3) => w.clone().applyQuaternion(inv).normalize().toArray() as V3;
    const restLen = (a: string, b: string) => {
      const ha = data.bones.find((x) => x.name === a)!.head;
      const hb = data.bones.find((x) => x.name === b)!.head;
      return V(ha as V3).distanceTo(V(hb as V3));
    };
    const shifts = spec.ik.map(() => new THREE.Vector3());
    const rounds = spec.ik.some((k) => k.rest) ? 3 : 1;
    for (let round = 0; round < rounds; round++) {
      spec.ik.forEach((k, i) => {
        const [kind, s] = k.limb.split('.') as ['arm' | 'leg', 'L' | 'R'];
        const [a, b, c] = kind === 'arm' ? [`upperarm01.${s}`, `lowerarm01.${s}`, `wrist.${s}`] : [`upperleg01.${s}`, `lowerleg01.${s}`, `foot.${s}`];
        const l1 = restLen(a, b);
        const l2 = restLen(b, c);
        const A = body.joint(a);
        const T = pt(k.to).add(shifts[i]);
        const AT = T.clone().sub(A);
        const d = THREE.MathUtils.clamp(AT.length(), Math.abs(l1 - l2) + 1e-3, l1 + l2 - 1e-4);
        AT.normalize();
        const pole = V(k.pole);
        pole.addScaledVector(AT, -pole.dot(AT)).normalize();
        const x = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
        const h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
        const K = A.clone().addScaledVector(AT, x).addScaledVector(pole, h);
        const E = A.clone().addScaledVector(AT, d);
        const up = K.clone().sub(A);
        const lo = E.clone().sub(K);
        if (kind === 'arm') {
          const palm = k.end ? V(k.end.ref) : lo.clone().cross(pole);
          pose[`arm.${s}`] = { dir: toBody(up), ref: toBody(pole.clone().negate()) };
          pose[`forearm.${s}`] = { dir: toBody(lo), ref: toBody(palm) };
          if (k.end) pose[`hand.${s}`] = { dir: k.end.dir ? toBody(V(k.end.dir)) : toBody(lo), ref: toBody(V(k.end.ref)) };
        } else {
          pose[`thigh.${s}`] = { dir: toBody(up), ref: toBody(pole) };
          pose[`leg.${s}`] = { dir: toBody(lo), ref: toBody(pole) };
          if (k.end) pose[`foot.${s}`] = { dir: toBody(V(k.end.dir ?? [0, 0, 1])), ref: toBody(V(k.end.ref)) };
        }
      });
      body.setPose(pose);
      spec.ik.forEach((k, i) => {
        if (!k.rest) return;
        const n = V(k.rest.n ?? [0, 1, 0]).normalize();
        let min = Infinity;
        for (const p of body.points(k.rest.regions)) min = Math.min(min, p.dot(n));
        shifts[i].addScaledVector(n, k.rest.d - min);
      });
    }
  }
  root.add(mesh);

  // Equipment
  for (let e of spec.equip ?? []) {
    let o: THREE.Object3D;
    switch (e.k) {
      case 'table':
        o = EQ.table(e.h ?? 0.8);
        break;
      case 'stand':
        o = EQ.wallStand(e.centre);
        break;
      case 'stool': {
        // Default: right under the pelvis, seat just below the hip joints.
        const r = pt('root');
        const h = e.h ?? r.y - 0.1;
        o = EQ.stool(h);
        if (!e.at) e = { ...e, at: [r.x, 0, r.z] };
        break;
      }
      case 'wedge':
        o = EQ.wedge(e.angle, e.len, e.width);
        break;
      case 'pad':
        o = EQ.pad(...e.size);
        break;
      case 'sandbag':
        o = EQ.sandbag();
        break;
      case 'bed':
        o = EQ.bed(e.back ?? 60, e.h ?? 0.7);
        break;
      case 'step':
        o = EQ.step(...(e.size ?? [0.6, 0.15, 0.45]));
        break;
      case 'mobile':
        o = EQ.mobileBase();
        break;
    }
    o.position.copy(pt(e.at ?? [0, 0, 0]));
    if (e.y !== undefined) o.position.y = e.y;
    if ('rotY' in e && e.rotY) o.rotation.y = (e.rotY * Math.PI) / 180;
    if (e.alignTo) {
      const d = pt(e.alignTo[1]).sub(pt(e.alignTo[0]));
      o.rotation.y += Math.atan2(-d.z, d.x);
    }
    if ('rot' in e && e.rot) for (const [a, deg] of e.rot) o.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(AX[a as 'x'], (deg * Math.PI) / 180));
    root.add(o);
  }

  // Detector frame
  const n = V(spec.det.n ?? [0, 1, 0]).normalize();
  const up = spec.det.upFrom ? pt(spec.det.upFrom[1]).sub(pt(spec.det.upFrom[0])) : V(spec.det.up ?? [1, 0, 0]);
  up.addScaledVector(n, -up.dot(n)).normalize();
  const side = new THREE.Vector3().crossVectors(n, up);
  const detC = pt(spec.det.at);
  if (spec.det.d !== undefined) detC.addScaledVector(n, spec.det.d - detC.dot(n));
  if (spec.det.kind !== 'hidden') {
    const d = EQ.detector(spec.det.size[0], spec.det.size[1]);
    // Local: face normal +Y, long side +X, other +Z.
    const m = new THREE.Matrix4().makeBasis(up, n, new THREE.Vector3().crossVectors(up, n));
    d.quaternion.setFromRotationMatrix(m);
    d.position.copy(detC).addScaledVector(n, -0.0185);
    root.add(d);
  }

  // Central ray, source and hit point
  const dir = V(spec.cr.dir).normalize();
  const through = pt(spec.cr.through);
  const tHit = detC.clone().sub(through).dot(n) / dir.dot(n);
  const hit = through.clone().addScaledVector(dir, tHit);
  const source = hit.clone().addScaledVector(dir, -spec.cr.sid);

  // Field on the detector plane and beam pyramid
  const [fw, fh] = spec.field;
  const corners = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1]
  ].map(([a, b]) => hit.clone().addScaledVector(up, (a * fw) / 2).addScaledVector(side, (b * fh) / 2).addScaledVector(n, 0.003));
  const beamGeo = new THREE.BufferGeometry();
  const bp: number[] = [];
  for (let i = 0; i < 4; i++) {
    const a = corners[i];
    const b = corners[(i + 1) % 4];
    bp.push(source.x, source.y, source.z, a.x, a.y, a.z, b.x, b.y, b.z);
  }
  beamGeo.setAttribute('position', new THREE.Float32BufferAttribute(bp, 3));
  beamGeo.computeVertexNormals();
  const beam = new THREE.Mesh(
    beamGeo,
    new THREE.MeshBasicMaterial({ color: COLORS.beam, transparent: true, opacity: 0.13, side: THREE.DoubleSide, depthWrite: false, toneMapped: false })
  );
  beam.renderOrder = 2;
  root.add(beam);

  const line = (pts: THREE.Vector3[], color: number, width: number, dashed = false, over = false) => {
    const g = new LineGeometry();
    g.setPositions(pts.flatMap((p) => [p.x, p.y, p.z]));
    const m = new LineMaterial({ color, linewidth: width, dashed, dashSize: 0.025, gapSize: 0.016, transparent: true, depthTest: !over, toneMapped: false });
    lineMats.push(m);
    const l = new Line2(g, m);
    if (dashed) l.computeLineDistances();
    l.renderOrder = over ? 9 : 3;
    root.add(l);
    return l;
  };
  for (const c of corners) line([source, c], COLORS.beam, 1.4);
  line([...corners, corners[0]], COLORS.field, 3);
  // Central ray: solid in the air, dashed through the patient so it stays visible.
  line([source, hit], COLORS.cr, 3.2, false, false);
  line([source, hit], COLORS.cr, 2.2, true, true);
  const dot = new THREE.Mesh(new THREE.SphereGeometry(0.011, 16, 12), new THREE.MeshBasicMaterial({ color: COLORS.cr, depthTest: false, toneMapped: false }));
  dot.position.copy(hit);
  dot.renderOrder = 9;
  root.add(dot);

  // Tube
  if (spec.tube !== 'none') {
    const tube = EQ.tubeHead();
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir);
    // Keep the housing axis as horizontal as possible.
    const hx = new THREE.Vector3(1, 0, 0).applyQuaternion(q);
    const want = new THREE.Vector3(0, 1, 0).cross(dir);
    if (want.lengthSq() > 1e-6) {
      want.normalize();
      const ang = Math.atan2(hx.clone().cross(want).dot(dir), hx.dot(want));
      q.premultiply(new THREE.Quaternion().setFromAxisAngle(dir, ang));
    }
    tube.quaternion.copy(q);
    tube.position.copy(source);
    // The arm in tubeHead points along -dir; replace by a vertical ceiling column.
    tube.children[tube.children.length - 1].visible = false;
    root.add(tube);
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1, 24), EQ.MAT.enamelDark);
    const top = 2.9;
    const from = source.y + 0.08;
    col.scale.y = Math.max(0.01, top - from);
    col.position.set(source.x, (top + from) / 2, source.z);
    if (spec.tube !== 'mobile') root.add(col);
    else {
      // Mobile unit standing behind the tube head, with a horizontal arm.
      const hd = new THREE.Vector3(-dir.x, 0, -dir.z);
      if (hd.lengthSq() < 1e-4) hd.set(0, 0, 1);
      hd.normalize();
      const base = EQ.mobileBase();
      base.position.copy(source).addScaledVector(hd, 0.75).setY(0);
      base.rotation.y = Math.atan2(hd.x, hd.z);
      root.add(base);
      const a = source.clone().addScaledVector(hd, 0.45).setY(source.y + 0.12);
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1, 20), EQ.MAT.enamelDark);
      arm.scale.y = a.distanceTo(source);
      arm.position.copy(a).add(source).multiplyScalar(0.5);
      arm.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), source.clone().sub(a).normalize());
      root.add(arm);
    }
  }

  // Angle arc
  if (spec.angle) {
    const c = spec.angle.at ? pt(spec.angle.at) : hit;
    const a = V(spec.angle.ref).normalize();
    const to = spec.angle.to;
    const b = !to ? dir.clone().negate() : typeof to[0] === 'number' ? V(to as V3).normalize() : pt((to as [P, P])[1]).sub(pt((to as [P, P])[0])).normalize();
    const ang = a.angleTo(b);
    const r = spec.angle.r ?? 0.22;
    const axis = a.clone().cross(b).normalize();
    const arc: THREE.Vector3[] = [];
    for (let i = 0; i <= 24; i++) arc.push(c.clone().add(a.clone().applyAxisAngle(axis, (ang * i) / 24).multiplyScalar(r)));
    line([c, c.clone().addScaledVector(a, r * 1.35)], COLORS.base, 2.4, true, true);
    line(arc, COLORS.base, 3, false, true);
    const label = textSprite(spec.angle.label ?? `${Math.round((ang * 180) / Math.PI)}°`, '#0b7d93');
    label.position.copy(c).add(a.clone().applyAxisAngle(axis, ang / 2).multiplyScalar(r + 0.09));
    root.add(label);
  }
  for (const l of spec.lines ?? []) {
    const a = pt(l.a);
    const b = pt(l.b);
    const e = l.extend ?? 0.06;
    const d = b.clone().sub(a).normalize();
    line([a.clone().addScaledVector(d, -e), b.clone().addScaledVector(d, e)], COLORS.base, 2.6, true, true);
  }

  // ROI glow
  const roiC = spec.roi === false ? null : spec.roi ? pt(spec.roi.at) : through;
  const roiR = spec.roi ? spec.roi.r : 0.09;
  if (roiC) (skin as ReturnType<typeof skinMaterial>).roi?.set(roiC.x, roiC.y, roiC.z, roiR);

  if ((globalThis as any).RADKIT_DEBUG)
    for (const b of Object.keys(body.bones).filter((n) => /finger|wrist|metacarpal|lowerarm/.test(n))) {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.004), new THREE.MeshBasicMaterial({ color: 0x00aa00, depthTest: false }));
      m.position.copy(body.joint(b));
      m.renderOrder = 20;
      root.add(m);
    }
  const focus = through.clone().lerp(source, 0.25);
  return { root, lineMats, views: spec.views, focus, hit, source, through };
}

export function placeCamera(cam: THREE.PerspectiveCamera, v: View, b: Pick<Built, 'focus' | 'through' | 'hit'>) {
  // Overviews look between the patient and the tube; close-ups at the region of interest.
  const t = v.target ? V(v.target) : v.dist < 1.6 ? b.through.clone().lerp(b.hit, 0.4) : b.focus;
  const az = (v.az * Math.PI) / 180;
  const el = (v.el * Math.PI) / 180;
  cam.fov = v.fov ?? 30;
  cam.position.set(t.x + v.dist * Math.cos(el) * Math.sin(az), t.y + v.dist * Math.sin(el), t.z + v.dist * Math.cos(el) * Math.cos(az));
  cam.lookAt(t);
  cam.updateProjectionMatrix();
  return t;
}
