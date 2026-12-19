import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

/** Shared materials: white enamel equipment, teal accents, slate detectors, soft foam. Sterile palette. */
export const MAT = {
  enamel: new THREE.MeshPhysicalMaterial({ color: 0xeef2f4, roughness: 0.38, clearcoat: 0.5, clearcoatRoughness: 0.35 }),
  enamelDark: new THREE.MeshStandardMaterial({ color: 0xc9d3d9, roughness: 0.5 }),
  steel: new THREE.MeshStandardMaterial({ color: 0xa7b3bb, roughness: 0.3, metalness: 0.7 }),
  teal: new THREE.MeshStandardMaterial({ color: 0x0e6e8c, roughness: 0.45 }),
  slate: new THREE.MeshStandardMaterial({ color: 0x2b3942, roughness: 0.55 }),
  detFace: new THREE.MeshStandardMaterial({ color: 0x3a4b56, roughness: 0.4, metalness: 0.1 }),
  foam: new THREE.MeshStandardMaterial({ color: 0x9fd0e2, roughness: 0.92 }),
  mattress: new THREE.MeshStandardMaterial({ color: 0x8ec3d6, roughness: 0.85 }),
  sheet: new THREE.MeshStandardMaterial({ color: 0xf7f9fa, roughness: 0.9 }),
  glass: new THREE.MeshPhysicalMaterial({ color: 0xfff3c4, roughness: 0.2, emissive: 0xffd76a, emissiveIntensity: 0.35 }),
  sand: new THREE.MeshStandardMaterial({ color: 0x8aa0ad, roughness: 0.95 })
};

const box = (w: number, h: number, d: number, m: THREE.Material, r = 0.01) => {
  const mesh = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), m);
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
};
const cyl = (r: number, h: number, m: THREE.Material, seg = 32, r2 = r) => {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r2, r, h, seg), m);
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
};
const at = <T extends THREE.Object3D>(o: T, x: number, y: number, z: number) => (o.position.set(x, y, z), o);

/** Radiography table, long axis along X, centred on x=0, z=0; top surface at `height`. */
export function table(height = 0.8, length = 2.1, width = 0.68) {
  const g = new THREE.Group();
  g.add(at(box(length, 0.05, width, MAT.enamel, 0.02), 0, height - 0.025, 0));
  g.add(at(box(length - 0.06, 0.018, 0.03, MAT.teal, 0.008), 0, height - 0.032, width / 2 + 0.006));
  g.add(at(box(0.5, 0.11, width - 0.12, MAT.enamelDark, 0.02), 0, height - 0.11, 0)); // Bucky tray
  g.add(at(box(0.36, height - 0.22, 0.42, MAT.enamel, 0.04), -0.25, (height - 0.22) / 2 + 0.06, 0));
  g.add(at(box(1.05, 0.06, 0.62, MAT.enamelDark, 0.025), -0.25, 0.03, 0));
  return g;
}

/** Wall Bucky stand: column + detector housing whose front face is the plane z=0, facing +Z. */
export function wallStand(centre: number, w = 0.56, h = 0.56) {
  const g = new THREE.Group();
  g.add(at(box(0.2, 2.15, 0.14, MAT.enamel, 0.03), 0, 1.075, -0.24));
  g.add(at(box(w + 0.1, h + 0.12, 0.12, MAT.enamel, 0.03), 0, centre, -0.065));
  const face = at(box(w, h, 0.012, MAT.detFace, 0.006), 0, centre, -0.004);
  g.add(face);
  g.add(at(box(w + 0.1, 0.02, 0.124, MAT.teal, 0.008), 0, centre + h / 2 + 0.05, -0.065));
  g.add(at(box(0.5, 0.025, 0.36, MAT.enamelDark, 0.01), 0, 0.0125, -0.2));
  // Hand grips
  for (const s of [-1, 1]) g.add(at(box(0.03, 0.18, 0.04, MAT.steel, 0.012), s * (w / 2 + 0.1), centre + 0.2, -0.02));
  return g;
}

/** Flat panel detector / cassette; face normal +Y, long side along X. */
export function detector(w: number, h: number, thick = 0.016) {
  const g = new THREE.Group();
  g.add(at(box(w + 0.03, thick, h + 0.03, MAT.slate, 0.006), 0, thick / 2, 0));
  g.add(at(box(w, 0.002, h, MAT.detFace, 0.001), 0, thick + 0.0005, 0));
  // Teal corner marks of the active area
  const L = Math.min(w, h) * 0.12;
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      g.add(at(box(L, 0.0025, 0.006, MAT.teal, 0.001), sx * (w / 2 - L / 2), thick + 0.002, sz * (h / 2)));
      g.add(at(box(0.006, 0.0025, L, MAT.teal, 0.001), sx * (w / 2), thick + 0.002, sz * (h / 2 - L / 2)));
    }
  return g;
}

/**
 * X-ray tube head with collimator. Built pointing down (-Y) with the focal spot at the origin;
 * the caller orients it along the central ray.
 */
export function tubeHead() {
  const g = new THREE.Group();
  const housing = cyl(0.085, 0.42, MAT.enamel, 40);
  housing.rotation.z = Math.PI / 2;
  g.add(housing);
  for (const s of [-1, 1]) g.add(at(cyl(0.088, 0.03, MAT.teal, 40), s * 0.2, 0, 0)).rotation.z = Math.PI / 2;
  g.add(at(box(0.2, 0.15, 0.2, MAT.enamel, 0.025), 0, -0.155, 0));
  g.add(at(box(0.16, 0.005, 0.16, MAT.glass, 0.002), 0, -0.232, 0));
  g.add(at(box(0.05, 0.02, 0.012, MAT.teal, 0.005), 0, -0.13, 0.102));
  // Suspension arm going up from the housing
  g.add(at(cyl(0.035, 0.7, MAT.enamelDark, 24), 0, 0.42, 0));
  return g;
}

/** Foam positioning wedge: `angle` in degrees, ramp rising along +X. */
export function wedge(angle: number, len = 0.24, width = 0.14) {
  const h = Math.tan((angle * Math.PI) / 180) * len;
  const shape = new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(len, 0), new THREE.Vector2(len, h)]);
  const geo = new THREE.ExtrudeGeometry(shape, { depth: width, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 2 });
  geo.translate(-len / 2, 0, -width / 2);
  const m = new THREE.Mesh(geo, MAT.foam);
  m.castShadow = m.receiveShadow = true;
  return m;
}

/** Foam block / pad. */
export const pad = (w: number, h: number, d: number) => box(w, h, d, MAT.foam, Math.min(0.02, h / 2.2));
export const sandbag = (w = 0.26) => box(w, 0.06, 0.12, MAT.sand, 0.03);

/** Adjustable stool, seat height `h`. */
export function stool(h = 0.5) {
  const g = new THREE.Group();
  g.add(at(cyl(0.19, 0.06, MAT.slate, 40), 0, h - 0.03, 0));
  g.add(at(cyl(0.025, h - 0.1, MAT.steel), 0, (h - 0.06) / 2 + 0.04, 0));
  g.add(at(cyl(0.22, 0.03, MAT.enamelDark, 5), 0, 0.03, 0));
  return g;
}

/** Hospital bed seen with its head at -X; backrest raised by `back` degrees. Mattress top at `h`. */
export function bed(back = 60, h = 0.7, length = 2.0, width = 0.9) {
  const g = new THREE.Group();
  const flat = length * 0.55;
  g.add(at(box(flat, 0.12, width, MAT.mattress, 0.05), length / 2 - flat / 2, h - 0.06, 0));
  const backLen = length - flat;
  const rest = box(backLen, 0.12, width, MAT.mattress, 0.05);
  const pivot = new THREE.Group();
  pivot.position.set(length / 2 - flat, h - 0.06, 0);
  rest.position.set(-backLen / 2, 0, 0);
  pivot.add(rest);
  pivot.rotation.z = (-back * Math.PI) / 180;
  g.add(pivot);
  g.add(at(box(length, 0.08, width + 0.06, MAT.enamelDark, 0.02), 0, h - 0.16, 0));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(at(cyl(0.025, h - 0.2, MAT.steel), sx * (length / 2 - 0.1), (h - 0.2) / 2, sz * (width / 2 - 0.05)));
  g.add(at(box(0.05, 0.45, width + 0.06, MAT.enamel, 0.02), length / 2 + 0.02, h + 0.05, 0));
  return g;
}

/** Simple floor step / platform. */
export const step = (w = 0.6, h = 0.15, d = 0.45) => box(w, h, d, MAT.enamelDark, 0.02);

/** Mobile X-ray unit body (for bedside views): base on wheels and a column. Tube head is added separately. */
export function mobileBase() {
  const g = new THREE.Group();
  g.add(at(box(0.6, 0.55, 0.9, MAT.enamel, 0.06), 0, 0.37, 0));
  g.add(at(box(0.62, 0.05, 0.92, MAT.teal, 0.02), 0, 0.66, 0));
  g.add(at(box(0.12, 1.5, 0.12, MAT.enamel, 0.03), 0, 1.2, -0.3));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(at(cyl(0.06, 0.05, MAT.slate), sx * 0.26, 0.06, sz * 0.38)).rotation.x = Math.PI / 2;
  return g;
}
