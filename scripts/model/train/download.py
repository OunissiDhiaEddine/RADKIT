"""Download the public datasets used to train the TB head and evaluate the models.

- Shenzhen and Montgomery TB sets (U.S. National Library of Medicine, public): normal vs tuberculosis.
- NIH ChestX-ray14, first archive (CC0, NIH Clinical Center): 14 findings, used for evaluation only.
Originals are shrunk to 1024 px 8-bit PNG to save disk. Re-running skips what is already there.
"""
import io
import os
import re
import sys
import tarfile
import urllib.request

from common import DATA, load_grey

NLM = "https://data.lhncbc.nlm.nih.gov/public/Tuberculosis-Chest-X-ray-Datasets/"
SETS = {
    "shenzhen": NLM + "Shenzhen-Hospital-CXR-Set/CXR_png/",
    "montgomery": NLM + "Montgomery-County-CXR-Set/MontgomerySet/CXR_png/",
}
NIH_IMAGES = "https://nihcc.box.com/shared/static/vfk49d74nhbxq3nqjg0900w5nvkorp5c.gz"
NIH_LABELS = "https://nihcc.app.box.com/index.php?rm=box_download_shared_file&vanity_name=ChestXray-NIHCC&file_id=f_219760887468"
UA = {"User-Agent": "radkit-dataset-fetch/1.0"}


def get(url):
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=300) as r:
        return r.read()


def shrink_save(raw, out):
    tmp = out + ".src"
    with open(tmp, "wb") as f:
        f.write(raw)
    load_grey(tmp, 1024).save(out)
    os.remove(tmp)


def tb_sets():
    for name, base in SETS.items():
        d = os.path.join(DATA, name)
        os.makedirs(d, exist_ok=True)
        html = get(base + "index.html").decode("utf-8", "replace")
        files = sorted(set(re.findall(r'href="(?:\./)?([A-Za-z0-9_]+_[01]\.png)"', html)))
        if not files:
            sys.exit(f"No PNG found in the {name} listing: the page layout may have changed: {base}")
        print(f"{name}: {len(files)} images")
        for i, fn in enumerate(files):
            out = os.path.join(d, fn)
            if os.path.exists(out):
                continue
            shrink_save(get(base + fn), out)
            if i % 50 == 0:
                print(f"  {name} {i}/{len(files)}", flush=True)


def nih(limit=3000):
    d = os.path.join(DATA, "nih")
    os.makedirs(d, exist_ok=True)
    lab = os.path.join(d, "Data_Entry_2017.csv")
    if not os.path.exists(lab):
        raw = get(NIH_LABELS)
        if not raw.startswith(b"Image Index"):
            sys.exit("The NIH label file did not download as CSV. Download Data_Entry_2017_v2020.csv from "
                     "https://nihcc.app.box.com/v/ChestXray-NIHCC and save it as " + lab)
        with open(lab, "wb") as f:
            f.write(raw)
    have = len([f for f in os.listdir(d) if f.endswith(".png")])
    if have >= limit:
        print(f"nih: {have} images already")
        return
    print("nih: downloading archive 1 (about 2 GB)…", flush=True)
    req = urllib.request.Request(NIH_IMAGES, headers=UA)
    with urllib.request.urlopen(req, timeout=600) as r, tarfile.open(fileobj=r, mode="r|gz") as tar:
        n = 0
        for m in tar:
            if not m.name.endswith(".png"):
                continue
            out = os.path.join(d, os.path.basename(m.name))
            if not os.path.exists(out):
                shrink_save(tar.extractfile(m).read(), out)
            n += 1
            if n % 500 == 0:
                print(f"  nih {n}", flush=True)
            if n >= limit:
                break


if __name__ == "__main__":
    tb_sets()
    nih(int(os.environ.get("NIH_LIMIT", "3000")))
    print("done")
