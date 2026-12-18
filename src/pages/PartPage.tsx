import { ChevronRight } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { Thumb } from '../components/PlateView';
import { incidencesByPart, partById, type PartId } from '../content';
import { useT } from '../i18n';
import { NotFound } from './NotFound';

export function PartPage() {
  const tr = useT();
  const { part } = useParams();
  const p = partById[part as PartId];
  if (!p) return <NotFound />;
  const list = incidencesByPart(p.id);
  return (
    <>
      <nav className="crumbs">
        <Link to="/incidences">{tr('incidences')}</Link>
        <ChevronRight />
        <span>{tr(p.name)}</span>
      </nav>
      <div className="page-head">
        <h1>{tr(p.name)}</h1>
        <p>
          {list.length} {list.length > 1 ? tr('incidenceCount') : tr('incidenceOne')}
        </p>
      </div>
      <div className="inc-list">
        {list.map((inc) => (
          <Link key={inc.id} to={`/incidences/${p.id}/${inc.id}`} className="card inc-card">
            <div className="thumb">
              <Thumb id={inc.id} />
            </div>
            <div className="body">
              <h3>{tr(inc.name)}</h3>
              <div className="meta">
                <span className="chip accent">{tr(inc.projection)}</span>
                {inc.aka
                  ?.filter((a) => /^[A-Z]/.test(a) && a.length > 3)
                  .slice(0, 2)
                  .map((a) => (
                    <span key={a} className="chip">
                      {a}
                    </span>
                  ))}
              </div>
            </div>
          </Link>
        ))}
      </div>
    </>
  );
}
