# RADKIT

**La boîte à outils du manipulateur radio · The radiology technician's toolkit.**

RADKIT is a Progressive Web App for radiographers. It installs on phones and computers and works offline, in French and English.

## Modules

| Module | Status |
| --- | --- |
| **Incidence finder**: body part → projection → positioning plates, step-by-step positioning, central ray, collimation, indicative exposure factors, image quality criteria and what the doctor is looking for | ✅ Phase 1 |
| **Diagnosis camera**: photograph a film, get contrast/adjustment guidance and an on-device AI reading | 🧪 Phase 2 (beta) |
| **Request reader**: reads the doctor's handwriting to find the requested projection | 🧪 Phase 3 (beta) |

See [docs/ROADMAP.md](docs/ROADMAP.md).

## Access

RADKIT is invite-only during its launch: visitors request access, and the administrator approves, declines or revokes users from the **Admin** dashboard. Accounts are handled by Supabase (free plan). Setup and administration: [docs/ACCESS.md](docs/ACCESS.md).

## Incidence finder

- 40 projections across 14 body parts (chest, abdomen, shoulder, elbow, forearm, wrist, hand, pelvis/hip, knee, ankle, foot, cervical and lumbar spine, skull and sinuses), including French eponyms (Blondeau, Hirtz, Lamy, Lequesne, Schuss, Lauenstein…).
- Every plate is drawn in code from one drawing kit (`src/illustrations`), so all illustrations share the same style and follow the light/dark theme.
- Search accepts French and English names and eponyms, without accents (e.g. `blondeau`, `waters`, `scapho`, `profil genou`).
- Favourites and recently viewed projections are stored on the device.

Exposure values are indicative for an average adult on a digital detector. They must be adapted to the equipment, the department's protocol and diagnostic reference levels. RADKIT is a reference aid; it does not replace training, protocols or medical judgement.

## Diagnosis camera (beta)

- Live camera with a framing guide and live quality hints, or import an image. Crop, rotate, brightness, contrast, gamma, invert and auto-levels.
- Quality checks run instantly on the device: blur, glare or burnt-out areas, colour cast, low or harsh contrast, too dark or too bright. Most come with a one-tap fix.
- AI analysis of **frontal chest** films, run in the browser with ONNX Runtime Web. 18 findings, scores normalised to each model's operating point, and a heatmap of the areas that drove each finding.
  - **Fast mode:** [TorchXRayVision](https://github.com/mlmed/torchxrayvision) DenseNet-121 "all" at 224 px (14.5 MB).
  - **Precision mode:** adds TorchXRayVision ResNet-50 at 512 px (47 MB), trained on different datasets (PadChest, NIH, RSNA, SIIM, VinDr-CXR). Each model reads 4 slightly shifted views, the scores are averaged, and a finding is only "High" when both models agree.
  - **Tuberculosis head:** logistic regression on the models' image features, trained on the public Shenzhen and Montgomery TB sets. Sensitivity and specificity, measured site-to-site, are shown with the result.
  - **Chest X-ray check:** the analysis is hidden when the image does not look like a frontal chest film (distance to the chest-film feature distribution).
  - Everything is rebuilt and measured by `scripts/model/export_xrv.py` and `scripts/model/train/run_all.sh`; results in [docs/MODEL_EVAL.md](docs/MODEL_EVAL.md).
- Models and runtime (≈3.9 MB gzipped) download only when Analyse is first used, then stay cached for offline use. No image leaves the device.
- Clearly labelled beta and not a medical diagnosis. Some of the datasets behind the weights (CheXpert, MIMIC-CXR) are licensed for research only: review this before any commercial use.

## Stack

- Vite + React + TypeScript, React Router
- `vite-plugin-pwa` (Workbox): installable, offline, update prompt
- Static site on Vercel's free tier, with Supabase (free plan) for accounts and access requests
- One Vercel cron function (`api/keepalive.js`) keeps the free Supabase project from pausing

## Development

```bash
npm install
cp .env.example .env.local   # Supabase URL + publishable key (see docs/ACCESS.md)
npm run dev            # http://localhost:5173
npm run build          # type-check + production build in dist/
npm run preview        # serve the production build
npm run check:content  # validates every incidence (FR + EN, exposure ranges, illustration present)
node scripts/icons.cjs # regenerates the PWA icons (needs Playwright)
```

## Deploy on Vercel

1. In Vercel, **Add New → Project** and import this GitHub repository.
2. Framework preset: **Vite** (detected). Build command `npm run build`, output `dist` (already set in `vercel.json`).
3. Add the environment variables `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` (see [docs/ACCESS.md](docs/ACCESS.md)). Without them the app stays locked on a "Service unavailable" screen.
4. Deploy.

`vercel.json` rewrites routes to `index.html` (client-side routing) and sets long-term caching on hashed assets.

## Adding or editing an incidence

1. Add the entry in `src/content/incidences/*.ts` (every text is `t('français', 'English')`).
2. Draw its plate(s) in `src/illustrations/plates/*.tsx` with the kit primitives (`Plate`, `XRay`, `Detector`, `Cross`, `Field`, `Angle`, mannequins from `anatomy.tsx`).
3. Register the plates in `src/illustrations/index.ts`.
4. Run `npm run check:content`.

## Project structure

```
src/
  content/          incidence data (FR/EN), body parts and regions
  illustrations/    drawing kit, anatomy builders, plates per region
  access/           access gate, request/sign-in forms, session + status provider
  pages/            Home, Finder, Part, Detail, Beta, Settings, Admin
  components/       Layout, body map, update prompt, logo
  lib/              search, local storage (favourites, recent, theme), Supabase client
supabase/schema.sql database tables, security rules and admin functions
api/keepalive.js    daily cron that keeps the free Supabase project awake
  i18n.tsx          language provider and UI strings
```
