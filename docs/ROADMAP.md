# RADKIT roadmap

## Phase 1: PWA + incidence finder (done)

- Installable, offline PWA, FR/EN, light/dark, static hosting on Vercel.
- 74 projections with pre-rendered 3D plates, a 3D viewer and full bilingual content; 3D body picker.
- Next content candidates: fingers, shoulder Garth/Bernageau, scapula, patella, toes, facial bones (orbits, zygomatic arches), TMJ, full spine / long-leg views, paediatric notes.

## Phase 2 (beta): diagnosis camera

Goal: photograph a radiograph (screen or film) and get (1) acquisition/display guidance and (2) an AI reading, entirely on the device.

1. **Capture and correction** (no AI needed): camera capture, perspective correction (find the film/screen edges), glare and moiré detection, then window/level, contrast, CLAHE and sharpening with WebGL/Canvas. A histogram-based "quality coach" suggests more or less contrast or brightness.
2. **On-device inference**: ONNX Runtime Web (WebGPU with WASM fallback). Model downloaded once and cached by the service worker; nothing is uploaded.
3. **Models**: start from an open pretrained chest X-ray classifier (e.g. TorchXRayVision DenseNet-121, trained on NIH ChestX-ray14, PadChest, CheXpert, MIMIC-CXR and others), export to ONNX and quantise (int8) to stay mobile-friendly. Add a tuberculosis head trained on public TB sets (Shenzhen, Montgomery, TBX11K). Grad-CAM style heatmaps show where the model looks.
4. **Data and licences**: use only datasets whose licences allow it (some, e.g. CheXpert and MIMIC-CXR, are research-only or require credentialed access). No scraping of patient images.
5. **Validation and framing**: evaluate on held-out sets and on phone photos of films (domain shift is the main risk). Clear "beta, educational aid, not a diagnosis" labelling: software that gives a diagnosis is a regulated medical device (EU MDR, local regulations).

**Status (beta, shipped):** live camera with framing guide and live hints, import, crop, rotate, brightness/contrast/gamma/invert/auto-levels, on-device quality checks (blur, glare, colour cast, contrast, exposure), 18 findings with operating-point scores and class activation heatmaps. Frontal chest only.
- Fast mode: TorchXRayVision DenseNet-121 "all" (14.5 MB). Precision mode adds a ResNet-50 at 512 px (47 MB) fine-tuned on simulated phone photos of films (Kaggle, 112k NIH films), with recalibrated operating points. 4-view test-time augmentation, and "High" only when both models agree.
- Tuberculosis head on Shenzhen + Montgomery (AUC 0.92 fast, 0.94 precision).
- "Not a frontal chest X-ray" gate (99% of chest films accepted, 91% of other images rejected).
- Measurements: [MODEL_EVAL.md](MODEL_EVAL.md), [MODEL_EVAL_ROBUST_res.md](MODEL_EVAL_ROBUST_res.md), [MODEL_CALIBRATION_res.md](MODEL_CALIBRATION_res.md).

**Next for phase 2:**
- Validation on real phone photos of films (CheXphoto needs a Stanford registration; or the department's own anonymised photos).
- A photo-robust DenseNet: the same fine-tuning lost TB accuracy on clean films (0.794 to 0.765), so it was not kept. Needs another recipe.
- Perspective correction (auto-detect the film or screen edges) and moiré detection for screen photos.
- CLAHE in the editor, WebGPU execution where available, int8 quantisation if accuracy holds.

## Phase 3 (beta): request (handwriting) reader

Goal: photograph the doctor's request and propose the matching projection(s).

**Status (beta, shipped):** photo import with rotation and crop, Tesseract.js to find the lines, a TrOCR-small model fine-tuned for French handwriting and exam requests to read them, and a matcher tuned to radiology requests (shorthand, sides, French and English eponyms) that links to the matching incidences. Everything runs on the device. Details and measurements: [HANDWRITING.md](HANDWRITING.md).

**Next for phase 3:**
- Measure and fine-tune on real, consented and anonymised request photos (the end-to-end results so far are on synthetic handwriting).
- Find handwritten lines that Tesseract misses.
- Cover more regions as the incidence catalogue grows.

## CT tab (beta)

Goal: help CT technicians with protocols, contrast, injection timing and dose, without kV/mAs.

**Status (beta):** 49 protocols shown on a live 3D scanner, contrast helper, timing guide and French dose reference levels, all from published sources linked in the app.

**Next for CT:**
- Review by CT technicians and a radiologist, then adapt to the local protocols.
- Yearly check against the new ESUR edition (metformin, pregnancy and thyroid sections are due to change in 2027).
