import { LockKeyhole, LogOut, ShieldCheck } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { useLang, useT, type UiKey } from '../i18n';
import { useAccess } from './AccessProvider';

/** Professions offered by the earlier sign-up form; still used to label older requests in the dashboard. */
export const PROFESSIONS = [
  { id: 'radiographer', label: 'profTech' },
  { id: 'student', label: 'profStudent' },
  { id: 'radiologist', label: 'profDoctor' },
  { id: 'other', label: 'profOther' }
] as const satisfies readonly { id: string; label: UiKey }[];

/** Maps Supabase auth errors to a translated message. */
function errorKey(e: unknown): UiKey {
  const err = e as { code?: string; message?: string; status?: number; name?: string };
  const code = err?.code ?? '';
  const msg = (err?.message ?? '').toLowerCase();
  if (code === 'invalid_credentials' || msg.includes('invalid login')) return 'errInvalid';
  if (code.includes('rate_limit') || err?.status === 429) return 'errRate';
  if (err?.name === 'AuthRetryableFetchError' || msg.includes('fetch') || !navigator.onLine) return 'errNetwork';
  return 'errGeneric';
}

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="field">
      <span className="field-label">{label}</span>
      {children}
      {hint && <span className="field-hint">{hint}</span>}
    </label>
  );
}

/** Request-access card shown to visitors: a name is all that is asked. */
export function AuthForms() {
  const tr = useT();
  const { lang } = useLang();
  const { requestAccess } = useAccess();
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<UiKey | null>(null);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setErr(null);
    if (name.trim().length < 2) return setErr('errName');
    setBusy(true);
    try {
      await requestAccess(name, lang);
    } catch (x) {
      setErr(errorKey(x));
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="card gate-card">
      <div className="gate-head">
        <div className="status-icon">
          <LockKeyhole />
        </div>
        <h1>{tr('gateTitle')}</h1>
        <p className="muted">{tr('gateIntro')}</p>
      </div>
      <form className="form" onSubmit={submit}>
        <Field label={tr('fullName')} hint={tr('nameHint')}>
          <input
            required
            autoFocus
            autoComplete="name"
            maxLength={120}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </Field>
        {err && (
          <p className="form-error" role="alert">
            {tr(err)}
          </p>
        )}
        <button className="btn primary block" disabled={busy}>
          {tr('sendRequest')}
        </button>
      </form>
    </section>
  );
}

/** Administrator sign-in, reached only by typing the /admin address (no link to it anywhere). */
export function AdminSignIn() {
  const tr = useT();
  const { session, anonymous, profile, signIn, signOut } = useAccess();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<UiKey | null>(null);
  // Signed in with a password, but the account is not an approved administrator.
  const notAdmin = !!session && !anonymous && !!profile && !(profile.is_admin && profile.status === 'approved');

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setErr(null);
    setBusy(true);
    try {
      await signIn(email, password);
    } catch (x) {
      setErr(errorKey(x));
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="card gate-card">
      <div className="gate-head">
        <div className="status-icon">
          <ShieldCheck />
        </div>
        <h1>{tr('admin')}</h1>
      </div>
      {notAdmin ? (
        <div className="form">
          <p className="form-error" role="alert">
            {tr('errNotAdmin')}
          </p>
          <button className="btn block" onClick={() => void signOut()}>
            <LogOut size={16} />
            {tr('signOut')}
          </button>
        </div>
      ) : (
        <form className="form" onSubmit={submit}>
          <Field label={tr('email')}>
            <input
              required
              type="email"
              autoComplete="username"
              inputMode="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </Field>
          <Field label={tr('password')}>
            <input
              required
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </Field>
          {err && (
            <p className="form-error" role="alert">
              {tr(err)}
            </p>
          )}
          <button className="btn primary block" disabled={busy}>
            {tr('signIn')}
          </button>
        </form>
      )}
    </section>
  );
}
