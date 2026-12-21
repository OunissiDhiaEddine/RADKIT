import { Globe, LogOut, Mail, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAccess } from '../access/AccessProvider';
import { LangSwitch } from '../components/Chrome';
import { AUTHOR, AUTHOR_LINKS, YEAR } from '../lib/origin';
import { useT } from '../i18n';
import { applyTheme, getThemePref, type ThemePref } from '../lib/store';

// Brand marks (lucide no longer ships them), drawn at the size of the other button icons.
const GithubIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.71 1.26 3.37.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.42-2.69 5.39-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z" />
  </svg>
);
const FacebookIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M24 12.07C24 5.4 18.63 0 12 0S0 5.4 0 12.07C0 18.1 4.39 23.1 10.13 24v-8.44H7.08v-3.49h3.05V9.41c0-3.02 1.79-4.69 4.53-4.69 1.31 0 2.68.24 2.68.24v2.97h-1.51c-1.49 0-1.96.93-1.96 1.89v2.25h3.33l-.53 3.49h-2.8V24C19.61 23.1 24 18.1 24 12.07Z" />
  </svg>
);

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
            <h2>{tr('contactTitle')}</h2>
            <p>{tr('contactText').replace('{name}', AUTHOR)}</p>
            <div className="contact-links">
              {AUTHOR_LINKS.email && (
                <a className="btn" href={`mailto:${AUTHOR_LINKS.email}`}>
                  <Mail size={16} /> {tr('contactEmail')}
                </a>
              )}
              {AUTHOR_LINKS.portfolio && (
                <a className="btn" href={AUTHOR_LINKS.portfolio} target="_blank" rel="noopener noreferrer">
                  <Globe size={16} /> {tr('contactPortfolio')}
                </a>
              )}
              <a className="btn" href={AUTHOR_LINKS.github} target="_blank" rel="noopener noreferrer">
                <GithubIcon /> GitHub
              </a>
              <a className="btn" href={AUTHOR_LINKS.facebook} target="_blank" rel="noopener noreferrer">
                <FacebookIcon /> Facebook
              </a>
            </div>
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
