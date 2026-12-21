import { ChevronLeft, ChevronRight, HeartPulse, Pause, Play } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useT } from '../i18n';
import { CtStage, brightest } from './CtStage';
import { Sources, TdmPage, unique } from './parts';
import { protocols } from './protocols';
import { x } from './text';
import type { PartId } from './three/anatomy';
import type { StageView } from './three/stage';
import { timingRows } from './timing';
import { enhance, timingEnhance } from './views';

const ids = timingRows.map((r) => r.id);
const viewOf = (id: string): StageView => {
  const enh = enhance[timingEnhance[id]];
  const legs = 'legVeins' in enh;
  // The brightest organs are solid; the others stay in glass.
  const focus = (Object.entries(enh) as [PartId, number][]).filter(([, k]) => k >= 0.7).map(([p]) => p);
  return { pose: 'armsDown', enh, focus, frame: ['vertex', legs ? 'knees' : 'trochanter'] };
};

/** One picture of the body; the time moves and the contrast travels through the organs. */
export function TimingPage() {
  const tr = useT();
  const { hash } = useLocation();
  const [at, setAt] = useState(() => Math.max(0, ids.indexOf(hash.slice(1))));
  const [playing, setPlaying] = useState(false);
  const strip = useRef<HTMLDivElement>(null);
  const row = timingRows[at];
  const lit = brightest(enhance[timingEnhance[row.id]], 4);
  const used = protocols.filter((p) => p.timing?.includes(row.id));
  useEffect(() => {
    const i = ids.indexOf(hash.slice(1));
    if (i >= 0) setAt(i);
  }, [hash]);
  useEffect(() => {
    // Only the strip scrolls, never the page.
    const el = strip.current?.children[at] as HTMLElement | undefined;
    if (el) strip.current!.scrollTo({ left: el.offsetLeft - strip.current!.clientWidth / 2 + el.offsetWidth / 2, behavior: 'smooth' });
  }, [at]);
  useEffect(() => {
    if (!playing) return;
    if (at === ids.length - 1) return setPlaying(false);
    const t = setTimeout(() => setAt(at + 1), 1900);
    return () => clearTimeout(t);
  }, [playing, at]);
  const go = (i: number) => {
    setPlaying(false);
    setAt(Math.min(ids.length - 1, Math.max(0, i)));
  };
  return (
    <TdmPage>
      <CtStage view={viewOf(row.id)} className="hero" bottom={72}>
        <div className="ct-bar">
          <button type="button" className="ct-round" onClick={() => (playing ? setPlaying(false) : (at === ids.length - 1 && setAt(0), setPlaying(true)))} aria-label={tr(playing ? x.pause : x.playJourney)}>
            {playing ? <Pause /> : <Play />}
          </button>
          <div className="ct-strip" ref={strip} role="group" aria-label={tr(x.tabTiming)}>
            {timingRows.map((r, i) => (
              <button key={r.id} type="button" aria-pressed={i === at} onClick={() => go(i)}>
                <b>{tr(r.when)}</b>
                <span>{tr(r.name)}</span>
              </button>
            ))}
          </div>
        </div>
      </CtStage>
      <section className="card ct-time" aria-live="polite">
        <button type="button" className="icon-btn" onClick={() => go(at - 1)} disabled={at === 0} aria-label={tr(x.earlier)}>
          <ChevronLeft />
        </button>
        <div>
          <div className="when">{tr(row.when)}</div>
          <h2>{tr(row.name)}</h2>
          <p>{tr(row.shows)}</p>
          {lit.length > 0 && (
            <p className="gold">
              <i /> {tr(x.gold)} {lit.map((l) => tr(l)).join(', ')}
            </p>
          )}
        </div>
        <button type="button" className="icon-btn" onClick={() => go(at + 1)} disabled={at === ids.length - 1} aria-label={tr(x.later)}>
          <ChevronRight />
        </button>
        <details key={row.id}>
          <summary>{tr(x.how)}</summary>
          <p>{tr(row.how)}</p>
          {used.length > 0 && (
            <div className="used">
              {used.map((p) => (
                <Link key={p.id} to={`/tdm/protocols/${p.id}`} className="chip">
                  {tr(p.name)}
                </Link>
              ))}
            </div>
          )}
        </details>
      </section>
      <p className="note tdm-heart">
        <HeartPulse />
        <span>{tr(x.timingNote)}</span>
      </p>
      <Sources ids={unique(timingRows.flatMap((r) => r.sources))} />
    </TdmPage>
  );
}
