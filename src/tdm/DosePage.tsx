import { Baby, Check, Gauge, Info, ShieldAlert } from 'lucide-react';
import { useState } from 'react';
import { useT } from '../i18n';
import { median } from './calc';
import { adultDrl, childDrl } from './doses';
import { CtStage } from './CtStage';
import { Bullets, Choice, Fold, Sources, TdmPage, parseNum, useNum } from './parts';
import { childTips, doseTips, x } from './text';
import type { StageView } from './three/stage';
import type { DrlRow } from './types';
import { enhance } from './views';

type Quantity = 'dlp' | 'ctdi';

/** Scan zone of each reference level, for the picture. */
const zoneOf: Record<string, Pick<StageView, 'from' | 'to' | 'focus'>> = {
  head: { from: 'skullBase', to: 'vertex', focus: ['brain'] },
  sinus: { from: 'frontal', to: 'teeth', focus: ['sinuses', 'bones'] },
  temporal: { from: 'mastoid', to: 'canals', focus: ['petrous'] },
  chest: { from: 'apex', to: 'lungBase', focus: ['lungs', 'leftHeart', 'rightHeart', 'aorta'] },
  'chest-abdomen': { from: 'apex', to: 'crest', focus: ['lungs', 'leftHeart', 'rightHeart', 'liver', 'spleen', 'kidneys'] },
  'abdomen-pelvis': { from: 'dome', to: 'symphysis', focus: ['liver', 'spleen', 'kidneys', 'bowel', 'bladder'] },
  cap: { from: 'apex', to: 'symphysis', focus: ['lungs', 'leftHeart', 'rightHeart', 'liver', 'spleen', 'kidneys', 'bowel', 'bladder'] },
  heart: { from: 'carina', to: 'heartApex', focus: ['leftHeart', 'rightHeart', 'coronaries'] },
  lspine: { from: 't12', to: 's2', focus: ['bones'] }
};
const zoneId = (id: string) => (id.startsWith('c-') ? { head: 'head', temporal: 'temporal', chest: 'chest', ap: 'abdomen-pelvis' }[id.split('-')[1]]! : id.startsWith('heart') ? 'heart' : id);

/** Reference levels as bars: the full bar is the level, the darker part the guide value. */
function DrlBars({ rows, what, at, onPick }: { rows: DrlRow[]; what: Quantity; at: string; onPick(id: string): void }) {
  const tr = useT();
  const num = useNum();
  const max = Math.max(...rows.map((r) => r[what]));
  return (
    <ul className="ct-bars">
      {rows.map((r) => {
        const guide = what === 'dlp' ? r.gDlp : r.gCtdi;
        return (
          <li key={r.id}>
            <button type="button" aria-pressed={r.id === at} onClick={() => onPick(r.id)}>
              <span className="name">
                {tr(r.exam)}
                {r.weight && r.age && (
                  <small>
                    {tr(r.weight)} ({tr(r.age)})
                  </small>
                )}
              </span>
              <span className="value">
                <b>{num(r[what], 1)}</b>
                {guide !== undefined && (
                  <small>
                    {tr(x.vgd)} {num(guide, 1)}
                  </small>
                )}
              </span>
              <span className="bar" aria-hidden="true">
                <i style={{ width: `${(r[what] / max) * 100}%` }} />
                {guide !== undefined && <em style={{ width: `${(guide / max) * 100}%` }} />}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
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
    <>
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
    </>
  );
}

export function DosePage() {
  const tr = useT();
  const [child, setChild] = useState(false);
  const [what, setWhat] = useState<Quantity>('dlp');
  const [picked, setPicked] = useState('cap');
  const rows = child ? childDrl : adultDrl;
  const at = rows.some((r) => r.id === picked) ? picked : rows[0].id;
  return (
    <TdmPage>
      <div className="ct-split">
        <CtStage view={{ pose: 'armsDown', child, enh: enhance.none, frame: ['vertex', 'ischium'], ...zoneOf[zoneId(at)] }} className="side" />
        <section className="card sec">
          <div className="ct-switches">
            <div className="seg tdm-seg" role="group" aria-label={tr(x.exam)}>
              <button type="button" aria-pressed={!child} onClick={() => setChild(false)}>
                {tr(x.adults)}
              </button>
              <button type="button" aria-pressed={child} onClick={() => setChild(true)}>
                {tr(x.children)}
              </button>
            </div>
            <div className="seg tdm-seg" role="group" aria-label={tr(x.checkQuantity)}>
              {(['dlp', 'ctdi'] as const).map((k) => (
                <button key={k} type="button" aria-pressed={what === k} onClick={() => setWhat(k)}>
                  {tr(x[k])}
                </button>
              ))}
            </div>
          </div>
          <DrlBars rows={rows} what={what} at={at} onPick={setPicked} />
          {child && <p className="note">{tr(x.childNote)}</p>}
        </section>
      </div>
      <div className="ct-folds">
        <Fold icon={<Info />} title={x.drlTitle}>
          <p>{tr(x.drlHelp)}</p>
          <p>{tr(x.phantom)}</p>
        </Fold>
        <Fold icon={<Check />} title={x.tipsAll}>
          <Bullets items={doseTips} icon={<Check />} />
        </Fold>
        <Fold icon={<Baby />} title={x.tipsChild}>
          <Bullets items={childTips} icon={<Check />} />
        </Fold>
        <Fold icon={<Gauge />} title={x.checkTitle}>
          <MedianCheck />
        </Fold>
        <Sources ids={['nrd', 'aapmHead', 'aapmChest', 'aapmAbdomen', 'aapmChildHead', 'aapmChildChest', 'aapmChildAbdomen']} />
      </div>
    </TdmPage>
  );
}
