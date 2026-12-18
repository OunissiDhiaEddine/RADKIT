import type { LoggerMessage, Worker } from 'tesseract.js';

/**
 * On-device text recognition (Tesseract LSTM, WebAssembly). Engine and models are served
 * by RADKIT from /ocr (see scripts/copy-ocr-assets.mjs): nothing is sent anywhere.
 */

export type OcrStage = 'engine' | 'reading';
export type OcrProgress = (stage: OcrStage, progress: number) => void;

export interface OcrResult {
  text: string;
  /** Tesseract's mean word confidence, 0–100. */
  confidence: number;
}

let worker: Promise<Worker> | null = null;
let onProgress: OcrProgress | null = null;

function log(m: LoggerMessage) {
  if (!onProgress) return;
  if (m.status === 'recognizing text') onProgress('reading', m.progress);
  else onProgress('engine', m.status.startsWith('loading language') ? 0.3 + m.progress * 0.6 : m.status.startsWith('initializing api') ? 0.95 : 0.1 + m.progress * 0.2);
}

function getWorker(): Promise<Worker> {
  worker ??= (async () => {
    const [{ createWorker, OEM }, { relaxedSimd }] = await Promise.all([import('tesseract.js'), import('wasm-feature-detect')]);
    const core = (await relaxedSimd()) ? 'tesseract-core-relaxedsimd-lstm.wasm.js' : 'tesseract-core-lstm.wasm.js';
    const w = await createWorker(['fra', 'eng'], OEM.LSTM_ONLY, {
      workerPath: '/ocr/worker.min.js',
      corePath: `/ocr/${core}`,
      langPath: '/ocr/lang',
      gzip: true,
      workerBlobURL: false,
      logger: log
    });
    await w.setParameters({ preserve_interword_spaces: '1' });
    return w;
  })().catch((e) => {
    worker = null;
    throw e;
  });
  return worker;
}

/** Starts downloading the engine in the background (≈8 MB the first time, then cached). */
export function warmUp() {
  getWorker().catch(() => {});
}

/** Tesseract page segmentation: 3 = automatic layout, 6 = one block of text, 11 = sparse text. */
export type PageMode = 3 | 6 | 11;

export async function recognize(image: HTMLCanvasElement, progress?: OcrProgress, mode: PageMode = 3): Promise<OcrResult> {
  onProgress = progress ?? null;
  try {
    const w = await getWorker();
    progress?.('reading', 0);
    await w.setParameters({ tessedit_pageseg_mode: String(mode) as never });
    const { data } = await w.recognize(image, { rotateAuto: mode === 3 });
    return { text: data.text.replace(/\n{2,}/g, '\n').trim(), confidence: data.confidence };
  } finally {
    onProgress = null;
  }
}
