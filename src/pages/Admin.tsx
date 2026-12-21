import { Ban, Check, RefreshCw, RotateCcw, Search, ShieldCheck, Trash2, X } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Navigate, NavLink } from 'react-router-dom';
import { useAccess, type AccessStatus, type Profile } from '../access/AccessProvider';
import { PROFESSIONS } from '../access/AuthForms';
import { useLang, useT, type UiKey } from '../i18n';
import { supabase } from '../lib/supabase';

type Filter = AccessStatus | 'all';

const FILTERS: { id: Filter; label: UiKey }[] = [
  { id: 'pending', label: 'stPending' },
  { id: 'approved', label: 'stApproved' },
  { id: 'rejected', label: 'stRejected' },
  { id: 'revoked', label: 'stRevoked' },
  { id: 'all', label: 'stAll' }
];

const STATUS_LABEL: Record<AccessStatus, UiKey> = {
  pending: 'stPendingOne',
  approved: 'stApprovedOne',
  rejected: 'stRejectedOne',
  revoked: 'stRevokedOne'
};

/** Users / Suggestions switch at the top of the admin dashboard. */
export function AdminTabs() {
  const tr = useT();
  const [pending, fresh] = useAdminCounts();
  return (
    <nav className="seg admin-tabs" aria-label={tr('admin')}>
      <NavLink to="/admin" end>
        {tr('adminUsers')}
        {pending > 0 && <span className="seg-count">{pending}</span>}
      </NavLink>
      <NavLink to="/admin/suggestions">
        {tr('suggestions')}
        {fresh > 0 && <span className="seg-count">{fresh}</span>}
      </NavLink>
      <NavLink to="/admin/refs">{tr('refsTab')}</NavLink>
    </nav>
  );
}

/** Pending access requests + new suggestions, for the badge in the navigation. Admins only. */
export function usePendingCount() {
  const [pending, fresh] = useAdminCounts();
  return pending + fresh;
}

function useAdminCounts(): [number, number] {
  const { profile } = useAccess();
  const [n, setN] = useState(0);
  const [fresh, setFresh] = useState(0);
  const isAdmin = !!profile?.is_admin && profile.status === 'approved';
  useEffect(() => {
    if (!isAdmin || !supabase) return;
    let alive = true;
    const load = async () => {
      const { count } = await supabase!
        .from('profiles')
        .select('id', { count: 'exact', head: true })
        .eq('status', 'pending');
      if (alive && typeof count === 'number') setN(count);
      const sg = await supabase!.from('suggestions').select('id', { count: 'exact', head: true }).eq('status', 'new');
      if (alive && typeof sg.count === 'number') setFresh(sg.count);
    };
    void load();
    const id = setInterval(load, 60_000);
    window.addEventListener('radkit:admin-change', load);
    return () => {
      alive = false;
      clearInterval(id);
      window.removeEventListener('radkit:admin-change', load);
    };
  }, [isAdmin]);
  return isAdmin ? [n, fresh] : [0, 0];
}

function useDate() {
  const { lang } = useLang();
  return useMemo(() => {
    const f = new Intl.DateTimeFormat(lang === 'fr' ? 'fr-FR' : 'en-GB', { dateStyle: 'medium', timeStyle: 'short' });
    return (iso: string | null) => (iso ? f.format(new Date(iso)) : null);
  }, [lang]);
}

function UserCard({
  u,
  self,
  busy,
  act
}: {
  u: Profile;
  self: boolean;
  busy: boolean;
  act: (u: Profile, action: AccessStatus | 'delete') => void;
}) {
  const tr = useT();
  const date = useDate();
  const prof = PROFESSIONS.find((p) => p.id === u.profession);
  const name = u.full_name || u.email || '?';
  return (
    <article className={`card user-card st-${u.status}`}>
      <div className="user-main">
        <div className="avatar" aria-hidden="true">
          {(name.match(/\p{L}/gu) ?? ['?']).slice(0, 1).join('').toUpperCase()}
        </div>
        <div className="user-id">
          <h3>
            {name}
            {u.is_admin && (
              <span className="chip accent">
                <ShieldCheck size={12} />
                {tr('adminBadge')}
              </span>
            )}
            {self && <span className="chip">{tr('you')}</span>}
          </h3>
          {u.email && (
            <a href={`mailto:${u.email}`} className="user-mail">
              {u.email}
            </a>
          )}
          <p className="user-meta">
            {[prof ? tr(prof.label) : u.profession, u.establishment].filter(Boolean).join(' · ')}
          </p>
        </div>
        <span className={`status-pill ${u.status}`}>{tr(STATUS_LABEL[u.status])}</span>
      </div>
      {u.message && <blockquote className="user-msg">{u.message}</blockquote>}
      <dl className="user-dates">
        <div>
          <dt>{tr('requested')}</dt>
          <dd>{date(u.requested_at)}</dd>
        </div>
        {u.decided_at && (
          <div>
            <dt>{tr('decided')}</dt>
            <dd>{date(u.decided_at)}</dd>
          </div>
        )}
        {u.status === 'approved' && (
          <div>
            <dt>{tr('lastSeen')}</dt>
            <dd>{date(u.last_seen_at) ?? tr('never')}</dd>
          </div>
        )}
      </dl>
      {!self && (
        <div className="user-actions">
          {u.status === 'pending' && (
            <>
              <button className="btn primary" disabled={busy} onClick={() => act(u, 'approved')}>
                <Check size={16} />
                {tr('approve')}
              </button>
              <button className="btn" disabled={busy} onClick={() => act(u, 'rejected')}>
                <X size={16} />
                {tr('reject')}
              </button>
            </>
          )}
          {u.status === 'approved' && (
            <button className="btn danger-outline" disabled={busy} onClick={() => act(u, 'revoked')}>
              <Ban size={16} />
              {tr('revoke')}
            </button>
          )}
          {(u.status === 'rejected' || u.status === 'revoked') && (
            <button className="btn" disabled={busy} onClick={() => act(u, 'approved')}>
              {u.status === 'revoked' ? <RotateCcw size={16} /> : <Check size={16} />}
              {u.status === 'revoked' ? tr('restore') : tr('approve')}
            </button>
          )}
          {u.status !== 'approved' && (
            <button className="btn ghost danger" disabled={busy} onClick={() => act(u, 'delete')}>
              <Trash2 size={16} />
              {tr('remove')}
            </button>
          )}
        </div>
      )}
    </article>
  );
}

export function Admin() {
  const tr = useT();
  const { profile } = useAccess();
  const [users, setUsers] = useState<Profile[] | null>(null);
  const [filter, setFilter] = useState<Filter>('pending');
  const [q, setQ] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [err, setErr] = useState<UiKey | null>(null);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    if (!supabase) return;
    setLoading(true);
    const { data, error } = await supabase.from('profiles').select('*').order('requested_at', { ascending: false });
    setLoading(false);
    if (error) return setErr('errNetwork');
    setErr(null);
    setUsers(data as Profile[]);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const counts = useMemo(() => {
    const c: Record<Filter, number> = { pending: 0, approved: 0, rejected: 0, revoked: 0, all: 0 };
    users?.forEach((u) => {
      c[u.status]++;
      c.all++;
    });
    return c;
  }, [users]);

  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return (users ?? []).filter(
      (u) =>
        (filter === 'all' || u.status === filter) &&
        (!needle || [u.full_name, u.email, u.establishment, u.message].some((s) => s.toLowerCase().includes(needle)))
    );
  }, [users, filter, q]);

  if (!profile?.is_admin) return <Navigate to="/" replace />;

  const act = async (u: Profile, action: AccessStatus | 'delete') => {
    if (!supabase) return;
    const name = u.full_name || u.email;
    if (action === 'revoked' && !confirm(tr('confirmRevoke').replace('{name}', name))) return;
    if (action === 'delete' && !confirm(tr('confirmDelete').replace('{name}', name))) return;
    setBusyId(u.id);
    setErr(null);
    const { data, error } =
      action === 'delete'
        ? await supabase.rpc('delete_account', { target: u.id })
        : await supabase.rpc('set_access_status', { target: u.id, new_status: action });
    setBusyId(null);
    if (error) return setErr(error.message?.includes('fetch') ? 'errNetwork' : 'errGeneric');
    setUsers((list) =>
      action === 'delete'
        ? (list ?? []).filter((x) => x.id !== u.id)
        : (list ?? []).map((x) => (x.id === u.id ? (data as Profile) : x))
    );
    window.dispatchEvent(new Event('radkit:admin-change'));
  };

  return (
    <>
      <div className="page-head admin-head">
        <div>
          <h1>{tr('admin')}</h1>
          <p>{tr('adminDesc')}</p>
        </div>
        <button className="btn" onClick={() => void load()} disabled={loading}>
          <RefreshCw size={16} className={loading ? 'spin' : undefined} />
          {tr('refresh')}
        </button>
      </div>

      <AdminTabs />

      <div className="admin-stats">
        {FILTERS.slice(0, 4).map((f) => (
          <button
            key={f.id}
            className={`card stat-tile ${f.id}`}
            aria-pressed={filter === f.id}
            onClick={() => setFilter(f.id)}
          >
            <b>{users ? counts[f.id] : '–'}</b>
            <span>{tr(f.label)}</span>
          </button>
        ))}
      </div>

      <div className="admin-tools">
        <div className="search">
          <Search />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={tr('searchUsers')}
            aria-label={tr('searchUsers')}
          />
        </div>
        <div className="seg" role="group" aria-label={tr('admin')}>
          {FILTERS.map((f) => (
            <button key={f.id} aria-pressed={filter === f.id} onClick={() => setFilter(f.id)}>
              {tr(f.label)}
              {f.id === 'pending' && counts.pending > 0 && <span className="seg-count">{counts.pending}</span>}
            </button>
          ))}
        </div>
      </div>

      {err && (
        <p className="form-error" role="alert">
          {tr(err)}
        </p>
      )}

      {users && shown.length === 0 && <div className="card empty">{tr('noUsers')}</div>}
      <div className="user-list">
        {shown.map((u) => (
          <UserCard key={u.id} u={u} self={u.id === profile.id} busy={busyId === u.id} act={act} />
        ))}
      </div>
    </>
  );
}
