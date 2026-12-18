/** Image handling for the request reader: load, rotate, crop and clean a photo before OCR. */

export interface Crop {
  /** Normalised 0–1 rectangle in the rotated image. */
  x: number;
  y: number;
  w: number;
  h: number;
}

export const FULL: Crop = { x: 0, y: 0, w: 1, h: 1 };

const MAX_SIDE = 2400;

/** Decodes a photo (EXIF orientation applied) into a canvas no larger than MAX_SIDE. */
export async function loadImage(file: Blob): Promise<HTMLCanvasElement> {
  const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
  const k = Math.min(1, MAX_SIDE / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas');
  c.width = Math.round(bmp.width * k);
  c.height = Math.round(bmp.height * k);
  c.getContext('2d')!.drawImage(bmp, 0, 0, c.width, c.height);
  bmp.close();
  return c;
}

/** Rotates by a quarter turn clockwise. */
export function rotate(src: HTMLCanvasElement): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = src.height;
  c.height = src.width;
  const g = c.getContext('2d')!;
  g.translate(c.width, 0);
  g.rotate(Math.PI / 2);
  g.drawImage(src, 0, 0);
  return c;
}

/**
 * Crops, then evens out the lighting: each pixel is divided by the local paper brightness
 * (removes phone shadows and yellow paper), and contrast is stretched. Output is greyscale.
 */
export function prepare(src: HTMLCanvasElement, crop: Crop = FULL): HTMLCanvasElement {
  const sx = Math.round(crop.x * src.width);
  const sy = Math.round(crop.y * src.height);
  const sw = Math.max(1, Math.round(crop.w * src.width));
  const sh = Math.max(1, Math.round(crop.h * src.height));
  // Small crops are enlarged: Tesseract reads best when letters are 25–40 px high.
  const k = Math.min(2.5, Math.max(1, 1400 / Math.max(sw, sh)));
  const w = Math.round(sw * k);
  const h = Math.round(sh * k);
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d', { willReadFrequently: true })!;
  g.imageSmoothingQuality = 'high';
  g.drawImage(src, sx, sy, sw, sh, 0, 0, w, h);
  const img = g.getImageData(0, 0, w, h);
  const px = img.data;
  const n = w * h;

  const grey = new Float32Array(n);
  for (let i = 0; i < n; i++) grey[i] = 0.299 * px[i * 4] + 0.587 * px[i * 4 + 1] + 0.114 * px[i * 4 + 2];

  // Local paper level, estimated on a 4× smaller grid: block maximum (so ink does not darken it),
  // a small dilation, then a wide box blur.
  const f = 4;
  const bw = Math.ceil(w / f);
  const bh = Math.ceil(h / f);
  const small = new Float32Array(bw * bh);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const j = ((y / f) | 0) * bw + ((x / f) | 0);
    if (grey[y * w + x] > small[j]) small[j] = grey[y * w + x];
  }
  const bright = maxFilter(small, bw, bh, 2);
  const r = Math.max(3, Math.round(Math.min(bw, bh) / 14));
  const sat = new Float64Array((bw + 1) * (bh + 1));
  for (let y = 0; y < bh; y++) {
    let row = 0;
    for (let x = 0; x < bw; x++) {
      row += bright[y * bw + x];
      sat[(y + 1) * (bw + 1) + x + 1] = sat[y * (bw + 1) + x + 1] + row;
    }
  }
  const bg = new Float32Array(bw * bh);
  for (let y = 0; y < bh; y++) {
    const y0 = Math.max(0, y - r);
    const y1 = Math.min(bh, y + r + 1);
    for (let x = 0; x < bw; x++) {
      const x0 = Math.max(0, x - r);
      const x1 = Math.min(bw, x + r + 1);
      const sum = sat[y1 * (bw + 1) + x1] - sat[y0 * (bw + 1) + x1] - sat[y1 * (bw + 1) + x0] + sat[y0 * (bw + 1) + x0];
      bg[y * bw + x] = sum / ((x1 - x0) * (y1 - y0));
    }
  }
  const out = new Float32Array(n);
  for (let y = 0; y < h; y++) {
    const row = ((y / f) | 0) * bw;
    for (let x = 0; x < w; x++) out[y * w + x] = Math.min(1, grey[y * w + x] / Math.max(bg[row + ((x / f) | 0)], 1));
  }

  // Contrast stretch between the 1st percentile (ink) and pure paper.
  const hist = new Uint32Array(256);
  for (let i = 0; i < n; i++) hist[Math.round(out[i] * 255)]++;
  let lo = 0;
  for (let acc = 0; lo < 255 && (acc += hist[lo]) < n * 0.01; lo++);
  const hi = 245;
  const span = Math.max(20, hi - lo);
  for (let i = 0; i < n; i++) {
    const v = Math.max(0, Math.min(255, ((out[i] * 255 - lo) / span) * 255));
    px[i * 4] = px[i * 4 + 1] = px[i * 4 + 2] = v;
    px[i * 4 + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  return c;
}

/** Separable max filter (grey dilation) with a square window of radius r. */
function maxFilter(src: Float32Array, w: number, h: number, r: number): Float32Array {
  const tmp = new Float32Array(src.length);
  const dst = new Float32Array(src.length);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let m = 0;
      for (let k = Math.max(0, x - r); k <= Math.min(w - 1, x + r); k++) m = Math.max(m, src[y * w + k]);
      tmp[y * w + x] = m;
    }
  }
  for (let x = 0; x < w; x++) {
    for (let y = 0; y < h; y++) {
      let m = 0;
      for (let k = Math.max(0, y - r); k <= Math.min(h - 1, y + r); k++) m = Math.max(m, tmp[k * w + x]);
      dst[y * w + x] = m;
    }
  }
  return dst;
}
