<p align="center">
  <img src="public/radkit-icon.svg" width="112" height="112" alt="RADKIT logo: a radiation trefoil inside a scan frame" />
</p>

# RADKIT

**La boîte à outils du manipulateur radio · The radiology technician's toolkit.**

RADKIT is a Progressive Web App for radiographers. It installs on phones and computers and works offline, in French and English. The AI tools run on the device: photos are never uploaded.

**Live app:** [radkit.vercel.app](https://radkit.vercel.app) (access on approval, see [Access](#access))

## See it move

**CT scanner in 3D.** Pick an exam and the scanner runs over the zone to cover. Tap a phase and the organs that hold the contrast at that moment turn gold.

![Liver CT protocol: the scanner ring passes over the liver without contrast, then at 40 s, 70 s and 4 to 5 min, as the contrast moves from the arteries to the liver](docs/images/ct-scan.webp)

| Follow the contrast through the body | Tap the body to find a projection |
| --- | --- |
| ![The contrast travels from the pulmonary arteries to the bladder, phase by phase](docs/images/ct-contrast.webp) | ![3D body picker: tapping the chest, then the abdomen, zooms in and lists the projections](docs/images/body-picker.webp) |

## Screenshots

| CT protocols | Contrast tools |
| --- | --- |
| ![CT tab: 3D patient on the table, region buttons and picture tiles for each exam](docs/images/ct-protocols.jpg) | ![Contrast dose calculator beside the 3D patient, with kidney, waiting time, allergy and emergency tools](docs/images/ct-contrast-tools.jpg) |

| Projection sheet | Interactive 3D viewer |
| --- | --- |
| ![Knee notch view: 3D positioning plates, central ray and instructions](docs/images/projection.jpg) | ![Cross-table hip view opened in the 3D viewer](docs/images/viewer-3d.jpg) |

| Incidences | CT: pulmonary embolism | CT: contrast timing | CT: exam list |
| --- | --- | --- | --- |
| <img src="docs/images/phone-light.jpg" width="190" alt="Body picker on a phone, chest selected, light theme" /> | <img src="docs/images/phone-ct-pe.jpg" width="190" alt="Pulmonary embolism protocol on a phone: scan zone, ROI and timing" /> | <img src="docs/images/phone-ct-timing.jpg" width="190" alt="Portal phase on a phone: liver, bowel and kidneys in gold, dark theme" /> | <img src="docs/images/phone-ct-list.jpg" width="190" alt="CT exam list on a phone, dark theme" /> |

<p align="center">
  <img src="docs/images/diagnosis-camera.jpg" width="720" alt="Diagnosis camera (beta): chest film analysed on the device, with findings and heatmap" />
</p>
<p align="center"><sub>Diagnosis camera (beta): a chest film read on the device</sub></p>

## Modules

| Module | Address | Status |
| --- | --- | --- |
| **Incidence finder**: body part → projection → positioning plates, step-by-step positioning, central ray, collimation, indicative exposure factors, image quality criteria and what the doctor is looking for | `/incidences` | ✅ Available |
| **CT (TDM)**: 49 exams on a live 3D scanner, contrast helper, injection timing and dose reference levels | `/tdm` | 🧪 Beta |
| **Diagnosis camera**: photograph a film, get contrast/adjustment guidance and an on-device AI reading | `/camera` | 🧪 Beta |
| **Request reader**: photograph the doctor's handwritten request and open the projections it asks for | `/handwriting` | 🧪 Beta |

What comes next: [docs/ROADMAP.md](docs/ROADMAP.md).

## Access

RADKIT is private to a small team.

- **Co-workers** type their name and tap **Request access**. No email, no password. Once approved, the app opens on that device without asking again.
- **The administrator** signs in with an email and password at `/admin`, an address the app never shows to co-workers, and approves, declines, revokes or deletes requests there.
- Requests are stored in Supabase (free plan) and protected by database rules. Without the Supabase settings the app stays locked.

Setup and administration: [docs/ACCESS.md](docs/ACCESS.md). How the app, the 3D data and the models are protected from copying: [docs/PROTECTION.md](docs/PROTECTION.md).

## Incidence finder

- 74 projections across 19 body parts (chest, ribs and sternum, abdomen, shoulder, arm, elbow, forearm, wrist, hand, pelvis/hip, thigh, knee, leg, ankle, foot, cervical, thoracic and lumbar spine, skull and face), including French eponyms (Blondeau, Hirtz, Lamy, Lequesne, Schuss, Lauenstein, Worms, Béclère…).
- Pick a region on an interactive 3D body (`src/three/picker.ts`): the camera glides to it and its projections slide in. The flat body map stays as a fallback when WebGL is missing.
- Every plate is a 3D scene (`src/three/scenes`) on one CC0 human model, pre-rendered to WebP (`public/plates`, private, not committed); each projection can also be opened in an interactive 3D viewer.
- 20 projections also show a real reference radiograph beside the image quality criteria. The images are freely licensed, and each one is credited on the Licence page (`/licence`).
- Search accepts French and English names and eponyms, without accents (e.g. `blondeau`, `waters`, `scapho`, `profil genou`).
- Favourites and recently viewed projections are stored on the device.

Exposure values are indicative for an average adult on a digital detector. They must be adapted to the equipment, the department's protocol and diagnostic reference levels. RADKIT is a reference aid; it does not replace training, protocols or medical judgement.

## CT (beta)

- **3D scanner:** every protocol opens on a glass patient on the table. The scan zone lights up slice by slice, the gantry runs over it, and the organs turn gold where the contrast is at each phase. You can turn it, and tap the body to find an exam. It is drawn live on the device (`src/tdm/three/`), so there are no extra pictures to download. The organs are schematic.
- **Protocols:** 49 exams (phases, timing, coverage, injection, reconstructions, tips), searchable in French and English. kV and mAs are left out on purpose: they depend on the scanner.
- **Contrast:** iodine dose by weight or iodine delivery rate, kidney check (eGFR), waiting times, previous reactions, what to do in a reaction or an extravasation. Adults, injection into a vein.
- **Timing:** press play to follow the contrast through 19 phases, from the pulmonary arteries to the bladder, and see which exams use each one.
- **Dose:** French reference levels for adults and children, and a median check for a department's own values.
- The values come from published documents (ESUR 2026, CIRTACI-SFR, ASNR, AAPM, two university hospitals), linked under Sources on every page (`src/tdm/sources.ts`). ESUR publishes a new edition each November: check `src/tdm/safety.ts` against it once a year.
- It is a general guide. The department's protocol and the radiologist's decision come first.

## Diagnosis camera (beta)

- Live camera with a framing guide and live quality hints, or import an image. Crop, rotate, brightness, contrast, gamma, invert and auto-levels.
- Quality checks run instantly on the device: blur, glare or burnt-out areas, colour cast, low or harsh contrast, too dark or too bright. Most come with a one-tap fix.
- AI analysis of **frontal chest** films, run in the browser with ONNX Runtime Web. 18 findings, scores normalised to each model's operating point, and a heatmap of the areas that drove each finding.
  - **Fast mode:** [TorchXRayVision](https://github.com/mlmed/torchxrayvision) DenseNet-121 "all" at 224 px (14.5 MB).
  - **Precision mode:** adds a TorchXRayVision ResNet-50 at 512 px (47 MB), trained on other datasets (PadChest, NIH, RSNA, SIIM, VinDr-CXR) and then **fine-tuned on simulated phone photos of films** (distillation from the original model on 112k NIH films, on a free Kaggle GPU). Each model reads 4 slightly shifted views and the scores are averaged. A finding is only "High" when both models agree.
    - Photo robustness: on photo-like images the ResNet's AUC went from 0.663 to 0.803 (NIH) and from 0.609 to 0.687 (TB sets), with no loss on clean films.
    - Recalibrated operating points (Youden's J on one half of held-out NIH patients, checked on the other half). Precision mode now finds about 65% of findings at 83% specificity on clean films (62% / 82% on photos). Before, it found only 14%.
    - Fast mode alone is more sensitive (74% / 65%), and raises more false alarms.
  - **Tuberculosis head:** logistic regression on the models' image features. TB films come from Shenzhen, Montgomery and the TB Chest X-ray Database (several countries); non-TB films are their normals plus 8000 NIH films; every site counts the same and every film is also used as a simulated phone photo. At the 85 % site-averaged specificity cut-off: sensitivity 0.91 (fast) / 0.93 (precision), and 5–6 % of normal NIH films flagged. On a hospital it has never seen it misses more TB, so the result is shown as a screening hint ([MODEL_TB.md](docs/MODEL_TB.md)).
  - **Frontal chest film check:** a classifier on the DenseNet features, trained against other radiographs (MURA upper limb, lateral chest) and ordinary photos. 95–100 % of held-out frontal chest films and photos of them pass; 99–100 % of other radiographs and photos are rejected. Unusual films get results with a caution note ([MODEL_VIEW.md](docs/MODEL_VIEW.md)).
  - Everything is rebuilt and measured by `scripts/model/export_xrv.py`, `scripts/model/train/` and the Kaggle notebooks in `scripts/model/kaggle/`. Results: [MODEL_EVAL.md](docs/MODEL_EVAL.md), [MODEL_EVAL_ROBUST_res.md](docs/MODEL_EVAL_ROBUST_res.md), [MODEL_CALIBRATION_res.md](docs/MODEL_CALIBRATION_res.md).
- Models and runtime (≈3.9 MB gzipped) download only when Analyse is first used, then stay cached for offline use. No image leaves the device.
- Measured on public datasets and simulated photos, not yet on real phone photos of films. Clearly labelled beta and not a medical diagnosis. Some of the datasets behind the weights (CheXpert, MIMIC-CXR) are licensed for research only: review this before any commercial use.

## Request reader (beta)

- Take or import a photo of the request, rotate it and crop to the handwritten lines. The request can also be typed, and the text that was read stays editable.
- Tesseract (WebAssembly, French + English) finds the lines, then a TrOCR-small model fine-tuned for French handwriting and exam requests re-reads the ones it is unsure of.
- The text is matched to the catalogue: body parts, views, sides, eponyms and usual shorthand (`F+P`, `3/4`, `D/G`…). Requests for another modality, or for a region RADKIT does not cover yet, are flagged.
- About 70 MB download on first use, then available offline. The photo never leaves the device.
- The end-to-end tests so far use synthetic handwriting, so always compare with the original request. How it works, training, test results and model licences: [docs/HANDWRITING.md](docs/HANDWRITING.md).

## Stack

- Vite + React + TypeScript, React Router
- three.js for the 3D body, the plates, the viewer and the CT scanner
- ONNX Runtime Web and Tesseract.js for the on-device AI
- `vite-plugin-pwa` (Workbox): installable, offline, update prompt
- Static site on Vercel's free tier, with Supabase (free plan) for access requests and the administrator account
- One Vercel cron function (`api/keepalive.js`) keeps the free Supabase project from pausing

## Development

```bash
npm install
cp .env.example .env.local   # Supabase URL + publishable key (see docs/ACCESS.md)
npm run dev                  # http://localhost:5173
npm run build                # type-check + production build in dist/
npm run preview              # serve the production build
npm run typecheck            # type-check only
npm run check:content        # validates every incidence (FR + EN, exposure ranges, 3D scene and plates present)
npm run check:tdm            # validates the CT tab (FR + EN, links, sources, search, calculators, 3D views)
npm run check:handwriting    # runs sample requests through the request matcher
node scripts/icons.cjs       # regenerates the PWA icons and favicon.ico from public/radkit-icon.svg (needs Playwright)
```

`dev` and `build` first download the private assets (3D plates into `public/plates`, the body mesh into `src/three/body.bin`, the AI models into `public/models`) with `scripts/fetch-assets.mjs`, then copy the OCR engine from `node_modules` into `public/ocr`. None of these are committed. The assets come from a private repository and need `ASSETS_GITHUB_TOKEN`; without it the app builds only for its author. See [docs/PROTECTION.md](docs/PROTECTION.md).

## Deploy on Vercel

The live app is already connected: every merge into `main` deploys to [radkit.vercel.app](https://radkit.vercel.app), and every pull request gets a preview. To set up a new copy:

1. In Vercel, **Add New → Project** and import this GitHub repository.
2. Framework preset: **Vite** (detected). Build command `npm run build`, output `dist` (already set in `vercel.json`).
3. Add the environment variables `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` (see [docs/ACCESS.md](docs/ACCESS.md)). Without them the app stays locked on a "Service unavailable" screen.
4. Deploy.

`vercel.json` rewrites routes to `index.html` (client-side routing), sets long-term caching on hashed assets and AI models, and schedules the daily keep-alive.

Model files in `public/models` are cached for a year, so a changed model needs a new version in its file name.

## Adding or editing an incidence

1. Add the entry in `src/content/incidences/*.ts` (every text is `t('français', 'English')`).
2. Describe its 3D scene in `src/three/scenes/*.ts` (pose, IK targets, equipment, detector, central ray, field, angle arcs, landmarks).
3. Preview it: `npm run dev`, then open `/render.html` and call `renderPlate('<id>', 0)` in the console (or `node scripts/3d/sheet.cjs out.png <id>` with the dev server on port 5199).
4. Render the plates: `npm run render:plates -- <id>` (headless Chromium, software WebGL is fine).
5. Run `npm run check:content`.

## Project structure

```
src/
  access/           access gate, name-only request form, admin sign-in, session + status provider
  camera/           diagnosis camera: capture, crop, quality checks, AI model, findings
  components/       layout, body map, plate view, update prompt, logo
  content/          incidence data (FR/EN), body parts and regions
  handwriting/      request reader: photo preparation, OCR, handwriting model, request matcher
  tdm/              CT tab: protocols, contrast safety and calculators, timing, dose levels, sources
  illustrations/    2D drawing kit and mannequin (fallback body map)
  three/            3D engine: body mesh, studio, equipment, scenes, body picker, 3D viewer
  lib/              search, local storage (favourites, recent, theme), Supabase client
  pages/            Home, Finder, PartPage, Detail, Camera, Handwriting, Settings, Admin, NotFound
  i18n.tsx          language provider and UI strings
public/models/      AI models (ONNX, private, not committed), downloaded by the app on first use
scripts/            content and matcher checks, OCR asset copy, icons
  model/            model export and training
  handwriting-eval/ end-to-end test of the request reader
supabase/schema.sql database tables, security rules and admin functions
api/keepalive.js    daily cron that keeps the free Supabase project awake
api/unlock.js       gives approved users the signed cookie that unlocks the protected files
middleware.js       refuses the protected files (app code, 3D data, plates, models) without that cookie
docs/               access setup, protection, request reader, roadmap, README pictures
```

## Licence

© 2026 Dhia Eddine Ounissi. **All rights reserved.** RADKIT is source-available, not open source: you can read and study the code, but you may not deploy, host or redistribute it without written permission. The rendered 3D plates, the 3D body mesh and the AI model weights are private and not in this repository; the screenshots and videos above are shown for presentation only and may not be reused. See [LICENSE](LICENSE). Third-party components keep their own licences, listed in [public/licenses.txt](public/licenses.txt) and served by the app at `/licenses.txt`.
