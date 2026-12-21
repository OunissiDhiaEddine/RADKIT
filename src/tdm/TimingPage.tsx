import { HeartPulse } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useT } from '../i18n';
import { Sources, TdmPage, unique } from './parts';
import { protocols } from './protocols';
import { x } from './text';
import { timingRows } from './timing';
import { useHashScroll } from './useHashScroll';

export function TimingPage() {
  const tr = useT();
  useHashScroll();
  return (
    <TdmPage intro={x.timingIntro}>
      <p className="note tdm-heart">
        <HeartPulse />
        <span>{tr(x.timingNote)}</span>
      </p>
      <ol className="tdm-times">
        {timingRows.map((r) => {
          const used = protocols.filter((p) => p.timing?.includes(r.id));
          return (
            <li key={r.id} id={r.id} className="card">
              <div className="when">{tr(r.when)}</div>
              <div className="what">
                <h2>{tr(r.name)}</h2>
                <p>{tr(r.shows)}</p>
                <p className="muted">{tr(r.how)}</p>
                {used.length > 0 && (
                  <div className="used">
                    <span>{tr(x.usedIn)}</span>
                    {used.map((p) => (
                      <Link key={p.id} to={`/tdm/protocols/${p.id}`} className="chip">
                        {tr(p.name)}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </li>
          );
        })}
      </ol>
      <Sources ids={unique(timingRows.flatMap((r) => r.sources))} />
    </TdmPage>
  );
}
