import { Check, Eye, RefreshCw, RotateCcw, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAccess } from '../access/AccessProvider';
import { incidenceById } from '../content';
import { useT, type UiKey } from '../i18n';
import { supabase } from '../lib/supabase';
import { AdminTabs } from './Admin';
import { CATEGORIES, SG_STATUS, useDateTime, type Suggestion, type SuggestionStatus } from './Suggestions';

type Filter = SuggestionStatus | 'all';
const FILTERS: { id: Filter; label: UiKey }[] = [
  { id: 'new', label: 'sgNew' },
  { id: 'read', label: 'sgRead' },
  { id: 'done', label: 'sgDone' },
  { id: 'all', label: 'stAll' }
];

/** Admin view of the suggestion box. */
export function AdminSuggestions() {
  const tr = useT();
  const date = useDateTime();
  const { profile } = useAccess();
  const [list, setList] = useState<Suggestion[] | null>(null);
  const [filter, setFilter] = useState<Filter>('new');
  const [busyId, setBusyId] = useState<number | null>(null);
  const [err, setErr] = useState<UiKey | null>(null);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    if (!supabase) return;
    setLoading(true);
    const { data, error } = await supabase.from('suggestions').select('*').order('created_at', { ascending: false }).limit(500);
    setLoading(false);
    if (error) return setErr('errNetwork');
    setErr(null);
    setList(data as Suggestion[]);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const counts = useMemo(() => {
    const c: Record<Filter, number> = { new: 0, read: 0, done: 0, all: 0 };
    list?.forEach((s) => {
      c[s.status]++;
      c.all++;
    });
    return c;
  }, [list]);

  if (!profile?.is_admin) return <Navigate to="/" replace />;

  const shown = (list ?? []).filter((s) => filter === 'all' || s.status === filter);

  const act = async (s: Suggestion, action: SuggestionStatus | 'delete') => {
    if (!supabase) return;
    if (action === 'delete' && !confirm(tr('sgConfirmDelete'))) return;
    setBusyId(s.id);
    setErr(null);
    const { data, error } =
      action === 'delete'
        ? await supabase.rpc('delete_suggestion', { target: s.id })
        : await supabase.rpc('set_suggestion_status', { target: s.id, new_status: action });
    setBusyId(null);
    if (error) return setErr(error.message?.includes('fetch') ? 'errNetwork' : 'errGeneric');
    setList((l) => (action === 'delete' ? (l ?? []).filter((x) => x.id !== s.id) : (l ?? []).map((x) => (x.id === s.id ? (data as Suggestion) : x))));
    window.dispatchEvent(new Event('radkit:admin-change'));
  };

  return (
    <>
      <div className="page-head admin-head">
        <div>
          <h1>{tr('admin')}</h1>
          <p>{tr('sgAdminDesc')}</p>
        </div>
        <button className="btn" onClick={() => void load()} disabled={loading}>
          <RefreshCw size={16} className={loading ? 'spin' : undefined} />
          {tr('refresh')}
        </button>
      </div>
      <AdminTabs />

      <div className="admin-tools">
        <div className="seg" role="group" aria-label={tr('suggestions')}>
          {FILTERS.map((f) => (
            <button key={f.id} aria-pressed={filter === f.id} onClick={() => setFilter(f.id)}>
              {tr(f.label)}
              {list && <span className={f.id === 'new' && counts.new > 0 ? 'seg-count' : 'seg-num'}>{counts[f.id]}</span>}
            </button>
          ))}
        </div>
      </div>

      {err && (
        <p className="form-error" role="alert">
          {tr(err)}
        </p>
      )}
      {list && shown.length === 0 && <div className="card empty">{tr('sgNone')}</div>}

      <div className="user-list">
        {shown.map((s) => {
          const cat = CATEGORIES.find((c) => c.id === s.category);
          const inc = s.incidence_id ? incidenceById[s.incidence_id] : undefined;
          const busy = busyId === s.id;
          return (
            <article key={s.id} className={`card sg-item sg-admin st-${s.status}`}>
              <div className="sg-meta">
                <span className="chip">
                  {cat?.icon}
                  {tr(cat?.label ?? 'sgOther')}
                </span>
                <b>{s.author_name || '?'}</b>
                <span className="sg-date">{date(s.created_at)}</span>
                <span className={`status-pill sg-${s.status}`}>{tr(SG_STATUS[s.status])}</span>
              </div>
              {inc && (
                <p className="sg-about">
                  {tr('sgAbout')} <Link to={`/incidences/${inc.part}/${inc.id}`}>{tr(inc.name)}</Link>
                </p>
              )}
              <p className="sg-body">{s.body}</p>
              <div className="user-actions">
                {s.status === 'new' && (
                  <button className="btn" disabled={busy} onClick={() => void act(s, 'read')}>
                    <Eye size={16} />
                    {tr('sgMarkRead')}
                  </button>
                )}
                {s.status !== 'done' && (
                  <button className="btn primary" disabled={busy} onClick={() => void act(s, 'done')}>
                    <Check size={16} />
                    {tr('sgMarkDone')}
                  </button>
                )}
                {s.status !== 'new' && (
                  <button className="btn" disabled={busy} onClick={() => void act(s, 'new')}>
                    <RotateCcw size={16} />
                    {tr('sgMarkNew')}
                  </button>
                )}
                <button className="btn ghost danger" disabled={busy} onClick={() => void act(s, 'delete')}>
                  <Trash2 size={16} />
                  {tr('remove')}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}
