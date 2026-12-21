import { Camera, House, PenLine, ScanSearch, Settings, ShieldCheck, Torus } from 'lucide-react';
import { useEffect, type ReactNode } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import { useT } from '../i18n';
import { applyTheme, getThemePref } from '../lib/store';
import { useAccess } from '../access/AccessProvider';
import { usePendingCount } from '../pages/Admin';
import { Credit, LangSwitch, ThemeButton } from './Chrome';
import { Logo } from './Logo';
import { UpdatePrompt } from './UpdatePrompt';

export function Layout({ children }: { children: ReactNode }) {
  const tr = useT();
  const { pathname } = useLocation();
  const { profile } = useAccess();
  const pending = usePendingCount();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  useEffect(() => {
    applyTheme(getThemePref());
    const mq = matchMedia('(prefers-color-scheme: dark)');
    const on = () => getThemePref() === 'system' && applyTheme('system');
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  const nav = [
    { to: '/', end: true, icon: <House />, label: tr('home') },
    { to: '/incidences', icon: <ScanSearch />, label: tr('incidences') },
    { to: '/tdm', icon: <Torus />, label: tr('tdm'), beta: true },
    { to: '/camera', icon: <Camera />, label: tr('camera'), beta: true },
    { to: '/handwriting', icon: <PenLine />, label: tr('handwriting'), beta: true }
  ];
  return (
    <div className="app">
      <header className="topbar">
        <div className="topbar-inner">
          <Link to="/" className="brand" aria-label="RADKIT">
            <Logo />
            RADKIT
          </Link>
          <nav className="topnav" aria-label="Main">
            {nav.map((n) => (
              <NavLink key={n.to} to={n.to} end={n.end}>
                <span>
                  {n.label.split(' ')[0]}
                  <span className="rest"> {n.label.split(' ').slice(1).join(' ')}</span>
                </span>
                {n.beta && <span className="chip beta">β</span>}
              </NavLink>
            ))}
          </nav>
          <div className="spacer" />
          <LangSwitch />
          <ThemeButton />
          {profile?.is_admin && (
            <Link to="/admin" className="icon-btn badge-host" aria-label={tr('admin')} title={tr('admin')}>
              <ShieldCheck />
              {pending > 0 && <span className="badge">{pending}</span>}
            </Link>
          )}
          <Link to="/settings" className="icon-btn" aria-label={tr('settings')} title={tr('settings')}>
            <Settings />
          </Link>
        </div>
      </header>
      <main>
        {children}
        <Credit />
      </main>
      <nav className="tabbar" aria-label="Main">
        {nav.map((n) => (
          <NavLink key={n.to} to={n.to} end={n.end}>
            {n.icon}
            <span>{n.label.split(' ')[0]}</span>
            {n.beta && <span className="dot">β</span>}
          </NavLink>
        ))}
      </nav>
      <UpdatePrompt />
    </div>
  );
}
