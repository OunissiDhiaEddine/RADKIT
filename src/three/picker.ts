import * as THREE from 'three';
import { loadBody, makeBody, type Pose } from './body';

const roomUrl = '/plates/room.webp';

/**
 * The 3D body picker: a holographic patient on a scanner ring. Zones light up red under the pointer,
 * the selected zone pulses and the camera glides to it. Built to stay light on phones:
 * one baked (non-skinned) mesh, one shader, no shadows, no post-processing.
 */
export type Zone = string;

export interface PickerEvents {
  onHover(zone: Zone | null): void;
  onSelect(zone: Zone | null): void;
}

const POSE: Pose = {
  'arm.L': { dir: [0.42, -1, 0.02], ref: [0, 0, 1] },
  'forearm.L': { dir: [0.36, -1, 0.1], ref: [0.1, 0, 1] },
  'hand.L': { dir: [0.3, -1, 0.1], ref: [0.1, 0, 1] },
  'arm.R': { dir: [-0.42, -1, 0.02], ref: [0, 0, 1] },
  'forearm.R': { dir: [-0.36, -1, 0.1], ref: [-0.1, 0, 1] },
  'hand.R': { dir: [-0.3, -1, 0.1], ref: [-0.1, 0, 1] },
  'thigh.L': { dir: [0.1, -1, 0], ref: [0, 0, 1] },
  'leg.L': { dir: [0.05, -1, -0.02], ref: [0, 0, 1] },
  'foot.L': { dir: [0.15, -0.4, 1], ref: [0, 1, 0.3] },
  'thigh.R': { dir: [-0.1, -1, 0], ref: [0, 0, 1] },
  'leg.R': { dir: [-0.05, -1, -0.02], ref: [0, 0, 1] },
  'foot.R': { dir: [-0.15, -0.4, 1], ref: [0, 1, 0.3] }
};

/** Spine zones are picked on the back of the trunk, near the midline. */
export const SPINE_ZONES = ['cspine', 'tspine', 'lspine'] as const;

const vert = /* glsl */ `
attribute float pick;
attribute float border;
varying float vPick;
varying float vBorder;
varying vec3 vN;
varying vec3 vView;
varying vec3 vPos;
void main() {
  vPick = pick;
  vBorder = border;
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vPos = wp.xyz;
  vN = normalize(mat3(modelMatrix) * normal);
  vView = normalize(cameraPosition - wp.xyz);
  gl_Position = projectionMatrix * viewMatrix * wp;
}`;

const frag = /* glsl */ `
uniform float uTime;
uniform float uHover;
uniform float uSel;
uniform float uSide;
uniform float uSpine;
uniform vec2 uSpineY;
uniform float uMotion;
varying float vPick;
varying float vBorder;
varying vec3 vN;
varying vec3 vView;
varying vec3 vPos;
void main() {
  float id = floor(vPick + 0.5);
  float edge = smoothstep(0.55, 1.0, vBorder) * 0.45;
  float fres = pow(1.0 - abs(dot(normalize(vN), vView)), 2.0);
  vec3 cyan = vec3(0.35, 0.85, 1.0);
  vec3 red = vec3(1.0, 0.16, 0.22);
  float scan = 0.82 + 0.18 * sin(vPos.y * 420.0 - uTime * 3.0 * uMotion);
  // Slow red sweep travelling up the body.
  float sweepY = mod(uTime * 0.35 * uMotion, 2.4) - 0.2;
  float sweep = exp(-pow((vPos.y - sweepY) * 14.0, 2.0)) * uMotion;
  bool sameSide = uSide == 0.0 || sign(vPos.x) == uSide || abs(vPos.x) < 0.2;
  float isHover = (id == uHover && sameSide) ? 1.0 : 0.0;
  float isSel = (id == uSel && sameSide) ? 1.0 : 0.0;
  // Spine zones: light the back of the trunk between two heights.
  float inSpine = (uSpine > 0.5 && abs(vPos.x) < 0.07 && vN.z < -0.2 && vPos.y > uSpineY.x && vPos.y < uSpineY.y) ? 1.0 : 0.0;
  isSel = max(isSel, inSpine);
  float pulse = 0.65 + 0.35 * sin(uTime * 5.0);
  vec3 col = cyan * (0.1 + fres * 1.05) * scan;
  col += cyan * edge * 0.5;
  // Selected / hovered zone: red rim light and scanlines over a faint fill, with bright bands scanning it.
  float bands = pow(max(0.0, sin(vPos.y * 26.0 - uTime * 4.0 * uMotion)), 24.0);
  col = mix(col, red * (0.06 + fres * 1.7) * scan, max(isHover * 0.75, isSel));
  col += red * isSel * (edge * 0.9 + bands * 0.55 + 0.06 * pulse);
  col += red * sweep * (0.35 + fres);
  float a = clamp(0.1 + fres * 0.9 + edge * 0.6 + isSel * (0.1 + bands * 0.35) + isHover * 0.12 + sweep * 0.4, 0.0, 1.0);
  // Premultiplied output with colour <= alpha, so the page compositor blends it correctly.
  gl_FragColor = vec4(min(col, vec3(1.0)) * a, a);
}`;

export interface Picker {
  select(zone: Zone | null, side?: number): void;
  dispose(): void;
  resize(w: number, h: number): void;
  /** Screen position (CSS px) of a zone's centre, for labels. */
  anchor(zone: Zone, side?: number): { x: number; y: number } | null;
}

const ease = (t: number) => 1 - Math.pow(1 - t, 3);

export async function createPicker(canvas: HTMLCanvasElement, ev: PickerEvents, reducedMotion: boolean): Promise<Picker> {
  const data = await loadBody();
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x06121a);
  // Blurred X-ray room behind the hologram, darkened like a scanner screen.
  let bg: THREE.CanvasTexture | null = null;
  const room = new Image();
  room.src = roomUrl;
  room
    .decode()
    .then(() => {
      const c = document.createElement('canvas');
      c.width = room.naturalWidth;
      c.height = room.naturalHeight;
      const g = c.getContext('2d')!;
      g.drawImage(room, 0, 0);
      const grd = g.createLinearGradient(0, 0, 0, c.height);
      grd.addColorStop(0, 'rgba(3,12,18,0.6)');
      grd.addColorStop(1, 'rgba(3,12,18,0.86)');
      g.fillStyle = grd;
      g.fillRect(0, 0, c.width, c.height);
      const rg = g.createRadialGradient(c.width / 2, c.height * 0.6, 10, c.width / 2, c.height * 0.6, c.width * 0.45);
      rg.addColorStop(0, 'rgba(40,170,220,0.2)');
      rg.addColorStop(1, 'rgba(40,170,220,0)');
      g.fillStyle = rg;
      g.fillRect(0, 0, c.width, c.height);
      bg = new THREE.CanvasTexture(c);
      bg.colorSpace = THREE.SRGBColorSpace;
      scene.background = bg;
      fitBg();
    })
    .catch(() => {});
  const fitBg = () => {
    if (!bg) return;
    // "cover" fit: crop the image to the canvas aspect.
    const ia = room.naturalWidth / room.naturalHeight;
    const ca = w / h;
    if (ca > ia) bg.repeat.set(1, ia / ca);
    else bg.repeat.set(ca / ia, 1);
    bg.offset.set((1 - bg.repeat.x) / 2, (1 - bg.repeat.y) / 2);
  };
  const camera = new THREE.PerspectiveCamera(28, 1, 0.05, 30);

  // Bake the standing pose into a static mesh, feet on the ground (y = 0).
  const skinned = makeBody(data, new THREE.MeshBasicMaterial());
  skinned.setPose(POSE);
  const pts = skinned.points();
  const minY = Math.min(...pts.map((p) => p.y));
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(pts.length * 3);
  pts.forEach((p, i) => pos.set([p.x, p.y - minY, p.z], i * 3));
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('pick', data.geometry.getAttribute('pick'));
  geo.setIndex(data.geometry.getIndex());
  geo.computeVertexNormals();
  // Zone borders: vertices that touch a vertex of another zone.
  {
    const pa = geo.getAttribute('pick');
    const idx = geo.getIndex()!;
    const border = new Float32Array(pa.count);
    for (let i = 0; i < idx.count; i += 3) {
      const a = idx.getX(i);
      const b = idx.getX(i + 1);
      const c = idx.getX(i + 2);
      const pa0 = pa.getX(a);
      if (pa0 !== pa.getX(b) || pa0 !== pa.getX(c)) border[a] = border[b] = border[c] = 1;
    }
    geo.setAttribute('border', new THREE.BufferAttribute(border, 1));
  }
  const joints = Object.fromEntries(['neck01', 'spine03', 'root', 'head'].map((j) => [j, skinned.joint(j).y - minY]));

  const zones = [...data.pick, ...SPINE_ZONES];
  const uniforms = {
    uTime: { value: 0 },
    uHover: { value: -1 },
    uSel: { value: -1 },
    uSide: { value: 0 },
    uSpine: { value: 0 },
    uSpineY: { value: new THREE.Vector2() },
    uMotion: { value: reducedMotion ? 0 : 1 }
  };
  const mat = new THREE.ShaderMaterial({
    vertexShader: vert,
    fragmentShader: frag,
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.CustomBlending,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneFactor,
    blendSrcAlpha: THREE.OneFactor,
    blendDstAlpha: THREE.OneFactor
  });
  const body = new THREE.Mesh(geo, mat);
  const turntable = new THREE.Group();
  turntable.add(body);
  scene.add(turntable);

  // Depth-only copy so the far side of the hologram does not show through the near side.
  const depth = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ colorWrite: false, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 2 }));
  depth.renderOrder = -1;
  turntable.add(depth);

  // Spine: a column of glowing vertebrae inside the body, seen through the hologram.
  const spineCurve = new THREE.CatmullRomCurve3(
    ['head', 'neck03', 'neck02', 'neck01', 'spine01', 'spine02', 'spine03', 'spine04', 'spine05', 'root'].map((j) => skinned.joint(j).setY(skinned.joint(j).y - minY).add(new THREE.Vector3(0, 0, -0.035)))
  );
  const vert3 = new THREE.InstancedMesh(new THREE.BoxGeometry(0.03, 0.012, 0.024), new THREE.MeshBasicMaterial({ color: 0x3fd0ff, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false, premultipliedAlpha: true }), 24);
  const m4 = new THREE.Matrix4();
  for (let i = 0; i < 24; i++) {
    const p = spineCurve.getPointAt(0.08 + (i / 23) * 0.9);
    vert3.setMatrixAt(i, m4.makeTranslation(p.x, p.y, p.z));
  }
  turntable.add(vert3);

  // Scanner base: rings with moving dashes.
  const ringMat = new THREE.ShaderMaterial({
    uniforms: { uTime: uniforms.uTime, uMotion: uniforms.uMotion },
    transparent: true,
    depthWrite: false,
    blending: THREE.CustomBlending,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneFactor,
    blendSrcAlpha: THREE.OneFactor,
    blendDstAlpha: THREE.OneFactor,
    side: THREE.DoubleSide,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `uniform float uTime; uniform float uMotion; varying vec2 vUv;
      void main(){ vec2 p = vUv - 0.5; float r = length(p) * 2.0; float a = atan(p.y, p.x);
        float ring1 = smoothstep(0.012, 0.0, abs(r - 0.92));
        float ring2 = smoothstep(0.008, 0.0, abs(r - 0.72)) * step(0.5, fract(a * 6.0 + uTime * 0.4 * uMotion));
        float ring3 = smoothstep(0.02, 0.0, abs(r - 0.55)) * step(0.82, fract(a * 20.0 - uTime * 0.8 * uMotion));
        float glow = smoothstep(1.0, 0.0, r) * 0.18;
        vec3 c = vec3(0.3, 0.85, 1.0) * (ring1 + ring2 * 0.8 + ring3 * 0.6 + glow) + vec3(1.0, 0.2, 0.25) * ring3 * 0.5;
        c = min(c, vec3(1.0)); gl_FragColor = vec4(c, max(c.r, max(c.g, c.b))); }`
  });
  const ring = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.3), ringMat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.002;
  scene.add(ring);

  // Camera rig
  const H = joints.head + 0.15;
  const home = { tx: 0, ty: H * 0.5, dist: 4.3, el: 0.06 };
  const cam = { ...home };
  let from = { ...cam };
  let to = { ...cam };
  let tStart = 0;
  let yaw = 0.35;
  let yawVel = 0;
  let yawFrom = yaw;
  let yawTo: number | null = null;
  let lastInteract = -1e9;
  let selected = -1;
  let w = 1;
  let h = 1;

  const zoneCentre = (k: number, side: number) => {
    const c = new THREE.Vector3();
    let n = 0;
    let rMax = 0;
    const pa = geo.getAttribute('pick');
    for (let i = 0; i < pa.count; i++) {
      if (Math.round(pa.getX(i)) !== k) continue;
      const x = pos[i * 3];
      if (side && Math.sign(x) !== side && Math.abs(x) > 0.2) continue;
      c.x += x;
      c.y += pos[i * 3 + 1];
      c.z += pos[i * 3 + 2];
      n++;
    }
    if (!n) return null;
    c.divideScalar(n);
    for (let i = 0; i < pa.count; i++) {
      if (Math.round(pa.getX(i)) !== k) continue;
      const x = pos[i * 3];
      if (side && Math.sign(x) !== side && Math.abs(x) > 0.2) continue;
      rMax = Math.max(rMax, Math.hypot(x - c.x, pos[i * 3 + 1] - c.y, pos[i * 3 + 2] - c.z));
    }
    return { c, r: Math.min(rMax, 0.55) };
  };
  const spineRange = (zone: string): [number, number] =>
    zone === 'cspine' ? [joints.neck01 - 0.03, joints.head + 0.01] : zone === 'tspine' ? [joints.spine03, joints.neck01 - 0.03] : [joints.root - 0.08, joints.spine03];

  const select = (zone: Zone | null, side = 0) => {
    const k = zone ? zones.indexOf(zone) : -1;
    selected = k;
    uniforms.uSel.value = k < data.pick.length ? k : -1;
    uniforms.uSide.value = side;
    const spine = zone && (SPINE_ZONES as readonly string[]).includes(zone);
    uniforms.uSpine.value = spine ? 1 : 0;
    if (spine) uniforms.uSpineY.value.set(...spineRange(zone!));
    from = { ...cam };
    tStart = performance.now();
    if (k < 0) {
      to = { ...home };
      yawTo = null;
    } else if (spine) {
      const [a, b] = spineRange(zone!);
      to = { tx: 0, ty: (a + b) / 2, dist: Math.max(1.4, (b - a) * 4.2) * Math.max(1, 0.8 / camera.aspect), el: 0.12 };
      yawFrom = yaw;
      yawTo = Math.PI; // look at the back
    } else {
      const z = zoneCentre(k, side);
      if (!z) return;
      to = { tx: z.c.x, ty: z.c.y, dist: THREE.MathUtils.clamp(0.9 + z.r * 3.2, 1.2, 2.8) * Math.max(1, 0.8 / camera.aspect), el: 0.12 };
      // Face the zone: limbs from their side and slightly front, trunk and head from the front.
      yawFrom = yaw;
      yawTo = Math.abs(z.c.x) > 0.12 ? -Math.sign(z.c.x) * 0.55 : 0;
      to.tx = z.c.x;
    }
    // Portrait screens: the list slides up over the lower half, so frame the zone in the upper part.
    if (k >= 0 && camera.aspect < 0.8) to.ty -= to.dist * 0.16;
    // Normalise the yaw path to the shortest turn.
    if (yawTo !== null) {
      while (yawTo - yaw > Math.PI) yawTo -= Math.PI * 2;
      while (yaw - yawTo > Math.PI) yawTo += Math.PI * 2;
    }
  };

  // Pointer: drag to turn, tap to pick.
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const hit = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hits = ray.intersectObject(body, false);
    if (!hits.length) return null;
    const h0 = hits[0];
    const f = h0.face!;
    const pa = geo.getAttribute('pick');
    const k = Math.round(pa.getX(f.a));
    const local = body.worldToLocal(h0.point.clone());
    const zone = data.pick[k];
    const n = f.normal;
    if (['chest', 'abdomen', 'hip', 'cspine'].includes(zone) && n.z < -0.3 && Math.abs(local.x) < 0.09) {
      const y = local.y;
      return { zone: y > joints.neck01 - 0.03 ? 'cspine' : y > joints.spine03 ? 'tspine' : 'lspine', side: 0 };
    }
    return { zone, side: Math.abs(local.x) > 0.12 ? Math.sign(local.x) : 0 };
  };
  let down: { x: number; y: number; t: number; yaw: number } | null = null;
  let lastX = 0;
  let lastT = 0;
  const onDown = (e: PointerEvent) => {
    down = { x: e.clientX, y: e.clientY, t: performance.now(), yaw };
    lastX = e.clientX;
    lastT = performance.now();
    yawVel = 0;
    lastInteract = performance.now();
    canvas.setPointerCapture(e.pointerId);
  };
  const onMove = (e: PointerEvent) => {
    if (down) {
      const now = performance.now();
      const dx = e.clientX - lastX;
      yaw += dx * 0.012;
      yawTo = null;
      yawVel = (dx * 0.012) / Math.max(8, now - lastT);
      lastX = e.clientX;
      lastT = now;
      lastInteract = now;
      return;
    }
    if (e.pointerType === 'mouse') {
      const r = hit(e);
      const k = r ? zones.indexOf(r.zone) : -1;
      uniforms.uHover.value = k < data.pick.length ? k : -1;
      canvas.style.cursor = r ? 'pointer' : 'grab';
      ev.onHover(r?.zone ?? null);
    }
  };
  const onUp = (e: PointerEvent) => {
    if (!down) return;
    const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y);
    down = null;
    if (moved < 8) {
      const r = hit(e);
      if (r) {
        select(r.zone, r.side);
        ev.onSelect(r.zone);
      } else if (selected >= 0) {
        select(null);
        ev.onSelect(null);
      }
    }
  };
  const onLeave = () => {
    uniforms.uHover.value = -1;
    ev.onHover(null);
  };
  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerup', onUp);
  canvas.addEventListener('pointerleave', onLeave);
  canvas.style.touchAction = 'pan-y';

  const UP = new THREE.Vector3(0, 1, 0);
  const target = new THREE.Vector3();
  let raf = 0;
  let last = performance.now();
  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    uniforms.uTime.value = now / 1000;
    const t = ease(Math.min(1, (now - tStart) / 750));
    cam.tx = from.tx + (to.tx - from.tx) * t;
    cam.ty = from.ty + (to.ty - from.ty) * t;
    cam.dist = from.dist + (to.dist - from.dist) * t;
    cam.el = from.el + (to.el - from.el) * t;
    if (yawTo !== null && !down) yaw = yawFrom + (yawTo - yawFrom) * t;
    else if (!down) {
      yaw += yawVel * dt * 1000;
      yawVel *= Math.pow(0.04, dt);
      if (!reducedMotion && selected < 0 && now - lastInteract > 2500) yaw += dt * 0.25;
    }
    turntable.rotation.y = yaw;
    vert3.material.opacity = uniforms.uSpine.value ? 0.95 : 0.4 + 0.15 * Math.sin(now / 600);
    // The body turns on the turntable; the camera stays in front, aimed at the zone.
    target.set(cam.tx, cam.ty, 0).applyAxisAngle(UP, yaw);
    camera.position.set(target.x, target.y + Math.sin(cam.el) * cam.dist, target.z + Math.cos(cam.el) * cam.dist);
    camera.lookAt(target);
    renderer.render(scene, camera);
  };
  raf = requestAnimationFrame(frame);

  return {
    select,
    resize(nw, nh) {
      w = nw;
      h = nh;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      fitBg();
      // Keep the whole body in frame on tall phone screens.
      home.dist = camera.aspect < 0.5 ? 4.3 * (0.5 / camera.aspect) : 4.3;
      if (selected < 0) {
        to = { ...home };
        Object.assign(cam, home);
      }
      camera.updateProjectionMatrix();
    },
    anchor(zone, side = 0) {
      const k = zones.indexOf(zone);
      let c: THREE.Vector3 | null = null;
      if (k >= data.pick.length) {
        const [a, b] = spineRange(zone);
        c = new THREE.Vector3(0, (a + b) / 2, -0.06);
      } else c = zoneCentre(k, side)?.c ?? null;
      if (!c) return null;
      const p = body.localToWorld(c.clone()).project(camera);
      return { x: ((p.x + 1) / 2) * w, y: ((1 - p.y) / 2) * h };
    },
    dispose() {
      cancelAnimationFrame(raf);
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerup', onUp);
      canvas.removeEventListener('pointerleave', onLeave);
      renderer.dispose();
      bg?.dispose();
      geo.dispose();
      mat.dispose();
    }
  };
}
