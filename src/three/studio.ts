import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export interface StudioOptions {
  canvas: HTMLCanvasElement;
  width: number;
  height: number;
  pixelRatio?: number;
  /** High quality: soft shadows with large maps (pre-rendering). */
  hq?: boolean;
  alpha?: boolean;
}

/** Renderer, lights and a soft shadow-catching floor shared by every RADKIT 3D scene. */
export function createStudio(o: StudioOptions) {
  const renderer = new THREE.WebGLRenderer({ canvas: o.canvas, antialias: true, alpha: o.alpha ?? true, preserveDrawingBuffer: !!o.hq });
  renderer.setPixelRatio(o.pixelRatio ?? Math.min(2, window.devicePixelRatio || 1));
  renderer.setSize(o.width, o.height, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = o.hq ? THREE.VSMShadowMap : THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.55;
  pmrem.dispose();

  const hemi = new THREE.HemisphereLight(0xf4f8ff, 0xb9c2c9, 0.9);
  scene.add(hemi);
  const key = new THREE.DirectionalLight(0xffffff, 2.2);
  key.position.set(2.5, 5, 3.5);
  key.castShadow = true;
  const sm = o.hq ? 4096 : 1024;
  key.shadow.mapSize.set(sm, sm);
  const s = key.shadow.camera as THREE.OrthographicCamera;
  s.left = s.bottom = -2.2;
  s.right = s.top = 2.2;
  s.near = 0.5;
  s.far = 14;
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.02;
  key.shadow.radius = o.hq ? 6 : 3;
  key.shadow.blurSamples = 16;
  scene.add(key, key.target);
  const rim = new THREE.DirectionalLight(0xdfeeff, 0.9);
  rim.position.set(-4, 3, -3);
  scene.add(rim);

  const floor = new THREE.Mesh(new THREE.CircleGeometry(6, 64), new THREE.ShadowMaterial({ opacity: 0.16 }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  const camera = new THREE.PerspectiveCamera(30, o.width / o.height, 0.05, 50);
  return {
    renderer,
    scene,
    camera,
    key,
    floor,
    /** Point the shadow light at the centre of interest so the shadow map stays sharp. */
    focusLight(c: THREE.Vector3, radius = 1.4) {
      key.target.position.copy(c);
      key.position.copy(c).add(new THREE.Vector3(2.5, 5, 3.5));
      s.left = s.bottom = -radius;
      s.right = s.top = radius;
      s.updateProjectionMatrix();
    },
    resize(w: number, h: number) {
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    },
    render() {
      renderer.render(scene, camera);
    }
  };
}
