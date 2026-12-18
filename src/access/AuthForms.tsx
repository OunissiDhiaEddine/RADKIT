import { CheckCircle2, KeyRound, LockKeyhole } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { useLang, useT, type UiKey } from '../i18n';
import { useAccess } from './AccessProvider';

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
  if (code === 'user_already_exists' || code === 'email_exists' || msg.includes('already registered'))
    return 'errExists';
  if (code === 'weak_password' || msg.includes('password should')) return 'errWeak';
  if (code === 'email_not_confirmed' || msg.includes('not confirmed')) return 'errUnconfirmed';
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

function RequestForm({ onDone }: { onDone: (email: string, needsConfirmation: boolean) => void }) {
  const tr = useT();
  const { lang } = useLang();
  const { signUp } = useAccess();
  const [f, setF] = useState({
    full_name: '',
    email: '',
    password: '',
    profession: '',
    establishment: '',
    message: ''
  });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<UiKey | null>(null);
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value });

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setErr(null);
    if (f.password.length < 8) return setErr('errWeak');
    setBusy(true);
    try {
      const r = await signUp({ ...f, lang });
      onDone(f.email, r.needsConfirmation);
    } catch (x) {
      setErr(errorKey(x));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="form" onSubmit={submit}>
      <Field label={tr('fullName')}>
        <input required autoComplete="name" maxLength={120} value={f.full_name} onChange={set('full_name')} />
      </Field>
      <Field label={tr('email')}>
        <input required type="email" autoComplete="email" inputMode="email" value={f.email} onChange={set('email')} />
      </Field>
      <Field label={tr('password')} hint={tr('passwordHint')}>
        <input
          required
          type="password"
          autoComplete="new-password"
          minLength={8}
          value={f.password}
          onChange={set('password')}
        />
      </Field>
      <div className="form-row">
        <Field label={tr('profession')}>
          <select required value={f.profession} onChange={set('profession')}>
            <option value="" disabled>
              —
            </option>
            {PROFESSIONS.map((p) => (
              <option key={p.id} value={p.id}>
                {tr(p.label)}
              </option>
            ))}
          </select>
        </Field>
        <Field label={tr('establishment')}>
          <input
            required
            maxLength={160}
            autoComplete="organization"
            value={f.establishment}
            onChange={set('establishment')}
          />
        </Field>
      </div>
      <Field label={tr('messageOpt')}>
        <textarea rows={3} maxLength={600} placeholder={tr('messagePh')} value={f.message} onChange={set('message')} />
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
  );
}

function SignInForm({ initialEmail }: { initialEmail: string }) {
  const tr = useT();
  const { signIn, sendReset } = useAccess();
  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState('');
  const [mode, setMode] = useState<'signin' | 'reset' | 'reset-sent'>('signin');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<UiKey | null>(null);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setErr(null);
    setBusy(true);
    try {
      if (mode === 'signin') await signIn(email, password);
      else {
        await sendReset(email);
        setMode('reset-sent');
      }
    } catch (x) {
      setErr(errorKey(x));
    } finally {
      setBusy(false);
    }
  };

  if (mode === 'reset-sent')
    return (
      <div className="form">
        <p className="form-ok" role="status">
          <CheckCircle2 size={18} />
          {tr('resetSent')}
        </p>
        <button className="btn block" onClick={() => setMode('signin')}>
          {tr('back')}
        </button>
      </div>
    );

  return (
    <form className="form" onSubmit={submit}>
      <Field label={tr('email')}>
        <input
          required
          type="email"
          autoComplete="email"
          inputMode="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </Field>
      {mode === 'signin' && (
        <Field label={tr('password')}>
          <input
            required
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </Field>
      )}
      {err && (
        <p className="form-error" role="alert">
          {tr(err)}
        </p>
      )}
      <button className="btn primary block" disabled={busy}>
        {mode === 'signin' ? tr('signIn') : tr('sendReset')}
      </button>
      <button
        type="button"
        className="link-btn"
        onClick={() => {
          setErr(null);
          setMode(mode === 'signin' ? 'reset' : 'signin');
        }}
      >
        {mode === 'signin' ? tr('forgot') : tr('cancel')}
      </button>
    </form>
  );
}

/** Request-access / sign-in card shown to signed-out visitors. */
export function AuthForms() {
  const tr = useT();
  const [tab, setTab] = useState<'request' | 'signin'>('request');
  const [email, setEmail] = useState('');
  const [notice, setNotice] = useState<UiKey | null>(null);
  return (
    <section className="card gate-card">
      <div className="gate-head">
        <div className="status-icon">
          <LockKeyhole />
        </div>
        <h1>{tr('gateTitle')}</h1>
        <p className="muted">{tr('gateIntro')}</p>
      </div>
      <div className="seg wide" role="tablist" aria-label={tr('gateTitle')}>
        <button
          role="tab"
          aria-selected={tab === 'request'}
          aria-pressed={tab === 'request'}
          onClick={() => setTab('request')}
        >
          {tr('tabRequest')}
        </button>
        <button
          role="tab"
          aria-selected={tab === 'signin'}
          aria-pressed={tab === 'signin'}
          onClick={() => setTab('signin')}
        >
          {tr('tabSignIn')}
        </button>
      </div>
      {notice && (
        <p className="form-ok" role="status">
          <CheckCircle2 size={18} />
          {tr(notice)}
        </p>
      )}
      {tab === 'request' ? (
        <RequestForm
          onDone={(mail, needsConfirmation) => {
            // Without email confirmation the user is signed in right away and sees the pending screen.
            if (needsConfirmation) {
              setEmail(mail);
              setNotice('confirmEmail');
              setTab('signin');
            }
          }}
        />
      ) : (
        <SignInForm key={email} initialEmail={email} />
      )}
    </section>
  );
}

/** Shown after following a password-reset link. */
export function NewPasswordForm() {
  const tr = useT();
  const { updatePassword, signOut } = useAccess();
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<UiKey | null>(null);
  return (
    <section className="card gate-card">
      <div className="gate-head">
        <div className="status-icon">
          <KeyRound />
        </div>
        <h1>{tr('resetTitle')}</h1>
      </div>
      <form
        className="form"
        onSubmit={async (e) => {
          e.preventDefault();
          setErr(null);
          if (password.length < 8) return setErr('errWeak');
          setBusy(true);
          try {
            await updatePassword(password);
          } catch (x) {
            setErr(errorKey(x));
          } finally {
            setBusy(false);
          }
        }}
      >
        <Field label={tr('newPassword')} hint={tr('passwordHint')}>
          <input
            required
            type="password"
            autoComplete="new-password"
            minLength={8}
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
          {tr('save')}
        </button>
        <button type="button" className="link-btn" onClick={() => void signOut()}>
          {tr('cancel')}
        </button>
      </form>
    </section>
  );
}
