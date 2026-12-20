import { RefreshCw, WifiOff } from 'lucide-react';
import { Component, lazy, Suspense, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { Gate, GateShell, Splash } from './access/Gate';
import { ensureUnlocked } from './access/unlock';
import { useT } from './i18n';
import { Licence } from './pages/Licence';

// Everything behind the gate is a separate download that the server only hands to approved users.
const Protected = lazy(() => ensureUnlocked().then(() => import('./Protected')));

function LoadFailed() {
  const tr = useT();
  return (
    <GateShell>
      <section className="card gate-card status neutral" aria-live="polite">
        <div className="status-icon">
          <WifiOff />
        </div>
        <h1>{tr('loadFailedTitle')}</h1>
        <p className="muted">{tr('loadFailedText')}</p>
        <div className="gate-actions">
          <button className="btn primary" onClick={() => location.reload()}>
            <RefreshCw size={16} />
            {tr('reloadApp')}
          </button>
        </div>
      </section>
    </GateShell>
  );
}

class LoadBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? <LoadFailed /> : this.props.children;
  }
}

export function App() {
  // The licence and credits are public: shown to everyone, signed in or not.
  if (useLocation().pathname === '/licence')
    return (
      <GateShell>
        <Licence />
      </GateShell>
    );
  return (
    <Gate>
      <LoadBoundary>
        <Suspense
          fallback={
            <GateShell>
              <Splash />
            </GateShell>
          }
        >
          <Protected />
        </Suspense>
      </LoadBoundary>
    </Gate>
  );
}
