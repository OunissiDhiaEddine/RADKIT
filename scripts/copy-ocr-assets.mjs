// Copies the on-device OCR engine (Tesseract, WebAssembly) and its French and English models
// into public/ocr so the request reader is served by RADKIT itself and works offline.
// Runs before `dev` and `build`.
import { copyFileSync, mkdirSync, existsSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';

const require = createRequire(import.meta.url);
const dir = (pkg) => dirname(require.resolve(`${pkg}/package.json`));
const out = 'public/ocr';
mkdirSync(join(out, 'lang'), { recursive: true });

const files = [
  [join(dir('tesseract.js'), 'dist/worker.min.js'), join(out, 'worker.min.js')],
  [join(dir('tesseract.js-core'), 'tesseract-core-lstm.wasm.js'), join(out, 'tesseract-core-lstm.wasm.js')],
  [join(dir('tesseract.js-core'), 'tesseract-core-relaxedsimd-lstm.wasm.js'), join(out, 'tesseract-core-relaxedsimd-lstm.wasm.js')],
  // "best_int" LSTM models: small and the most accurate on handwriting in our tests.
  [join(dir('@tesseract.js-data/fra'), '4.0.0_best_int/fra.traineddata.gz'), join(out, 'lang/fra.traineddata.gz')],
  [join(dir('@tesseract.js-data/eng'), '4.0.0_best_int/eng.traineddata.gz'), join(out, 'lang/eng.traineddata.gz')]
];
let size = 0;
for (const [from, to] of files) {
  if (!existsSync(from)) throw new Error(`OCR asset missing: ${from}`);
  copyFileSync(from, to);
  size += statSync(to).size;
}
console.log(`OCR assets copied to ${out} (${(size / 1e6).toFixed(1)} MB).`);
