import { AlertTriangle, Calculator, Check, ChevronDown, ChevronLeft, ChevronRight, ClipboardList, Droplets, Gauge, Layers, PersonStanding, ShieldAlert, Stethoscope, Syringe, Timer, Wind, type LucideIcon } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import type { L } from '../content/types';
import { useT } from '../i18n';
import { NotFound } from '../pages/NotFound';
import { CtStage, brightest, phaseView } from './CtStage';
import { drlById } from './doses';
import { Bullets, ContrastChip, Fold, Sources, TdmTabs, Warning, unique, useNum } from './parts';
import { protocolById } from './protocols';
import { x } from './text';
import { timingById } from './timing';
import type { CtProtocol, SourceId } from './types';
import { enhance, views, type CtView } from './views';

/** First part of a long value: the rest is one tap away. */
const short = (s: string) => s.split(/ \(|, |\. |\.$/)[0];

function posture(p: CtProtocol, v: CtView, prone?: boolean): L[] {
  const out: L[] = [prone ? x.prone : x.supine];
  if (v.pose === 'oneArmUp' || v.pose === 'pronePalm') out.push(x.oneArmUp);
  // The arms are only mentioned when the source does.
  else if (/bras/i.test(p.position.fr)) out.push(v.pose === 'armsUp' ? x.armsUp : x.armsDown);
  if (v.feetFirst) out.push(x.feetFirst);
  return out;
}

function Tile({ icon: Icon, k, v }: { icon: LucideIcon; k: string; v: string }) {
  return (
    <div className="ct-fact">
      <Icon />
      <span>{k}</span>
      <b>{v}</b>
    </div>
  );
}

export function ProtocolPage() {
  const { id } = useParams();
  const p = id && Object.hasOwn(protocolById, id) ? protocolById[id] : undefined;
  return p ? <Protocol key={p.id} p={p} /> : <NotFound />;
}

function Protocol({ p }: { p: CtProtocol }) {
  const tr = useT();
  const num = useNum();
  const v = views[p.id];
  const [at, setAt] = useState(() => Math.max(0, p.phases.findIndex((f) => !f.optional)));
  const phase = p.phases[at];
  const pv = v.phases[at];
  const inj = p.injection;
  const injected = p.contrast === 'iv' || p.contrast === 'optional';
  const firstLit = v.phases.findIndex((f) => f.enh !== 'none');
  const lit = brightest(enhance[pv.enh]);
  const line = useRef<HTMLDivElement>(null);
  useEffect(() => {
    // Only the timeline scrolls, never the page.
    const el = line.current?.children[at] as HTMLElement | undefined;
    if (el) line.current!.scrollTo({ left: el.offsetLeft - line.current!.clientWidth / 2 + el.offsetWidth / 2, behavior: 'smooth' });
  }, [at]);
  return (
    <article className="tdm">
      <TdmTabs />
      <header className="ct-head">
        <Link to={`/tdm?r=${p.region}`} className="icon-btn" aria-label={tr(x.back)} title={tr(x.back)}>
          <ChevronLeft />
        </Link>
        <h1>{tr(p.name)}</h1>
        <ContrastChip contrast={p.contrast} />
      </header>

      <CtStage view={phaseView(v, at)} gantry className="hero" bottom={72}>
        <div className="ct-line" ref={line} role="group" aria-label={tr(x.phases)}>
          {p.phases.map((f, i) => (
            <div key={i} className="ct-step">
              {i === firstLit && (
                <span className="ct-inject" title={tr(x.injection)}>
                  <Syringe />
                </span>
              )}
              <button type="button" aria-pressed={i === at} className={`${v.phases[i].enh === 'none' ? '' : 'lit'}${f.optional ? ' optional' : ''}`} onClick={() => setAt(i)}>
                <b>{tr(v.phases[i].big)}</b>
                <span>{tr(f.name)}</span>
              </button>
            </div>
          ))}
        </div>
      </CtStage>

      <div className="ct-now card" aria-live="polite">
        <div>
          <Timer />
          <p>
            {phase.optional && <em>{tr(x.optional)} </em>}
            <b>{tr(phase.timing)}</b>
          </p>
        </div>
        <div>
          <Layers />
          <p>{tr(phase.range)}</p>
        </div>
        {lit.length > 0 && (
          <div className="gold">
            <i />
            <p>
              {tr(x.gold)} {lit.map((l) => tr(l)).join(', ')}
            </p>
          </div>
        )}
      </div>

      <details className="card ct-facts">
        <summary>
          <div className="ct-factgrid">
            <Tile icon={PersonStanding} k={tr(x.position)} v={posture(p, v, pv.prone).map((l) => tr(l)).join(', ')} />
            <Tile icon={Wind} k={tr(x.breathing)} v={short(tr(p.breathing))} />
            {inj?.rate && <Tile icon={Gauge} k={tr(x.rate)} v={short(tr(inj.rate))} />}
            {inj?.volume && <Tile icon={Droplets} k={tr(x.volume)} v={p.calc === 'body' && /poids/.test(inj.volume.fr) ? tr(x.byWeight) : short(tr(inj.volume))} />}
            {inj?.cannula && <Tile icon={Syringe} k={tr(x.cannula)} v={short(tr(inj.cannula))} />}
          </div>
          <span className="more">
            {tr(x.details)} <ChevronDown />
          </span>
        </summary>
        <dl className="tdm-setup">
          <dt>{tr(x.position)}</dt>
          <dd>{tr(p.position)}</dd>
          <dt>{tr(x.breathing)}</dt>
          <dd>{tr(p.breathing)}</dd>
          {(['rate', 'volume', 'cannula'] as const).map(
            (k) =>
              inj?.[k] && (
                <div key={k}>
                  <dt>{tr(x[k])}</dt>
                  <dd>{tr(inj[k]!)}</dd>
                </div>
              )
          )}
          {inj?.note && (
            <>
              <dt>{tr(x.injection)}</dt>
              <dd>{tr(inj.note)}</dd>
            </>
          )}
        </dl>
      </details>

      {injected && (
        <div className="ct-actions">
          {p.calc && (
            <Link className="btn primary" to={`/tdm/contrast?mode=${p.calc}`}>
              <Calculator /> {tr(x.linkCalc)}
            </Link>
          )}
          <Link className="btn" to="/tdm/contrast#kidney">
            <ShieldAlert /> {tr(x.linkSafety)}
          </Link>
        </div>
      )}

      <div className="ct-folds">
        {p.prep && (
          <Fold icon={<ClipboardList />} title={x.prep}>
            <Bullets items={p.prep} icon={<Check />} />
          </Fold>
        )}
        {p.tips && (
          <Fold icon={<AlertTriangle />} title={x.tips}>
            <Bullets items={p.tips} icon={<AlertTriangle />} />
          </Fold>
        )}
        <Fold icon={<Layers />} title={x.recons}>
          <Bullets items={p.recons} icon={<Check />} />
        </Fold>
        <Fold icon={<Stethoscope />} title={x.indications}>
          <div className="patho">
            {p.indications.map((s, i) => (
              <span key={i}>{tr(s)}</span>
            ))}
          </div>
        </Fold>
        {p.timing && (
          <Fold icon={<Timer />} title={x.linkTiming}>
            <ul className="tdm-mini">
              {p.timing.map((k) => (
                <li key={k}>
                  <Link to={`/tdm/timing#${k}`}>
                    <b>{tr(timingById[k].name)}</b>
                    <span>{tr(timingById[k].when)}</span>
                    <ChevronRight />
                  </Link>
                </li>
              ))}
            </ul>
          </Fold>
        )}
        {p.drl && (
          <Fold icon={<Gauge />} title={x.doseRef}>
            <ul className="tdm-mini">
              {p.drl.map((k) => {
                const d = drlById[k];
                return (
                  <li key={k}>
                    <Link to="/tdm/dose">
                      <b>
                        {tr(d.exam)}
                        {d.weight && <small> {tr(d.weight)}</small>}
                      </b>
                      <span>
                        {num(d.ctdi, 1)} mGy · {num(d.dlp)} mGy·cm
                      </span>
                      <ChevronRight />
                    </Link>
                  </li>
                );
              })}
            </ul>
            <p className="note">{tr(x.doseRefNote)}</p>
          </Fold>
        )}
        <Sources ids={unique<SourceId>([...p.sources, ...(p.drl ? ['nrd' as const] : [])])} />
      </div>
      <Warning noKv />
    </article>
  );
}
