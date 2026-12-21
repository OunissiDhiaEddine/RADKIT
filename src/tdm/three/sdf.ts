import * as THREE from 'three';

/** A signed distance function in body space (metres, negative inside). */
export type Sdf = (x: number, y: number, z: number) => number;
export type P3 = [number, number, number];

const { min, max, sqrt, hypot } = Math;

/** Ellipsoid, optionally turned by `rot` degrees about X, Y then Z. */
export function ellipsoid(c: P3, r: P3, rot?: P3): Sdf {
  const m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...((rot ?? [0, 0, 0]).map((a) => (a * Math.PI) / 180) as P3))).transpose().elements;
  return (x, y, z) => {
    const a = x - c[0];
    const b = y - c[1];
    const d = z - c[2];
    const px = (m[0] * a + m[4] * b + m[8] * d) / r[0];
    const py = (m[1] * a + m[5] * b + m[9] * d) / r[1];
    const pz = (m[2] * a + m[6] * b + m[10] * d) / r[2];
    const k0 = hypot(px, py, pz);
    const k1 = hypot(px / r[0], py / r[1], pz / r[2]);
    return k1 < 1e-9 ? -min(r[0], r[1], r[2]) : (k0 * (k0 - 1)) / k1;
  };
}

/** Capsule whose radius goes from ra to rb. */
export function cone(a: P3, b: P3, ra: number, rb = ra): Sdf {
  const ab = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const l2 = ab[0] ** 2 + ab[1] ** 2 + ab[2] ** 2;
  return (x, y, z) => {
    const px = x - a[0];
    const py = y - a[1];
    const pz = z - a[2];
    const h = min(1, max(0, (px * ab[0] + py * ab[1] + pz * ab[2]) / l2));
    return sqrt((px - ab[0] * h) ** 2 + (py - ab[1] * h) ** 2 + (pz - ab[2] * h) ** 2) - (ra + (rb - ra) * h);
  };
}

/** Chain of cones through points [x, y, z, radius]. */
export const chain = (pts: [number, number, number, number][], k = 0.01): Sdf =>
  union(k, ...pts.slice(1).map((p, i) => cone(pts[i].slice(0, 3) as P3, p.slice(0, 3) as P3, pts[i][3], p[3])));

/** Smooth union; `k` is the blending radius. */
export const union =
  (k: number, ...s: Sdf[]): Sdf =>
  (x, y, z) => {
    let d = s[0](x, y, z);
    for (let i = 1; i < s.length; i++) {
      const e = s[i](x, y, z);
      const h = max(k - Math.abs(d - e), 0) / k;
      d = min(d, e) - h * h * k * 0.25;
    }
    return d;
  };

/** Smooth subtraction of every shape in `cut` from `a`. */
export const minus =
  (k: number, a: Sdf, ...cut: Sdf[]): Sdf =>
  (x, y, z) => {
    let d = a(x, y, z);
    for (const c of cut) {
      const e = -c(x, y, z);
      const h = max(k - Math.abs(d - e), 0) / k;
      d = max(d, e) + h * h * k * 0.25;
    }
    return d;
  };

/** Everything on the side of the plane that `n` points to (n·p > d) is solid. */
export const half = (n: P3, d: number): Sdf => {
  const l = hypot(...n);
  return (x, y, z) => d / l - (x * n[0] + y * n[1] + z * n[2]) / l;
};
export const mirror = (s: Sdf): Sdf => (x, y, z) => s(-x, y, z);
/** Adds a small relief to the surface. */
export const relief =
  (s: Sdf, f: (x: number, y: number, z: number) => number): Sdf =>
  (x, y, z) =>
    s(x, y, z) + f(x, y, z);

/** Turns a distance function into a smooth mesh (surface nets) inside the box lo..hi. */
export function polygonise(s: Sdf, lo: P3, hi: P3, step: number): THREE.BufferGeometry {
  const n = [0, 1, 2].map((i) => Math.ceil((hi[i] - lo[i]) / step) + 1);
  const [nx, ny, nz] = n;
  const val = new Float32Array(nx * ny * nz);
  for (let k = 0, i = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let q = 0; q < nx; q++, i++) val[i] = s(lo[0] + q * step, lo[1] + j * step, lo[2] + k * step);
  const at = (x: number, y: number, z: number) => x + nx * (y + ny * z);
  const cell = new Int32Array(val.length).fill(-1);
  const pos: number[] = [];
  const idx: number[] = [];
  const corner = [0, 1, nx, nx + 1, nx * ny, nx * ny + 1, nx * ny + nx, nx * ny + nx + 1];
  const edges = [[0, 1], [0, 2], [0, 4], [1, 3], [1, 5], [2, 3], [2, 6], [3, 7], [4, 5], [4, 6], [5, 7], [6, 7]];
  for (let z = 0; z < nz - 1; z++)
    for (let y = 0; y < ny - 1; y++)
      for (let x = 0; x < nx - 1; x++) {
        const o = at(x, y, z);
        let mask = 0;
        for (let c = 0; c < 8; c++) if (val[o + corner[c]] < 0) mask |= 1 << c;
        if (mask === 0 || mask === 255) continue;
        let sx = 0;
        let sy = 0;
        let sz = 0;
        let m = 0;
        for (const [a, b] of edges) {
          if (((mask >> a) & 1) === ((mask >> b) & 1)) continue;
          const va = val[o + corner[a]];
          const t = va / (va - val[o + corner[b]]);
          sx += (a & 1) + t * ((b & 1) - (a & 1));
          sy += ((a >> 1) & 1) + t * (((b >> 1) & 1) - ((a >> 1) & 1));
          sz += (a >> 2) + t * ((b >> 2) - (a >> 2));
          m++;
        }
        cell[o] = pos.length / 3;
        pos.push(lo[0] + (x + sx / m) * step, lo[1] + (y + sy / m) * step, lo[2] + (z + sz / m) * step);
      }
  const quad = (a: number, b: number, c: number, d: number, flip: boolean) => (flip ? idx.push(a, c, b, b, c, d) : idx.push(a, b, c, b, d, c));
  for (let z = 1; z < nz - 1; z++)
    for (let y = 1; y < ny - 1; y++)
      for (let x = 1; x < nx - 1; x++) {
        const o = at(x, y, z);
        const v = val[o] < 0;
        if (v !== val[o + 1] < 0) quad(cell[at(x, y - 1, z - 1)], cell[at(x, y, z - 1)], cell[at(x, y - 1, z)], cell[at(x, y, z)], !v);
        if (v !== val[o + nx] < 0) quad(cell[at(x - 1, y, z - 1)], cell[at(x, y, z - 1)], cell[at(x - 1, y, z)], cell[at(x, y, z)], v);
        if (v !== val[o + nx * ny] < 0) quad(cell[at(x - 1, y - 1, z)], cell[at(x, y - 1, z)], cell[at(x - 1, y, z)], cell[at(x, y, z)], !v);
      }
  // Normals from the gradient of the field: smoother than averaging faces.
  const nor = new Float32Array(pos.length);
  const e = step * 0.5;
  for (let i = 0; i < pos.length; i += 3) {
    const [x, y, z] = [pos[i], pos[i + 1], pos[i + 2]];
    const gx = s(x + e, y, z) - s(x - e, y, z);
    const gy = s(x, y + e, z) - s(x, y - e, z);
    const gz = s(x, y, z + e) - s(x, y, z - e);
    const l = hypot(gx, gy, gz) || 1;
    nor.set([gx / l, gy / l, gz / l], i);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  g.setIndex(idx);
  return g;
}

/** Smooth tube through points [x, y, z, radius]; `wave` modulates the radius along the length. */
export function tube(pts: [number, number, number, number][], seg = 8, radial = 8, wave?: (s: number) => number): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(p[0], p[1], p[2])), false, 'centripetal');
  const rad = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(p[3], 0, 0)), false, 'catmullrom', 0);
  const N = (pts.length - 1) * seg;
  const len = curve.getLength();
  const { normals, binormals } = curve.computeFrenetFrames(N, false);
  const pos: number[] = [];
  const nor: number[] = [];
  const idx: number[] = [];
  const v = new THREE.Vector3();
  for (let i = 0; i <= N; i++) {
    const u = i / N;
    const t = curve.getUtoTmapping(u, 0);
    const c = curve.getPoint(t);
    let r = rad.getPoint(t).x * (wave ? wave(u * len) : 1);
    if (i === 0 || i === N) r *= 0.55;
    for (let j = 0; j <= radial; j++) {
      const a = (j / radial) * Math.PI * 2;
      v.copy(normals[i]).multiplyScalar(Math.cos(a)).addScaledVector(binormals[i], Math.sin(a));
      pos.push(c.x + v.x * r, c.y + v.y * r, c.z + v.z * r);
      nor.push(v.x, v.y, v.z);
      if (i < N && j < radial) {
        const o = i * (radial + 1) + j;
        idx.push(o, o + 1, o + radial + 1, o + 1, o + radial + 2, o + radial + 1);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setIndex(idx);
  return g;
}
