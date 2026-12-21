// Small 3D picture of a protocol. They are drawn on the device, one at a time, by a single hidden renderer.
import { useEffect, useRef } from 'react';
import { phaseView } from './CtStage';
import type { Stage } from './three/stage';
import { coverPhase, views } from './views';

const W = 384;
const H = 288;
const done = new Map<string, HTMLCanvasElement>();
const waiting = new Map<string, Set<(c: HTMLCanvasElement) => void>>();
let painter: { stage: Stage; canvas: HTMLCanvasElement } | undefined;
let busy = false;
let idle: ReturnType<typeof setTimeout> | undefined;

async function work() {
  if (busy) return;
  busy = true;
  clearTimeout(idle);
  try {
    if (!painter) {
      const { createStage } = await import('./three/stage');
      const canvas = document.createElement('canvas');
      const stage = await createStage(canvas, { still: true });
      stage.resize(W, H);
      painter = { stage, canvas };
    }
    while (waiting.size) {
      const [id, ask] = waiting.entries().next().value!;
      waiting.delete(id);
      painter.stage.setView(phaseView(views[id], coverPhase(views[id])), true);
      painter.stage.render();
      const c = document.createElement('canvas');
      c.width = W;
      c.height = H;
      c.getContext('2d')!.drawImage(painter.canvas, 0, 0);
      done.set(id, c);
      ask.forEach((f) => f(c));
      // Leave room for scrolling and taps between two pictures.
      await new Promise((r) => setTimeout(r, 8));
    }
  } catch (e) {
    console.warn('CT pictures unavailable', e);
    waiting.clear();
  }
  busy = false;
  // Give the graphics memory back once the pictures are made.
  idle = setTimeout(() => {
    painter?.stage.dispose();
    painter = undefined;
  }, 8000);
}

export function ProtocolThumb({ id }: { id: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = ref.current!;
    const paint = (c: HTMLCanvasElement) => {
      el.getContext('2d')!.drawImage(c, 0, 0);
      el.dataset.ready = '';
    };
    const ready = done.get(id);
    if (ready) return paint(ready);
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        if (!waiting.has(id)) waiting.set(id, new Set());
        waiting.get(id)!.add(paint);
        void work();
      },
      { rootMargin: '200px' }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      const ask = waiting.get(id);
      ask?.delete(paint);
      if (ask && !ask.size) waiting.delete(id);
    };
  }, [id]);
  return <canvas ref={ref} width={W} height={H} className="ct-thumb" aria-hidden="true" />;
}
