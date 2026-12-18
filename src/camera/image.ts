/** Image plumbing for the diagnosis camera: load, rotate, crop and tone-adjust a film photo. */

export interface Crop {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Adjust {
  /** -100…100 */
  brightness: number;
  /** -100…100 */
  contrast: number;
  /** 0.5…2 (1 = neutral, >1 brightens mid-tones) */
  gamma: number;
  invert: boolean;
  /** Stretch the 1st–99th percentile to full range. */
  levels: boolean;
}

export const NEUTRAL: Adjust = { brightness: 0, contrast: 0, gamma: 1, invert: false, levels: false };
export const FULL: Crop = { x: 0, y: 0, w: 1, h: 1 };

const MAX_SIDE = 1600;

export function canvasFrom(src: CanvasImageSource, w: number, h: number): HTMLCanvasElement {
  const k = Math.min(1, MAX_SIDE / Math.max(w, h));
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w * k));
  c.height = Math.max(1, Math.round(h * k));
  const g = c.getContext('2d', { willReadFrequently: true })!;
  g.imageSmoothingQuality = 'high';
  g.drawImage(src, 0, 0, c.width, c.height);
  return c;
}

export async function canvasFromFile(file: File): Promise<HTMLCanvasElement> {
  if ('createImageBitmap' in window) {
    try {
      const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' } as ImageBitmapOptions);
      const c = canvasFrom(bmp, bmp.width, bmp.height);
      bmp.close();
      return c;
    } catch {
      /* fall back to <img> (e.g. HEIC on some browsers) */
    }
  }
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.decoding = 'async';
    img.src = url;
    await img.decode();
    return canvasFrom(img, img.naturalWidth, img.naturalHeight);
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function rotate(src: HTMLCanvasElement, quarterTurns: number): HTMLCanvasElement {
  const q = ((quarterTurns % 4) + 4) % 4;
  if (q === 0) return src;
  const c = document.createElement('canvas');
  c.width = q % 2 ? src.height : src.width;
  c.height = q % 2 ? src.width : src.height;
  const g = c.getContext('2d', { willReadFrequently: true })!;
  g.translate(c.width / 2, c.height / 2);
  g.rotate((q * Math.PI) / 2);
  g.drawImage(src, -src.width / 2, -src.height / 2);
  return c;
}

export function crop(src: HTMLCanvasElement, r: Crop): HTMLCanvasElement {
  const x = Math.round(r.x * src.width);
  const y = Math.round(r.y * src.height);
  const w = Math.max(8, Math.round(r.w * src.width));
  const h = Math.max(8, Math.round(r.h * src.height));
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  c.getContext('2d', { willReadFrequently: true })!.drawImage(src, x, y, w, h, 0, 0, w, h);
  return c;
}

/** Luminance (0–255) of every pixel. */
export function grey(c: HTMLCanvasElement): Uint8ClampedArray {
  const d = c.getContext('2d', { willReadFrequently: true })!.getImageData(0, 0, c.width, c.height).data;
  const out = new Uint8ClampedArray(c.width * c.height);
  for (let i = 0, j = 0; j < out.length; i += 4, j++) out[j] = (d[i] * 299 + d[i + 1] * 587 + d[i + 2] * 114) / 1000;
  return out;
}

export function percentile(hist: Uint32Array, total: number, p: number) {
  const target = total * p;
  let acc = 0;
  for (let i = 0; i < 256; i++) {
    acc += hist[i];
    if (acc >= target) return i;
  }
  return 255;
}

export function histogram(g: Uint8ClampedArray) {
  const h = new Uint32Array(256);
  for (let i = 0; i < g.length; i++) h[g[i]]++;
  return h;
}

/** Builds the tone curve for the given settings. */
export function lut(a: Adjust, hist?: Uint32Array, total = 0): Uint8ClampedArray {
  let lo = 0;
  let hi = 255;
  if (a.levels && hist && total) {
    lo = percentile(hist, total, 0.01);
    hi = percentile(hist, total, 0.99);
    if (hi - lo < 16) {
      lo = 0;
      hi = 255;
    }
  }
  const c = a.contrast / 100;
  const k = c >= 0 ? 1 + c * 2 : 1 + c; // up to ×3, down to ×0
  const b = (a.brightness / 100) * 0.5;
  const out = new Uint8ClampedArray(256);
  for (let v = 0; v < 256; v++) {
    let x = (v - lo) / (hi - lo);
    x = (x - 0.5) * k + 0.5 + b;
    x = Math.min(1, Math.max(0, x));
    x = Math.pow(x, 1 / a.gamma);
    if (a.invert) x = 1 - x;
    out[v] = Math.round(x * 255);
  }
  return out;
}

/** Rotated + cropped + tone-adjusted grey image. */
export function render(src: HTMLCanvasElement, turns: number, r: Crop, a: Adjust): HTMLCanvasElement {
  const c = crop(rotate(src, turns), r);
  const g = grey(c);
  const curve = lut(a, histogram(g), g.length);
  const ctx = c.getContext('2d', { willReadFrequently: true })!;
  const img = ctx.getImageData(0, 0, c.width, c.height);
  const d = img.data;
  for (let i = 0, j = 0; j < g.length; i += 4, j++) {
    const v = curve[g[j]];
    d[i] = d[i + 1] = d[i + 2] = v;
    d[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  return c;
}
