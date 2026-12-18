import { CircleSlash, Clock, LogOut, RefreshCw, ShieldAlert, WifiOff } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { LangSwitch, ThemeButton } from '../components/Layout';
import { Logo } from '../components/Logo';
import { useT, type UiKey } from '../i18n';
import { useAccess } from './AccessProvider';
import { AuthForms, NewPasswordForm } from './AuthForms';

/** Minimal shell for the screens shown before access is granted. */
export function GateShell({ children }: { children: ReactNode }) {
  return (
    <div className="gate">
      <header className="gate-top">
        <span className="brand">
          <Logo />
          RADKIT
        </span>
        <div className="spacer" />
        <LangSwitch />
        <ThemeButton />
      </header>
      <div className="gate-body">{children}</div>
    </div>
  );
}

function Splash() {
  return (
    <div className="gate-splash" aria-busy="true">
      <Logo size={56} />
    </div>
  );
}

function StatusCard({
  icon,
  title,
  text,
  tone,
  showRetry
}: {
  icon: ReactNode;
  title: UiKey;
  text: UiKey;
  tone: 'wait' | 'stop' | 'neutral';
  showRetry?: boolean;
}) {
  const tr = useT();
  const { profile, session, refresh, signOut, stale } = useAccess();
  const [busy, setBusy] = useState(false);
  return (
    <section className={`card gate-card status ${tone}`} aria-live="polite">
      <div className="status-icon">{icon}</div>
      <h1>{tr(title)}</h1>
      <p className="muted">{tr(text)}</p>
      {(profile?.email || session?.user.email) && (
        <p className="gate-who">
          {tr('signedInAs')} <b>{profile?.email || session?.user.email}</b>
        </p>
      )}
      {stale && profile && <p className="gate-note">{tr('offlineCached')}</p>}
      <div className="gate-actions">
        {showRetry && (
          <button
            className="btn primary"
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              await refresh();
              setBusy(false);
            }}
          >
            <RefreshCw size={16} className={busy ? 'spin' : undefined} />
            {tr('checkAgain')}
          </button>
        )}
        <button className="btn" onClick={() => void signOut()}>
          <LogOut size={16} />
          {tr('signOut')}
        </button>
      </div>
    </section>
  );
}

/** Lets the app through only for approved users; everyone else sees the request-access flow. */
export function Gate({ children }: { children: ReactNode }) {
  const tr = useT();
  const { phase, profile } = useAccess();

  if (phase === 'loading')
    return (
      <GateShell>
        <Splash />
      </GateShell>
    );

  if (phase === 'unconfigured')
    return (
      <GateShell>
        <section className="card gate-card status stop">
          <div className="status-icon">
            <ShieldAlert />
          </div>
          <h1>{tr('unconfiguredTitle')}</h1>
          <p className="muted">{tr('unconfiguredText')}</p>
        </section>
      </GateShell>
    );

  if (phase === 'signed-out')
    return (
      <GateShell>
        <AuthForms />
      </GateShell>
    );

  if (phase === 'recovery')
    return (
      <GateShell>
        <NewPasswordForm />
      </GateShell>
    );

  if (profile?.status === 'approved') return <>{children}</>;

  return (
    <GateShell>
      {!profile ? (
        <StatusCard icon={<WifiOff />} title="unreachableTitle" text="unreachableText" tone="neutral" showRetry />
      ) : profile.status === 'pending' ? (
        <StatusCard icon={<Clock />} title="pendingTitle" text="pendingText" tone="wait" showRetry />
      ) : profile.status === 'rejected' ? (
        <StatusCard icon={<CircleSlash />} title="rejectedTitle" text="rejectedText" tone="stop" />
      ) : (
        <StatusCard icon={<ShieldAlert />} title="revokedTitle" text="revokedText" tone="stop" showRetry />
      )}
    </GateShell>
  );
}
