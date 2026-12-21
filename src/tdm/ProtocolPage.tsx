import { AlertTriangle, Calculator, Check, ChevronRight, ClipboardList, Gauge, Layers, PersonStanding, ScanLine, ShieldAlert, Stethoscope, Syringe, Timer } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { useT } from '../i18n';
import { NotFound } from '../pages/NotFound';
import { drlById } from './doses';
import { Bullets, ContrastChip, Sources, TdmTabs, unique, useNum } from './parts';
import { ctRegions, protocolById } from './protocols';
import { x } from './text';
import { timingById } from './timing';
import type { CtInjection, SourceId } from './types';

export function ProtocolPage() {
  const tr = useT();
  const num = useNum();
  const { id } = useParams();
  const p = id && Object.hasOwn(protocolById, id) ? protocolById[id] : undefined;
  if (!p) return <NotFound />;
  const region = ctRegions.find((r) => r.id === p.region)!;
  const injected = p.contrast === 'iv' || p.contrast === 'optional';
  const inj = p.injection;
  const facts = (['rate', 'volume', 'cannula'] as (keyof CtInjection)[]).filter((k) => inj?.[k]);
  return (
    <article className="tdm">
      <TdmTabs />
      <nav className="crumbs">
        <Link to="/tdm">{tr(x.title)}</Link>
        <ChevronRight />
        <Link to={`/tdm?r=${p.region}`}>{tr(region.name)}</Link>
      </nav>
      <header className="detail-head">
        <div>
          <h1>{tr(p.name)}</h1>
          <div className="chips">
            <ContrastChip contrast={p.contrast} />
            <span className="chip">
              {p.phases.length} {tr(p.phases.length > 1 ? x.phaseMany : x.phaseOne)}
            </span>
            <span className="chip beta">{tr('beta')}</span>
          </div>
        </div>
      </header>
      <p className="note warn tdm-warn">
        <AlertTriangle />
        <span>{tr(x.warning)}</span>
      </p>

      <div className="sections">
        <section className="card sec wide">
          <h2>
            <ScanLine /> {tr(x.phases)}
          </h2>
          <ol className="tdm-phases">
            {p.phases.map((f, i) => (
              <li key={i} className={f.optional ? 'optional' : undefined}>
                <h3>
                  {tr(f.name)} {f.optional && <span className="chip">{tr(x.optional)}</span>}
                </h3>
                <dl>
                  <div>
                    <dt>{tr(x.timing)}</dt>
                    <dd>{tr(f.timing)}</dd>
                  </div>
                  <div>
                    <dt>{tr(x.range)}</dt>
                    <dd>{tr(f.range)}</dd>
                  </div>
                </dl>
              </li>
            ))}
          </ol>
        </section>

        {inj && (
          <section className="card sec wide">
            <h2>
              <Syringe /> {tr(x.injection)}
            </h2>
            <dl className="tdm-facts">
              {facts.map((k) => (
                <div key={k} className="stat">
                  <dt className="k">{tr(x[k as 'rate' | 'volume' | 'cannula'])}</dt>
                  <dd>{tr(inj[k]!)}</dd>
                </div>
              ))}
            </dl>
            {inj.note && <p className="tdm-after">{tr(inj.note)}</p>}
            {injected && (
              <div className="row-btns tdm-links">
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
          </section>
        )}

        <section className="card sec">
          <h2>
            <PersonStanding /> {tr(x.setup)}
          </h2>
          <dl className="tdm-setup">
            <dt>{tr(x.position)}</dt>
            <dd>{tr(p.position)}</dd>
            <dt>{tr(x.breathing)}</dt>
            <dd>{tr(p.breathing)}</dd>
          </dl>
        </section>
        <section className="card sec">
          <h2>
            <Layers /> {tr(x.recons)}
          </h2>
          <Bullets items={p.recons} icon={<Check />} />
        </section>
        {p.prep && (
          <section className="card sec">
            <h2>
              <ClipboardList /> {tr(x.prep)}
            </h2>
            <Bullets items={p.prep} icon={<Check />} />
          </section>
        )}
        <section className="card sec">
          <h2>
            <Stethoscope /> {tr(x.indications)}
          </h2>
          <div className="patho">
            {p.indications.map((s, i) => (
              <span key={i}>{tr(s)}</span>
            ))}
          </div>
        </section>
        {p.timing && (
          <section className="card sec">
            <h2>
              <Timer /> {tr(x.linkTiming)}
            </h2>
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
          </section>
        )}
        {p.drl && (
          <section className="card sec">
            <h2>
              <Gauge /> {tr(x.doseRef)}
            </h2>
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
          </section>
        )}
        {p.tips && (
          <section className="card sec tips wide">
            <h2>
              <AlertTriangle /> {tr(x.tips)}
            </h2>
            <Bullets items={p.tips} icon={<AlertTriangle />} />
          </section>
        )}
      </div>
      <p className="note">{tr(x.noKv)}</p>
      <Sources ids={unique<SourceId>([...p.sources, ...(p.drl ? ['nrd' as const] : [])])} />
    </article>
  );
}
