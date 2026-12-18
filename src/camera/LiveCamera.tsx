import { CircleCheck, TriangleAlert, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useT } from '../i18n';
import { canvasFrom } from './image';
import { captureAdvice, measure, overall, toneAdvice, type Advice } from './quality';
import { C } from './text';

/** Full-screen live camera with a framing guide and live quality hints. */
export function LiveCamera({ onCapture, onCancel }: { onCapture: (c: HTMLCanvasElement) => void; onCancel: () => void }) {
  const tr = useT();
  const video = useRef<HTMLVideoElement>(null);
  const [state, setState] = useState<'starting' | 'live' | 'denied'>('starting');
  const [hint, setHint] = useState<Advice | null>(null);
  const [good, setGood] = useState(false);
  const [box, setBox] = useState<{ left: number; top: number; width: number; height: number } | null>(null);

  // Keep the on-screen guide aligned with the area that will be captured (video uses object-fit: cover).
  useEffect(() => {
    const v = video.current;
    if (!v || state !== 'live') return;
    const place = () => {
      if (!v.videoWidth) return;
      const s = Math.max(v.clientWidth / v.videoWidth, v.clientHeight / v.videoHeight);
      const ox = (v.clientWidth - v.videoWidth * s) / 2;
      const oy = (v.clientHeight - v.videoHeight * s) / 2;
      const r = frameRect(v);
      setBox({ left: ox + r.x * s, top: oy + r.y * s, width: r.w * s, height: r.h * s });
    };
    place();
    const ro = new ResizeObserver(place);
    ro.observe(v);
    v.addEventListener('resize', place);
    return () => {
      ro.disconnect();
      v.removeEventListener('resize', place);
    };
  }, [state]);

  useEffect(() => {
    let stream: MediaStream | null = null;
    let stopped = false;
    (async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } }
        });
        if (stopped) return stream.getTracks().forEach((t) => t.stop());
        const v = video.current!;
        v.srcObject = stream;
        await v.play();
        setState('live');
      } catch {
        if (!stopped) setState('denied');
      }
    })();
    return () => {
      stopped = true;
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  // Live hints: measure the framed area twice a second.
  useEffect(() => {
    if (state !== 'live') return;
    const id = setInterval(() => {
      const v = video.current;
      if (!v || !v.videoWidth) return;
      const r = frameRect(v);
      const c = document.createElement('canvas');
      const k = 320 / Math.max(r.w, r.h);
      c.width = Math.round(r.w * k);
      c.height = Math.round(r.h * k);
      c.getContext('2d', { willReadFrequently: true })!.drawImage(v, r.x, r.y, r.w, r.h, 0, 0, c.width, c.height);
      const q = measure(c);
      // The preview is small, so blur is judged more leniently than on the final photo.
      const adv = [...captureAdvice({ ...q, sharpness: q.sharpness * 1.6, width: 9999, height: 9999 }), ...toneAdvice(q)];
      setHint(adv.find((a) => a.sev === 'retake') ?? adv[0] ?? null);
      setGood(overall(adv) === 'ok');
    }, 500);
    return () => clearInterval(id);
  }, [state]);

  const capture = () => {
    const v = video.current;
    if (!v || !v.videoWidth) return;
    const r = frameRect(v);
    const full = canvasFrom(v, v.videoWidth, v.videoHeight);
    const k = full.width / v.videoWidth;
    const c = document.createElement('canvas');
    c.width = Math.round(r.w * k);
    c.height = Math.round(r.h * k);
    c.getContext('2d', { willReadFrequently: true })!.drawImage(full, r.x * k, r.y * k, r.w * k, r.h * k, 0, 0, c.width, c.height);
    onCapture(c);
  };

  return (
    <div className="live" role="dialog" aria-label={tr(C.title)}>
      <video ref={video} playsInline muted />
      {state === 'live' && box && (
        <div className={`live-frame${good ? ' good' : ''}`} style={box} aria-hidden="true">
          <i className="tl" />
          <i className="tr" />
          <i className="bl" />
          <i className="br" />
        </div>
      )}
      <div className="live-top">
        <button className="live-btn" onClick={onCancel} aria-label={tr(C.cancel)}>
          <X />
        </button>
        <span className="chip beta">{tr({ fr: 'Bêta', en: 'Beta' })}</span>
      </div>
      <div className="live-hint" aria-live="polite">
        {state === 'starting' && tr(C.cameraStarting)}
        {state === 'denied' && tr(C.cameraDenied)}
        {state === 'live' &&
          (good ? (
            <>
              <CircleCheck /> {tr(C.liveGood)}
            </>
          ) : hint ? (
            <>
              <TriangleAlert /> {tr(hint.text).split(':')[0].trim()}
            </>
          ) : (
            tr(C.frameHint)
          ))}
      </div>
      <div className="live-bottom">
        <button className="shutter" onClick={capture} disabled={state !== 'live'} aria-label={tr(C.shutter)}>
          <span />
        </button>
      </div>
    </div>
  );
}

/**
 * The framing guide, in video pixels: a 3:4 portrait box filling 86 % of the part
 * of the video that is visible on screen (the video is shown with object-fit: cover).
 */
function frameRect(v: HTMLVideoElement) {
  const vw = v.videoWidth;
  const vh = v.videoHeight;
  const s = Math.max(v.clientWidth / vw, v.clientHeight / vh) || 1;
  const visW = Math.min(vw, v.clientWidth / s || vw);
  const visH = Math.min(vh, v.clientHeight / s || vh);
  const ratio = 3 / 4;
  let h = visH * 0.86;
  let w = h * ratio;
  if (w > visW * 0.9) {
    w = visW * 0.9;
    h = w / ratio;
  }
  return { x: (vw - w) / 2, y: (vh - h) / 2, w, h };
}
