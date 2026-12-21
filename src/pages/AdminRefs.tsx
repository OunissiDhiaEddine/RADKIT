import { Link, Navigate } from 'react-router-dom';
import { useAccess } from '../access/AccessProvider';
import { RefXray } from '../components/RefXray';
import { incidenceById } from '../content';
import { allReferences, skipped } from '../content/references';
import { useT } from '../i18n';
import { AdminTabs } from './Admin';

/** Admin review of the reference radiographs: every proposed image with why it was chosen, then the skipped incidences. */
export function AdminRefs() {
  const tr = useT();
  const { profile } = useAccess();
  if (!profile?.is_admin) return <Navigate to="/" replace />;

  const link = (id: string) => {
    const inc = incidenceById[id];
    return inc ? `/incidences/${inc.part}/${inc.id}` : '/incidences';
  };
  const proposed = allReferences.filter((r) => r.status === 'proposed').length;

  return (
    <>
      <div className="page-head admin-head">
        <div>
          <h1>{tr('admin')}</h1>
          <p>{tr('refsAdminDesc')}</p>
        </div>
      </div>
      <AdminTabs />

      <h2 className="refs-h">
        {tr('refsChosen')} <span className="seg-num">{allReferences.length}</span>
        {proposed > 0 && <span className="ref-badge">{proposed} {tr('refsToApprove')}</span>}
      </h2>
      <div className="refs-grid">
        {allReferences.map((r) => (
          <article key={r.id} className="card refs-item">
            <h3>
              <Link to={link(r.id)}>{tr(r.label)}</Link>
            </h3>
            <RefXray id={r.id} image={r} />
            <p className="refs-why">
              <b>{tr('refsWhy')}</b> {tr(r.verdict)}
            </p>
          </article>
        ))}
      </div>

      <h2 className="refs-h">
        {tr('refsSkipped')} <span className="seg-num">{skipped.length}</span>
      </h2>
      <div className="card refs-skipped">
        <ul>
          {skipped.map((s) => (
            <li key={s.id}>
              <Link to={link(s.id)}>{tr(s.label)}</Link> <span>{tr(s.reason)}</span>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
