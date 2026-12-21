# Request reader (beta)

Reads a photo of the doctor's handwritten exam request and lists the matching incidences.

## How it works

1. **Photo** (`src/handwriting/prep.ts`): EXIF orientation, optional quarter-turn rotation and crop, then the lighting is evened out (each pixel divided by the local paper brightness) and the contrast stretched.
2. **Finding the lines** (`src/handwriting/ocr.ts`): Tesseract 5 LSTM compiled to WebAssembly (`tesseract.js`, French + English `best_int` models) reads the photo with three page layouts (automatic, sparse text, single block), because the automatic layout sometimes files a handwritten line as a picture and drops it. Each layout returns its lines with their boxes. The engine and models (≈8 MB) are copied from `node_modules` into `public/ocr` by `scripts/copy-ocr-assets.mjs` before `dev` and `build`.
3. **Reading the handwriting** (`src/handwriting/fusion.ts`, `lines.ts`, `htr.ts`): the lines of the three layouts are merged (`clusterLines`), and every line Tesseract is not sure of (confidence under 92, so not clean print) is read again by RADKIT's handwriting model, a TrOCR-small transformer fine-tuned for French handwriting and exam requests (below), run by `onnxruntime-web`. For each line, the candidate readings (the model's and each layout's) are ranked by how well they parse into exams (`scoreReading` in `match.ts`) plus the engine's own confidence, and the best is kept (`pick`). If the model cannot load, the best Tesseract layout is used alone. Everything runs in the browser; the photo is never uploaded.
4. **Understanding the request** (`src/handwriting/match.ts`, vocabulary in `lexicon.ts`): the text is matched against body parts, views (face, profil, F+P, 3/4, AP, Lat…), eponyms (Blondeau, Lamy, Schuss, Lequesne, Hirtz…), sides (D/G, droit/gauche, R/L, bilatéral) and modifiers (au lit, debout, en charge, RI/RE). Matching tolerates the usual OCR confusions (r/p/k, f/l/$, g/6, c/(…) with a weighted edit distance, ignores names and common words, and flags requests for another modality (CT, MRI, ultrasound…) or for regions RADKIT does not cover yet.
5. **Result**: one card per region with side, a "read clearly / check" flag, the line it was read from, and the incidences. When only the region is written, the usual series is proposed and labelled as such.

The text stays editable: the technician corrects it or types the request, and results update live.

## Handwriting model

`public/models/trocr-{enc,dec}.v1.onnx` + `trocr-vocab.v1.json` (64 MB, int8). Downloaded the first time a photo is read, then kept in the browser's Cache API (`radkit-models-v1`) for offline use.

- **Architecture**: TrOCR-small (Microsoft, MIT): a DeiT image encoder and a 6-layer text decoder, 62 M parameters. Lines are read greedily, restricted to Latin-script tokens.
- **Starting point**: `personalizedrefrigerator/trocr-small-fr` (TrOCR-small already fine-tuned on French).
- **Fine-tuning** (`scripts/model/trocr/train.py`, 1,800 steps × 12 lines, CPU): half real French handwriting from RIMES-2011 (`Teklia/RIMES-2011-line`, 10,000 lines of letters written by more than 1,000 people), half synthetic exam-request lines (`reqtext.py`: regions, views, eponyms, sides, clinical notes, names, dates) drawn in 78 Google handwriting fonts with phone-photo damage (`render.py`). The 52 fonts of the test kit are never used for training.
- **Export** (`scripts/model/export_trocr.py`): encoder and decoder as two ONNX graphs, weights quantised to int8.

Character error rate on single lines (lower is better):

| Model | RIMES test (French letters) | Request lines, 45 unseen fonts | Size |
|---|---|---|---|
| TrOCR-small French, before fine-tuning | 26 % | 18 % | 64 MB |
| **RADKIT v1 (this model)** | **7.8 %** | **10 %** | 64 MB |
| TrOCR-base French (`dj0w/trocr-french-handwriting-v5`), for reference | 7.7 % | n/a | 1.3 GB, ~10× slower |

To retrain: `scripts/model/trocr/fetch_fonts.sh`, download `Teklia/RIMES-2011-line`, run `train.py` (environment variables documented at the top), then `export_trocr.py <checkpoint> microsoft/trocr-small-handwritten public/models` and bump the version in `htr.ts`.

Licences: TrOCR code and weights are MIT; RIMES is published on Hugging Face under MIT by Teklia; the French starting checkpoint states no licence. Fine for internal use; before any commercial release, retrain from `microsoft/trocr-small-handwritten` (`INIT=`), which the script supports.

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
| + handwriting model (TrOCR v1), reading chosen line by line | **171** | 9 | **0** | **1.000** | **0.964** |

With the model, no photo gets a wrong incidence. The 9 partial readings are lines Tesseract found only in part (so the model only saw part of the line), two letters run together ("GFACE"), or the most ornate script fonts (Meddon, Homemade Apple, La Belle Aurore). About 6 s per photo on a laptop with the model (2 s with Tesseract alone), plus a 64 MB download the first time.

Synthetic fonts are easier than a real doctor's hand: use these numbers to compare versions, not as a promise.

## Limits and next steps

- Lines Tesseract does not find at all are not read by the model either: the model reads lines, it does not look for them.
- All test numbers are on synthetic handwriting. The next step is a set of real, anonymised request photos, both to measure honestly and to fine-tune on real doctors' writing.
- Reading takes longer with the model (a few seconds per photo on a laptop, more on an older phone).
- Only the incidences present in RADKIT can be proposed; other regions are flagged as "not in RADKIT yet".
