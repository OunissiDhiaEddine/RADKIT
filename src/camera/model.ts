import type { InferenceSession } from 'onnxruntime-web';
import { FINDINGS, opNorm } from './findings';

export const MODEL_URL = '/models/xrv-densenet121-all.v2.onnx';
export const MODEL_BYTES = 14_464_333;
const CACHE = 'radkit-models-v1';
export const INPUT = 224;
const GRID = 7;

export interface Analysis {
  /** Operating-point-normalised scores, in FINDINGS order. */
  scores: number[];
  /** Class activation maps, FINDINGS.length × 7 × 7. */
  cams: Float32Array;
  /** The 224 × 224 grey image the model actually saw. */
  input: ImageData;
  ms: number;
  backend: string;
}

let sessionPromise: Promise<InferenceSession> | null = null;

async function fetchModel(onProgress?: (p: number) => void): Promise<ArrayBuffer> {
  let cache: Cache | null = null;
  try {
    cache = await caches.open(CACHE);
    const hit = await cache.match(MODEL_URL);
    if (hit) {
      onProgress?.(1);
      return hit.arrayBuffer();
    }
  } catch {
    cache = null;
  }
  const res = await fetch(MODEL_URL);
  if (!res.ok || !res.body) throw new Error(`model ${res.status}`);
  const total = Number(res.headers.get('content-length')) || MODEL_BYTES;
  const reader = res.body.getReader();
  const chunks: Uint8Array[] = [];
  let got = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    got += value.length;
    onProgress?.(Math.min(0.99, got / total));
  }
  const buf = new Uint8Array(got);
  let o = 0;
  for (const c of chunks) {
    buf.set(c, o);
    o += c.length;
  }
  try {
    await cache?.put(MODEL_URL, new Response(buf, { headers: { 'content-type': 'application/octet-stream' } }));
  } catch {
    /* storage full or private mode: keep going without the cache */
  }
  onProgress?.(1);
  return buf.buffer;
}

export async function isModelCached() {
  try {
    const c = await caches.open(CACHE);
    return !!(await c.match(MODEL_URL));
  } catch {
    return false;
  }
}

export function loadModel(onProgress?: (p: number) => void) {
  if (!sessionPromise) {
    sessionPromise = (async () => {
      const [ort, wasmUrl, buf] = await Promise.all([
        import('onnxruntime-web/wasm'),
        import('onnxruntime-web/ort-wasm-simd-threaded.wasm?url').then((m) => m.default as string),
        fetchModel(onProgress)
      ]);
      ort.env.wasm.wasmPaths = { wasm: wasmUrl };
      ort.env.wasm.numThreads = self.crossOriginIsolated ? Math.min(4, navigator.hardwareConcurrency || 1) : 1;
      return ort.InferenceSession.create(new Uint8Array(buf), {
        executionProviders: ['wasm'],
        graphOptimizationLevel: 'all'
      });
    })().catch((e) => {
      sessionPromise = null;
      throw e;
    });
  }
  return sessionPromise;
}

/** Centre square crop of the source, resized to 224 × 224 grey (what the model expects). */
export function toModelInput(src: HTMLCanvasElement): ImageData {
  const side = Math.min(src.width, src.height);
  const sx = (src.width - side) / 2;
  const sy = (src.height - side) / 2;
  // Downscale in halving steps for a smoother, anti-aliased result.
  let cur: HTMLCanvasElement = src;
  let cx = sx;
  let cy = sy;
  let cs = side;
  while (cs > INPUT * 2) {
    const next = document.createElement('canvas');
    const s = Math.round(cs / 2);
    next.width = next.height = s;
    const g = next.getContext('2d')!;
    g.imageSmoothingQuality = 'high';
    g.drawImage(cur, cx, cy, cs, cs, 0, 0, s, s);
    cur = next;
    cx = cy = 0;
    cs = s;
  }
  const out = document.createElement('canvas');
  out.width = out.height = INPUT;
  const g = out.getContext('2d', { willReadFrequently: true })!;
  g.imageSmoothingQuality = 'high';
  g.drawImage(cur, cx, cy, cs, cs, 0, 0, INPUT, INPUT);
  return g.getImageData(0, 0, INPUT, INPUT);
}

export async function analyse(src: HTMLCanvasElement, onProgress?: (p: number) => void): Promise<Analysis> {
  const session = await loadModel(onProgress);
  const ort = await import('onnxruntime-web/wasm');
  const input = toModelInput(src);
  const px = input.data;
  const data = new Float32Array(INPUT * INPUT);
  for (let i = 0; i < data.length; i++) {
    const v = (px[i * 4] + px[i * 4 + 1] + px[i * 4 + 2]) / 3;
    data[i] = (v / 255) * 2048 - 1024;
  }
  const t0 = performance.now();
  const out = await session.run({ image: new ort.Tensor('float32', data, [1, 1, INPUT, INPUT]) });
  const ms = performance.now() - t0;
  const probs = out.probs.data as Float32Array;
  const cams = out.cam.data as Float32Array;
  return {
    scores: FINDINGS.map((fd, i) => opNorm(probs[i], fd.th)),
    cams: cams.slice(0, FINDINGS.length * GRID * GRID),
    input,
    ms,
    backend: 'wasm'
  };
}

/** Renders one class activation map as a translucent heatmap (224 × 224). */
export function camToCanvas(cams: Float32Array, k: number): HTMLCanvasElement {
  const n = GRID * GRID;
  const m = cams.subarray(k * n, k * n + n);
  let lo = Infinity;
  let hi = -Infinity;
  for (const v of m) {
    lo = Math.min(lo, v);
    hi = Math.max(hi, v);
  }
  const small = document.createElement('canvas');
  small.width = small.height = GRID;
  const sg = small.getContext('2d')!;
  const img = sg.createImageData(GRID, GRID);
  for (let i = 0; i < n; i++) {
    const t = hi > lo ? (m[i] - lo) / (hi - lo) : 0;
    const [r, g, b] = ramp(t);
    img.data[i * 4] = r;
    img.data[i * 4 + 1] = g;
    img.data[i * 4 + 2] = b;
    // Only the hottest part is drawn, so the film stays readable.
    img.data[i * 4 + 3] = Math.round(255 * Math.pow(Math.max(0, (t - 0.45) / 0.55), 1.3) * 0.7);
  }
  sg.putImageData(img, 0, 0);
  const big = document.createElement('canvas');
  big.width = big.height = INPUT;
  const bg = big.getContext('2d')!;
  bg.imageSmoothingEnabled = true;
  bg.imageSmoothingQuality = 'high';
  bg.drawImage(small, 0, 0, INPUT, INPUT);
  return big;
}

function ramp(t: number): [number, number, number] {
  // amber → red, the app's warning colours
  const stops: [number, number, number][] = [
    [240, 190, 60],
    [240, 140, 30],
    [220, 38, 58]
  ];
  const x = Math.min(1, Math.max(0, t)) * (stops.length - 1);
  const i = Math.min(stops.length - 2, Math.floor(x));
  const u = x - i;
  return [0, 1, 2].map((c) => Math.round(stops[i][c] + (stops[i + 1][c] - stops[i][c]) * u)) as [number, number, number];
}
