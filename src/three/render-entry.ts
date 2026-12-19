import { createStudio } from './studio';
import { loadBody } from './body';
import { buildScene, placeCamera } from './scene';
import { scenes } from './scenes';

// Dev-only page used by scripts/3d/render-plates.cjs to pre-render the positioning plates.
const q = new URLSearchParams(location.search);
const W = +(q.get('w') ?? 960);
const H = +(q.get('h') ?? 720);
const SS = +(q.get('ss') ?? 2);
const canvas = document.getElementById('c') as HTMLCanvasElement;
canvas.style.width = W + 'px';
const st = createStudio({ canvas, width: W, height: H, pixelRatio: SS, hq: true });
const data = await loadBody();
(globalThis as any).RADKIT_DEBUG = q.has('debug');

(window as any).renderPlate = (id: string, view: number, type = 'image/webp', quality = 0.86) => {
  const spec = scenes[id];
  if (!spec) throw new Error('No scene ' + id);
  st.scene.children.filter((o) => o.userData.plate).forEach((o) => st.scene.remove(o));
  const b = buildScene(spec, data);
  b.root.userData.plate = true;
  st.scene.add(b.root);
  for (const m of b.lineMats) m.resolution.set(W * SS, H * SS);
  for (const m of b.lineMats) m.linewidth *= SS * (W / 960);
  const v = b.views[view];
  const t = placeCamera(st.camera, v, b);
  st.focusLight(t, Math.max(1.2, v.dist * 0.6));
  st.render();
  const out = document.createElement('canvas');
  out.width = W;
  out.height = H;
  const g = out.getContext('2d')!;
  g.imageSmoothingQuality = 'high';
  g.drawImage(canvas, 0, 0, W, H);
  return out.toDataURL(type, quality);
};
(window as any).sceneList = () => Object.entries(scenes).map(([id, s]) => [id, s.views.length]);
(window as any).thumb = (w: number, h: number) => {
  const out = document.createElement('canvas');
  out.width = w;
  out.height = h;
  const g = out.getContext('2d')!;
  g.imageSmoothingQuality = 'high';
  g.drawImage(canvas, 0, 0, w, h);
  return out.toDataURL('image/webp', 0.8);
};
(window as any).__ready = true;
if (q.get('id')) (window as any).renderPlate(q.get('id'), +(q.get('view') ?? 0));

/** Blurred X-ray room used behind the body picker. */
(window as any).renderRoom = async (w: number, h: number) => {
  const THREE = await import('three');
  const EQ = await import('./equipment');
  st.scene.children.filter((o) => o.userData.plate).forEach((o) => st.scene.remove(o));
  const g = new THREE.Group();
  g.userData.plate = true;
  const wallMat = new THREE.MeshStandardMaterial({ color: 0xdfe7ec, roughness: 0.9 });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.MeshStandardMaterial({ color: 0xc4ced5, roughness: 0.6 }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  g.add(floor);
  const back = new THREE.Mesh(new THREE.PlaneGeometry(14, 4), wallMat);
  back.position.set(0, 2, -2.2);
  g.add(back);
  const side = new THREE.Mesh(new THREE.PlaneGeometry(14, 4), wallMat);
  side.position.set(-3.2, 2, 0);
  side.rotation.y = Math.PI / 2;
  g.add(side);
  // Lead-glass control window with a warm light behind it.
  const win = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.9), new THREE.MeshBasicMaterial({ color: 0x9fd6ff }));
  win.position.set(1.6, 1.55, -2.19);
  g.add(win);
  const stripe = new THREE.Mesh(new THREE.PlaneGeometry(14, 0.12), new THREE.MeshBasicMaterial({ color: 0x0e6e8c }));
  stripe.position.set(0, 1.0, -2.18);
  g.add(stripe);
  const table = EQ.table();
  table.position.set(-0.6, 0, 0.2);
  g.add(table);
  const stand = EQ.wallStand(1.3);
  stand.position.set(-2.4, 0, -1.6);
  stand.rotation.y = 0.5;
  g.add(stand);
  const tube = EQ.tubeHead();
  tube.position.set(-0.4, 1.9, 0.2);
  g.add(tube);
  const col = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.4), EQ.MAT.enamelDark);
  col.position.set(-0.4, 2.7, 0.2);
  g.add(col);
  const cab = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.9, 0.45), EQ.MAT.enamel);
  cab.position.set(2.6, 0.45, -1.9);
  g.add(cab);
  for (let i = 0; i < 4; i++) {
    const lamp = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.3), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    lamp.rotation.x = Math.PI / 2;
    lamp.position.set(-2 + i * 1.6, 3.2, -0.8);
    g.add(lamp);
  }
  st.scene.add(g);
  st.camera.fov = 50;
  st.camera.position.set(0.4, 1.35, 4.2);
  st.camera.lookAt(-0.2, 1.1, 0);
  st.camera.updateProjectionMatrix();
  st.focusLight(new THREE.Vector3(0, 1, 0), 4);
  st.render();
  const out = document.createElement('canvas');
  out.width = w;
  out.height = h;
  const c = out.getContext('2d')!;
  c.filter = 'blur(10px) saturate(0.8)';
  c.drawImage(canvas, -20, -20, w + 40, h + 40);
  return out.toDataURL('image/webp', 0.75);
};
