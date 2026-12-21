import { CheckCircle2, FilePlus2, Lightbulb, MessageSquarePlus, PenLine, Send, Sparkles } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useAccess } from '../access/AccessProvider';
import { incidenceById, incidencesByPart, parts } from '../content';
import { useLang, useT, type UiKey } from '../i18n';
import { supabase } from '../lib/supabase';

export type SuggestionCategory = 'feature' | 'addition' | 'incidence' | 'other';
export type SuggestionStatus = 'new' | 'read' | 'done';

export interface Suggestion {
  id: number;
  user_id: string;
  author_name: string;
  category: SuggestionCategory;
  incidence_id: string | null;
  body: string;
  status: SuggestionStatus;
  created_at: string;
  handled_at: string | null;
}

export const CATEGORIES: { id: SuggestionCategory; label: UiKey; icon: ReactNode }[] = [
  { id: 'feature', label: 'sgFeature', icon: <Lightbulb size={15} /> },
  { id: 'addition', label: 'sgAddition', icon: <FilePlus2 size={15} /> },
  { id: 'incidence', label: 'sgIncidence', icon: <PenLine size={15} /> },
  { id: 'other', label: 'sgOther', icon: <Sparkles size={15} /> }
];

export const SG_STATUS: Record<SuggestionStatus, UiKey> = { new: 'sgNew', read: 'sgRead', done: 'sgDone' };

export function useDateTime() {
  const { lang } = useLang();
  return useMemo(() => {
    const f = new Intl.DateTimeFormat(lang === 'fr' ? 'fr-FR' : 'en-GB', { dateStyle: 'medium', timeStyle: 'short' });
    return (iso: string) => f.format(new Date(iso));
  }, [lang]);
}

/** Suggestion box: any approved user can send a suggestion; the administrator reads them in the dashboard. */
export function Suggestions() {
  const tr = useT();
  const date = useDateTime();
  const { profile } = useAccess();
  const [category, setCategory] = useState<SuggestionCategory>('feature');
  const [incId, setIncId] = useState('');
  const incidence = category === 'incidence' && incidenceById[incId] ? incidenceById[incId] : null;
  const [body, setBody] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [err, setErr] = useState<UiKey | null>(null);
  const [mine, setMine] = useState<Suggestion[] | null>(null);

  const load = useCallback(async () => {
    if (!supabase || !profile) return;
    const { data } = await supabase
      .from('suggestions')
      .select('*')
      .eq('user_id', profile.id)
      .order('created_at', { ascending: false })
      .limit(50);
    if (data) setMine(data as Suggestion[]);
  }, [profile]);

  useEffect(() => {
    void load();
  }, [load]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase || body.trim().length < 3 || (category === 'incidence' && !incidence)) return;
    setBusy(true);
    setErr(null);
    const { error } = await supabase.rpc('submit_suggestion', {
      p_category: category,
      p_body: body.trim(),
      p_incidence_id: incidence?.id ?? null
    });
    setBusy(false);
    if (error) return setErr(error.code === '54000' ? 'sgTooMany' : error.message?.includes('fetch') ? 'errNetwork' : 'errGeneric');
    setBody('');
    setIncId('');
    setSent(true);
    void load();
  };

  return (
    <>
      <div className="page-head">
        <h1>
          <MessageSquarePlus className="h1-icon" /> {tr('suggestions')}
        </h1>
        <p>{tr('sgIntro')}</p>
      </div>

      <form className="card sec form sg-form" onSubmit={(e) => void submit(e)}>
        <div className="field">
          <span className="field-label">{tr('sgCategory')}</span>
          <div className="sg-cats" role="radiogroup" aria-label={tr('sgCategory')}>
            {CATEGORIES.map((c) => (
              <button
                type="button"
                key={c.id}
                role="radio"
                aria-checked={category === c.id}
                className={category === c.id ? 'on' : undefined}
                onClick={() => setCategory(c.id)}
              >
                {c.icon}
                {tr(c.label)}
              </button>
            ))}
          </div>
        </div>
        {category === 'incidence' && (
          <label className="field">
            <span className="field-label">{tr('sgPickIncidence')}</span>
            <select value={incId} onChange={(e) => setIncId(e.target.value)} required>
              <option value="">{tr('sgChoose')}</option>
              {parts.map((p) => (
                <optgroup key={p.id} label={tr(p.name)}>
                  {incidencesByPart(p.id).map((i) => (
                    <option key={i.id} value={i.id}>
                      {tr(i.name)}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </label>
        )}
        <label className="field">
          <span className="field-label">{tr('sgMessage')}</span>
          <textarea
            value={body}
            onChange={(e) => {
              setBody(e.target.value);
              setSent(false);
            }}
            rows={5}
            maxLength={2000}
            placeholder={tr('sgPlaceholder')}
            required
          />
          <span className="field-hint">{body.length} / 2000</span>
        </label>
        {err && (
          <p className="form-error" role="alert">
            {tr(err)}
          </p>
        )}
        {sent && (
          <p className="sg-sent" role="status">
            <CheckCircle2 size={16} /> {tr('sgThanks')}
          </p>
        )}
        <div>
          <button className="btn primary" disabled={busy || body.trim().length < 3 || (category === 'incidence' && !incidence)}>
            <Send size={16} />
            {tr('sgSend')}
          </button>
        </div>
      </form>

      {mine && mine.length > 0 && (
        <section className="sg-mine">
          <h2>{tr('sgMine')}</h2>
          {mine.map((s) => (
            <article key={s.id} className="card sg-item">
              <div className="sg-meta">
                <span className="chip">{tr(CATEGORIES.find((c) => c.id === s.category)?.label ?? 'sgOther')}</span>
                {s.incidence_id && incidenceById[s.incidence_id] && (
                  <Link to={`/incidences/${incidenceById[s.incidence_id].part}/${s.incidence_id}`}>{tr(incidenceById[s.incidence_id].name)}</Link>
                )}
                <span className="sg-date">{date(s.created_at)}</span>
                <span className={`status-pill sg-${s.status}`}>{tr(SG_STATUS[s.status])}</span>
              </div>
              <p className="sg-body">{s.body}</p>
            </article>
          ))}
        </section>
      )}
    </>
  );
}
