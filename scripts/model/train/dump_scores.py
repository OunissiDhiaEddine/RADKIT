"""Score held-out NIH films and the TB sets with several ONNX models, clean and as simulated phone photos,
and save every raw score with the labels (scores.npz) so operating points can be chosen offline (pick_points.py).

    python dump_scores.py <input_root> <out.npz> name=path.onnx:size [...]
"""
import csv
import os
import re
import sys
import time
from multiprocessing import Pool

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from calibrate import find, session  # noqa: E402
from common import LABELS, load_grey, nih_val, view  # noqa: E402
from degrade import degrade  # noqa: E402


def prep(job):
    i, path, sizes = job
    im = load_grey(path, 1024)
    w, h = im.size
    c = min(w, h)
    sq = im.crop(((w - c) // 2, (h - c) // 2, (w - c) // 2 + c, (h - c) // 2 + c))
    photo = degrade(sq, np.random.default_rng(1000003 + i), level=1.0)
    return {s: (view(sq, s), view(photo, s)) for s in sizes}


def score(models, paths):
    out = {(n, k): [] for n, _, _ in models for k in ("clean", "photo")}
    t0 = time.time()
    sizes = sorted({size for _, _, size in models})
    with Pool(os.cpu_count() or 4) as pool:
        for i, x in enumerate(pool.imap(prep, [(i, p, sizes) for i, p in enumerate(paths)], chunksize=8)):
            for n, s, size in models:
                for k, arr in zip(("clean", "photo"), x[size]):
                    out[(n, k)].append(s.run(["probs"], {"image": arr})[0][0])
            if i % 1000 == 0:
                print(f"{i}/{len(paths)} {time.time() - t0:.0f}s", flush=True)
    return {f"{n}_{k}": np.array(v, np.float32) for (n, k), v in out.items()}


def main():
    root, out = sys.argv[1], sys.argv[2]
    specs = [a.split("=", 1) for a in sys.argv[3:]]
    models = []
    for name, rest in specs:
        path, size = rest.rsplit(":", 1)
        models.append((name, session(path), int(size)))
    nih = find(root, re.compile(r"^\d{8}_\d{3}\.png$"))
    csvs = find(root, re.compile(r"^Data_Entry_2017.*\.csv$"))
    lab = {}
    with open(next(iter(csvs.values())), newline="") as f:
        for row in csv.DictReader(f):
            lab[row["Image Index"]] = set(row["Finding Labels"].split("|"))
    held = [n for n in sorted(nih_val(list(nih))) if n in lab]
    tb = find(root, re.compile(r"^(CHNCXR|MCUCXR)_\d+_[01]\.png$"))
    tbn = sorted(tb)
    print(f"NIH held-out {len(held)}, TB films {len(tbn)}", flush=True)
    Y = np.array([[L in lab[n] for L in LABELS] for n in held], np.uint8)
    res = {"labels": np.array(LABELS), "nih_names": np.array(held), "nih_y": Y,
           "tb_names": np.array(tbn), "tb_y": np.array([int(n[-5]) for n in tbn], np.uint8)}
    for k, v in score(models, [nih[n] for n in held]).items():
        res["nih_" + k] = v
    for k, v in score(models, [tb[n] for n in tbn]).items():
        res["tb_" + k] = v
    np.savez_compressed(out, **res)
    print("saved", out, {k: v.shape for k, v in res.items()}, flush=True)


if __name__ == "__main__":
    main()
