import { LogOut, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAccess } from '../access/AccessProvider';
import { LangSwitch } from '../components/Chrome';
import { AUTHOR, YEAR } from '../lib/origin';
import { useT } from '../i18n';
import { applyTheme, getThemePref, type ThemePref } from '../lib/store';

export function Settings() {
  const tr = useT();
  const { profile, anonymous, signOut } = useAccess();
  const [theme, setTheme] = useState<ThemePref>(getThemePref);
  const pick = (t: ThemePref) => {
    setTheme(t);
    applyTheme(t);
  };
  return (
    <>
      <div className="page-head">
        <h1>{tr('settings')}</h1>
      </div>
      <div className="settings">
        <section className="card setting">
          <div>
            <h2>{tr('account')}</h2>
            <p>
              {tr('signedInAs')} <b>{anonymous ? profile?.full_name : profile?.email}</b>
            </p>
            {anonymous && <p>{tr('rememberedHere')}</p>}
          </div>
          <div className="setting-actions">
            {profile?.is_admin && (
              <Link to="/admin" className="btn">
                <ShieldCheck size={16} />
                {tr('admin')}
              </Link>
            )}
            {!anonymous && (
              <button className="btn" onClick={() => void signOut()}>
                <LogOut size={16} />
                {tr('signOut')}
              </button>
            )}
          </div>
        </section>
        <section className="card setting">
          <h2>{tr('language')}</h2>
          <LangSwitch />
        </section>
        <section className="card setting">
          <h2>{tr('theme')}</h2>
          <div className="seg" role="group" aria-label={tr('theme')}>
            {(['light', 'dark', 'system'] as const).map((t) => (
              <button key={t} aria-pressed={theme === t} onClick={() => pick(t)}>
                {tr(t === 'light' ? 'themeLight' : t === 'dark' ? 'themeDark' : 'themeSystem')}
              </button>
            ))}
          </div>
        </section>
        <section className="card setting">
          <div>
            <h2>{tr('install')}</h2>
            <p>{tr('installText')}</p>
          </div>
        </section>
        <section className="card setting">
          <div>
            <h2>{tr('suggestions')}</h2>
            <p>{tr('sgSettingsText')}</p>
            <p>
              <Link to="/suggestions" className="btn">{tr('sgOpen')}</Link>
            </p>
          </div>
        </section>
        <section className="card setting">
          <div>
            <h2>{tr('about')}</h2>
            <p>{tr('aboutText')}</p>
            <p>
              © {YEAR} {AUTHOR}. {tr('rightsReserved')}. {tr('copyNotice')}{' '}
              <Link to="/licence">{tr('licenceLink')}</Link>
            </p>
            <p>
              {tr('version')} {__APP_VERSION__}
            </p>
          </div>
        </section>
      </div>
    </>
  );
}
