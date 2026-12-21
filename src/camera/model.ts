import type { InferenceSession } from 'onnxruntime-web';
import { FINDINGS, opNorm } from './findings';

/** The two on-device models. Both come from TorchXRayVision (Apache-2.0), see scripts/model/export_xrv.py.
 *  The ResNet is fine-tuned to read phone photos of films (scripts/model/train/train_robust.py, docs/MODEL_EVAL*.md). */
export const MODELS = {
  dense: { url: '/models/xrv-densenet121-all.v2.onnx', bytes: 14_464_333, size: 224 },
  res: { url: '/models/xrv-resnet50-512-robust.v1.onnx', bytes: 47_091_064, size: 512 }
} as const;
export type ModelKey = keyof typeof MODELS;
export type Mode = 'fast' | 'precision';

/** Test-time augmentation views (same as scripts/model/train/common.py): rotation in degrees, centre-crop fraction. */
const TTA: [number, number][] = [
  [0, 1],
  [5, 1],
  [-5, 1],
  [0, 0.9]
];

const CACHE = 'radkit-models-v1';

export interface Analysis {
  mode: Mode;
  /** Final operating-point-normalised score per finding (mean of the models that have that output). */
  scores: number[];
  /** Per model scores, NaN where the model has no usable output. */
  perModel: Partial<Record<ModelKey, number[]>>;
  /** Heatmap source per model: flattened [18 × g × g] maps and the grid side. */
  cams: Partial<Record<ModelKey, { data: Float32Array; grid: number }>>;
  /** Pooled image features per model (for the TB head and the chest X-ray check). */
  feats: Partial<Record<ModelKey, Float32Array>>;
  /** The grey square the models analysed (largest input). */
  input: ImageData;
  ms: number;
}

const sessions: Partial<Record<ModelKey, Promise<InferenceSession>>> = {};

/** Drops cached ONNX models the app no longer uses (e.g. the ResNet it replaced), to give the space back. */
async function pruneCache(cache: Cache) {
  const keep = new Set(Object.values(MODELS).map((m) => new URL(m.url, location.href).href));
  for (const req of await cache.keys()) if (req.url.endsWith('.onnx') && !keep.has(req.url)) await cache.delete(req);
}

async function fetchCached(url: string, bytes: number, onProgress?: (p: number) => void): Promise<ArrayBuffer> {
  let cache: Cache | null = null;
  try {
    cache = await caches.open(CACHE);
    await pruneCache(cache).catch(() => undefined);
    const hit = await cache.match(url);
    if (hit) {
      onProgress?.(1);
      return hit.arrayBuffer();
    }
  } catch {
    cache = null;
  }
  const res = await fetch(url);
  if (!res.ok || !res.body) throw new Error(`${url} ${res.status}`);
  const total = Number(res.headers.get('content-length')) || bytes;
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
    await cache?.put(url, new Response(buf, { headers: { 'content-type': 'application/octet-stream' } }));
  } catch {
    /* storage full or private mode: keep going without the cache */
  }
  onProgress?.(1);
  return buf.buffer;
}

export async function cachedModels(): Promise<Record<ModelKey, boolean>> {
  const out = { dense: false, res: false };
  try {
    const c = await caches.open(CACHE);
    for (const k of Object.keys(MODELS) as ModelKey[]) out[k] = !!(await c.match(MODELS[k].url));
  } catch {
    /* no Cache API */
  }
  return out;
}

async function runtime() {
  const [ort, wasmUrl] = await Promise.all([
    import('onnxruntime-web/wasm'),
    import('onnxruntime-web/ort-wasm-simd-threaded.wasm?url').then((m) => m.default as string)
  ]);
  ort.env.wasm.wasmPaths = { wasm: wasmUrl };
  ort.env.wasm.numThreads = self.crossOriginIsolated ? Math.min(4, navigator.hardwareConcurrency || 1) : 1;
  return ort;
}

function loadModel(k: ModelKey, onProgress?: (p: number) => void) {
  if (!sessions[k]) {
    sessions[k] = (async () => {
      const [ort, buf] = await Promise.all([runtime(), fetchCached(MODELS[k].url, MODELS[k].bytes, onProgress)]);
      return ort.InferenceSession.create(new Uint8Array(buf), { executionProviders: ['wasm'], graphOptimizationLevel: 'all' });
    })().catch((e) => {
      delete sessions[k];
      throw e;
    });
  }
  return sessions[k]!;
}

/** Shrinks the source in halving steps so its shorter side is about `target` (smooth, anti-aliased). */
function shrink(src: HTMLCanvasElement, target: number): HTMLCanvasElement {
  let cur = src;
  while (Math.min(cur.width, cur.height) > target * 2) {
    const next = document.createElement('canvas');
    next.width = Math.round(cur.width / 2);
    next.height = Math.round(cur.height / 2);
    const g = next.getContext('2d')!;
    g.imageSmoothingQuality = 'high';
    g.drawImage(cur, 0, 0, next.width, next.height);
    cur = next;
  }
  return cur;
}

/** One model view: rotate the whole image about its centre, then take the centre square (× zoom), at size × size. */
export function view(src: HTMLCanvasElement, size: number, rot = 0, zoom = 1): ImageData {
  const out = document.createElement('canvas');
  out.width = out.height = size;
  const g = out.getContext('2d', { willReadFrequently: true })!;
  g.fillStyle = '#000';
  g.fillRect(0, 0, size, size);
  g.imageSmoothingQuality = 'high';
  const side = Math.min(src.width, src.height) * zoom;
  g.translate(size / 2, size / 2);
  g.rotate((rot * Math.PI) / 180);
  g.scale(size / side, size / side);
  g.drawImage(src, -src.width / 2, -src.height / 2);
  return g.getImageData(0, 0, size, size);
}

function toTensorData(img: ImageData): Float32Array {
  const px = img.data;
  const n = img.width * img.height;
  const data = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const v = (px[i * 4] + px[i * 4 + 1] + px[i * 4 + 2]) / 3;
    data[i] = (v / 255) * 2048 - 1024;
  }
  return data;
}

/**
 * Fast mode: DenseNet-121, one view.
 * Precision mode: DenseNet-121 and ResNet-50 (512 px), four views each, scores averaged.
 */
export async function analyse(
  src: HTMLCanvasElement,
  mode: Mode,
  onProgress?: (p: number) => void,
  onStep?: (done: number, total: number) => void
): Promise<Analysis> {
  const keys: ModelKey[] = mode === 'precision' ? ['dense', 'res'] : ['dense'];
  const total = keys.reduce((a, k) => a + MODELS[k].bytes, 0);
  const got: Record<string, number> = {};
  const report = () => onProgress?.(keys.reduce((a, k) => a + (got[k] ?? 0) * MODELS[k].bytes, 0) / total);
  const sess = await Promise.all(
    keys.map((k) =>
      loadModel(k, (p) => {
        got[k] = p;
        report();
      })
    )
  );
  onProgress?.(1);
  const ort = await import('onnxruntime-web/wasm');
  const t0 = performance.now();
  const views = mode === 'precision' ? TTA : TTA.slice(0, 1);
  const res: Analysis = { mode, scores: [], perModel: {}, cams: {}, feats: {}, input: null as unknown as ImageData, ms: 0 };
  for (let m = 0; m < keys.length; m++) {
    const k = keys[m];
    const size = MODELS[k].size;
    const base = shrink(src, size);
    const sum = new Float64Array(FINDINGS.length);
    for (let v = 0; v < views.length; v++) {
      onStep?.(m * views.length + v + 1, keys.length * views.length);
      // let the UI paint the step before the (blocking) inference
      await new Promise((r) => setTimeout(r, 0));
      const img = view(base, size, views[v][0], views[v][1]);
      const out = await sess[m].run({ image: new ort.Tensor('float32', toTensorData(img), [1, 1, size, size]) });
      const p = out.probs.data as Float32Array;
      for (let i = 0; i < sum.length; i++) sum[i] += p[i] / views.length;
      if (v === 0) {
        const cam = out.cam.data as Float32Array;
        res.cams[k] = { data: cam.slice(), grid: Math.round(Math.sqrt(cam.length / FINDINGS.length)) };
        res.feats[k] = (out.feats.data as Float32Array).slice();
        if (!res.input || size > res.input.width) res.input = img;
      }
    }
    res.perModel[k] = FINDINGS.map((fd, i) => {
      const th = k === 'dense' ? fd.th : fd.thRes;
      return th == null ? NaN : opNorm(sum[i], th);
    });
  }
  res.scores = FINDINGS.map((_, i) => {
    const vals = keys.map((k) => res.perModel[k]![i]).filter((v) => !Number.isNaN(v));
    return vals.reduce((a, b) => a + b, 0) / vals.length;
  });
  res.ms = performance.now() - t0;
  return res;
}

/** How many of the models that read this finding put it above their threshold. */
export function agreement(a: Analysis, i: number) {
  const vals = Object.values(a.perModel)
    .map((s) => s![i])
    .filter((v) => !Number.isNaN(v));
  return { yes: vals.filter((v) => v >= 0.5).length, of: vals.length };
}

/** Renders the class activation map of finding k (averaged over models) as a translucent heatmap. */
export function camToCanvas(a: Analysis, k: number, size = 224): HTMLCanvasElement {
  const acc = new Float32Array(size * size);
  let used = 0;
  for (const key of Object.keys(a.cams) as ModelKey[]) {
    if (Number.isNaN(a.perModel[key]?.[k] ?? NaN)) continue;
    const { data, grid } = a.cams[key]!;
    const n = grid * grid;
    const m = data.subarray(k * n, k * n + n);
    let lo = Infinity;
    let hi = -Infinity;
    for (const v of m) {
      lo = Math.min(lo, v);
      hi = Math.max(hi, v);
    }
    // bilinear upsampling, cell centres aligned
    for (let y = 0; y < size; y++) {
      const gy = Math.min(grid - 1, Math.max(0, ((y + 0.5) / size) * grid - 0.5));
      const y0 = Math.floor(gy);
      const y1 = Math.min(grid - 1, y0 + 1);
      const fy = gy - y0;
      for (let x = 0; x < size; x++) {
        const gx = Math.min(grid - 1, Math.max(0, ((x + 0.5) / size) * grid - 0.5));
        const x0 = Math.floor(gx);
        const x1 = Math.min(grid - 1, x0 + 1);
        const fx = gx - x0;
        const v =
          m[y0 * grid + x0] * (1 - fx) * (1 - fy) + m[y0 * grid + x1] * fx * (1 - fy) + m[y1 * grid + x0] * (1 - fx) * fy + m[y1 * grid + x1] * fx * fy;
        acc[y * size + x] += hi > lo ? (v - lo) / (hi - lo) : 0;
      }
    }
    used++;
  }
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d')!;
  const img = g.createImageData(size, size);
  for (let i = 0; i < acc.length; i++) {
    const t = used ? acc[i] / used : 0;
    const [r, gg, b] = ramp(t);
    img.data[i * 4] = r;
    img.data[i * 4 + 1] = gg;
    img.data[i * 4 + 2] = b;
    // Only the hottest part is drawn, so the film stays readable.
    img.data[i * 4 + 3] = Math.round(255 * Math.pow(Math.max(0, (t - 0.45) / 0.55), 1.3) * 0.7);
  }
  g.putImageData(img, 0, 0);
  return c;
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
