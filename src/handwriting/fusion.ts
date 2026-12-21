import { loadHtr, readLine } from './htr';
import { clusterLines, pad, pick, type Cluster } from './lines';
import { scoreReading } from './match';
import { recognize, type OcrProgress, type OcrResult, type PageMode } from './ocr';

/**
 * Reads a request with both engines and keeps, line by line, the reading that makes the most sense.
 *
 * 1. Tesseract reads the page with three layouts (automatic, sparse, one block): it is good at
 *    finding where the lines are and at printed text, and one layout often finds a line another drops.
 * 2. The lines it found are merged across layouts, then each handwritten-looking line is read again
 *    by the handwriting model (TrOCR, see htr.ts), which is far better at handwriting.
 * 3. For every line, the candidate readings are ranked by how well they parse into an exam request
 *    (scoreReading) and by each engine's own confidence; the best one is kept.
 * If the handwriting model cannot be loaded, the best Tesseract layout is used alone.
 */

const PASSES: PageMode[] = [3, 11, 6];
/** Lines Tesseract reads at least this sure of itself are printed text: no need for the model. */
const PRINTED_CONF = 92;
/** Upper bound on model calls per photo (≈0.5–1.5 s each on a phone). */
const MAX_MODEL_LINES = 14;

export interface FusedResult extends OcrResult {
  /** True when the handwriting model took part. */
  model: boolean;
}

export async function readFused(image: HTMLCanvasElement, progress?: OcrProgress): Promise<FusedResult> {
  // The handwriting model downloads while Tesseract reads.
  let waiting = false;
  const htr = loadHtr((p) => waiting && progress?.('engine', p)).then(
    () => true,
    (e) => (console.warn('Handwriting model unavailable, Tesseract only', e), false)
  );
  const steps = PASSES.length + 2;
  const results: OcrResult[] = [];
  for (let i = 0; i < PASSES.length; i++) {
    results.push(await recognize(image, progress && ((stage, p) => progress(stage, stage === 'reading' ? (i + p) / steps : p)), PASSES[i]));
  }
  let tessBest = results[0];
  let tessScore = -Infinity;
  for (const r of results) {
    const s = scoreReading(r.text);
    if (s > tessScore + 1e-6) ((tessScore = s), (tessBest = r));
  }
  const clusters = clusterLines(
    results.map((r) => r.lines),
    image.width,
    image.height
  );
  if (!clusters.length) return { ...tessBest, model: false };
  waiting = true;
  progress?.('engine', 0);
  const ready = await htr;
  waiting = false;
  if (!ready) return { ...tessBest, model: false };

  // Lines worth the model's time: not obviously printed, least sure first.
  const sureness = (c: Cluster) => Math.max(...c.tess.map((t) => t.conf));
  const todo = clusters
    .filter((c) => sureness(c) < PRINTED_CONF)
    .sort((a, b) => sureness(a) - sureness(b))
    .slice(0, MAX_MODEL_LINES);
  const model = new Map<Cluster, { text: string; conf: number }>();
  for (let i = 0; i < todo.length; i++) {
    progress?.('reading', (PASSES.length + (2 * i) / todo.length) / steps);
    try {
      const r = await readLine(image, pad(todo[i].box, image.width, image.height));
      if (r.text) model.set(todo[i], { text: r.text, conf: r.conf });
    } catch (e) {
      console.warn('Handwriting model failed on a line', e);
    }
  }
  progress?.('reading', 1);

  const chosen = clusters.map((c) => {
    const m = model.get(c);
    return pick([...(m ? [m] : []), ...c.tess.map((t) => ({ text: t.text, conf: t.conf / 100 }))]);
  });
  const text = chosen
    .map((c) => c.text.trim())
    .filter(Boolean)
    .join('\n');
  // Guard: never do worse, as a request, than the best Tesseract layout on its own.
  if (scoreReading(tessBest.text) > scoreReading(text) + 0.5) return { ...tessBest, model: true };
  const weight = chosen.reduce((s, c) => s + c.text.length, 0) || 1;
  const confidence = (100 * chosen.reduce((s, c) => s + c.conf * c.text.length, 0)) / weight;
  return { text, confidence, lines: results[0].lines, model: true };
}
