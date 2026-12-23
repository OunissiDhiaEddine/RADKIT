import type { Analysis, Mode } from './model';
import { opNorm } from './findings';

/**
 * Small add-ons trained by scripts/model/train/fit.py on top of the models' pooled image features:
 * a tuberculosis head and a "does this look like a chest X-ray?" check. Both are optional:
 * when their files are missing the app simply does not show them.
 */

interface Head {
  w: number[];
  b: number;
}
interface ModeStats {
  auc: number;
  threshold: number;
  sens: number;
  spec: number;
  nih_flag_rate?: number;
}
export interface TbHead {
  version: number;
  trained: string;
  data: string;
  dense: Head;
  res: Head;
  fast: ModeStats;
  precision: ModeStats;
}
interface GateMeta {
  dim: number;
  k: number;
  resid_var: number;
  threshold: number;
  accept_heldout: number;
  reject_negatives: number;
}
/** Frontal chest film classifier (scripts/model/train/fit_view.py): logistic regression on the DenseNet features. */
interface ViewHead {
  w: number[];
  b: number;
  ok: number;
  block: number;
}
export interface Gate {
  view?: ViewHead;
  meta: GateMeta;
  mu: Float32Array;
  comps: Float32Array;
  vars: Float32Array;
}

const CACHE = 'radkit-models-v1';

async function cachedFetch(url: string): Promise<Response | null> {
  try {
    const c = await caches.open(CACHE);
    const hit = await c.match(url);
    if (hit) return hit;
    const res = await fetch(url);
    // a missing file can come back as the app page (SPA fallback): never cache or use that
    if (!res.ok || res.headers.get('content-type')?.includes('text/html')) return null;
    await c.put(url, res.clone());
    return res;
  } catch {
    try {
      const res = await fetch(url);
      return res.ok && !res.headers.get('content-type')?.includes('text/html') ? res : null;
    } catch {
      return null;
    }
  }
}

let tbP: Promise<TbHead | null> | null = null;
export function loadTb() {
  tbP ??= cachedFetch('/models/tb-head.v2.json')
    .then((r) => (r && r.headers.get('content-type')?.includes('json') !== false ? r.json() : null))
    .catch(() => null);
  return tbP;
}

let gateP: Promise<Gate | null> | null = null;
export function loadGate() {
  gateP ??= (async () => {
    const v = await cachedFetch('/models/cxr-view.v1.json');
    if (v) {
      const view = (await v.json().catch(() => null)) as ViewHead | null;
      if (view && view.w?.length) return { view, meta: { dim: view.w.length } as GateMeta, mu: new Float32Array(), comps: new Float32Array(), vars: new Float32Array() };
    }
    const [m, b] = await Promise.all([cachedFetch('/models/cxr-gate.v1.json'), cachedFetch('/models/cxr-gate.v1.bin')]);
    if (!m || !b) return null;
    const meta = (await m.json()) as GateMeta;
    const all = new Float32Array(await b.arrayBuffer());
    const { dim, k } = meta;
    if (all.length !== dim + k * dim + k) return null;
    return { meta, mu: all.subarray(0, dim), comps: all.subarray(dim, dim + k * dim), vars: all.subarray(dim + k * dim) };
  })().catch(() => null);
  return gateP;
}

const sigmoid = (x: number) => 1 / (1 + Math.exp(-x));
const dot = (w: number[], f: Float32Array) => {
  let s = 0;
  for (let i = 0; i < w.length; i++) s += w[i] * f[i];
  return s;
};

export interface TbResult {
  /** Raw head probability. */
  score: number;
  /** Score normalised to the threshold, like the findings: 0.5 = threshold. */
  norm: number;
  /** Which films the head was trained and measured on. */
  data: string;
  threshold: number;
  flagged: boolean;
  stats: ModeStats;
}

export function tbScore(head: TbHead, a: Analysis): TbResult | null {
  const d = a.feats.dense;
  if (!d || d.length !== head.dense.w.length) return null;
  let p = sigmoid(dot(head.dense.w, d) + head.dense.b);
  let mode: Mode = 'fast';
  const r = a.feats.res;
  if (a.mode === 'precision' && r && r.length === head.res.w.length) {
    p = (p + sigmoid(dot(head.res.w, r) + head.res.b)) / 2;
    mode = 'precision';
  }
  const stats = head[mode];
  return { score: p, norm: opNorm(p, stats.threshold), data: head.data, threshold: stats.threshold, flagged: p >= stats.threshold, stats };
}

/** Above threshold × FAR the image is clearly not a chest film and the results are hidden. Between the two,
 *  results are shown with a warning: films from other hospitals and phone photos often land just above the threshold. */
const FAR = 1.35;

/** Distance of the DenseNet features to the chest-film distribution; above the threshold = not like a chest X-ray. */
export function gateCheck(g: Gate, a: Analysis): { distance: number; ok: boolean; far: boolean } | null {
  const f = a.feats.dense;
  if (g.view) {
    if (!f || f.length !== g.view.w.length) return null;
    const p = sigmoid(dot(g.view.w, f) + g.view.b);
    return { distance: p, ok: p >= g.view.ok, far: p < g.view.block };
  }
  const { dim, k, resid_var, threshold } = g.meta;
  if (!f || f.length !== dim) return null;
  const x = new Float64Array(dim);
  for (let i = 0; i < dim; i++) x[i] = f[i] - g.mu[i];
  let maha = 0;
  const r = Float64Array.from(x);
  for (let j = 0; j < k; j++) {
    const row = g.comps.subarray(j * dim, (j + 1) * dim);
    let c = 0;
    for (let i = 0; i < dim; i++) c += x[i] * row[i];
    maha += (c * c) / g.vars[j];
    for (let i = 0; i < dim; i++) r[i] -= c * row[i];
  }
  let rr = 0;
  for (let i = 0; i < dim; i++) rr += r[i] * r[i];
  const distance = Math.sqrt((maha / k + rr / resid_var) / 2);
  return { distance, ok: distance <= threshold, far: distance > threshold * FAR };
}
