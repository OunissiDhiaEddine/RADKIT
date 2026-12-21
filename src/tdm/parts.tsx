// Building blocks shared by the pages of the CT tab.
import { BookText, ExternalLink, FileText, Gauge, Info, Syringe, Timer } from 'lucide-react';
import type { ReactNode } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import type { L } from '../content/types';
import { useLang, useT } from '../i18n';
import { sources } from './sources';
import { x } from './text';
import type { CtContrast, SourceId } from './types';
import './tdm.css';

const tabs = [
  { to: '/tdm', end: true, icon: <FileText />, label: x.tabProtocols },
  { to: '/tdm/contrast', icon: <Syringe />, label: x.tabContrast },
  { to: '/tdm/timing', icon: <Timer />, label: x.tabTiming },
  { to: '/tdm/dose', icon: <Gauge />, label: x.tabDose }
];

export function TdmPage({ intro, children }: { intro: L; children: ReactNode }) {
  const tr = useT();
  return (
    <div className="tdm">
      <div className="page-head">
        <h1>
          {tr(x.title)} <span className="chip beta">{tr('beta')}</span>
        </h1>
        <p>{tr(intro)}</p>
      </div>
      <TdmTabs />
      <p className="note warn tdm-warn">
        <Info />
        <span>{tr(x.warning)}</span>
      </p>
      {children}
    </div>
  );
}

export function TdmTabs() {
  const tr = useT();
  const { pathname } = useLocation();
  return (
    <nav className="tdm-tabs" aria-label={tr(x.title)}>
      {tabs.map((s) => (
        <NavLink key={s.to} to={s.to} end={s.end} className={({ isActive }) => (isActive || (s.end && pathname.startsWith('/tdm/protocols/')) ? 'active' : '')}>
          {s.icon}
          {tr(s.label)}
        </NavLink>
      ))}
    </nav>
  );
}

export function ContrastChip({ contrast }: { contrast: CtContrast }) {
  const tr = useT();
  const label = { none: x.contrastNone, iv: x.contrastIv, optional: x.contrastOptional, bladder: x.contrastBladder }[contrast];
  return <span className={`chip${contrast === 'none' ? '' : ' accent'}`}>{tr(label)}</span>;
}

/** Links to the documents behind the values on the page. */
export function Sources({ ids }: { ids: SourceId[] }) {
  const tr = useT();
  return (
    <section className="tdm-sources">
      <h2>
        <BookText /> {tr(x.sources)}
      </h2>
      <ul>
        {ids.map((id) => {
          const s = sources[id];
          return (
            <li key={id}>
              <a href={s.url} target="_blank" rel="noreferrer">
                <b>{s.org}</b> {tr(s.title)}, {s.year} <ExternalLink />
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export const unique = <T,>(list: T[]) => [...new Set(list)];

/** Formats a number with the decimal mark of the current language. */
export function useNum() {
  const { lang } = useLang();
  return (n: number, digits = 0) =>
    n.toLocaleString(lang === 'fr' ? 'fr-FR' : 'en-GB', { minimumFractionDigits: 0, maximumFractionDigits: digits, useGrouping: false });
}

/** "72,5" or "72.5" → 72.5. Empty or invalid text → undefined. */
export function parseNum(s: string): number | undefined {
  const v = s.trim().replace(',', '.');
  return /^\d+(\.\d*)?$/.test(v) ? Number(v) : undefined;
}

export function NumField({ label, value, onChange, hint, error }: { label: L; value: string; onChange: (v: string) => void; hint?: L; error?: L }) {
  const tr = useT();
  return (
    <label className="field">
      <span className="field-label">{tr(label)}</span>
      <input type="text" inputMode="decimal" autoComplete="off" maxLength={7} value={value} aria-invalid={!!error} onChange={(e) => onChange(e.target.value)} />
      {error ? <span className="field-hint tdm-err">{tr(error)}</span> : hint && <span className="field-hint">{tr(hint)}</span>}
    </label>
  );
}

export function Choice<T extends string | number>({ label, value, options, onChange }: { label: L; value: T; options: { id: T; name: L | string }[]; onChange: (v: T) => void }) {
  const tr = useT();
  return (
    <div className="field" role="group" aria-label={tr(label)}>
      <span className="field-label">{tr(label)}</span>
      <div className="seg wide tdm-seg">
        {options.map((o) => (
          <button key={o.id} type="button" aria-pressed={o.id === value} onClick={() => onChange(o.id)}>
            {typeof o.name === 'string' ? o.name : tr(o.name)}
          </button>
        ))}
      </div>
    </div>
  );
}

export function Bullets({ items, icon }: { items: L[]; icon: ReactNode }) {
  const tr = useT();
  return (
    <ul className="bullets">
      {items.map((s, i) => (
        <li key={i}>
          {icon}
          <span>{tr(s)}</span>
        </li>
      ))}
    </ul>
  );
}
