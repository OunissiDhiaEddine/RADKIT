import { CircleSlash, Clock, LogOut, RefreshCw, RotateCcw, ShieldAlert, WifiOff } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { Credit, LangSwitch, ThemeButton } from '../components/Chrome';
import { Logo } from '../components/Logo';
import { useT, type UiKey } from '../i18n';
import { useAccess } from './AccessProvider';
import { AdminSignIn, AuthForms } from './AuthForms';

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
      <Credit />
    </div>
  );
}

/** Full-screen splash, also shown while the protected part of the app loads. */
export function Splash() {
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
  showRetry,
  allowNewRequest
}: {
  icon: ReactNode;
  title: UiKey;
  text: UiKey;
  tone: 'wait' | 'stop' | 'neutral';
  showRetry?: boolean;
  /** Lets a declined co-worker send a fresh request. */
  allowNewRequest?: boolean;
}) {
  const tr = useT();
  const { profile, session, anonymous, refresh, signOut, stale } = useAccess();
  const [busy, setBusy] = useState(false);
  const who = anonymous ? profile?.full_name : profile?.email || session?.user.email;
  return (
    <section className={`card gate-card status ${tone}`} aria-live="polite">
      <div className="status-icon">{icon}</div>
      <h1>{tr(title)}</h1>
      <p className="muted">{tr(text)}</p>
      {who && (
        <p className="gate-who">
          {tr(anonymous ? 'requestedAs' : 'signedInAs')} <b>{who}</b>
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
        {anonymous ? (
          allowNewRequest && (
            <button className="btn" onClick={() => void signOut()}>
              <RotateCcw size={16} />
              {tr('newRequest')}
            </button>
          )
        ) : (
          <button className="btn" onClick={() => void signOut()}>
            <LogOut size={16} />
            {tr('signOut')}
          </button>
        )}
      </div>
    </section>
  );
}

/** Lets the app through only for approved users; everyone else sees the request-access flow. */
export function Gate({ children }: { children: ReactNode }) {
  const tr = useT();
  const { phase, profile } = useAccess();
  const { pathname } = useLocation();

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

  // The administrator signs in from the /admin address, which nothing in the app links to.
  const isAdmin = profile?.is_admin && profile.status === 'approved';
  if (pathname.startsWith('/admin') && !isAdmin)
    return (
      <GateShell>
        <AdminSignIn />
      </GateShell>
    );

  if (phase === 'signed-out')
    return (
      <GateShell>
        <AuthForms />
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
        <StatusCard icon={<CircleSlash />} title="rejectedTitle" text="rejectedText" tone="stop" allowNewRequest />
      ) : (
        <StatusCard icon={<ShieldAlert />} title="revokedTitle" text="revokedText" tone="stop" showRetry />
      )}
    </GateShell>
  );
}
