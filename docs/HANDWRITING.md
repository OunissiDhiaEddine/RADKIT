# Request reader (beta)

Reads a photo of the doctor's handwritten exam request and lists the matching incidences.

## How it works

1. **Photo** (`src/handwriting/prep.ts`): EXIF orientation, optional quarter-turn rotation and crop, then the lighting is evened out (each pixel divided by the local paper brightness) and the contrast stretched.
2. **Text recognition** (`src/handwriting/ocr.ts`, `multipass.ts`): the photo is read with three page layouts (automatic, sparse text, single block) and the reading that parses best into exams (`scoreReading` in `match.ts`) is kept, because the automatic layout sometimes files a handwritten line as a picture and drops it. Engine: Tesseract 5 LSTM compiled to WebAssembly (`tesseract.js`), French + English `best_int` models. Everything runs in the browser; the photo is never uploaded. The engine and models (≈8 MB) are copied from `node_modules` into `public/ocr` by `scripts/copy-ocr-assets.mjs` before `dev` and `build`, downloaded the first time the tool is used, then cached by the service worker for offline use.
3. **Understanding the request** (`src/handwriting/match.ts`, vocabulary in `lexicon.ts`): the text is matched against body parts, views (face, profil, F+P, 3/4, AP, Lat…), eponyms (Blondeau, Lamy, Schuss, Lequesne, Hirtz…), sides (D/G, droit/gauche, R/L, bilatéral) and modifiers (au lit, debout, en charge, RI/RE). Matching tolerates the usual OCR confusions (r/p/k, f/l/$, g/6, c/(…) with a weighted edit distance, ignores names and common words, and flags requests for another modality (CT, MRI, ultrasound…) or for regions RADKIT does not cover yet.
4. **Result**: one card per region with side, a "read clearly / check" flag, the line it was read from, and the incidences. When only the region is written, the usual series is proposed and labelled as such.

The text stays editable: the technician corrects it or types the request, and results update live.

## Tests

`npm run check:handwriting` runs 80 request texts (typed and with real OCR mistakes) through the matcher.

`scripts/handwriting-eval/` measures the whole reader through the real page:

```sh
python3 scripts/handwriting-eval/make_photos.py --split heldout --out /tmp/hw-heldout   # 180 photos, 45 fonts
VITE_SUPABASE_URL=http://127.0.0.1:9 VITE_SUPABASE_PUBLISHABLE_KEY=test npm run build && npx vite preview --port 4173
node scripts/handwriting-eval/run_eval.cjs /tmp/hw-heldout --out results.json
```

The photos are phone-style shots of a printed request form (tilt, perspective, shadow, blur, JPEG) with the request handwritten in Google handwriting fonts. `fonts.txt` splits them into 7 tuning fonts and 45 held-out fonts that were never used to tune the reader (keep them out of any model training).

| Held-out set (180 photos, 45 fonts) | Fully right | Partly read | Wrong | Precision | Recall |
|---|---|---|---|---|---|
| Reader of PR 5 | 126 | 51 | 3 | 0.978 | 0.736 |
| + three page layouts, matcher fixes | 154 | 23 | 3 | 0.989 | 0.889 |

The 3 remaining "wrong" are a region read without its modifier ("Thorax au l t", "ASP dUovut", "Calcaneum nelno"): the reader proposes the usual series and labels it "usual series, not specified". About 2 s per photo on a laptop.

Synthetic fonts are easier than a real doctor's hand: use these numbers to compare versions, not as a promise.

## Limits and next steps

- Joined-up cursive and very loose doctor handwriting are beyond Tesseract. The next step is a dedicated handwriting model (e.g. TrOCR fine-tuned on French medical requests) running on-device with ONNX Runtime, and a set of real, anonymised request photos to measure it.
- Only the incidences present in RADKIT can be proposed; other regions are flagged as "not in RADKIT yet".
