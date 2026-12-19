import * as THREE from 'three';
import bodyUrl from './body.bin?url';

/**
 * Posable human model built from the CC0 MakeHuman base mesh (see scripts/3d/build-body.py).
 * Metres, +Y up, the body faces +Z and its left side is +X. Bones start with no rotation, so a pose
 * rotation is expressed in the body's rest axes: X = flexion/extension, Y = twist about the vertical, Z = side bend.
 */
export interface BodyData {
  bones: { name: string; parent: number; head: number[]; tail: number[] }[];
  geometry: THREE.BufferGeometry;
  parts: string[];
  /** Picker zones, indexed by the `pick` attribute. */
  pick: string[];
}

let cache: Promise<BodyData> | null = null;

export function loadBody(url = bodyUrl): Promise<BodyData> {
  if (cache) return cache;
  cache = fetch(url)
    .then((r) => {
      if (!r.ok) throw new Error('body ' + r.status);
      return r.arrayBuffer();
    })
    .then(parseBody);
  return cache;
}

export function parseBody(buf: ArrayBuffer): BodyData {
  const dv = new DataView(buf);
  const n = dv.getUint32(0, true);
  const hdr = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n)));
  let off = 4 + n;
  const take = <T extends ArrayBufferView>(Ctor: { new (b: ArrayBuffer, o: number, l: number): T; BYTES_PER_ELEMENT: number }, count: number) => {
    const a = new Ctor(buf, off, count);
    off += Math.ceil((count * Ctor.BYTES_PER_ELEMENT) / 4) * 4;
    return a;
  };
  const nv = hdr.vertices as number;
  const nt = hdr.triangles as number;
  const qpos = take(Int16Array, nv * 3);
  const index = take(Uint16Array, nt * 3);
  const skinIndex = take(Uint8Array, nv * 4);
  const skinWeight = take(Uint8Array, nv * 4);
  const part = take(Uint8Array, nv);
  const pick = take(Uint8Array, nv);
  const pos = new Float32Array(nv * 3);
  for (let i = 0; i < pos.length; i++) pos[i] = qpos[i] * hdr.scale;
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setIndex(new THREE.BufferAttribute(index, 1));
  g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(Uint16Array.from(skinIndex), 4));
  g.setAttribute('skinWeight', new THREE.BufferAttribute(Float32Array.from(skinWeight, (w) => w / 255), 4));
  g.setAttribute('part', new THREE.BufferAttribute(Float32Array.from(part, (x) => x & 127), 1));
  g.setAttribute('cloth', new THREE.BufferAttribute(Float32Array.from(part, (x) => x >> 7), 1));
  g.setAttribute('pick', new THREE.BufferAttribute(Float32Array.from(pick), 1));
  g.computeVertexNormals();
  return { bones: hdr.bones, geometry: g, parts: hdr.parts, pick: hdr.pick };
}

export type V3 = [number, number, number];

/**
 * A segment orientation in BODY space (+Y head, +Z front, +X the body's left):
 * `dir` is where the segment points (proximal to distal), `ref` the direction its reference face
 * looks at (arm: front of the elbow; forearm and hand: palm; thigh and leg: kneecap; foot: dorsum).
 * `rot` is a plain rotation in degrees [x, y, z] in rest axes, for the trunk, neck, head and digits.
 */
export interface Seg {
  dir?: V3;
  ref?: V3;
  rot?: V3;
}

/** Fingers: curl in degrees per joint (0 = straight), spread in degrees between fingers. Thumb: abduction. */
export interface DigitPose {
  curl?: number;
  spread?: number;
  thumb?: number;
  thumbCurl?: number;
}

export type Side = 'L' | 'R';
export type SegName =
  | 'trunk'
  | 'neck'
  | 'head'
  | `clavicle.${Side}`
  | `arm.${Side}`
  | `forearm.${Side}`
  | `hand.${Side}`
  | `thigh.${Side}`
  | `leg.${Side}`
  | `foot.${Side}`;

export type Pose = Partial<Record<SegName, Seg>> & { fingers?: Partial<Record<Side, DigitPose>> };

export interface Body {
  mesh: THREE.SkinnedMesh;
  bones: Record<string, THREE.Bone>;
  setPose(p: Pose): void;
  /** Position of a bone joint ('wrist.L' head, or 'wrist.L>' for its tail) in world space. */
  joint(name: string, target?: THREE.Vector3): THREE.Vector3;
  /** World positions of the skinned vertices, optionally only those of some body regions. */
  points(regions?: string[]): THREE.Vector3[];
}

const D = Math.PI / 180;
const v = (a: number[]) => new THREE.Vector3(a[0], a[1], a[2]);

const CHAINS: Record<string, { bones: string[]; twistLast?: boolean }> = {
  arm: { bones: ['upperarm01', 'upperarm02'] },
  forearm: { bones: ['lowerarm01', 'lowerarm02'], twistLast: true },
  hand: { bones: ['wrist'] },
  thigh: { bones: ['upperleg01', 'upperleg02'] },
  leg: { bones: ['lowerleg01', 'lowerleg02'] },
  foot: { bones: ['foot'] },
  clavicle: { bones: ['clavicle'] }
};
const SPREAD: Record<string, string[]> = {
  trunk: ['spine05', 'spine04', 'spine03', 'spine02', 'spine01'],
  neck: ['neck01', 'neck02', 'neck03'],
  head: ['head']
};

export function makeBody(data: BodyData, material: THREE.Material): Body {
  const bones: THREE.Bone[] = [];
  const byName: Record<string, THREE.Bone> = {};
  const head: Record<string, THREE.Vector3> = {};
  const tail: Record<string, THREE.Vector3> = {};
  data.bones.forEach((b, i) => {
    const bone = new THREE.Bone();
    bone.name = b.name;
    head[b.name] = v(b.head);
    tail[b.name] = v(b.tail);
    if (b.parent >= 0) {
      bone.position.copy(head[b.name]).sub(v(data.bones[b.parent].head));
      bones[b.parent].add(bone);
    } else bone.position.copy(head[b.name]);
    bones[i] = bone;
    byName[b.name] = bone;
  });
  const mesh = new THREE.SkinnedMesh(data.geometry, material);
  mesh.add(bones[0]);
  mesh.bind(new THREE.Skeleton(bones));
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.frustumCulled = false;

  // Rest frames: bone axis and reference direction, in body space.
  // The wrist and foot bones are short; their segment axis runs to the 3rd knuckle / 3rd toe instead.
  const restAxis = (n: string) => {
    const s = n.slice(-1);
    if (n.startsWith('wrist.')) return head[`finger3-1.${s}`].clone().sub(head[n]).normalize();
    if (n.startsWith('foot.')) return head[`toe3-1.${s}`].clone().sub(head[n]).normalize();
    return tail[n].clone().sub(head[n]).normalize();
  };
  const palm = (s: Side) => {
    const along = head[`finger3-1.${s}`].clone().sub(head[`wrist.${s}`]).normalize();
    const across = head[`finger5-1.${s}`].clone().sub(head[`finger2-1.${s}`]).normalize();
    return across.cross(along).multiplyScalar(s === 'L' ? 1 : -1).normalize();
  };
  const restRef: Record<string, THREE.Vector3> = {};
  for (const s of ['L', 'R'] as Side[]) {
    const fore = head[`wrist.${s}`].clone().sub(head[`lowerarm01.${s}`]).normalize();
    for (const n of CHAINS.arm.bones) restRef[`${n}.${s}`] = fore.clone();
    for (const n of [...CHAINS.forearm.bones, 'wrist']) restRef[`${n}.${s}`] = palm(s);
    for (const n of [...CHAINS.thigh.bones, ...CHAINS.leg.bones]) restRef[`${n}.${s}`] = new THREE.Vector3(0, 0, 1);
    restRef[`foot.${s}`] = new THREE.Vector3(0, 1, 0);
    restRef[`clavicle.${s}`] = new THREE.Vector3(0, 1, 0);
  }
  const frame = (axis: THREE.Vector3, ref: THREE.Vector3) => {
    const x = axis.clone().normalize();
    const y = ref.clone().addScaledVector(x, -ref.dot(x)).normalize();
    const z = x.clone().cross(y);
    return new THREE.Matrix4().makeBasis(x, y, z);
  };
  const worldQ = (b: THREE.Object3D) => {
    const q = new THREE.Quaternion();
    for (let o: THREE.Object3D | null = b.parent; o && o !== mesh; o = o.parent) q.premultiply(o.quaternion);
    return q; // orientation of the parent in body space
  };
  const tmpQ = new THREE.Quaternion();
  const tmpE = new THREE.Euler();

  const aim = (name: string, seg: Seg, noTwist: boolean) => {
    const bone = byName[name];
    const pq = worldQ(bone);
    const cur = pq.clone().multiply(bone.quaternion);
    const axis = restAxis(name).applyQuaternion(cur);
    let target: THREE.Quaternion;
    if (seg.dir && seg.ref && !noTwist) {
      // Absolute orientation from two vectors.
      const m = frame(v(seg.dir), v(seg.ref)).multiply(frame(restAxis(name), restRef[name]).invert());
      target = new THREE.Quaternion().setFromRotationMatrix(m);
    } else if (seg.dir) {
      target = new THREE.Quaternion().setFromUnitVectors(axis, v(seg.dir).normalize()).multiply(cur);
    } else return;
    bone.quaternion.copy(pq.invert().multiply(target));
    bone.updateMatrixWorld(true);
  };

  const setPose = (p: Pose) => {
    for (const b of bones) b.quaternion.identity();
    mesh.updateMatrixWorld(true);
    for (const [k, bs] of Object.entries(SPREAD)) {
      const r = p[k as SegName]?.rot;
      if (!r) continue;
      for (const b of bs) byName[b].quaternion.setFromEuler(tmpE.set((r[0] * D) / bs.length, (r[1] * D) / bs.length, (r[2] * D) / bs.length, 'YXZ'));
    }
    mesh.updateMatrixWorld(true);
    for (const s of ['L', 'R'] as Side[]) {
      for (const c of ['clavicle', 'arm', 'forearm', 'hand', 'thigh', 'leg', 'foot']) {
        const seg = p[`${c}.${s}` as SegName];
        if (!seg) continue;
        if (seg.rot) {
          const bn = `${CHAINS[c].bones[0]}.${s}`;
          byName[bn].quaternion.setFromEuler(tmpE.set(seg.rot[0] * D, seg.rot[1] * D, seg.rot[2] * D, 'YXZ'));
          mesh.updateMatrixWorld(true);
          continue;
        }
        CHAINS[c].bones.forEach((b, i) => aim(`${b}.${s}`, seg, !!CHAINS[c].twistLast && i < CHAINS[c].bones.length - 1));
      }
      const f = p.fingers?.[s];
      if (f) {
        const sign = s === 'L' ? 1 : -1;
        const pal = palm(s);
        for (let d = 2; d <= 5; d++) {
          for (let j = 1; j <= 3; j++) {
            const n = `finger${d}-${j}.${s}`;
            const ax = restAxis(n);
            const flexAxis = ax.clone().cross(pal).normalize();
            const q = new THREE.Quaternion().setFromAxisAngle(flexAxis, -(f.curl ?? 0) * D * (j === 1 ? 0.8 : 1));
            if (j === 1 && f.spread) q.premultiply(tmpQ.setFromAxisAngle(pal, (d - 3.5) * f.spread * D * sign));
            byName[n].quaternion.copy(q);
          }
        }
        for (let j = 1; j <= 3; j++) {
          const n = `finger1-${j}.${s}`;
          const ax = restAxis(n);
          const q = new THREE.Quaternion();
          if (j === 1 && f.thumb) q.setFromAxisAngle(pal, f.thumb * D * sign);
          if (f.thumbCurl) q.multiply(tmpQ.setFromAxisAngle(ax.clone().cross(pal).normalize(), -f.thumbCurl * D));
          byName[n].quaternion.copy(q);
        }
      }
    }
    mesh.updateMatrixWorld(true);
  };

  const sk = mesh.skeleton;
  return {
    mesh,
    bones: byName,
    setPose,
    joint(name, target = new THREE.Vector3()) {
      const isTail = name.endsWith('>');
      const n = isTail ? name.slice(0, -1) : name;
      const b = byName[n];
      if (!b) throw new Error('Unknown joint ' + n);
      mesh.updateMatrixWorld(true);
      if (!isTail) return target.setFromMatrixPosition(b.matrixWorld);
      return target.copy(tail[n]).sub(head[n]).applyMatrix4(b.matrixWorld);
    },
    points(regions) {
      mesh.updateMatrixWorld(true);
      sk.update();
      const pos = data.geometry.getAttribute('position');
      const part = data.geometry.getAttribute('part');
      // 'hand' = both hands, 'hand.R' = the right one only (rest x < 0).
      const want = regions?.map((r) => ({ k: data.parts.indexOf(r.split('.')[0]), side: r.split('.')[1] }));
      const out: THREE.Vector3[] = [];
      for (let i = 0; i < pos.count; i += 1) {
        if (want) {
          const k = part.getX(i);
          const x = pos.getX(i);
          if (!want.some((w) => w.k === k && (!w.side || (w.side === 'L' ? x > 0 : x < 0)))) continue;
        }
        const p = new THREE.Vector3().fromBufferAttribute(pos, i);
        mesh.applyBoneTransform(i, p);
        out.push(p.applyMatrix4(mesh.matrixWorld));
      }
      return out;
    }
  };
}
