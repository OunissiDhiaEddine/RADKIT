/**
 * RADKIT drawing kit.
 * Every positioning plate is composed from these primitives so that all
 * illustrations share one visual language: pictogram-style patient silhouette,
 * neutral equipment, amber beam, red dashed central ray, teal centring marks.
 * Colours come from CSS variables (see styles.css) so plates follow the theme.
 */
import type { ReactNode } from 'react';

export type Pt = [number, number];

export const W = 320;
export const H = 240;

const rad = (deg: number) => (deg * Math.PI) / 180;
/** Unit vector for an angle in degrees (0 = right, 90 = down, SVG convention). */
export const dir = (deg: number): Pt => [Math.cos(rad(deg)), Math.sin(rad(deg))];
export const add = (a: Pt, b: Pt, k = 1): Pt => [a[0] + b[0] * k, a[1] + b[1] * k];
export const rot = (p: Pt, deg: number, o: Pt = [0, 0]): Pt => {
  const c = Math.cos(rad(deg));
  const s = Math.sin(rad(deg));
  const x = p[0] - o[0];
  const y = p[1] - o[1];
  return [o[0] + x * c - y * s, o[1] + x * s + y * c];
};
/** Transform a local point: scale, rotate, then translate. */
export const tf = (p: Pt, at: Pt, deg = 0, k = 1): Pt => add(rot([p[0] * k, p[1] * k], deg), at);
const f = (n: number) => Math.round(n * 10) / 10;
export const pts = (list: Pt[]) => list.map((p) => `${f(p[0])},${f(p[1])}`).join(' ');

/* ───────────────────────── Plate ───────────────────────── */

export function Plate({ children, label }: { children: ReactNode; label?: string }) {
  return (
    <svg className="fig" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label}>
      <defs>
        <marker id="rk-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0,1 L9,5 L0,9 z" className="fig-cr-head" />
        </marker>
        <pattern id="rk-grid" width="16" height="16" patternUnits="userSpaceOnUse">
          <path d="M16 0H0V16" className="fig-grid" />
        </pattern>
      </defs>
      <rect width={W} height={H} className="fig-bg" />
      <rect width={W} height={H} fill="url(#rk-grid)" />
      {children}
    </svg>
  );
}

/* ───────────────────────── Silhouette ───────────────────────── */

export type Shape =
  | { s: 'seg'; a: Pt; b: Pt; w: number }
  | { s: 'circ'; c: Pt; r: number }
  | { s: 'ell'; c: Pt; rx: number; ry: number; deg?: number }
  | { s: 'poly'; p: Pt[] }
  | { s: 'path'; d: string };

export const seg = (a: Pt, b: Pt, w: number): Shape => ({ s: 'seg', a, b, w });
export const circ = (c: Pt, r: number): Shape => ({ s: 'circ', c, r });
export const ell = (c: Pt, rx: number, ry: number, deg = 0): Shape => ({ s: 'ell', c, rx, ry, deg });
export const poly = (p: Pt[]): Shape => ({ s: 'poly', p });
export const path = (d: string): Shape => ({ s: 'path', d });
/** A chain of segments through joints with per-segment widths. */
export const chain = (joints: Pt[], widths: number[]): Shape[] =>
  joints.slice(1).map((b, i) => seg(joints[i], b, widths[Math.min(i, widths.length - 1)]));

function drawShape(sh: Shape, key: number, outline: boolean) {
  const sw = outline ? 3 : 0;
  switch (sh.s) {
    case 'seg':
      return (
        <line key={key} x1={f(sh.a[0])} y1={f(sh.a[1])} x2={f(sh.b[0])} y2={f(sh.b[1])} strokeWidth={sh.w + (outline ? 3 : 0)} strokeLinecap="round" />
      );
    case 'circ':
      return <circle key={key} cx={f(sh.c[0])} cy={f(sh.c[1])} r={sh.r} strokeWidth={sw} />;
    case 'ell':
      return <ellipse key={key} cx={0} cy={0} rx={sh.rx} ry={sh.ry} strokeWidth={sw} transform={`translate(${f(sh.c[0])} ${f(sh.c[1])}) rotate(${sh.deg ?? 0})`} />;
    case 'poly':
      return <polygon key={key} points={pts(sh.p)} strokeWidth={sw} strokeLinejoin="round" />;
    case 'path':
      return <path key={key} d={sh.d} strokeWidth={sw} strokeLinejoin="round" />;
  }
}

/**
 * Draws a set of shapes as ONE merged silhouette: an outline pass then a fill
 * pass, so overlapping parts fuse without inner lines (pictogram look).
 * tone: near (main), far (limb on the far side, lighter), roi (highlighted part).
 */
export function Body({ shapes, tone = 'near' }: { shapes: Shape[]; tone?: 'near' | 'far' | 'roi' }) {
  return (
    <g className={`fig-body fig-body-${tone}`}>
      <g className="fig-body-outline">{shapes.map((s, i) => drawShape(s, i, true))}</g>
      <g className="fig-body-fill">{shapes.map((s, i) => drawShape(s, i, false))}</g>
    </g>
  );
}

/* ───────────────────────── Equipment ───────────────────────── */

export function Floor({ y = 222 }: { y?: number }) {
  return <line x1={0} x2={W} y1={y} y2={y} className="fig-floor" />;
}

/** Radiographic table seen from the side (top surface at y). */
export function Table({ x1, x2, y, legs = true }: { x1: number; x2: number; y: number; legs?: boolean }) {
  return (
    <g className="fig-eq">
      <rect x={x1} y={y} width={x2 - x1} height={8} rx={2} />
      {legs && <rect x={(x1 + x2) / 2 - 14} y={y + 8} width={28} height={222 - y - 8} rx={2} className="fig-eq-dark" />}
      {legs && <rect x={(x1 + x2) / 2 - 40} y={216} width={80} height={6} rx={2} className="fig-eq-dark" />}
    </g>
  );
}

/** Image receptor drawn as a slab: centre c, length len, thickness th, angle deg (0 = horizontal). */
export function Detector({ c, len, deg = 0, th = 7, label }: { c: Pt; len: number; deg?: number; th?: number; label?: string }) {
  return (
    <g transform={`translate(${f(c[0])} ${f(c[1])}) rotate(${deg})`}>
      <rect x={-len / 2} y={-th / 2} width={len} height={th} rx={1.5} className="fig-det" />
      <rect x={-len / 2 + 2} y={-th / 2 + 1} width={len - 4} height={1.6} className="fig-det-face" />
      {label && (
        <text x={0} y={th / 2 + 10} className="fig-lbl" textAnchor="middle">
          {label}
        </text>
      )}
    </g>
  );
}

/** Wall Bucky stand: vertical detector whose face is at x, centred at y. */
export function WallStand({ x, y, len = 110, face = 'left' }: { x: number; y: number; len?: number; face?: 'left' | 'right' }) {
  const s = face === 'left' ? 1 : -1;
  return (
    <g>
      <rect x={face === 'left' ? x + 8 : x - 14} y={18} width={6} height={204} className="fig-eq-dark" rx={1} />
      <rect x={face === 'left' ? x : x - 12} y={y - len / 2 - 4} width={12} height={len + 8} rx={2} className="fig-eq" />
      <Detector c={[x + s * 4.5, y]} len={len} deg={90} th={5} />
    </g>
  );
}

/**
 * X-ray tube: focal spot at `at`, beam pointing towards `deg`.
 * Returns the housing + collimator, oriented along the beam.
 */
export function Tube({ at, deg }: { at: Pt; deg: number }) {
  return (
    <g transform={`translate(${f(at[0])} ${f(at[1])}) rotate(${deg - 90})`}>
      <rect x={-27} y={-13} width={54} height={24} rx={11} className="fig-tube" />
      <circle cx={0} cy={-1} r={3} className="fig-tube-dot" />
      <path d="M-11,11 L11,11 L8,24 L-8,24 Z" className="fig-tube-coll" />
    </g>
  );
}

/**
 * Beam cone + central ray from focal spot `from` to point `to` (entry/exit or
 * centring point) and on to `end` (usually the detector). `spread` is the
 * half-width of the field at `to`.
 */
export function Beam({ from, to, end, spread = 18 }: { from: Pt; to: Pt; end?: Pt; spread?: number }) {
  const dx = to[0] - from[0];
  const dy = to[1] - from[1];
  const len = Math.hypot(dx, dy);
  const d: Pt = [dx / len, dy / len];
  const n: Pt = [-d[1], d[0]];
  const tail = end ?? to;
  const tl = Math.hypot(tail[0] - from[0], tail[1] - from[1]);
  const k = tl / len;
  const s0 = add(from, d, 24);
  const cone: Pt[] = [add(s0, n, 5), add(add(from, d, tl), n, spread * k), add(add(from, d, tl), n, -spread * k), add(s0, n, -5)];
  return (
    <g>
      <polygon points={pts(cone)} className="fig-beam" />
      <line x1={f(s0[0])} y1={f(s0[1])} x2={f(tail[0])} y2={f(tail[1])} className="fig-cr" markerEnd="url(#rk-arrow)" />
      <circle cx={f(to[0])} cy={f(to[1])} r={3.2} className="fig-cr-dot" />
    </g>
  );
}

/** Tube + beam in one call: focal spot placed `dist` px before `to`, along `deg`. */
export function XRay({ to, deg, dist = 120, end, spread }: { to: Pt; deg: number; dist?: number; end?: Pt; spread?: number }) {
  const d = dir(deg);
  const from = add(to, d, -dist);
  return (
    <g>
      <Beam from={from} to={to} end={end} spread={spread} />
      <Tube at={from} deg={deg} />
    </g>
  );
}

/** Angle annotation: arc at `at` from direction a1 to a2 (degrees), with a text label. */
export function Angle({ at, a1, a2, r = 34, label, ref = true, lpos }: { at: Pt; a1: number; a2: number; r?: number; label: string; ref?: boolean; lpos?: Pt }) {
  const p1 = add(at, dir(a1), r);
  const p2 = add(at, dir(a2), r);
  let delta = a2 - a1;
  while (delta > 180) delta -= 360;
  while (delta < -180) delta += 360;
  const sweep = delta > 0 ? 1 : 0;
  const mid = add(at, dir(a1 + delta / 2), r + 13);
  const lp = lpos ?? mid;
  return (
    <g>
      {ref && <line x1={f(at[0])} y1={f(at[1])} x2={f(add(at, dir(a1), r + 10)[0])} y2={f(add(at, dir(a1), r + 10)[1])} className="fig-ref" />}
      <path d={`M${f(p1[0])},${f(p1[1])} A${r},${r} 0 0 ${sweep} ${f(p2[0])},${f(p2[1])}`} className="fig-angle" />
      <Tag at={lp} text={label} tone="cr" />
    </g>
  );
}

/** Small rounded label. tone: plain | cr (red) | accent (teal). */
export function Tag({ at, text, tone = 'plain', anchor = 'middle' }: { at: Pt; text: string; tone?: 'plain' | 'cr' | 'accent'; anchor?: 'start' | 'middle' | 'end' }) {
  const w = text.length * 5.6 + 10;
  const x = anchor === 'middle' ? at[0] - w / 2 : anchor === 'start' ? at[0] : at[0] - w;
  return (
    <g className={`fig-tag fig-tag-${tone}`}>
      <rect x={f(x)} y={f(at[1] - 8)} width={f(w)} height={15} rx={7.5} />
      <text x={f(x + w / 2)} y={f(at[1] + 3.2)} textAnchor="middle">
        {text}
      </text>
    </g>
  );
}

/** Bottom banner describing the centring point. */
export function Centre({ text }: { text: string }) {
  const w = Math.min(300, text.length * 5.9 + 26);
  return (
    <g className="fig-tag fig-tag-cr">
      <rect x={(W - w) / 2} y={H - 24} width={w} height={17} rx={8.5} />
      <circle cx={(W - w) / 2 + 11} cy={H - 15.5} r={3} className="fig-cr-dot" />
      <text x={W / 2 + 5} y={H - 12} textAnchor="middle">
        {text}
      </text>
    </g>
  );
}

/** Plain caption text (e.g. panel title in a corner). */
export function Caption({ text, at = [10, 18] as Pt, anchor = 'start' }: { text: string; at?: Pt; anchor?: 'start' | 'middle' | 'end' }) {
  return (
    <text x={at[0]} y={at[1]} className="fig-caption" textAnchor={anchor}>
      {text}
    </text>
  );
}

/** Thin leader line + label pointing at a landmark. */
export function Callout({ from, to, text, anchor = 'start' }: { from: Pt; to: Pt; text: string; anchor?: 'start' | 'middle' | 'end' }) {
  return (
    <g>
      <line x1={f(from[0])} y1={f(from[1])} x2={f(to[0])} y2={f(to[1])} className="fig-leader" />
      <circle cx={f(to[0])} cy={f(to[1])} r={1.8} className="fig-leader-dot" />
      <text x={f(from[0] + (anchor === 'start' ? 3 : anchor === 'end' ? -3 : 0))} y={f(from[1] + 3)} className="fig-lbl" textAnchor={anchor}>
        {text}
      </text>
    </g>
  );
}

/** Dimension line with text (e.g. SID). */
export function Dim({ a, b, text, off = 0 }: { a: Pt; b: Pt; text: string; off?: number }) {
  const d: Pt = [b[0] - a[0], b[1] - a[1]];
  const l = Math.hypot(d[0], d[1]);
  const n: Pt = [-d[1] / l, d[0] / l];
  const A = add(a, n, off);
  const B = add(b, n, off);
  const m: Pt = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
  return (
    <g>
      <line x1={f(A[0])} y1={f(A[1])} x2={f(B[0])} y2={f(B[1])} className="fig-dim" />
      <circle cx={f(A[0])} cy={f(A[1])} r={1.6} className="fig-dim-end" />
      <circle cx={f(B[0])} cy={f(B[1])} r={1.6} className="fig-dim-end" />
      <Tag at={m} text={text} />
    </g>
  );
}

/* ───────────── Projection view (what the tube "sees") ───────────── */

/** Detector surface seen from the tube. */
export function Surface({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  return <rect x={x} y={y} width={w} height={h} rx={6} className="fig-surface" />;
}

/** Collimation field (light-beam diaphragm) seen from the tube. */
export function Field({ x, y, w, h, deg = 0 }: { x: number; y: number; w: number; h: number; deg?: number }) {
  const c: Pt = [x + w / 2, y + h / 2];
  return (
    <g transform={`rotate(${deg} ${f(c[0])} ${f(c[1])})`}>
      <rect x={x} y={y} width={w} height={h} className="fig-field" />
      <line x1={c[0]} x2={c[0]} y1={y - 6} y2={y + 6} className="fig-field-tick" />
      <line x1={c[0]} x2={c[0]} y1={y + h - 6} y2={y + h + 6} className="fig-field-tick" />
      <line x1={x - 6} x2={x + 6} y1={c[1]} y2={c[1]} className="fig-field-tick" />
      <line x1={x + w - 6} x2={x + w + 6} y1={c[1]} y2={c[1]} className="fig-field-tick" />
    </g>
  );
}

/** Central ray seen end-on: the centring point. */
export function Cross({ at, r = 9 }: { at: Pt; r?: number }) {
  return (
    <g className="fig-cross">
      <circle cx={f(at[0])} cy={f(at[1])} r={r} />
      <line x1={f(at[0] - r - 5)} x2={f(at[0] + r + 5)} y1={f(at[1])} y2={f(at[1])} />
      <line x1={f(at[0])} x2={f(at[0])} y1={f(at[1] - r - 5)} y2={f(at[1] + r + 5)} />
      <circle cx={f(at[0])} cy={f(at[1])} r={2.4} className="fig-cross-dot" />
    </g>
  );
}

/** Arrow showing the direction of a tube angle in a projection view (e.g. "15° ↑"). */
export function TiltBadge({ at, deg, text }: { at: Pt; deg: number; text: string }) {
  const d = dir(deg);
  const a = add(at, d, -16);
  const b = add(at, d, 16);
  return (
    <g>
      <line x1={f(a[0])} y1={f(a[1])} x2={f(b[0])} y2={f(b[1])} className="fig-tilt" markerEnd="url(#rk-arrow)" />
      <Tag at={add(at, [d[1], -d[0]], 0)} text={text} tone="cr" />
    </g>
  );
}

/** Reference line (anatomical baseline, e.g. OML) with a label at its end. */
export function RefLine({ a, b, text, ext = 0 }: { a: Pt; b: Pt; text?: string; ext?: number }) {
  const d: Pt = [b[0] - a[0], b[1] - a[1]];
  const l = Math.hypot(d[0], d[1]);
  const u: Pt = [d[0] / l, d[1] / l];
  const A = add(a, u, -ext);
  const B = add(b, u, ext);
  return (
    <g>
      <line x1={f(A[0])} y1={f(A[1])} x2={f(B[0])} y2={f(B[1])} className="fig-baseline" />
      {text && (
        <text x={f(B[0] + u[0] * 4)} y={f(B[1] + u[1] * 4 + 3)} className="fig-lbl fig-lbl-base" textAnchor={u[0] >= 0 ? 'start' : 'end'}>
          {text}
        </text>
      )}
    </g>
  );
}

/** Highlight halo around the region of interest. */
export function Halo({ c, rx, ry = rx, deg = 0 }: { c: Pt; rx: number; ry?: number; deg?: number }) {
  return <ellipse cx={0} cy={0} rx={rx} ry={ry} className="fig-halo" transform={`translate(${f(c[0])} ${f(c[1])}) rotate(${deg})`} />;
}
