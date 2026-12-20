"""Prepare the training data on Kaggle from the datasets attached to the notebook (read-only, under /kaggle/input).

- NIH ChestX-ray14 (112,120 films, 1024 px PNG): stored again as 640 px JPEG (quality 95) in $RADKIT_DATA/nih,
  the same format the training used on the PC. Reading 640 px JPEG later is about 8x faster than 1024 px PNG,
  which matters because the ResNet decodes every film once per epoch.
- Shenzhen + Montgomery TB sets: copied from an attached dataset if one is found, otherwise downloaded from NLM
  (download.py, with the narrow certificate exception the owner approved: NLM_CERT_WORKAROUND=1).

    python prep.py [input_root]
"""
import csv
import os
import re
import shutil
import sys
import time
from multiprocessing import Pool

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "train"))
from common import DATA, load_grey  # noqa: E402

NIH_RE = re.compile(r"^\d{8}_\d{3}\.png$")
TB_RE = {"shenzhen": re.compile(r"^CHNCXR_\d+_[01]\.png$"), "montgomery": re.compile(r"^MCUCXR_\d+_[01]\.png$")}


def scan(root):
    nih, labels, tb = {}, None, {k: {} for k in TB_RE}
    for d, _dirs, files in os.walk(root, followlinks=True):
        for f in files:
            if NIH_RE.match(f):
                nih.setdefault(f, os.path.join(d, f))
            elif f.startswith("Data_Entry_2017") and f.endswith(".csv"):
                labels = labels or os.path.join(d, f)
            else:
                for k, rx in TB_RE.items():
                    if rx.match(f):
                        tb[k].setdefault(f, os.path.join(d, f))
    return nih, labels, tb


def to_jpg(job):
    src, out = job
    if os.path.exists(out):
        return 0
    try:
        load_grey(src, 640).save(out + ".tmp.jpg", quality=95)
        os.replace(out + ".tmp.jpg", out)
        return 1
    except Exception as e:  # a damaged file must not stop 112k others
        print("skip", src, e, flush=True)
        return 0


def to_png(job):
    src, out = job
    if not os.path.exists(out):
        load_grey(src, 1024).save(out)
    return 1


def main():
    root = sys.argv[1] if len(sys.argv) > 1 else "/kaggle/input"
    t0 = time.time()
    nih, labels, tb = scan(root)
    print(f"found {len(nih)} NIH films, labels {labels}, Shenzhen {len(tb['shenzhen'])}, "
          f"Montgomery {len(tb['montgomery'])} ({time.time() - t0:.0f}s)", flush=True)
    if len(nih) < int(os.environ.get("PREP_MIN_NIH", "100000")) or not labels:
        sys.exit("The NIH Chest X-ray dataset is missing or incomplete. In the notebook: Add Input > search "
                 "'NIH Chest X-rays' (by National Institutes of Health Chest X-Ray Dataset) > Add.")
    d = os.path.join(DATA, "nih")
    os.makedirs(d, exist_ok=True)
    with open(labels, newline="") as f:
        head = f.readline()
    if not head.startswith("Image Index"):
        sys.exit(f"Unexpected label file {labels}")
    shutil.copy(labels, os.path.join(d, "Data_Entry_2017.csv"))
    jobs = [(p, os.path.join(d, n[:-4] + ".jpg")) for n, p in sorted(nih.items())]
    done = 0
    with Pool(os.cpu_count() or 4) as pool:
        for i, k in enumerate(pool.imap_unordered(to_jpg, jobs, chunksize=64)):
            done += k
            if i % 5000 == 0:
                print(f"nih {i}/{len(jobs)} {time.time() - t0:.0f}s", flush=True)
    print(f"nih ready: {len(jobs)} films ({done} converted now)", flush=True)

    for k, files in tb.items():
        if files:
            out = os.path.join(DATA, k)
            os.makedirs(out, exist_ok=True)
            with Pool(os.cpu_count() or 4) as pool:
                pool.map(to_png, [(p, os.path.join(out, n)) for n, p in files.items()])
    if not tb["shenzhen"] or not tb["montgomery"]:
        print("TB sets not attached: downloading them from NLM", flush=True)
        os.environ.setdefault("NLM_CERT_WORKAROUND", "1")
        from download import tb_sets  # noqa: E402
        tb_sets()
    with open(os.path.join(DATA, "prep.done"), "w") as f:
        csv.writer(f).writerow([len(jobs), time.time() - t0])
    print(f"prep done in {time.time() - t0:.0f}s", flush=True)


if __name__ == "__main__":
    main()
