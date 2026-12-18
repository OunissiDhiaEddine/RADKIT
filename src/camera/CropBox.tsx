import { useRef } from 'react';
import type { Crop } from './image';

type Handle = 'move' | 'nw' | 'ne' | 'sw' | 'se';
const MIN = 0.12;

/** Draggable crop rectangle over the image, in 0–1 coordinates. */
export function CropBox({ value, onChange }: { value: Crop; onChange: (c: Crop) => void }) {
  const root = useRef<HTMLDivElement>(null);
  const drag = useRef<{ h: Handle; x: number; y: number; start: Crop } | null>(null);

  const down = (h: Handle) => (e: React.PointerEvent) => {
    e.preventDefault();
    e.stopPropagation();
    (e.target as Element).setPointerCapture(e.pointerId);
    drag.current = { h, x: e.clientX, y: e.clientY, start: value };
  };
  const move = (e: React.PointerEvent) => {
    const d = drag.current;
    const el = root.current;
    if (!d || !el) return;
    const r = el.getBoundingClientRect();
    const dx = (e.clientX - d.x) / r.width;
    const dy = (e.clientY - d.y) / r.height;
    let { x, y, w, h } = d.start;
    if (d.h === 'move') {
      x = clamp(x + dx, 0, 1 - w);
      y = clamp(y + dy, 0, 1 - h);
    } else {
      let x2 = x + w;
      let y2 = y + h;
      if (d.h.includes('w')) x = clamp(x + dx, 0, x2 - MIN);
      if (d.h.includes('e')) x2 = clamp(x2 + dx, x + MIN, 1);
      if (d.h.includes('n')) y = clamp(y + dy, 0, y2 - MIN);
      if (d.h.includes('s')) y2 = clamp(y2 + dy, y + MIN, 1);
      w = x2 - x;
      h = y2 - y;
    }
    onChange({ x, y, w, h });
  };
  const up = () => {
    drag.current = null;
  };

  const pct = (v: number) => `${v * 100}%`;
  return (
    <div className="cropper" ref={root} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
      <div
        className="crop-rect"
        style={{ left: pct(value.x), top: pct(value.y), width: pct(value.w), height: pct(value.h) }}
        onPointerDown={down('move')}
      >
        <i className="g1" />
        <i className="g2" />
        {(['nw', 'ne', 'sw', 'se'] as const).map((h) => (
          <span key={h} className={`handle ${h}`} onPointerDown={down(h)} />
        ))}
      </div>
    </div>
  );
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
