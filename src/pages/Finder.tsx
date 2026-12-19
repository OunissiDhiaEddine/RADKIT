import { Search, X } from 'lucide-react';
import { Suspense, lazy, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { incidencesByPart, parts, regions } from '../content';
import { useT } from '../i18n';
import { searchIncidences } from '../lib/search';
import { IncRow } from './Home';

const BodyPicker = lazy(() => import('../three/BodyPicker'));

export function SearchBox({ value, onChange, autoFocus }: { value: string; onChange: (v: string) => void; autoFocus?: boolean }) {
  const tr = useT();
  return (
    <div className="search">
      <Search />
      <input
        type="search"
        value={value}
        placeholder={tr('search')}
        aria-label={tr('search')}
        onChange={(e) => onChange(e.target.value)}
        autoFocus={autoFocus}
        enterKeyHint="search"
      />
      {value && (
        <button className="clear" aria-label={tr('close')} onClick={() => onChange('')}>
          <X size={18} />
        </button>
      )}
    </div>
  );
}

export function Finder() {
  const tr = useT();
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const results = useMemo(() => searchIncidences(q), [q]);
  const setQ = (v: string) => setParams(v ? { q: v } : {}, { replace: true });
  return (
    <>
      <div className="page-head">
        <h1>{tr('finder')}</h1>
        <p>{tr('finderDesc')}</p>
      </div>
      <SearchBox value={q} onChange={setQ} />
      {q ? (
        results.length ? (
          <div className="card">
            {results.map((r) => (
              <IncRow key={r.id} id={r.id} />
            ))}
          </div>
        ) : (
          <div className="card empty">{tr('noResult')}</div>
        )
      ) : (
        <div className="finder">
          <Suspense fallback={<div className="picker" />}>
            <BodyPicker />
          </Suspense>
          <div>
            <h2 className="section-title">{tr('allParts')}</h2>
            {regions.map((r) => (
              <section key={r.id} className="region">
                <h2>{tr(r.name)}</h2>
                <div className="parts">
                  {parts
                    .filter((p) => p.region === r.id)
                    .map((p) => {
                      const n = incidencesByPart(p.id).length;
                      return (
                        <Link key={p.id} to={`/incidences/${p.id}`} className="part-btn">
                          <span>{tr(p.name)}</span>
                          <span className="n">{n}</span>
                        </Link>
                      );
                    })}
                </div>
              </section>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
