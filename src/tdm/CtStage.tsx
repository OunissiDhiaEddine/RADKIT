// The 3D CT scanner as a React component. The engine is loaded only when it is shown.
import { LoaderCircle, Play } from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { L } from '../content/types';
import { useT } from '../i18n';
import { x } from './text';
import type { Anchors, Stage, StageView } from './three/stage';
import { enhance, levels, partNames, type CtView, type Enhance } from './views';

/** Picture of one phase of a protocol. */
export const phaseView = (v: CtView, i: number): StageView => {
  const p = v.phases[i];
  return { pose: v.pose, feetFirst: v.feetFirst, child: v.child, side: v.side, focus: v.focus, el: v.pose === 'pronePalm' ? 1.05 : undefined, prone: p.prone, from: p.from, to: p.to, roi: p.roi, enh: enhance[p.enh] };
};

/** The brightest parts of a phase, for the legend. */
export const brightest = (e: Enhance, n = 3): L[] =>
  (Object.entries(e) as [keyof Enhance, number][])
    .filter(([id, k]) => k >= 0.6 && partNames[id])
    .sort((a, b) => b[1] - a[1])
    .slice(0, n)
    .map(([id]) => partNames[id]!);

interface Props {
  view: StageView;
  className?: string;
  /** Shows the scanner ring and the scan button. */
  gantry?: boolean;
  onTap?(y: number, x: number): void;
  /** Height of the controls laid over the bottom of the picture. */
  bottom?: number;
  children?: ReactNode;
}

export function CtStage({ view, className = '', gantry, onTap, bottom = 0, children }: Props) {
  const tr = useT();
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const stage = useRef<Stage | null>(null);
  const tags = { from: useRef<HTMLSpanElement>(null), to: useRef<HTMLSpanElement>(null), roi: useRef<HTMLSpanElement>(null) };
  const tap = useRef(onTap);
  tap.current = onTap;
  const latest = useRef(view);
  latest.current = view;
  const [state, setState] = useState<'loading' | 'ready' | 'failed'>('loading');
  const key = JSON.stringify(view);

  useEffect(() => {
    let alive = true;
    let ro: ResizeObserver | undefined;
    /** Labels follow the body; they are moved directly to avoid a React render per frame. */
    const onAnchors = (a: Anchors) => {
      const width = wrap.current?.clientWidth ?? 0;
      const height = wrap.current?.clientHeight ?? 0;
      const put: { el: HTMLSpanElement; x: number; y: number; half: number }[] = [];
      for (const k of ['from', 'to', 'roi'] as const) {
        const el = tags[k].current;
        if (!el) continue;
        const p = a[k];
        el.style.opacity = p ? '1' : '0';
        if (p) put.push({ el, x: p[0], y: Math.min(height - bottom - 8, Math.max(48, p[1])), half: (el.firstElementChild as HTMLElement).offsetWidth / 2 + 4 });
      }
      // A short scan zone: move its two labels apart.
      if (a.from && a.to && Math.abs(put[0].y - put[1].y) < 28) {
        const [l, r] = put[0].x < put[1].x ? [put[0], put[1]] : [put[1], put[0]];
        const over = l.half + r.half - (r.x - l.x);
        if (over > 0) {
          l.x -= over / 2;
          r.x += over / 2;
        }
      }
      for (const t of put) t.el.style.transform = `translate(${Math.min(width - t.half - 4, Math.max(t.half + 4, t.x))}px, ${t.y}px)`;
    };
    const el = canvas.current!;
    import('./three/stage')
      .then(({ createStage }) => createStage(el, { gantry, bottom, onAnchors, onTap: (y, d) => tap.current?.(y, d) }))
      .then((s) => {
        if (!alive) return s.dispose();
        stage.current = s;
        const fit = () => {
          const r = wrap.current?.getBoundingClientRect();
          if (r?.width && r.height) s.resize(Math.round(r.width), Math.round(r.height));
        };
        s.setView(latest.current, true);
        fit();
        ro = new ResizeObserver(fit);
        ro.observe(wrap.current!);
        setState('ready');
      })
      .catch((e) => {
        console.warn('CT scanner view unavailable', e);
        if (alive) setState('failed');
      });
    return () => {
      alive = false;
      ro?.disconnect();
      stage.current?.dispose();
      stage.current = null;
    };
    // The engine lives as long as the component; views are sent below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gantry, bottom]);

  useEffect(() => {
    if (state !== 'ready') return;
    stage.current?.setView(latest.current);
    if (gantry) stage.current?.scan();
  }, [key, state, gantry]);

  return (
    <div className={`ct-stage ${className}`} ref={wrap} data-state={state}>
      <canvas ref={canvas} role="img" aria-label={tr(x.stageLabel)} />
      {view.from && (
        <span className="ct-tag" ref={tags.from} aria-hidden="true">
          <b>{tr(levels[view.from].name)}</b>
        </span>
      )}
      {view.to && (
        <span className="ct-tag" ref={tags.to} aria-hidden="true">
          <b>{tr(levels[view.to].name)}</b>
        </span>
      )}
      <span className="ct-tag roi" ref={tags.roi} aria-hidden="true">
        <b>ROI</b>
      </span>
      {state === 'loading' && (
        <span className="ct-wait">
          <LoaderCircle /> {tr(x.stageLoading)}
        </span>
      )}
      {state === 'failed' && <span className="ct-wait">{tr(x.stageFailed)}</span>}
      {gantry && state === 'ready' && (
        <button type="button" className="ct-play" onClick={() => stage.current?.scan()} aria-label={tr(x.stagePlay)} title={tr(x.stagePlay)}>
          <Play />
        </button>
      )}
      {children}
    </div>
  );
}
