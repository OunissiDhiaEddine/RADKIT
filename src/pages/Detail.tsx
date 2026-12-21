import { AlertTriangle, BookOpen, MessageSquarePlus, Box, Check, ChevronLeft, ChevronRight, Crosshair, Gauge, Info, ListOrdered, Scan, Star, Stethoscope, X } from 'lucide-react';
import { Suspense, lazy, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { plateCount, plateSrc } from '../components/PlateView';
import { RefXray } from '../components/RefXray';
import { incidenceById, incidencesByPart, partById, type Exposure } from '../content';
import { useT } from '../i18n';
import { pushRecent, useFavorites } from '../lib/store';
import { NotFound } from './NotFound';

const Viewer = lazy(() => import('../three/Viewer'));

const range = (r: [number, number] | number) => (Array.isArray(r) ? (r[0] === r[1] ? `${r[0]}` : `${r[0]}–${r[1]}`) : `${r}`);
const fmt = (n: number) => String(n).replace('.', ',');

function ExposureBlock({ e }: { e: Exposure }) {
  const tr = useT();
  const fr = tr({ fr: 'fr', en: 'en' }) === 'fr';
  const num = (r: [number, number]) => (fr ? `${fmt(r[0])}–${fmt(r[1])}` : `${r[0]}–${r[1]}`);
  return (
    <>
      <div className="expo">
        <div className="stat">
          <div className="k">{tr('kv')}</div>
          <div className="v">
            {range(e.kv)}
            <small>kV</small>
          </div>
        </div>
        <div className="stat">
          <div className="k">mAs</div>
          <div className="v">{num(e.mas)}</div>
        </div>
        <div className="stat" title={tr('sidLong')}>
          <div className="k">{tr('sid')}</div>
          <div className="v">
            {range(e.sid)}
            <small>cm</small>
          </div>
        </div>
        <div className="stat">
          <div className="k">{tr('grid')}</div>
          <div className="v">{e.grid ? tr('yes') : tr('no')}</div>
        </div>
      </div>
      <div className="expo-extra">
        <div>
          <b>{tr('detector')}</b>
          <span>
            {e.detector.replace(' ou ', fr ? ' ou ' : ' or ')}
            {e.orientation ? ` · ${tr(e.orientation)}` : ''}
          </span>
        </div>
        {e.aec && (
          <div>
            <b>{tr('aec')}</b>
            <span>{tr(e.aec)}</span>
          </div>
        )}
        {e.breathing && (
          <div>
            <b>{tr('breathing')}</b>
            <span>{tr(e.breathing)}</span>
          </div>
        )}
        {e.note && (
          <div>
            <b>Note</b>
            <span>{tr(e.note)}</span>
          </div>
        )}
      </div>
      <p className="note">
        <Info />
        <span>{tr('exposureNote')}</span>
      </p>
    </>
  );
}

export function Detail() {
  const tr = useT();
  const { part, id } = useParams();
  const inc = id ? incidenceById[id] : undefined;
  const { has, toggle } = useFavorites();
  const [live, setLive] = useState<number | null>(null);
  useEffect(() => {
    if (inc) pushRecent(inc.id);
    setLive(null);
  }, [inc]);
  if (!inc || inc.part !== part) return <NotFound />;
  const p = partById[inc.part];
  const siblings = incidencesByPart(inc.part);
  const i = siblings.findIndex((s) => s.id === inc.id);
  const prev = siblings[i - 1];
  const next = siblings[i + 1];
  const n = plateCount(inc.id);
  const fav = has(inc.id);
  return (
    <article>
      <nav className="crumbs">
        <Link to="/incidences">{tr('incidences')}</Link>
        <ChevronRight />
        <Link to={`/incidences/${p.id}`}>{tr(p.name)}</Link>
      </nav>
      <header className="detail-head">
        <div>
          <h1>{tr(inc.name)}</h1>
          <div className="chips">
            <span className="chip accent">{tr(inc.projection)}</span>
            <span className="chip">{tr(p.name)}</span>
            {inc.aka
              ?.filter((a) => /^[A-Z]/.test(a) && a.length > 3)
              .slice(0, 3)
              .map((a) => (
                <span key={a} className="chip">
                  {a}
                </span>
              ))}
          </div>
        </div>
        <button className="icon-btn fav" aria-pressed={fav} aria-label={fav ? tr('removeFav') : tr('addFav')} title={fav ? tr('removeFav') : tr('addFav')} onClick={() => toggle(inc.id)}>
          <Star />
        </button>
      </header>

      {live !== null ? (
        <figure className="card plate plate-3d" style={{ margin: 0 }}>
          <Suspense fallback={<div className="viewer3d" />}>
            <Viewer id={inc.id} view={live} hint={tr('view3dHint')} />
          </Suspense>
          <button className="btn small close3d" onClick={() => setLive(null)}>
            <X size={15} /> {tr('close3d')}
          </button>
        </figure>
      ) : (
        <div className={`plates${n > 1 ? ' two' : ''}`}>
          {Array.from({ length: n }, (_, k) => (
            <figure key={k} className="card plate" style={{ margin: 0 }}>
              <img src={plateSrc(inc.id, k)} alt={`${tr(inc.name)} (${k + 1}/${n})`} width={960} height={720} decoding="async" />
              <button className="btn small open3d" onClick={() => setLive(k)}>
                <Box size={15} /> {tr('view3d')}
              </button>
            </figure>
          ))}
        </div>
      )}
      <div className="legend" aria-hidden="true">
        <span>
          <i /> {tr('centralRay')}
        </span>
        <span>
          <i className="beam" /> {tr({ fr: 'Faisceau', en: 'Beam' })}
        </span>
        <span>
          <i className="field" /> {tr('collimation')}
        </span>
        <span>
          <i className="base" /> {tr({ fr: 'Repère anatomique', en: 'Anatomical baseline' })}
        </span>
      </div>

      <div className="sections">
        <section className="card sec wide">
          <h2>
            <BookOpen /> {tr('description')}
          </h2>
          <p>{tr(inc.description)}</p>
        </section>
        <section className="card sec">
          <h2>
            <ListOrdered /> {tr('positioning')}
          </h2>
          <ol className="steps">
            {inc.positioning.map((s, k) => (
              <li key={k}>
                <span>{tr(s)}</span>
              </li>
            ))}
          </ol>
        </section>
        <div style={{ display: 'grid', gap: 12 }}>
          <section className="card sec">
            <h2>
              <Crosshair /> {tr('centralRay')}
            </h2>
            <ul className="bullets cr">
              {inc.centralRay.map((s, k) => (
                <li key={k}>
                  <Crosshair />
                  <span>{tr(s)}</span>
                </li>
              ))}
            </ul>
          </section>
          <section className="card sec">
            <h2>
              <Scan /> {tr('collimation')}
            </h2>
            <p>{tr(inc.collimation)}</p>
          </section>
        </div>
        <section className="card sec wide">
          <h2>
            <Gauge /> {tr('exposure')}
          </h2>
          <ExposureBlock e={inc.exposure} />
        </section>
        <section className="card sec">
          <h2>
            <Check /> {tr('criteria')}
          </h2>
          <div className="crit-body">
            <ul className="bullets">
              {inc.criteria.map((s, k) => (
                <li key={k}>
                  <Check />
                  <span>{tr(s)}</span>
                </li>
              ))}
            </ul>
            <RefXray id={inc.id} />
          </div>
        </section>
        <section className="card sec">
          <h2>
            <Stethoscope /> {tr('pathologies')}
          </h2>
          <div className="patho">
            {inc.pathologies.map((s, k) => (
              <span key={k}>{tr(s)}</span>
            ))}
          </div>
        </section>
        {inc.tips && (
          <section className="card sec tips wide">
            <h2>
              <AlertTriangle /> {tr('tips')}
            </h2>
            <ul className="bullets">
              {inc.tips.map((s, k) => (
                <li key={k}>
                  <AlertTriangle />
                  <span>{tr(s)}</span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      <Link className="sg-suggest" to={`/suggestions?incidence=${inc.id}`}>
        <MessageSquarePlus size={16} /> {tr('sgSuggestHere')}
      </Link>

      <nav className="pager">
        {prev ? (
          <Link className="card" to={`/incidences/${p.id}/${prev.id}`}>
            <small>
              <ChevronLeft size={14} /> {tr('previous')}
            </small>
            <b>{tr(prev.name)}</b>
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link className="card next" to={`/incidences/${p.id}/${next.id}`}>
            <small>
              {tr('next')} <ChevronRight size={14} />
            </small>
            <b>{tr(next.name)}</b>
          </Link>
        ) : (
          <span />
        )}
      </nav>
    </article>
  );
}
