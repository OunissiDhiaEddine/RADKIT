import { Moon, Sun } from 'lucide-react';
import { useState } from 'react';
import { useLang, useT } from '../i18n';
import { applyTheme } from '../lib/store';
import { AUTHOR, YEAR } from '../lib/origin';

export function LangSwitch() {
  const { lang, setLang } = useLang();
  return (
    <div className="seg" role="group" aria-label="Language">
      <button aria-pressed={lang === 'fr'} onClick={() => setLang('fr')}>
        FR
      </button>
      <button aria-pressed={lang === 'en'} onClick={() => setLang('en')}>
        EN
      </button>
    </div>
  );
}

export function ThemeButton() {
  const tr = useT();
  const [dark, setDark] = useState(() => document.documentElement.dataset.theme === 'dark');
  return (
    <button
      className="icon-btn"
      aria-label={tr('theme')}
      title={tr('theme')}
      onClick={() => {
        const next = dark ? 'light' : 'dark';
        applyTheme(next);
        setDark(!dark);
      }}
    >
      {dark ? <Sun /> : <Moon />}
    </button>
  );
}

/** Author credit shown at the bottom of every screen. */
export function Credit() {
  const tr = useT();
  return (
    <footer className="credit">
      © {YEAR} {AUTHOR} · RADKIT · {tr('rightsReserved')} ·{' '}
      <a href="/licenses.txt" target="_blank" rel="noopener">
        {tr('licences')}
      </a>
    </footer>
  );
}
