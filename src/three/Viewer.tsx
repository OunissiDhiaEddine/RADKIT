import { useEffect, useRef, useState } from 'react';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { loadBody } from './body';
import { buildScene, placeCamera } from './scene';
import { scenes } from './scenes';
import { createStudio } from './studio';

/** Interactive version of a positioning plate: orbit, zoom, renders only when something moves. */
export default function Viewer({ id, view = 0, hint }: { id: string; view?: number; hint: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const el = canvas.current!;
    let dispose = () => {};
    let alive = true;
    loadBody()
      .then((data) => {
        if (!alive) return;
        const r = el.getBoundingClientRect();
        const st = createStudio({ canvas: el, width: r.width, height: r.height });
        const b = buildScene(scenes[id], data);
        st.scene.add(b.root);
        const t = placeCamera(st.camera, b.views[view], b);
        st.focusLight(t, 1.8);
        const controls = new OrbitControls(st.camera, el);
        controls.target.copy(t);
        controls.enableDamping = true;
        controls.minDistance = 0.4;
        controls.maxDistance = 7;
        controls.maxPolarAngle = Math.PI * 0.495;
        let raf = 0;
        const draw = () => {
          for (const m of b.lineMats) m.resolution.set(el.width, el.height);
          st.render();
        };
        const loop = () => {
          raf = 0;
          if (controls.update()) request();
          draw();
        };
        const request = () => {
          if (!raf) raf = requestAnimationFrame(loop);
        };
        controls.addEventListener('change', request);
        const ro = new ResizeObserver(() => {
          const r2 = el.getBoundingClientRect();
          st.resize(r2.width, r2.height);
          request();
        });
        ro.observe(el);
        request();
        dispose = () => {
          cancelAnimationFrame(raf);
          ro.disconnect();
          controls.dispose();
          st.renderer.dispose();
        };
      })
      .catch(() => alive && setFailed(true));
    return () => {
      alive = false;
      dispose();
    };
  }, [id, view]);
  return (
    <div className="viewer3d">
      <canvas ref={canvas} />
      <span className="hint">{failed ? '3D unavailable' : hint}</span>
    </div>
  );
}
