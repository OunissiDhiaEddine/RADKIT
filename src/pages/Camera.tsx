import {
  ArrowLeft,
  Camera as CameraIcon,
  Check,
  CircleCheck,
  Crop as CropIcon,
  ImageUp,
  Info,
  Layers,
  RefreshCw,
  RotateCw,
  ScanLine,
  ShieldAlert,
  Sparkles,
  TriangleAlert,
  Undo2,
  Zap
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { CropBox } from '../camera/CropBox';
import { FINDINGS, levelOf, TB_RELATED } from '../camera/findings';
import { canvasFromFile, FULL, NEUTRAL, render, type Adjust, type Crop } from '../camera/image';
import { LiveCamera } from '../camera/LiveCamera';
import { gateCheck, loadGate, loadTb, tbScore, type TbResult } from '../camera/extras';
import { agreement, analyse, camToCanvas, type Analysis, type Mode } from '../camera/model';
import { captureAdvice, measure, overall, toneAdvice, type Advice, type Severity } from '../camera/quality';
import { C } from '../camera/text';
import { useT } from '../i18n';

const ACK = 'radkit.camera.ack';
const MODE = 'radkit.camera.mode';

export interface Outcome {
  a: Analysis;
  tb: TbResult | null;
  gate: { distance: number; ok: boolean; far: boolean } | null;
}

function readMode(): Mode {
  try {
    return localStorage.getItem(MODE) === 'precision' ? 'precision' : 'fast';
  } catch {
    return 'fast';
  }
}

type Step = 'intro' | 'live' | 'edit' | 'result';

export function Camera() {
  const tr = useT();
  const [ack, setAck] = useState(() => {
    try {
      return localStorage.getItem(ACK) === '1';
    } catch {
      return false;
    }
  });
  const [step, setStep] = useState<Step>('intro');
  const [src, setSrc] = useState<HTMLCanvasElement | null>(null);
  const [result, setResult] = useState<Outcome | null>(null);
  const file = useRef<HTMLInputElement>(null);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [step]);

  const accept = () => {
    setAck(true);
    try {
      localStorage.setItem(ACK, '1');
    } catch {
      /* ignore */
    }
  };
  const open = (c: HTMLCanvasElement) => {
    setSrc(c);
    setResult(null);
    setStep('edit');
  };
  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (f) open(await canvasFromFile(f));
  };
  const startLive = () => ('mediaDevices' in navigator ? setStep('live') : file.current?.click());

  return (
    <div className="cam">
      <input ref={file} type="file" accept="image/*" hidden onChange={onFile} />
      <div className="page-head">
        <h1>
          {tr(C.title)} <span className="chip beta">{tr('beta')}</span>
        </h1>
        <p>{tr(C.lead)}</p>
      </div>

      {!ack ? (
        <Disclaimer onAccept={accept} />
      ) : step === 'live' ? (
        <LiveCamera onCapture={open} onCancel={() => setStep(src ? 'edit' : 'intro')} />
      ) : step === 'edit' && src ? (
        <Editor
          src={src}
          onRetake={startLive}
          onImport={() => file.current?.click()}
          onResult={(r) => {
            setResult(r);
            setStep('result');
          }}
        />
      ) : step === 'result' && result ? (
        <Results o={result} onBack={() => setStep('edit')} onNew={() => setStep('intro')} />
      ) : (
        <Intro onLive={startLive} onImport={() => file.current?.click()} />
      )}
    </div>
  );
}

function Disclaimer({ onAccept }: { onAccept: () => void }) {
  const tr = useT();
  return (
    <section className="card cam-warn">
      <ShieldAlert />
      <h2>{tr(C.warnTitle)}</h2>
      <p>{tr(C.warnText)}</p>
      <button className="btn primary" onClick={onAccept}>
        <Check /> {tr(C.understand)}
      </button>
    </section>
  );
}

function Intro({ onLive, onImport }: { onLive: () => void; onImport: () => void }) {
  const tr = useT();
  return (
    <div className="cam-intro">
      <div className="cam-actions">
        <button className="card cam-action primary" onClick={onLive}>
          <span className="tool-icon">
            <CameraIcon />
          </span>
          <b>{tr(C.takePhoto)}</b>
        </button>
        <button className="card cam-action" onClick={onImport}>
          <span className="tool-icon">
            <ImageUp />
          </span>
          <b>{tr(C.importImage)}</b>
        </button>
      </div>
      <section className="card sec">
        <h2>{tr(C.tipsTitle)}</h2>
        <ul className="bullets">
          {C.tips.map((t, i) => (
            <li key={i}>
              <Check />
              {tr(t)}
            </li>
          ))}
        </ul>
      </section>
      <section className="card sec">
        <h2>{tr(C.modelTitle)}</h2>
        <p className="muted">{tr(C.modelText)}</p>
        <p className="note">
          <ShieldAlert />
          {tr(C.warnText)}
        </p>
      </section>
    </div>
  );
}

function SevChip({ sev }: { sev: Severity }) {
  const tr = useT();
  const label = sev === 'ok' ? C.qOk : sev === 'adjust' ? C.qAdjust : C.qRetake;
  return (
    <span className={`chip sev ${sev}`}>
      {sev === 'ok' ? <CircleCheck /> : <TriangleAlert />}
      {tr(label)}
    </span>
  );
}

function Editor({
  src,
  onRetake,
  onImport,
  onResult
}: {
  src: HTMLCanvasElement;
  onRetake: () => void;
  onImport: () => void;
  onResult: (r: Outcome) => void;
}) {
  const tr = useT();
  const [turns, setTurns] = useState(0);
  const [cropRect, setCropRect] = useState<Crop>(FULL);
  const [cropping, setCropping] = useState(false);
  const [adj, setAdj] = useState<Adjust>(NEUTRAL);
  const [region, setRegion] = useState<'chest' | 'other'>('chest');
  const [mode, setModeState] = useState<Mode>(readMode);
  const setMode = (m: Mode) => {
    setModeState(m);
    try {
      localStorage.setItem(MODE, m);
    } catch {
      /* ignore */
    }
  };
  const [busy, setBusy] = useState<null | { p: number; step?: [number, number] }>(null);
  const [error, setError] = useState(false);
  const view = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    setTurns(0);
    setCropRect(FULL);
    setAdj(NEUTRAL);
    setCropping(false);
  }, [src]);

  // While cropping, show the whole rotated image; otherwise the final crop.
  const out = useMemo(() => render(src, turns, cropping ? FULL : cropRect, adj), [src, turns, cropRect, cropping, adj]);
  const capture = useMemo(() => captureAdvice(measure(render(src, turns, FULL, NEUTRAL))), [src, turns]);
  const tone = useMemo(() => toneAdvice(measure(out)), [out]);
  const advice: Advice[] = [...capture, ...tone];
  const sev = overall(advice);

  useEffect(() => {
    const c = view.current;
    if (!c) return;
    c.width = out.width;
    c.height = out.height;
    c.getContext('2d')!.drawImage(out, 0, 0);
  }, [out]);

  const applyFix = (fix: Advice['fix']) =>
    setAdj((a) => {
      switch (fix) {
        case 'levels':
          return { ...a, levels: true, contrast: Math.max(a.contrast, 10) };
        case 'contrast':
          return { ...a, contrast: Math.min(100, a.contrast + 20) };
        case 'less-contrast':
          return { ...a, contrast: Math.max(-100, a.contrast - 20) };
        case 'brighter':
          return { ...a, brightness: Math.min(100, a.brightness + 15), gamma: Math.min(2, +(a.gamma + 0.15).toFixed(2)) };
        case 'darker':
          return { ...a, brightness: Math.max(-100, a.brightness - 15) };
        default:
          return a;
      }
    });

  const rotateCw = () => {
    setTurns((t) => (t + 1) % 4);
    // keep the crop meaningful after a quarter turn
    setCropRect((r) => ({ x: 1 - r.y - r.h, y: r.x, w: r.h, h: r.w }));
  };

  const run = async () => {
    setError(false);
    setBusy({ p: 0 });
    try {
      const final = render(src, turns, cropRect, adj);
      const [a, tb, gate] = await Promise.all([analyse(final, mode, (p) => setBusy({ p }), (i, n) => setBusy({ p: 1, step: [i, n] })), loadTb(), loadGate()]);
      onResult({ a, tb: tb ? tbScore(tb, a) : null, gate: gate ? gateCheck(gate, a) : null });
    } catch (e) {
      console.error(e);
      setError(true);
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="editor">
      <div className="editor-view card">
        <div className="stage">
          <div className="stage-inner" style={{ '--ar': out.width / out.height } as React.CSSProperties}>
            <canvas ref={view} />
            {cropping && <CropBox value={cropRect} onChange={setCropRect} />}
          </div>
        </div>
        <div className="toolbar">
          <button className="btn" onClick={rotateCw}>
            <RotateCw /> {tr(C.rotate)}
          </button>
          <button className={`btn${cropping ? ' primary' : ''}`} onClick={() => setCropping((c) => !c)}>
            {cropping ? <Check /> : <CropIcon />} {tr(cropping ? C.cropDone : C.crop)}
          </button>
          <button className="btn" onClick={onRetake}>
            <CameraIcon /> {tr(C.retake)}
          </button>
          <button className="btn" onClick={onImport}>
            <ImageUp /> {tr(C.importImage)}
          </button>
        </div>
      </div>

      <div className="editor-side">
        <section className="card sec">
          <div className="sec-head">
            <h2>{tr(C.quality)}</h2>
            <SevChip sev={sev} />
          </div>
          {advice.length === 0 ? (
            <p className="muted">{tr(C.qNone)}</p>
          ) : (
            <ul className="advice">
              {advice.map((a) => (
                <li key={a.id} className={a.sev}>
                  <TriangleAlert />
                  <span>{tr(a.text)}</span>
                  {a.fix && (
                    <button className="btn small" onClick={() => applyFix(a.fix)}>
                      {tr(C.apply)}
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card sec">
          <div className="sec-head">
            <h2>{tr(C.edit)}</h2>
            <div className="row-btns">
              <button className={`btn small${adj.levels ? ' primary' : ''}`} onClick={() => setAdj((a) => ({ ...a, levels: !a.levels }))}>
                <Sparkles /> {tr(C.auto)}
              </button>
              <button
                className="btn small"
                onClick={() => {
                  setAdj(NEUTRAL);
                  setCropRect(FULL);
                  setTurns(0);
                }}
              >
                <Undo2 /> {tr(C.reset)}
              </button>
            </div>
          </div>
          <Slider label={tr(C.brightness)} min={-100} max={100} step={1} value={adj.brightness} onChange={(v) => setAdj({ ...adj, brightness: v })} />
          <Slider label={tr(C.contrast)} min={-100} max={100} step={1} value={adj.contrast} onChange={(v) => setAdj({ ...adj, contrast: v })} />
          <Slider label={tr(C.gamma)} min={0.5} max={2} step={0.05} value={adj.gamma} onChange={(v) => setAdj({ ...adj, gamma: v })} fmt={(v) => v.toFixed(2)} />
          <label className="switch">
            <input type="checkbox" checked={adj.invert} onChange={(e) => setAdj({ ...adj, invert: e.target.checked })} />
            <span>{tr(C.invert)}</span>
          </label>
        </section>

        <section className="card sec">
          <h2>{tr(C.region)}</h2>
          <div className="seg wide" role="group" aria-label={tr(C.region)}>
            <button aria-pressed={region === 'chest'} onClick={() => setRegion('chest')}>
              {tr(C.chest)}
            </button>
            <button aria-pressed={region === 'other'} onClick={() => setRegion('other')}>
              {tr(C.other)}
            </button>
          </div>
          {region === 'chest' && (
            <>
              <h3 className="sub">{tr(C.mode)}</h3>
              <div className="seg wide" role="group" aria-label={tr(C.mode)}>
                <button aria-pressed={mode === 'fast'} onClick={() => setMode('fast')}>
                  <Zap /> {tr(C.fast)}
                </button>
                <button aria-pressed={mode === 'precision'} onClick={() => setMode('precision')}>
                  <Layers /> {tr(C.precision)}
                </button>
              </div>
              <p className="note">
                <Info />
                {tr(mode === 'fast' ? C.fastNote : C.precisionNote)}
              </p>
            </>
          )}
          {region === 'other' && (
            <p className="note">
              <Info />
              {tr(C.otherNote)}
            </p>
          )}
          <button className="btn primary block" disabled={region !== 'chest' || !!busy || cropping} onClick={run}>
            {busy ? <RefreshCw className="spin" /> : <ScanLine />}
            {busy
              ? busy.p < 1
                ? `${tr(C.downloading)} ${Math.round(busy.p * 100)} %`
                : `${tr(C.analysing)}${busy.step && busy.step[1] > 1 ? ` ${busy.step[0]}/${busy.step[1]}` : ''}`
              : tr(C.analyse)}
          </button>
          {busy && busy.p < 1 && (
            <div className="progress" aria-hidden="true">
              <span style={{ width: `${busy.p * 100}%` }} />
            </div>
          )}
          {error && (
            <p className="note err">
              <TriangleAlert />
              {tr(C.loadError)}
            </p>
          )}
          <p className="note">
            <ShieldAlert />
            {tr(C.reminder)}
          </p>
        </section>
      </div>
    </div>
  );
}

function Slider({
  label,
  value,
  onChange,
  min,
  max,
  step,
  fmt = (v) => String(v)
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  min: number;
  max: number;
  step: number;
  fmt?: (v: number) => string;
}) {
  return (
    <label className="slider">
      <span>
        {label} <output>{fmt(value)}</output>
      </span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} />
    </label>
  );
}

function Results({ o, onBack, onNew }: { o: Outcome; onBack: () => void; onNew: () => void }) {
  const tr = useT();
  const r = o.a;
  const precision = r.mode === 'precision';
  // In precision mode a finding is only "High" when every model that reads it agrees.
  const level = (i: number) => {
    const lv = levelOf(r.scores[i]);
    if (precision && lv === 'high') {
      const ag = agreement(r, i);
      if (ag.yes < ag.of) return 'borderline';
    }
    return lv;
  };
  const order = useMemo(() => FINDINGS.map((_, i) => i).sort((a, b) => r.scores[b] - r.scores[a]), [r]);
  const flagged = order.filter((i) => r.scores[i] >= 0.5);
  const high = flagged.filter((i) => level(i) === 'high');
  const [sel, setSel] = useState(order[0]);
  const [all, setAll] = useState(flagged.length === 0);
  const [showMap, setShowMap] = useState(true);
  const [force, setForce] = useState(false);
  const base = useRef<HTMLCanvasElement>(null);
  const heat = useRef<HTMLCanvasElement>(null);
  const side = r.input.width;
  const blocked = o.gate && o.gate.far && !force;

  useEffect(() => {
    const c = base.current;
    if (c) c.getContext('2d')!.putImageData(r.input, 0, 0);
  }, [r]);
  useEffect(() => {
    const c = heat.current;
    if (!c) return;
    const g = c.getContext('2d')!;
    g.clearRect(0, 0, c.width, c.height);
    if (showMap && !blocked) g.drawImage(camToCanvas(r, sel, side), 0, 0);
  }, [r, sel, showMap, side, blocked]);

  const list = all ? order : flagged.length ? flagged : order.slice(0, 5);
  const tbHint = !o.tb && high.some((i) => TB_RELATED.has(FINDINGS[i].key));
  const pct = (v: number) => `${Math.round(v * 100)} %`;

  return (
    <div className="results">
      <div className="card result-view">
        <div className="sec-head">
          <h2>{tr(C.seen)}</h2>
          {!blocked && (
            <label className="switch">
              <input type="checkbox" checked={showMap} onChange={(e) => setShowMap(e.target.checked)} />
              <span>{tr(C.heatmap)}</span>
            </label>
          )}
        </div>
        <div className="xray">
          <canvas ref={base} width={side} height={side} />
          <canvas ref={heat} width={side} height={side} className="heat" />
        </div>
        {showMap && !blocked && (
          <p className="muted small">
            {tr(C.heatmapFor)} <b>{tr(FINDINGS[sel].name)}</b>
          </p>
        )}
        <p className="muted small">
          {tr(precision ? C.precision : C.fast)} · {tr(C.timing)} {(r.ms / 1000).toFixed(1)} s
        </p>
      </div>

      <div className="result-side">
        {blocked ? (
          <section className="card sec cam-gate">
            <h2>
              <TriangleAlert /> {tr(C.gateTitle)}
            </h2>
            <p>{tr(C.gateText)}</p>
            <div className="row-btns">
              <button className="btn primary" onClick={onBack}>
                <ArrowLeft /> {tr(C.backEdit)}
              </button>
              <button className="btn" onClick={() => setForce(true)}>
                {tr(C.showAnyway)}
              </button>
            </div>
          </section>
        ) : (
          <>
            {o.gate && !o.gate.ok && (
              <p className="note warn">
                <TriangleAlert />
                {tr(o.gate.far ? C.gateTitle : C.gateUnsure)}
              </p>
            )}
            <section className="card sec">
              <div className="sec-head">
                <h2>{tr(C.results)}</h2>
                <span className="chip beta">{tr('beta')}</span>
              </div>
              <p className={`verdict ${high.length ? 'flag' : flagged.length ? 'border' : 'clear'}`}>
                {flagged.length ? <TriangleAlert /> : <CircleCheck />}
                {flagged.length
                  ? [
                      high.length && `${high.length} ${tr(high.length > 1 ? C.highMany : C.highOne)}`,
                      flagged.length - high.length && `${flagged.length - high.length} ${tr(flagged.length - high.length > 1 ? C.bMany : C.bOne)}`
                    ]
                      .filter(Boolean)
                      .join(' · ')
                  : tr(C.noneFlagged)}
              </p>
              <ul className="findings">
                {list.map((i) => {
                  const s = r.scores[i];
                  const lv = level(i);
                  const ag = agreement(r, i);
                  return (
                    <li key={FINDINGS[i].key}>
                      <button className={`finding ${lv}${i === sel ? ' sel' : ''}`} onClick={() => setSel(i)} aria-pressed={i === sel}>
                        <span className="f-top">
                          <b>{tr(FINDINGS[i].name)}</b>
                          {precision && ag.of > 1 && (
                            <span className="agree" title={tr(C.agree)}>
                              {ag.yes}/{ag.of}
                            </span>
                          )}
                          <span className={`lvl ${lv}`}>{tr(lv === 'high' ? C.high : lv === 'borderline' ? C.borderline : C.low)}</span>
                          <span className="pct">{pct(s)}</span>
                        </span>
                        <span className="bar">
                          <span style={{ width: `${s * 100}%` }} />
                          <i />
                        </span>
                        {i === sel && (
                          <span className="f-hint">
                            {tr(FINDINGS[i].hint)}
                            {precision && ag.of > 1 && (
                              <>
                                {' '}
                                ({ag.yes}/{ag.of} {tr(C.agree)})
                              </>
                            )}
                          </span>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
              <button className="btn small ghost" onClick={() => setAll(!all)}>
                {tr(all ? C.showLess : C.showAll)}
              </button>
              <p className="note">
                <Info />
                {tr(C.scoreNote)}
              </p>
              {tbHint && (
                <p className="note">
                  <Info />
                  {tr(C.tbNote)}
                </p>
              )}
            </section>
            {o.tb && (
              <section className="card sec">
                <div className="sec-head">
                  <h2>{tr(C.tbTitle)}</h2>
                  <span className="chip beta">{tr('beta')}</span>
                </div>
                <div className={`finding ${levelOf(o.tb.norm)} static`}>
                  <span className="f-top">
                    <b>{tr(!o.tb.flagged ? C.tbClear : levelOf(o.tb.norm) === 'high' ? C.tbFlag : C.tbBorder)}</b>
                    <span className="pct">{pct(o.tb.norm)}</span>
                  </span>
                  <span className="bar">
                    <span style={{ width: `${o.tb.norm * 100}%` }} />
                    <i style={{ left: '50%' }} />
                  </span>
                </div>
                <p className="note">
                  <Info />
                  {tr(C.tbStats)} {o.tb.data} : {tr(C.tbSens)} {pct(o.tb.stats.sens)}, {tr(C.tbSpec)} {pct(o.tb.stats.spec)}, AUC{' '}
                  {o.tb.stats.auc.toFixed(2)}.
                </p>
                <p className="note">
                  <ShieldAlert />
                  {tr(C.tbCaveat)}
                </p>
              </section>
            )}
            <p className="note warn">
              <ShieldAlert />
              {tr(C.warnText)}
            </p>
          </>
        )}
        <div className="row-btns">
          <button className="btn" onClick={onBack}>
            <ArrowLeft /> {tr(C.backEdit)}
          </button>
          <button className="btn primary" onClick={onNew}>
            <CameraIcon /> {tr(C.newImage)}
          </button>
        </div>
      </div>
    </div>
  );
}
