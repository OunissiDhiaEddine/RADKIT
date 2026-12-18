# Request reader (beta)

Reads a photo of the doctor's handwritten exam request and lists the matching incidences.

## How it works

1. **Photo** (`src/handwriting/prep.ts`): EXIF orientation, optional quarter-turn rotation and crop, then the lighting is evened out (each pixel divided by the local paper brightness) and the contrast stretched.
2. **Text recognition** (`src/handwriting/ocr.ts`): Tesseract 5 LSTM compiled to WebAssembly (`tesseract.js`), French + English `best_int` models. Everything runs in the browser; the photo is never uploaded. The engine and models (≈8 MB) are copied from `node_modules` into `public/ocr` by `scripts/copy-ocr-assets.mjs` before `dev` and `build`, downloaded the first time the tool is used, then cached by the service worker for offline use.
3. **Understanding the request** (`src/handwriting/match.ts`, vocabulary in `lexicon.ts`): the text is matched against body parts, views (face, profil, F+P, 3/4, AP, Lat…), eponyms (Blondeau, Lamy, Schuss, Lequesne, Hirtz…), sides (D/G, droit/gauche, R/L, bilatéral) and modifiers (au lit, debout, en charge, RI/RE). Matching tolerates the usual OCR confusions (r/p/k, f/l/$, g/6, c/(…) with a weighted edit distance, ignores names and common words, and flags requests for another modality (CT, MRI, ultrasound…) or for regions RADKIT does not cover yet.
4. **Result**: one card per region with side, a "read clearly / check" flag, the line it was read from, and the incidences. When only the region is written, the usual series is proposed and labelled as such.

The text stays editable: the technician corrects it or types the request, and results update live.

## Tests

`npm run check:handwriting` runs 70+ request texts (typed and with real OCR mistakes) through the matcher.

Measured on synthetic requests written with 7 handwriting fonts (the user's real requests will be harder):

| Input | Fully right | Partly read | Wrong incidence |
|---|---|---|---|
| 126 scanned-style lines (incl. one cursive font OCR cannot read) | 102 | 24 | 0 |
| 50 phone-style photos of a full request form (shadow, tilt, printed form text) | 46 | 4 | 0 |

The matcher is tuned to miss rather than guess: when it is unsure it shows less, never a different exam.

## Limits and next steps

- Joined-up cursive and very loose doctor handwriting are beyond Tesseract. The next step is a dedicated handwriting model (e.g. TrOCR fine-tuned on French medical requests) running on-device with ONNX Runtime, and a set of real, anonymised request photos to measure it.
- Only the incidences present in RADKIT can be proposed; other regions are flagged as "not in RADKIT yet".
