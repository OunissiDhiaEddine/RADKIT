"""Run both app models (with and without test-time augmentation) over every downloaded image.

Writes .data/features.npz: names, dataset, raw probs (single view and TTA) and pooled features per model.
Also scores a few non-X-ray pictures (scikit-image samples) for the "is this a chest X-ray" check.
"""
import os
import sys
import time

import numpy as np
from PIL import Image

from common import DATA, SPECS, TTA, load_grey, nih_val, sessions, view


def images():
    """TB sets, plus the NIH films of held-out patients only (never seen by the fine-tuned models)."""
    out = []
    for ds in ("shenzhen", "montgomery", "nih"):
        d = os.path.join(DATA, ds)
        if not os.path.isdir(d):
            continue
        files = sorted(f for f in os.listdir(d) if f.endswith((".png", ".jpg")))
        if ds == "nih":
            files = sorted(nih_val(files))[: int(os.environ.get("EXTRACT_NIH_LIMIT", "3000"))]
        out += [(ds, os.path.join(d, f)) for f in files]
    return out


def negatives():
    """Natural and microscopy pictures, plus simple synthetic patterns: things that are not chest films."""
    out = []
    try:
        from skimage import data
        for name in ("astronaut", "camera", "coffee", "chelsea", "rocket", "horse", "moon", "page", "text",
                     "coins", "clock", "hubble_deep_field", "immunohistochemistry", "logo",
                     "grass", "gravel", "brick", "colorwheel", "cat"):  # bundled with scikit-image: no download
            try:
                a = getattr(data, name)()
            except Exception:
                continue
            a = np.asarray(a)
            if a.ndim == 3:
                a = a[..., :3].mean(-1)
            a = a.astype(np.float32)
            a = (a - a.min()) / max(1e-6, a.max() - a.min()) * 255
            im = Image.fromarray(a.astype(np.uint8))
            out.append((f"skimage:{name}", im))
            out.append((f"skimage:{name}:inv", Image.fromarray(255 - a.astype(np.uint8))))
    except ImportError:
        print("scikit-image not installed: skipping natural-image negatives")
    rng = np.random.default_rng(0)
    for i in range(10):
        out.append((f"noise{i}", Image.fromarray((rng.random((400, 400)) * 255).astype(np.uint8))))
        g = np.linspace(0, 255, 400)[None, :].repeat(400, 0)
        out.append((f"gradient{i}", Image.fromarray(np.roll(g, i * 40, 1).astype(np.uint8))))
    return out


def main():
    sess = sessions()
    items = images()
    if not items:
        sys.exit("No images found. Run download.py first.")
    names, dsets = [], []
    rec = {k: {"p1": [], "pt": [], "f": []} for k in SPECS}
    t0 = time.time()
    tta_for = os.environ.get("TTA_DATASETS", "shenzhen,montgomery,nih").split(",")
    for i, (ds, path) in enumerate(items):
        im = load_grey(path)
        names.append(os.path.basename(path))
        dsets.append(ds)
        for k in SPECS:
            views = TTA if ds in tta_for else TTA[:1]
            ps, feats = [], None
            for j, (rot, zoom) in enumerate(views):
                p, _cam, f = sess[k].run(None, {"image": view(im, SPECS[k]["size"], rot, zoom)})
                ps.append(p[0])
                if j == 0:
                    feats = f[0]
            rec[k]["p1"].append(ps[0])
            rec[k]["pt"].append(np.mean(ps, 0))
            rec[k]["f"].append(feats.astype(np.float16))
        if i % 100 == 0:
            el = time.time() - t0
            print(f"{i}/{len(items)}  {el / max(1, i):.2f} s/image", flush=True)
    neg_names, neg_f = [], []
    for name, im in negatives():
        _p, _c, f = sess["dense"].run(None, {"image": view(im, 224)})
        neg_names.append(name)
        neg_f.append(f[0])
    np.savez_compressed(
        os.path.join(DATA, "features.npz"),
        names=np.array(names), dsets=np.array(dsets),
        **{f"{k}_{x}": np.array(v[x]) for k, v in rec.items() for x in v},
        neg_names=np.array(neg_names), neg_f=np.array(neg_f, dtype=np.float32),
    )
    print(f"saved {len(names)} images + {len(neg_names)} negatives in {time.time() - t0:.0f} s")


if __name__ == "__main__":
    main()
