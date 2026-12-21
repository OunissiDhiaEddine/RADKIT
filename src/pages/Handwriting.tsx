import { Camera, Crop as CropIcon, ImageUp, Info, Lock, PenLine, RotateCw, ScanText, TriangleAlert, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState, type PointerEvent as RPointerEvent } from 'react';
import { Link } from 'react-router-dom';
import { Thumb } from '../components/PlateView';
import { incidenceById, partById } from '../content';
import { readRequest, type Exam } from '../handwriting/match';
import { readFused } from '../handwriting/fusion';
import { loadHtr } from '../handwriting/htr';
import { warmUp, type OcrStage } from '../handwriting/ocr';
import { FULL, loadImage, prepare, rotate, type Crop } from '../handwriting/prep';
import { EXAMPLES, H } from '../handwriting/text';
import { useT } from '../i18n';
import '../handwriting/handwriting.css';

type Status = { kind: 'idle' } | { kind: 'busy'; stage: OcrStage; progress: number } | { kind: 'error'; msg: 'ocr' | 'image' };

export function Handwriting() {
  const tr = useT();
  const [work, setWork] = useState<HTMLCanvasElement | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [crop, setCrop] = useState<Crop>(FULL);
  const [status, setStatus] = useState<Status>({ kind: 'idle' });
  const [text, setText] = useState('');
  const [ocrConf, setOcrConf] = useState<number | null>(null);
  const camInput = useRef<HTMLInputElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const results = useRef<HTMLElement>(null);
  const result = useMemo(() => readRequest(text), [text]);

  useEffect(() => {
    if (!work) return setPreview(null);
    let url: string | null = null;
    let alive = true;
    work.toBlob((b) => {
      if (!b || !alive) return;
      url = URL.createObjectURL(b);
      setPreview(url);
    }, 'image/jpeg', 0.85);
    return () => {
      alive = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [work]);

  const read = async (src: HTMLCanvasElement, c: Crop) => {
    setStatus({ kind: 'busy', stage: 'engine', progress: 0 });
    try {
      const r = await readFused(prepare(src, c), (stage, progress) => setStatus({ kind: 'busy', stage, progress }));
      setText(r.text);
      setOcrConf(r.confidence);
      setStatus({ kind: 'idle' });
      // On a phone the results sit below the photo: bring them into view.
      if (matchMedia('(max-width: 959px)').matches) requestAnimationFrame(() => results.current?.scrollIntoView({ behavior: 'smooth' }));
    } catch (e) {
      console.error(e);
      setStatus({ kind: 'error', msg: 'ocr' });
    }
  };

  const onFile = async (f: File | undefined) => {
    if (!f) return;
    try {
      const c = await loadImage(f);
      setWork(c);
      setCrop(FULL);
      await read(c, FULL);
    } catch (e) {
      console.error(e);
      setStatus({ kind: 'error', msg: 'image' });
    }
  };

  const busy = status.kind === 'busy';
  const cropped = crop !== FULL;

  return (
    <div className="hw">
      <header className="page-head hw-head">
        <div className="hw-title">
          <span className="hw-icon">
            <PenLine />
          </span>
          <h1>{tr(H.title)}</h1>
          <span className="chip beta">{tr('beta')}</span>
        </div>
        <p>{tr(H.intro)}</p>
        <p className="hw-privacy">
          <Lock size={14} /> {tr(H.privacy)}
        </p>
      </header>

      <div className="hw-warn" role="note">
        <TriangleAlert />
        <span>{tr(H.betaWarn)}</span>
      </div>

      <div className="hw-grid">
        <div className="hw-col">
          <section className="card sec">
            <h2>
              <Camera /> {tr(H.stepPhoto)}
            </h2>
            <input ref={camInput} type="file" accept="image/*" capture="environment" hidden onChange={(e) => (onFile(e.target.files?.[0]), (e.target.value = ''))} />
            <input ref={fileInput} type="file" accept="image/*" hidden onChange={(e) => (onFile(e.target.files?.[0]), (e.target.value = ''))} />
            {!work ? (
              <>
                <div className="hw-actions">
                  <button className="hw-btn primary" disabled={busy} onClick={() => (warmUp(), loadHtr().catch(() => {}), camInput.current?.click())}>
                    <Camera /> {tr(H.takePhoto)}
                  </button>
                  <button className="hw-btn" disabled={busy} onClick={() => (warmUp(), loadHtr().catch(() => {}), fileInput.current?.click())}>
                    <ImageUp /> {tr(H.pickImage)}
                  </button>
                </div>
                <p className="note">
                  <Info /> {tr(H.photoTips)}
                </p>
              </>
            ) : (
              <>
                <CropArea src={preview} crop={crop} onCrop={setCrop} disabled={busy} />
                <p className="note">
                  <CropIcon /> {tr(H.cropHint)}
                </p>
                <div className="hw-actions">
                  <button className="hw-btn primary" disabled={busy} onClick={() => read(work, crop)}>
                    <ScanText /> {tr(cropped ? H.readAgain : H.read)}
                  </button>
                  <button className="hw-btn" disabled={busy} onClick={() => (setWork(rotate(work)), setCrop(FULL))}>
                    <RotateCw /> {tr(H.rotate)}
                  </button>
                  {cropped && (
                    <button className="hw-btn" disabled={busy} onClick={() => setCrop(FULL)}>
                      {tr(H.wholeImage)}
                    </button>
                  )}
                  <button className="hw-btn ghost" disabled={busy} onClick={() => (setWork(null), setCrop(FULL))}>
                    <X /> {tr(H.remove)}
                  </button>
                </div>
              </>
            )}
            {status.kind === 'busy' && (
              <div className="hw-progress" role="status" aria-live="polite">
                <div className="hw-progress-label">
                  <span>{tr(status.stage === 'engine' ? H.loadingEngine : H.reading)}</span>
                  <b>{Math.round(status.progress * 100)} %</b>
                </div>
                <div className="hw-bar">
                  <i style={{ width: `${Math.max(4, status.progress * 100)}%` }} />
                </div>
                {status.stage === 'engine' && <small>{tr(H.firstTime)}</small>}
              </div>
            )}
            {status.kind === 'error' && (
              <p className="hw-error" role="alert">
                <TriangleAlert /> {tr(status.msg === 'ocr' ? H.ocrFailed : H.imageFailed)}
              </p>
            )}
          </section>

          <section className="card sec">
            <h2>
              <PenLine /> {tr(H.stepText)}
            </h2>
            <p className="hw-help">{tr(H.textHelp)}</p>
            <div className="hw-text">
              <textarea
                value={text}
                rows={4}
                spellCheck={false}
                placeholder={tr(H.placeholder)}
                aria-label={tr(H.stepText)}
                onChange={(e) => (setText(e.target.value), setOcrConf(null))}
              />
              {text && (
                <button className="icon-btn hw-clear" aria-label={tr(H.clear)} title={tr(H.clear)} onClick={() => (setText(''), setOcrConf(null))}>
                  <X />
                </button>
              )}
            </div>
            {ocrConf !== null && ocrConf < 60 && text && (
              <p className="hw-error soft">
                <TriangleAlert /> {tr(H.lowConfidence)}
              </p>
            )}
            {!text && (
              <div className="hw-examples">
                <span>{tr(H.examples)}</span>
                {EXAMPLES.map((ex) => (
                  <button key={ex} className="chip" onClick={() => (setText(ex), setOcrConf(null))}>
                    {ex}
                  </button>
                ))}
              </div>
            )}
          </section>
        </div>

        <section ref={results} className="hw-col hw-results" aria-live="polite">
          <h2 className="section-title">{tr(H.stepResult)}</h2>
          {result.exams.length === 0 && !result.notCovered.length && !result.otherModality.length && (
            <div className="card hw-empty">{tr(H.nothing)}</div>
          )}
          {result.exams.map((e, i) => (
            <ExamCard key={i} exam={e} sure={e.score >= 0.95 && (ocrConf === null || ocrConf >= 60)} />
          ))}
          {result.otherModality.length > 0 && (
            <div className="card hw-flag">
              <b>{tr(H.otherModality)}</b>
              <p>
                {tr(H.otherModalityText)} {result.otherModality.map((l) => tr(l)).join(', ')}.
              </p>
            </div>
          )}
          {result.notCovered.length > 0 && (
            <div className="card hw-flag">
              <b>{tr(H.notCovered)}</b>
              <p>
                {tr(H.notCoveredText)} {result.notCovered.map((l) => tr(l)).join(', ')}.
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

function ExamCard({ exam, sure }: { exam: Exam; sure: boolean }) {
  const tr = useT();
  const anyUsual = exam.items.some((x) => x.inferred);
  return (
    <article className="card hw-exam">
      <header>
        <h3>{tr(partById[exam.part].name)}</h3>
        {exam.side && <span className="chip accent">{tr(H[exam.side])}</span>}
        <span className={`chip ${sure ? 'ok' : 'check'}`}>{tr(sure ? H.sure : H.check)}</span>
      </header>
      {exam.evidence.length > 0 && (
        <p className="hw-evidence">
          {tr(H.readFrom)} <q>{exam.evidence.join(' · ')}</q>
        </p>
      )}
      <div>
        {exam.items.map(({ id, inferred }) => {
          const inc = incidenceById[id];
          return (
            <Link key={id} to={`/incidences/${inc.part}/${inc.id}`} className="inc-row">
              <div className="mini">
                <Thumb id={inc.id} />
              </div>
              <div className="t">
                <b>{tr(inc.name)}</b>
                {inferred ? <span className="hw-usual">{tr(H.usual)}</span> : <span>{tr(partById[inc.part].name)}</span>}
              </div>
              <span className="chip">{tr(inc.projection)}</span>
            </Link>
          );
        })}
      </div>
      {(anyUsual || exam.notes.length > 0) && (
        <ul className="hw-notes">
          {anyUsual && (
            <li>
              <Info /> {tr(H.usualHelp)}
            </li>
          )}
          {exam.notes.map((n) => (
            <li key={n.en}>
              <Info /> {tr(n)}
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}

/** Photo with a drag-to-select rectangle (normalised coordinates). */
function CropArea({ src, crop, onCrop, disabled }: { src: string | null; crop: Crop; onCrop: (c: Crop) => void; disabled: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const [drag, setDrag] = useState<{ x0: number; y0: number; c: Crop } | null>(null);
  const at = (e: RPointerEvent) => {
    const r = box.current!.getBoundingClientRect();
    return { x: Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), y: Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)) };
  };
  const shown = drag?.c ?? crop;
  const isFull = shown === FULL;
  return (
    <div
      ref={box}
      className={`hw-crop${disabled ? ' off' : ''}`}
      onPointerDown={(e) => {
        if (disabled) return;
        const p = at(e);
        box.current!.setPointerCapture(e.pointerId);
        setDrag({ x0: p.x, y0: p.y, c: crop });
      }}
      onPointerMove={(e) => {
        if (!drag) return;
        const p = at(e);
        const c = { x: Math.min(drag.x0, p.x), y: Math.min(drag.y0, p.y), w: Math.abs(p.x - drag.x0), h: Math.abs(p.y - drag.y0) };
        setDrag({ ...drag, c: c.w > 0.02 && c.h > 0.02 ? c : crop });
      }}
      onPointerUp={() => {
        if (drag && drag.c !== crop && drag.c.w > 0.05 && drag.c.h > 0.03) onCrop(drag.c);
        setDrag(null);
      }}
      onPointerCancel={() => setDrag(null)}
    >
      {src ? <img src={src} alt="" draggable={false} /> : <div className="hw-crop-ph" />}
      {!isFull && (
        <div
          className="hw-crop-rect"
          style={{ left: `${shown.x * 100}%`, top: `${shown.y * 100}%`, width: `${shown.w * 100}%`, height: `${shown.h * 100}%` }}
        />
      )}
    </div>
  );
}
