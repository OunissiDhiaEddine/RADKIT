import { ChevronRight, Search, X } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { useT } from '../i18n';
import { ContrastChip, TdmPage } from './parts';
import { ctRegions, protocols } from './protocols';
import { searchProtocols } from './search';
import { x } from './text';
import type { CtProtocol } from './types';

function ProtocolRow({ p }: { p: CtProtocol }) {
  const tr = useT();
  const n = p.phases.length;
  return (
    <Link to={`/tdm/protocols/${p.id}`} className="inc-row tdm-row">
      <div className="t">
        <b>{tr(p.name)}</b>
        <span>
          {n} {tr(n > 1 ? x.phaseMany : x.phaseOne)} · {tr(p.indications[0])}
        </span>
      </div>
      <ContrastChip contrast={p.contrast} />
      <ChevronRight className="go" />
    </Link>
  );
}

export function ProtocolList() {
  const tr = useT();
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const region = params.get('r') ?? '';
  const set = (next: { q?: string; r?: string }) => setParams(Object.fromEntries(Object.entries(next).filter(([, v]) => v)) as Record<string, string>, { replace: true });
  const found = q.trim() ? searchProtocols(q) : [];
  const shown = ctRegions.filter((r) => !region || r.id === region);
  return (
    <TdmPage intro={x.intro}>
      <div className="search">
        <Search />
        <input type="search" value={q} placeholder={tr(x.search)} aria-label={tr(x.finder)} enterKeyHint="search" onChange={(e) => set({ q: e.target.value })} />
        {q && (
          <button className="clear" aria-label={tr(x.clear)} onClick={() => set({})}>
            <X size={18} />
          </button>
        )}
      </div>
      {q.trim() ? (
        found.length ? (
          <div className="card">
            {found.map((p) => (
              <ProtocolRow key={p.id} p={p} />
            ))}
          </div>
        ) : (
          <div className="card empty">{tr(x.noResult)}</div>
        )
      ) : (
        <>
          <div className="tdm-filter" role="group" aria-label={tr('bodyPart')}>
            <button aria-pressed={!region} onClick={() => set({})}>
              {tr('stAll')}
            </button>
            {ctRegions.map((r) => (
              <button key={r.id} aria-pressed={region === r.id} onClick={() => set({ r: region === r.id ? '' : r.id })}>
                {tr(r.name)}
              </button>
            ))}
          </div>
          {shown.map((r) => (
            <section key={r.id}>
              <h2 className="section-title">{tr(r.name)}</h2>
              <div className="card">
                {protocols
                  .filter((p) => p.region === r.id)
                  .map((p) => (
                    <ProtocolRow key={p.id} p={p} />
                  ))}
              </div>
            </section>
          ))}
        </>
      )}
      <p className="note">{tr(x.noKv)}</p>
    </TdmPage>
  );
}
