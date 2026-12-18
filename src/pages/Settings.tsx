import { useState } from 'react';
import { LangSwitch } from '../components/Layout';
import { useT } from '../i18n';
import { applyTheme, getThemePref, type ThemePref } from '../lib/store';

export function Settings() {
  const tr = useT();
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
            <h2>{tr('about')}</h2>
            <p>{tr('aboutText')}</p>
            <p>
              {tr('version')} {__APP_VERSION__}
            </p>
          </div>
        </section>
      </div>
    </>
  );
}
