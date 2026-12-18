import type { InferenceSession, Tensor } from 'onnxruntime-web';
import type { Box } from './lines';

/**
 * Handwriting line reader: TrOCR-small (Microsoft, MIT), fine-tuned for French handwriting and
 * exam-request vocabulary (see scripts/model/train_trocr.py), int8 ONNX run on-device by
 * onnxruntime-web. One call reads one line of writing.
 */

const VERSION = 'v1';
export const HTR_FILES = {
  enc: `/models/trocr-enc.${VERSION}.onnx`,
  dec: `/models/trocr-dec.${VERSION}.onnx`,
  vocab: `/models/trocr-vocab.${VERSION}.json`
};
/** Download size, for the progress bar when the server sends no length. */
const BYTES = { enc: 23_800_000, dec: 40_200_000, vocab: 700_000 };
const CACHE = 'radkit-models-v1';
const SIZE = 384;
const START = 2;
const BOS = 0;
const EOS = 2;
const MAX_TOKENS = 48;

export interface LineReading {
  text: string;
  /** Geometric mean of the token probabilities, 0–1. */
  conf: number;
  /** Lowest token probability, 0–1: one unsure letter is enough to doubt a word. */
  minConf: number;
}

interface Engine {
  ort: typeof import('onnxruntime-web/wasm');
  enc: InferenceSession;
  dec: InferenceSession;
  pieces: string[];
  /** Tokens the model may write: Latin script, digits and the usual punctuation only. */
  allowed: Uint8Array;
}

let engine: Promise<Engine> | null = null;
/** Download progress, shared by every caller waiting on the same download. */
let progressNow = 0;
let listener: ((p: number) => void) | null = null;

async function fetchCached(url: string, expected: number, onBytes: (n: number) => void): Promise<ArrayBuffer> {
  let cache: Cache | null = null;
  try {
    cache = await caches.open(CACHE);
    const hit = await cache.match(url);
    if (hit) {
      const b = await hit.arrayBuffer();
      onBytes(b.byteLength);
      return b;
    }
  } catch {
    cache = null;
  }
  const res = await fetch(url);
  if (!res.ok || !res.body) throw new Error(`${url} ${res.status}`);
  const reader = res.body.getReader();
  const chunks: Uint8Array[] = [];
  let got = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    got += value.length;
    onBytes(Math.min(got, expected));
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
  return buf.buffer;
}

const LATIN = /^[\p{Script=Latin}0-9▁ .,;:!?'’"()\-+/°%&*#=<>@\[\]_]+$/u;

export function loadHtr(onProgress?: (p: number) => void): Promise<Engine> {
  if (onProgress) {
    listener = onProgress;
    onProgress(progressNow);
  }
  const report = (p: number) => ((progressNow = p), listener?.(p));
  engine ??= (async () => {
    const total = BYTES.enc + BYTES.dec + BYTES.vocab;
    const got = { enc: 0, dec: 0, vocab: 0 };
    const tick = (k: keyof typeof got) => (n: number) => {
      got[k] = n;
      report(Math.min(0.99, (got.enc + got.dec + got.vocab) / total));
    };
    const [ort, wasmUrl, enc, dec, vocab] = await Promise.all([
      import('onnxruntime-web/wasm'),
      import('onnxruntime-web/ort-wasm-simd-threaded.wasm?url').then((m) => m.default as string),
      fetchCached(HTR_FILES.enc, BYTES.enc, tick('enc')),
      fetchCached(HTR_FILES.dec, BYTES.dec, tick('dec')),
      fetchCached(HTR_FILES.vocab, BYTES.vocab, tick('vocab'))
    ]);
    ort.env.wasm.wasmPaths = { wasm: wasmUrl };
    ort.env.wasm.numThreads = self.crossOriginIsolated ? Math.min(4, navigator.hardwareConcurrency || 1) : 1;
    const opts: InferenceSession.SessionOptions = { executionProviders: ['wasm'], graphOptimizationLevel: 'all' };
    const pieces = JSON.parse(new TextDecoder().decode(vocab)) as string[];
    const allowed = new Uint8Array(pieces.length);
    pieces.forEach((p, i) => (allowed[i] = i === EOS || (i > 3 && LATIN.test(p)) ? 1 : 0));
    const e: Engine = {
      ort,
      enc: await ort.InferenceSession.create(new Uint8Array(enc), opts),
      dec: await ort.InferenceSession.create(new Uint8Array(dec), opts),
      pieces,
      allowed
    };
    report(1);
    return e;
  })().catch((err) => {
    engine = null;
    throw err;
  });
  return engine;
}

export async function isHtrCached() {
  try {
    const c = await caches.open(CACHE);
    return !!(await c.match(HTR_FILES.dec)) && !!(await c.match(HTR_FILES.enc));
  } catch {
    return false;
  }
}

/** The line as the model expects it: RGB 384 × 384 (stretched), scaled to −1…1. */
function toInput(src: HTMLCanvasElement, b: Box): Float32Array {
  const c = document.createElement('canvas');
  c.width = c.height = SIZE;
  const g = c.getContext('2d', { willReadFrequently: true })!;
  g.imageSmoothingQuality = 'high';
  g.drawImage(src, b.x0, b.y0, b.x1 - b.x0, b.y1 - b.y0, 0, 0, SIZE, SIZE);
  const px = g.getImageData(0, 0, SIZE, SIZE).data;
  const n = SIZE * SIZE;
  const out = new Float32Array(3 * n);
  for (let i = 0; i < n; i++) {
    out[i] = px[i * 4] / 127.5 - 1;
    out[n + i] = px[i * 4 + 1] / 127.5 - 1;
    out[2 * n + i] = px[i * 4 + 2] / 127.5 - 1;
  }
  return out;
}

/** Reads one line of writing (box in the canvas' pixels). Greedy decoding. */
export async function readLine(src: HTMLCanvasElement, box: Box): Promise<LineReading> {
  const { ort, enc, dec, pieces, allowed } = await loadHtr();
  const pixels = new ort.Tensor('float32', toInput(src, box), [1, 3, SIZE, SIZE]);
  const hidden = (await enc.run({ pixel_values: pixels })).hidden as Tensor;
  const ids = [START, BOS];
  let logSum = 0;
  let minP = 1;
  for (let step = 0; step < MAX_TOKENS; step++) {
    const out = await dec.run({ ids: new ort.Tensor('int64', BigInt64Array.from(ids.map(BigInt)), [1, ids.length]), hidden });
    const logits = out.logits.data as Float32Array;
    let best = -1;
    let max = -Infinity;
    for (let i = 0; i < logits.length; i++) if (allowed[i] && logits[i] > max) ((max = logits[i]), (best = i));
    let z = 0;
    for (let i = 0; i < logits.length; i++) if (allowed[i]) z += Math.exp(logits[i] - max);
    const p = 1 / z;
    logSum += Math.log(p);
    minP = Math.min(minP, p);
    if (best === EOS) break;
    ids.push(best);
    // A model stuck repeating itself is not reading anything any more.
    if (ids.length > 8 && ids.slice(-3).join() === ids.slice(-6, -3).join()) break;
  }
  const n = ids.length - 1;
  const text = ids
    .slice(2)
    .map((i) => pieces[i])
    .join('')
    .replace(/▁/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return { text, conf: Math.exp(logSum / Math.max(1, n)), minConf: minP };
}
