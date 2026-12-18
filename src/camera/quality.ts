import type { L } from '../content/types';
import { histogram, percentile } from './image';

/** Measures of a film photo, computed on the device in a few milliseconds. */
export interface Quality {
  mean: number;
  p1: number;
  p99: number;
  /** p99 − p1 */
  range: number;
  std: number;
  /** share of pixels at pure white (≥ 252) */
  clipHigh: number;
  /** share of pixels at pure black (≤ 3) */
  clipLow: number;
  /** variance of the Laplacian on a ≤ 512 px copy: higher is sharper */
  sharpness: number;
  /** mean colour saturation 0–255: a film photo should be near-neutral */
  chroma: number;
  width: number;
  height: number;
}

export type Severity = 'ok' | 'adjust' | 'retake';

export interface Advice {
  id: string;
  sev: Severity;
  text: L;
  /** The fix the editor can apply for this advice, if any. */
  fix?: 'levels' | 'brighter' | 'darker' | 'contrast' | 'less-contrast';
}

const SAMPLE = 512;

export function measure(src: HTMLCanvasElement): Quality {
  const k = Math.min(1, SAMPLE / Math.max(src.width, src.height));
  const w = Math.max(8, Math.round(src.width * k));
  const h = Math.max(8, Math.round(src.height * k));
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d', { willReadFrequently: true })!;
  ctx.drawImage(src, 0, 0, w, h);
  const d = ctx.getImageData(0, 0, w, h).data;
  const n = w * h;
  const g = new Uint8ClampedArray(n);
  let chroma = 0;
  let sum = 0;
  let sum2 = 0;
  for (let i = 0, j = 0; j < n; i += 4, j++) {
    const r = d[i];
    const gg = d[i + 1];
    const b = d[i + 2];
    const v = (r * 299 + gg * 587 + b * 114) / 1000;
    g[j] = v;
    sum += v;
    sum2 += v * v;
    chroma += Math.max(r, gg, b) - Math.min(r, gg, b);
  }
  const hist = histogram(g);
  const mean = sum / n;
  const std = Math.sqrt(Math.max(0, sum2 / n - mean * mean));
  let hiN = 0;
  let loN = 0;
  for (let v = 252; v < 256; v++) hiN += hist[v];
  for (let v = 0; v <= 3; v++) loN += hist[v];
  // Laplacian variance (4-neighbour), skipping the border.
  let ls = 0;
  let ls2 = 0;
  let m = 0;
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      const l = g[i - 1] + g[i + 1] + g[i - w] + g[i + w] - 4 * g[i];
      ls += l;
      ls2 += l * l;
      m++;
    }
  }
  const lm = ls / Math.max(1, m);
  const p1 = percentile(hist, n, 0.01);
  const p99 = percentile(hist, n, 0.99);
  return {
    mean,
    p1,
    p99,
    range: p99 - p1,
    std,
    clipHigh: hiN / n,
    clipLow: loN / n,
    sharpness: ls2 / Math.max(1, m) - lm * lm,
    chroma: chroma / n,
    width: src.width,
    height: src.height
  };
}

const t = (fr: string, en: string): L => ({ fr, en });

/** Capture problems: things editing cannot fix (blur, glare, colour, size). */
export function captureAdvice(q: Quality): Advice[] {
  const out: Advice[] = [];
  if (q.sharpness < 8)
    out.push({ id: 'blur', sev: 'retake', text: t('Image floue : stabilisez l’appareil, appuyez pour faire la mise au point, puis reprenez la photo.', 'Blurry image: steady the phone, tap to focus, then retake.') });
  else if (q.sharpness < 18)
    out.push({ id: 'soft', sev: 'adjust', text: t('Netteté moyenne : tenez l’appareil immobile et parallèle à l’écran ou au négatoscope.', 'Slightly soft: hold the phone still and parallel to the screen or light box.') });
  if (q.clipHigh > 0.04)
    out.push({ id: 'glare', sev: 'retake', text: t('Zones brûlées ou reflet : inclinez légèrement l’appareil, éteignez la lumière au-dessus de l’écran, baissez la luminosité du négatoscope.', 'Burnt-out areas or glare: tilt the phone slightly, switch off overhead lights, lower the light box brightness.') });
  if (q.chroma > 28)
    out.push({ id: 'colour', sev: 'adjust', text: t('Dominante de couleur : l’image sera convertie en niveaux de gris. Évitez l’éclairage coloré et le mode nuit.', 'Colour cast: the image will be converted to greyscale. Avoid coloured lighting and night mode.') });
  if (Math.min(q.width, q.height) < 320)
    out.push({ id: 'small', sev: 'retake', text: t('Image trop petite : rapprochez-vous pour que le cliché remplisse le cadre.', 'Image too small: move closer so the film fills the frame.') });
  return out;
}

/** Tone problems: things the editor can fix. */
export function toneAdvice(q: Quality): Advice[] {
  const out: Advice[] = [];
  if (q.range < 140)
    out.push({ id: 'flat', sev: 'adjust', fix: 'levels', text: t('Contraste faible : utilisez « Auto » ou augmentez le contraste.', 'Low contrast: use “Auto” or increase contrast.') });
  else if (q.std > 92 || q.clipLow + q.clipHigh > 0.35)
    out.push({ id: 'harsh', sev: 'adjust', fix: 'less-contrast', text: t('Contraste trop fort : diminuez le contraste pour retrouver les détails des parties molles et des poumons.', 'Contrast too strong: lower the contrast to recover soft-tissue and lung detail.') });
  if (q.mean < 70)
    out.push({ id: 'dark', sev: 'adjust', fix: 'brighter', text: t('Image trop sombre : augmentez la luminosité ou le gamma.', 'Image too dark: raise brightness or gamma.') });
  else if (q.mean > 200)
    out.push({ id: 'bright', sev: 'adjust', fix: 'darker', text: t('Image trop claire : diminuez la luminosité.', 'Image too bright: lower brightness.') });
  if (q.clipLow > 0.3 && q.mean >= 70)
    out.push({ id: 'border', sev: 'adjust', text: t('Beaucoup de noir autour du cliché : recadrez au plus près du film.', 'A lot of black around the film: crop closer to the film.') });
  return out;
}

export function overall(advice: Advice[]): Severity {
  if (advice.some((a) => a.sev === 'retake')) return 'retake';
  if (advice.some((a) => a.sev === 'adjust')) return 'adjust';
  return 'ok';
}
