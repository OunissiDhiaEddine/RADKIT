import { Baby, Check, Gauge, Info, ShieldAlert, User } from 'lucide-react';
import { useState } from 'react';
import { useT } from '../i18n';
import { median } from './calc';
import { adultDrl, childDrl } from './doses';
import { Bullets, Choice, Sources, TdmPage, parseNum, useNum } from './parts';
import { childTips, doseTips, x } from './text';
import type { DrlRow } from './types';

function DrlTable({ rows, child }: { rows: DrlRow[]; child?: boolean }) {
  const tr = useT();
  const num = useNum();
  const cell = (v: number, guide?: number) => (
    <>
      <b>{num(v, 1)}</b>
      {guide !== undefined && (
        <small>
          {tr(x.vgd)} {num(guide, 1)}
        </small>
      )}
    </>
  );
  return (
    <div className="tdm-scroll">
      <table className="tdm-table">
        <thead>
          <tr>
            <th>{tr(x.exam)}</th>
            <th>{tr(x.ctdi)}</th>
            <th>{tr(x.dlp)}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id}>
              <th scope="row">
                {tr(r.exam)}
                {child && r.weight && r.age && (
                  <small>
                    {tr(r.weight)} ({tr(r.age)})
                  </small>
                )}
              </th>
              <td>{cell(r.ctdi, r.gCtdi)}</td>
              <td>{cell(r.dlp, r.gDlp)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Splits pasted text into numbers. A comma inside a number is a decimal mark. */
export const readValues = (s: string) =>
  s
    .split(/[\s;]+/)
    .map(parseNum)
    .filter((v): v is number => v !== undefined && v > 0);

function MedianCheck() {
  const tr = useT();
  const num = useNum();
  const [id, setId] = useState(adultDrl[0].id);
  const [what, setWhat] = useState<'dlp' | 'ctdi'>('dlp');
  const [text, setText] = useState('');
  const row = adultDrl.find((r) => r.id === id)!;
  const values = readValues(text);
  const m = values.length ? median(values) : undefined;
  const ref = row[what];
  const guide = what === 'dlp' ? row.gDlp : row.gCtdi;
  const verdict =
    m === undefined
      ? undefined
      : values.length < 30
        ? { cls: 'border', text: x.checkFew }
        : m > ref
          ? { cls: 'flag', text: x.checkAbove }
          : guide === undefined
            ? { cls: 'clear', text: x.checkBelow }
            : m >= guide
              ? { cls: 'clear', text: x.checkBetween }
              : { cls: 'clear', text: x.checkBelowGuide };
  return (
    <section className="card sec wide" id="compare">
      <h2>
        <Gauge /> {tr(x.checkTitle)}
      </h2>
      <p className="muted">{tr(x.checkText)}</p>
      <div className="form tdm-check">
        <div className="tdm-two">
          <label className="field">
            <span className="field-label">{tr(x.exam)}</span>
            <select value={id} onChange={(e) => setId(e.target.value)}>
              {adultDrl.map((r) => (
                <option key={r.id} value={r.id}>
                  {tr(r.exam)}
                </option>
              ))}
            </select>
          </label>
          <Choice
            label={x.checkQuantity}
            value={what}
            options={[
              { id: 'dlp', name: x.dlp },
              { id: 'ctdi', name: x.ctdi }
            ]}
            onChange={setWhat}
          />
        </div>
        <label className="field">
          <span className="field-label">{tr(x.checkValues)}</span>
          <textarea rows={3} inputMode="text" value={text} onChange={(e) => setText(e.target.value)} />
        </label>
      </div>
      {m !== undefined && verdict && (
        <div className="tdm-out" aria-live="polite">
          <div className="tdm-stats three">
            <div className="stat">
              <div className="k">{tr(x.checkMedian)}</div>
              <div className="v">{num(m, 1)}</div>
            </div>
            <div className="stat">
              <div className="k">{tr(x.nrd)}</div>
              <div className="v">{num(ref, 1)}</div>
            </div>
            <div className="stat">
              <div className="k">{tr(x.checkCount)}</div>
              <div className="v">{values.length}</div>
            </div>
          </div>
          <p className={`verdict ${verdict.cls}`}>
            {verdict.cls === 'clear' ? <Check /> : verdict.cls === 'flag' ? <ShieldAlert /> : <Info />}
            {tr(verdict.text)}
          </p>
        </div>
      )}
    </section>
  );
}

export function DosePage() {
  const tr = useT();
  return (
    <TdmPage intro={x.doseIntro}>
      <div className="sections">
        <section className="card sec">
          <h2>
            <Check /> {tr(x.tipsAll)}
          </h2>
          <Bullets items={doseTips} icon={<Check />} />
        </section>
        <section className="card sec">
          <h2>
            <Baby /> {tr(x.tipsChild)}
          </h2>
          <Bullets items={childTips} icon={<Check />} />
        </section>
        <section className="card sec">
          <h2>
            <User /> {tr(x.adults)}
          </h2>
          <DrlTable rows={adultDrl} />
          <p className="note">
            <Info />
            <span>
              {tr(x.drlHelp)} {tr(x.phantom)}
            </span>
          </p>
        </section>
        <section className="card sec">
          <h2>
            <Baby /> {tr(x.children)}
          </h2>
          <DrlTable rows={childDrl} child />
          <p className="note">
            <Info />
            <span>{tr(x.childNote)}</span>
          </p>
        </section>
        <MedianCheck />
      </div>
      <Sources ids={['nrd', 'aapmHead', 'aapmChest', 'aapmAbdomen', 'aapmChildHead', 'aapmChildChest', 'aapmChildAbdomen']} />
    </TdmPage>
  );
}
