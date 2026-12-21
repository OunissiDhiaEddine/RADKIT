import { AlertTriangle, Bandage, Calculator, Check, CircleAlert, Droplets, History, Info, Milk, ShieldAlert, Siren, Syringe, type LucideIcon } from 'lucide-react';
import { useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import type { L } from '../content/types';
import { useT } from '../i18n';
import { CONCENTRATIONS, IODINE_RATE, atRisk, bandOf, bmi, bodyDose, egfr, leanDose, toUmol, vesselFlow, type CreatUnit, type Kv, type Sex } from './calc';
import { CtStage } from './CtStage';
import { Bullets, Choice, Fold, NumField, Sources, TdmPage, parseNum, useNum } from './parts';
import { acuteAfter, acuteFirst, acuteThen, extravasation, kidneyPrevention, kidneyWhen, kidneyWho, metformin, reactions, situations, waiting, type ReactionId } from './safety';
import { x } from './text';
import type { StageView } from './three/stage';
import { enhance } from './views';

const kvs: { id: Kv; name: string }[] = [
  { id: 80, name: '80' },
  { id: 100, name: '100' },
  { id: 120, name: '120' }
];
const sexes = [
  { id: 'f' as Sex, name: x.female },
  { id: 'm' as Sex, name: x.male }
];
const inRange = (v: number | undefined, lo: number, hi: number) => v !== undefined && v >= lo && v <= hi;
/** Text that is filled in but not a usable number. */
const bad = (s: string, lo: number, hi: number) => s.trim() !== '' && !inRange(parseNum(s), lo, hi);

function Out({ k, v, unit }: { k: string; v: string; unit: string }) {
  return (
    <div className="stat">
      <div className="k">{k}</div>
      <div className="v">
        {v}
        <small>{unit}</small>
      </div>
    </div>
  );
}

/** A syringe filled to the calculated volume, out of 200 mL. */
function SyringeFill({ ml }: { ml: number }) {
  const w = Math.min(1, ml / 200) * 200;
  return (
    <svg className="ct-syringe" viewBox="0 0 300 56" aria-hidden="true">
      <rect x="40" y="12" width="200" height="32" rx="5" className="glass" />
      <rect x="40" y="12" width={w} height="32" rx="5" className="fluid" />
      <rect x={38 + w} y="12" width="7" height="32" rx="2" className="plunger" />
      <path d={`M${45 + w} 28H280M280 14v28M40 28H22M22 28H4`} className="rod" />
      {[50, 100, 150].map((v) => (
        <g key={v}>
          <path d={`M${40 + v} 12v9`} className="tick" />
          <text x={40 + v} y="54">
            {v}
          </text>
        </g>
      ))}
    </svg>
  );
}

function DoseCalculator() {
  const tr = useT();
  const num = useNum();
  const [params, setParams] = useSearchParams();
  const mode = params.get('mode') === 'vessel' ? 'vessel' : 'body';
  const [kv, setKv] = useState<Kv>(120);
  const [conc, setConc] = useState(350);
  const [kg, setKg] = useState('');
  const [cm, setCm] = useState('');
  const [sex, setSex] = useState<Sex>('f');
  const [sec, setSec] = useState('');

  const weight = inRange(parseNum(kg), 30, 200) ? parseNum(kg)! : undefined;
  const height = inRange(parseNum(cm), 120, 220) ? parseNum(cm)! : undefined;
  const seconds = inRange(parseNum(sec), 5, 60) ? parseNum(sec)! : undefined;
  const dose = weight ? bodyDose(weight, kv, conc) : undefined;
  const obese = weight !== undefined && height !== undefined && bmi(weight, height) >= 30;
  const lean = obese && kv === 120 ? leanDose(sex, weight, height, conc) : undefined;
  const v = vesselFlow(kv, conc, seconds);
  const rate = IODINE_RATE[kv];
  return (
    <section className="card sec">
      <h2>
        <Calculator /> {tr(x.calcTitle)}
      </h2>
      <div className="form">
        <div>
          <div className="seg wide tdm-seg" role="group" aria-label={tr(x.calcTitle)}>
            {(['body', 'vessel'] as const).map((m) => (
              <button key={m} type="button" aria-pressed={mode === m} onClick={() => setParams({ mode: m }, { replace: true })}>
                {tr(m === 'body' ? x.modeBody : x.modeVessel)}
              </button>
            ))}
          </div>
          <p className="field-hint tdm-hint">{tr(mode === 'body' ? x.modeBodyHint : x.modeVesselHint)}</p>
        </div>
        <Choice label={x.kv} value={kv} options={kvs} onChange={setKv} />
        <label className="field">
          <span className="field-label">{tr(x.conc)}</span>
          <select value={conc} onChange={(e) => setConc(Number(e.target.value))}>
            {CONCENTRATIONS.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        {mode === 'body' ? (
          <>
            <div className="tdm-two">
              <NumField label={x.weight} value={kg} onChange={setKg} error={bad(kg, 30, 200) ? x.weightRange : undefined} />
              <NumField label={x.height} value={cm} onChange={setCm} error={bad(cm, 120, 220) ? x.heightRange : undefined} />
            </div>
            {obese && <Choice label={x.sex} value={sex} options={sexes} onChange={setSex} />}
          </>
        ) : (
          <NumField label={x.duration} value={sec} onChange={setSec} hint={x.durationHint} error={bad(sec, 5, 60) ? x.durationRange : undefined} />
        )}
      </div>

      <div className="tdm-out" aria-live="polite">
        {mode === 'vessel' ? (
          <div className="tdm-stats">
            <Out k={tr(x.outFlow)} v={`${num(v.flow[0], 1)}–${num(v.flow[1], 1)}`} unit="mL/s" />
            {v.volume ? <Out k={tr(x.outVolume)} v={`${num(v.volume[0])}–${num(v.volume[1])}`} unit="mL" /> : <Out k={tr(x.outRate)} v={`${num(rate[0], 1)}–${num(rate[1], 1)}`} unit="g/s" />}
          </div>
        ) : dose && obese ? (
          <>
            <p className="note warn">
              <AlertTriangle />
              <span>{tr(x.obese)}</span>
            </p>
            {lean && (
              <>
                <p className="field-label tdm-lean">{tr(x.leanLabel)}</p>
                <div className="tdm-stats">
                  <Out k={tr(x.outVolume)} v={num(lean.volume)} unit="mL" />
                  <Out k={tr(x.outIodine)} v={num(lean.iodine, 1)} unit="g" />
                </div>
              </>
            )}
          </>
        ) : dose ? (
          <div className="tdm-stats">
            <SyringeFill ml={dose.volume} />
            <Out k={tr(x.outVolume)} v={num(dose.volume)} unit="mL" />
            <Out k={tr(x.outIodine)} v={num(dose.iodine, 1)} unit="g" />
          </div>
        ) : (
          <p className="tdm-wait">{tr(x.enterWeight)}</p>
        )}
      </div>
      <p className="note">
        <Info />
        <span>
          {tr(x.startDose)} {mode === 'vessel' && tr(x.cannulaNote)}
        </span>
      </p>
    </section>
  );
}

const units: { id: CreatUnit; name: string }[] = [
  { id: 'umol', name: 'µmol/L' },
  { id: 'mgl', name: 'mg/L' },
  { id: 'mgdl', name: 'mg/dL' }
];

function KidneyCheck() {
  const tr = useT();
  const num = useNum();
  const [creat, setCreat] = useState('');
  const [unit, setUnit] = useState<CreatUnit>('umol');
  const [age, setAge] = useState('');
  const [sex, setSex] = useState<Sex>('f');
  const [acute, setAcute] = useState(false);
  const [icu, setIcu] = useState(false);

  const c = parseNum(creat);
  const umol = c === undefined ? undefined : toUmol(c, unit);
  const creatOk = inRange(umol, 20, 2000);
  const years = parseNum(age);
  const ageOk = inRange(years, 18, 110);
  // Rounded down, so that 29.6 never shows as 30.
  const gfr = creatOk && ageOk ? Math.floor(egfr(sex, years!, umol!)) : undefined;
  const risk = gfr === undefined ? acute : atRisk(gfr, acute, icu);
  const wait = gfr === undefined ? undefined : waiting.find((w) => w.id === bandOf(gfr))!;
  return (
    <section className="card sec">
      <h2>
        <Droplets /> {tr(x.kidneyTitle)}
      </h2>
      <div className="form">
        <Choice label={x.unit} value={unit} options={units} onChange={setUnit} />
        <div className="tdm-two">
          <NumField label={x.creat} value={creat} onChange={setCreat} error={creat.trim() && !creatOk ? x.creatRange : undefined} />
          <NumField label={x.age} value={age} onChange={setAge} error={bad(age, 18, 110) ? x.ageRange : undefined} />
        </div>
        <Choice label={x.sex} value={sex} options={sexes} onChange={setSex} />
        <label className="switch">
          <input type="checkbox" checked={acute} onChange={(e) => setAcute(e.target.checked)} /> {tr(x.acute)}
        </label>
        <label className="switch">
          <input type="checkbox" checked={icu} onChange={(e) => setIcu(e.target.checked)} /> {tr(x.icu)}
        </label>
      </div>
      <div className="tdm-out" aria-live="polite">
        {gfr !== undefined && (
          <div className="tdm-stats">
            <Out k={tr(x.gfr)} v={num(gfr)} unit={tr({ fr: 'mL/min/1,73 m²', en: 'mL/min/1.73 m²' })} />
          </div>
        )}
        {gfr === undefined && !acute ? (
          <p className="tdm-wait">{tr(x.enterCreat)}</p>
        ) : (
          <>
            <p className={`verdict ${risk ? 'flag' : 'clear'}`}>
              {risk ? <ShieldAlert /> : <Check />}
              {tr(risk ? x.riskYes : x.riskNo)}
            </p>
            <ul className="bullets">
              <li>
                <Info />
                <span>{tr(acute || (gfr !== undefined && gfr < 30) ? metformin.stop : metformin.go)}</span>
              </li>
              {wait && !acute && (
                <li>
                  <History />
                  <span>
                    {tr(x.nextInjection)}
                    {tr({ fr: ' : ', en: ': ' })}
                    <b>{tr(wait.iodine)}</b>
                  </span>
                </li>
              )}
            </ul>
          </>
        )}
      </div>
      <p className="note">{tr(x.formula)}</p>
    </section>
  );
}

function Allergy() {
  const tr = useT();
  const [id, setId] = useState<ReactionId>();
  const r = reactions.find((k) => k.id === id);
  return (
    <section className="card sec">
      <h2>
        <CircleAlert /> {tr(x.allergyTitle)}
      </h2>
      <p>{tr(x.allergyAsk)}</p>
      <div className="tdm-react">
        {reactions.map((k) => (
          <button key={k.id} type="button" aria-pressed={k.id === id} onClick={() => setId(k.id === id ? undefined : k.id)}>
            <b>{tr(k.name)}</b>
            <span>{tr(k.example)}</span>
          </button>
        ))}
      </div>
      <div aria-live="polite">
        {r && (
          <div className={`tdm-answer ${r.level}`}>
            <h3>{tr(r.name)}</h3>
            <Bullets items={r.todo} icon={r.level === 'ok' ? <Check /> : <AlertTriangle />} />
          </div>
        )}
      </div>
      <p className="note">
        <Info />
        <span>{tr(x.allergyNote)}</span>
      </p>
    </section>
  );
}

function KidneyMore() {
  return (
    <>
      <Fold icon={<Droplets />} title={x.whoTitle}>
        <Bullets items={kidneyWho} icon={<Check />} />
        <hr />
        <Bullets items={kidneyWhen} icon={<History />} />
      </Fold>
      <Fold icon={<ShieldAlert />} title={x.preventionTitle}>
        <Bullets items={kidneyPrevention} icon={<Check />} />
      </Fold>
    </>
  );
}

function Waiting() {
  const tr = useT();
  return (
    <section className="card sec">
      <h2>
        <History /> {tr(x.waitTitle)}
      </h2>
      <div className="tdm-scroll">
        <table className="tdm-table stack">
          <thead>
            <tr>
              <th>{tr(x.waitKidney)}</th>
              <th>{tr(x.waitIodine)}</th>
              <th>{tr(x.waitGado)}</th>
              <th>{tr(x.waitBlood)}</th>
            </tr>
          </thead>
          <tbody>
            {waiting.map((w) => (
              <tr key={w.id}>
                <th scope="row">{tr(w.gfr)}</th>
                <td data-k={tr(x.waitIodine)}>{tr(w.iodine)}</td>
                <td data-k={tr(x.waitGado)}>{tr(w.gadolinium)}</td>
                <td data-k={tr(x.waitBlood)}>{tr(w.blood)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="note">{tr(x.waitNote)}</p>
    </section>
  );
}

function Emergency() {
  const tr = useT();
  return (
    <section className="card sec tdm-emergency">
      <h2>
        <Siren /> {tr(x.acuteTitle)}
      </h2>
      <ol className="steps">
        {acuteFirst.map((s, i) => (
          <li key={i}>
            <b>{tr(s)}</b>
          </li>
        ))}
      </ol>
      <h3>{tr(x.acuteThenTitle)}</h3>
      <dl className="tdm-signs">
        {acuteThen.map((a, i) => (
          <div key={i}>
            <dt>{tr(a.sign)}</dt>
            <dd>{tr(a.act)}</dd>
          </div>
        ))}
      </dl>
      <Bullets items={acuteAfter} icon={<Check />} />
      <p className="note">
        <Info />
        <span>{tr(x.acuteNote)}</span>
      </p>
    </section>
  );
}

function Extravasation() {
  const tr = useT();
  return (
    <section className="card sec">
      <h2>
        <Droplets /> {tr(x.extraTitle)}
      </h2>
      <div className="tdm-three">
        {extravasation.map((e, i) => (
          <div key={i}>
            <h3>{tr(e.title)}</h3>
            <Bullets items={e.items} icon={i === 2 ? <AlertTriangle /> : <Check />} />
          </div>
        ))}
      </div>
    </section>
  );
}

function Special() {
  return (
    <div className="ct-folds">
      {situations.map((s, i) => (
        <Fold key={i} icon={<Milk />} title={s.name}>
          <TextOf text={s.text} />
        </Fold>
      ))}
    </div>
  );
}
function TextOf({ text }: { text: L }) {
  const tr = useT();
  return <p>{tr(text)}</p>;
}

type ToolId = 'dose' | 'kidney' | 'waiting' | 'allergy' | 'extravasation' | 'other' | 'emergency';
const tools: { id: ToolId; icon: LucideIcon; name: L }[] = [
  { id: 'dose', icon: Syringe, name: x.toolDose },
  { id: 'kidney', icon: Droplets, name: x.toolKidney },
  { id: 'waiting', icon: History, name: x.toolWait },
  { id: 'allergy', icon: CircleAlert, name: x.toolAllergy },
  { id: 'extravasation', icon: Bandage, name: x.toolExtra },
  { id: 'other', icon: Milk, name: x.toolOther },
  { id: 'emergency', icon: Siren, name: x.emergency }
];
/** The part of the body each tool is about. */
const pictures: Partial<Record<ToolId, StageView>> = {
  dose: { pose: 'armsDown', enh: enhance.pulmonary, focus: ['rightHeart', 'pulmonary', 'svc'], frame: ['vertex', 'crest'] },
  kidney: { pose: 'armsDown', enh: enhance.excretory, focus: ['kidneys', 'ureters', 'bladder'], frame: ['heartApex', 'symphysis'] },
  waiting: { pose: 'armsDown', enh: enhance.excretory, focus: ['kidneys', 'ureters', 'bladder'], frame: ['heartApex', 'symphysis'] },
  extravasation: { pose: 'armsDown', enh: { armVein: 1 }, focus: ['armVein'], frame: ['acromion', 'crest'] }
};

export function ContrastPage() {
  const tr = useT();
  const { hash } = useLocation();
  const at = tools.find((k) => k.id === hash.slice(1))?.id ?? 'dose';
  const picture = pictures[at];
  return (
    <TdmPage>
      <nav className="ct-tools" aria-label={tr(x.tabContrast)}>
        {tools.map((k) => (
          <Link key={k.id} to={{ hash: k.id }} replace className={k.id} aria-current={k.id === at ? 'true' : undefined}>
            <k.icon />
            {tr(k.name)}
          </Link>
        ))}
      </nav>
      <div className={picture ? 'ct-split' : 'ct-single'}>
        {picture && <CtStage view={picture} className="side" />}
        <div>
          {at === 'dose' && <DoseCalculator />}
          {at === 'kidney' && (
            <>
              <KidneyCheck />
              <KidneyMore />
            </>
          )}
          {at === 'waiting' && <Waiting />}
          {at === 'allergy' && <Allergy />}
          {at === 'extravasation' && <Extravasation />}
          {at === 'other' && <Special />}
          {at === 'emergency' && <Emergency />}
        </div>
      </div>
      <Sources ids={['esur', 'cirtaciOnco', 'cirtaciVasc', 'lbw', 'cardiac']} />
    </TdmPage>
  );
}
