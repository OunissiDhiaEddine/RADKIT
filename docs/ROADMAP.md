# RADKIT roadmap

## Phase 1: PWA + incidence finder (done)

- Installable, offline PWA, FR/EN, light/dark, static hosting on Vercel.
- 40 projections with code-drawn plates and full bilingual content.
- Next content candidates: thoracic spine, sacrum/coccyx, ribs, sternum, hand lateral and fingers, thumb, humerus, femur, tibia/fibula, AC joints (Zanca), shoulder Garth/Bernageau, hip cross-table (Arcelin), knee notch view, cervical obliques and flexion/extension, lumbar obliques, facial bones, nasal bones, mandible, paediatric notes.

## Phase 2 (beta): diagnosis camera

Goal: photograph a radiograph (screen or film) and get (1) acquisition/display guidance and (2) an AI reading, entirely on the device.

1. **Capture and correction** (no AI needed): camera capture, perspective correction (find the film/screen edges), glare and moiré detection, then window/level, contrast, CLAHE and sharpening with WebGL/Canvas. A histogram-based "quality coach" suggests more or less contrast or brightness.
2. **On-device inference**: ONNX Runtime Web (WebGPU with WASM fallback). Model downloaded once and cached by the service worker; nothing is uploaded.
3. **Models**: start from an open pretrained chest X-ray classifier (e.g. TorchXRayVision DenseNet-121, trained on NIH ChestX-ray14, PadChest, CheXpert, MIMIC-CXR and others), export to ONNX and quantise (int8) to stay mobile-friendly. Add a tuberculosis head trained on public TB sets (Shenzhen, Montgomery, TBX11K). Grad-CAM style heatmaps show where the model looks.
4. **Data and licences**: use only datasets whose licences allow it (some, e.g. CheXpert and MIMIC-CXR, are research-only or require credentialed access). No scraping of patient images.
5. **Validation and framing**: evaluate on held-out sets and on phone photos of films (domain shift is the main risk). Clear "beta, educational aid, not a diagnosis" labelling: software that gives a diagnosis is a regulated medical device (EU MDR, local regulations).

**Status (first beta, shipped):** live camera with framing guide and live hints, import, crop, rotate, brightness/contrast/gamma/invert/auto-levels, on-device quality checks (blur, glare, colour cast, contrast, exposure), TorchXRayVision DenseNet-121 "all" in ONNX (float16 weights, 14.5 MB, WASM), 18 findings with operating-point scores and class activation heatmaps. Frontal chest only.

**Next for phase 2:**
- Tuberculosis head trained on Shenzhen + Montgomery (+ TBX11K) on top of the DenseNet features, with cross-validated AUC published in the app. The NLM download host is blocked from the cloud build environment, so the data has to be fetched from another machine.
- Perspective correction (auto-detect the film or screen edges) and moiré detection for screen photos.
- CLAHE in the editor, WebGPU execution where available, int8 quantisation if accuracy holds.
- A "not a frontal chest X-ray" gate (out-of-distribution check) instead of relying on the film-type switch.
- Validation on real phone photos of films (domain shift); CheXphoto-style evaluation.

## Phase 3 (beta): request (handwriting) reader

Goal: photograph the doctor's request and propose the matching projection(s).

**Status (beta, shipped):** photo import with rotation and crop, Tesseract.js to find the lines, a TrOCR-small model fine-tuned for French handwriting and exam requests to read them, and a matcher tuned to radiology requests (shorthand, sides, French and English eponyms) that links to the matching incidences. Everything runs on the device. Details and measurements: [HANDWRITING.md](HANDWRITING.md).

**Next for phase 3:**
- Measure and fine-tune on real, consented and anonymised request photos (the end-to-end results so far are on synthetic handwriting).
- Find handwritten lines that Tesseract misses.
- Cover more regions as the incidence catalogue grows.
