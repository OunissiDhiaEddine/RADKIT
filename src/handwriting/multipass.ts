import { scoreReading } from './match';
import { recognize, type OcrProgress, type OcrResult, type PageMode } from './ocr';

/**
 * Reads the photo with several page layouts and keeps the reading that makes the most sense as an
 * exam request. Tesseract's automatic layout sometimes files a handwritten line as a picture and
 * drops it; reading the same image as sparse text or as one block usually recovers it.
 */
const PASSES: PageMode[] = [3, 11, 6];

export async function readBest(image: HTMLCanvasElement, progress?: OcrProgress): Promise<OcrResult> {
  let best: (OcrResult & { score: number }) | null = null;
  for (let i = 0; i < PASSES.length; i++) {
    const r = await recognize(image, progress && ((stage, p) => progress(stage, stage === 'reading' ? (i + p) / PASSES.length : p)), PASSES[i]);
    const score = scoreReading(r.text);
    if (!best || score > best.score + 1e-6) best = { ...r, score };
  }
  return best!;
}
