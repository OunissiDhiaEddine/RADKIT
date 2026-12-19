import { ChevronRight, RotateCcw, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { incidencesByPart, partById, type PartId } from '../content';
import { useT } from '../i18n';
import { IncRow } from '../pages/Home';
import { BodyMap } from '../components/BodyMap';
import { createPicker, type Picker } from './picker';

/** Parts shown when a zone is selected (the chest zone also opens the thoracic cage). */
const ZONE_PARTS: Record<string, PartId[]> = { chest: ['chest', 'ribs' as PartId] };
const partsOf = (zone: string) => (ZONE_PARTS[zone] ?? [zone as PartId]).filter((p) => partById[p]);

/** The interactive 3D body: tap a region, the camera glides to it and its projections slide in. */
export default function BodyPicker() {
  const tr = useT();
  const canvas = useRef<HTMLCanvasElement>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const picker = useRef<Picker | null>(null);
  const [state, setState] = useState<'loading' | 'ready' | 'failed'>('loading');
  const [hover, setHover] = useState<string | null>(null);
  const [sel, setSel] = useState<string | null>(null);
  const [label, setLabel] = useState<{ x: number; y: number } | null>(null);

  useEffect(() => {
    let alive = true;
    let ro: ResizeObserver | null = null;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    createPicker(canvas.current!, { onHover: setHover, onSelect: setSel }, reduced)
      .then((p) => {
        if (!alive) return p.dispose();
        picker.current = p;
        const fit = () => {
          const r = wrap.current!.getBoundingClientRect();
          p.resize(Math.max(1, r.width), Math.max(1, r.height));
        };
        fit();
        ro = new ResizeObserver(fit);
        ro.observe(wrap.current!);
        setState('ready');
      })
      .catch(() => alive && setState('failed'));
    return () => {
      alive = false;
      ro?.disconnect();
      picker.current?.dispose();
      picker.current = null;
    };
  }, []);

  // Keep the HUD label on the selected zone while the camera moves.
  useEffect(() => {
    if (!sel) return setLabel(null);
    let raf = 0;
    const tick = () => {
      setLabel(picker.current?.anchor(sel) ?? null);
      raf = requestAnimationFrame(tick);
    };
    const stop = setTimeout(() => cancelAnimationFrame(raf), 900);
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(stop);
    };
  }, [sel]);

  if (state === 'failed') return <div className="card bodymap-wrap"><BodyMap /></div>;

  const name = (z: string) => tr(partById[z as PartId]?.name ?? { fr: z, en: z }).replace(/ \(.*\)/, '');
  const back = () => {
    picker.current?.select(null);
    setSel(null);
  };
  const parts = sel ? partsOf(sel) : [];
  return (
    <div className={`picker${sel ? ' has-sel' : ''}`} ref={wrap}>
      <canvas ref={canvas} aria-label={tr('bodyPart')} />
      <div className="picker-frame" aria-hidden="true" />
      <div className="picker-hud">
        <span className="tag">{tr('scanTitle')}</span>
        <span className="status">{state === 'loading' ? tr('scanLoading') : hover ? name(hover) : sel ? name(sel) : tr('scanHint')}</span>
      </div>
      {label && sel && (
        <div className="picker-label" style={{ transform: `translate(${label.x}px, ${label.y}px)` }} aria-hidden="true">
          <i />
          <span>{name(sel)}</span>
        </div>
      )}
      {sel && (
        <aside className="picker-panel" aria-live="polite">
          <header>
            <h2>{name(sel)}</h2>
            <button className="icon-btn" onClick={back} aria-label={tr('scanBack')} title={tr('scanBack')}>
              <X size={18} />
            </button>
          </header>
          <div className="list">
            {parts.map((p) => (
              <section key={p}>
                <Link className="part-link" to={`/incidences/${p}`}>
                  {tr(partById[p].name)} <ChevronRight size={15} />
                </Link>
                {incidencesByPart(p).map((i) => (
                  <IncRow key={i.id} id={i.id} />
                ))}
              </section>
            ))}
          </div>
          <button className="btn ghost back" onClick={back}>
            <RotateCcw size={15} /> {tr('scanBack')}
          </button>
        </aside>
      )}
    </div>
  );
}
