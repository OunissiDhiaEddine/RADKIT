"""Shared helpers: load the app's ONNX models and preprocess exactly like the browser does."""
import json
import os

import numpy as np
from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
MODELS = os.path.join(ROOT, "public", "models")
DATA = os.environ.get("RADKIT_DATA", os.path.join(ROOT, ".data"))

# Same views as src/camera/model.ts (TTA): rotation in degrees, centre-crop fraction.
TTA = [(0, 1.0), (5, 1.0), (-5, 1.0), (0, 0.9)]

SPECS = {
    "dense": {"file": os.environ.get("DENSE_FILE", "xrv-densenet121-all.v2.onnx"), "size": 224},
    "res": {"file": os.environ.get("RES_FILE", "xrv-resnet50-512-all.v1.onnx"), "size": 512},
}
LABELS = ["Atelectasis", "Consolidation", "Infiltration", "Pneumothorax", "Edema", "Emphysema", "Fibrosis",
          "Effusion", "Pneumonia", "Pleural_Thickening", "Cardiomegaly", "Nodule", "Mass", "Hernia",
          "Lung Lesion", "Fracture", "Lung Opacity", "Enlarged Cardiomediastinum"]
OP = {
    "dense": [0.07423, 0.03829, 0.09815, 0.00981, 0.0236, 0.00225, 0.01006, 0.10325, 0.05681, 0.02679, 0.05032,
              0.02399, 0.0194, 0.04289, 0.05337, 0.03598, 0.20205, 0.05015],
    # Fine-tuned ResNet (xrv-resnet50-512-robust.v1.onnx): points from docs/MODEL_CALIBRATION_res.md, as in the app.
    "res-robust": [0.0918, 0.05602, 0.19187, 0.0438, 0.02314, 0.02918, 0.01431, 0.1005, 0.02422, 0.02193, 0.01713,
                   0.0425, 0.04825, 0.01672, None, 0.03556, 0.02152, None],
    "res": [0.5157, 0.50445, 0.53788, 0.50724, 0.50251, 0.50353, 0.50381, 0.51863, 0.50782, 0.50725, 0.50563,
            0.51071, 0.50539, 0.50208, None, 0.50806, 0.51385, None],
}


def nih_val(filenames, frac=10):
    """NIH files of the held-out patients (1 in `frac`, fixed seed). Shared by train_robust.py and extract.py,
    so evaluation never uses a film the fine-tuned models trained on."""
    import random
    patients = sorted({f.split("_")[0] for f in filenames})
    random.Random(0).shuffle(patients)
    val = set(patients[: max(1, len(patients) // frac)])
    return {f for f in filenames if f.split("_")[0] in val}


def sessions():
    import onnxruntime as ort
    opts = ort.SessionOptions()
    opts.intra_op_num_threads = os.cpu_count() or 4
    return {k: ort.InferenceSession(os.path.join(MODELS, v["file"]), opts, providers=["CPUExecutionProvider"])
            for k, v in SPECS.items()}


def load_grey(path, max_side=1600):
    """Any PNG/JPEG (8 or 16 bit) to an 8-bit grey PIL image, like a photo or screenshot would be."""
    im = Image.open(path)
    if im.mode in ("I;16", "I;16B", "I;16L", "I", "F"):
        a = np.asarray(im, dtype=np.float32)
        lo, hi = np.percentile(a, 0.5), np.percentile(a, 99.5)
        a = np.clip((a - lo) / max(1.0, hi - lo), 0, 1) * 255
        im = Image.fromarray(a.astype(np.uint8))
    im = im.convert("L")
    k = min(1.0, max_side / max(im.size))
    if k < 1:
        im = im.resize((round(im.width * k), round(im.height * k)), Image.BILINEAR, reducing_gap=2.0)
    return im


def view(im, size, rot=0, zoom=1.0):
    if rot:
        im = im.rotate(rot, resample=Image.BILINEAR, fillcolor=0)
    w, h = im.size
    c = min(w, h) * zoom
    im = im.crop(((w - c) / 2, (h - c) / 2, (w + c) / 2, (h + c) / 2))
    im = im.resize((size, size), Image.BILINEAR, reducing_gap=2.0)
    return (np.asarray(im, np.float32) / 255 * 2048 - 1024)[None, None]


def run(sess, key, im, tta=True):
    """Returns (raw sigmoid probs averaged over views [18], pooled features of the plain view)."""
    size = SPECS[key]["size"]
    probs, feats = [], None
    for i, (rot, zoom) in enumerate(TTA if tta else TTA[:1]):
        p, _cam, f = sess[key].run(None, {"image": view(im, size, rot, zoom)})
        probs.append(p[0])
        if i == 0:
            feats = f[0]
    return np.mean(probs, axis=0), feats


def op_norm(p, key):
    if key == "res" and "robust" in SPECS["res"]["file"]:
        key = "res-robust"
    th = np.array([np.nan if t is None else t for t in OP[key]], dtype=np.float64)
    out = np.where(p < th, p / (th * 2), 1 - (1 - p) / ((1 - th) * 2))
    return np.where(np.isnan(th), np.nan, out)


def save_json(path, obj):
    with open(path, "w") as f:
        json.dump(obj, f, separators=(",", ":"))
