"""Download the public datasets used to train the TB head and evaluate the models.

- Shenzhen and Montgomery TB sets (U.S. National Library of Medicine, public): normal vs tuberculosis.
- NIH ChestX-ray14 (CC0, NIH Clinical Center): 14 findings; robustness fine-tuning and held-out evaluation.
Originals are shrunk to 1024 px 8-bit PNG to save disk. Re-running skips what is already there.
"""
import http.client
import os
import re
import ssl
import sys
import tarfile
import urllib.parse
import urllib.request

from common import DATA, load_grey

NLM = "https://data.lhncbc.nlm.nih.gov/public/Tuberculosis-Chest-X-ray-Datasets/"
SETS = {
    "shenzhen": NLM + "Shenzhen-Hospital-CXR-Set/CXR_png/",
    "montgomery": NLM + "Montgomery-County-CXR-Set/MontgomerySet/CXR_png/",
}
# NIH ChestX-ray14, all 12 archives (112,120 films), from NIH's batch_download_zips.py.
NIH_ARCHIVES = [
    "https://nihcc.box.com/shared/static/vfk49d74nhbxq3nqjg0900w5nvkorp5c.gz",
    "https://nihcc.box.com/shared/static/i28rlmbvmfjbl8p2n3ril0pptcmcu9d1.gz",
    "https://nihcc.box.com/shared/static/f1t00wrtdk94satdfb9olcolqx20z2jp.gz",
    "https://nihcc.box.com/shared/static/0aowwzs5lhjrceb3qp67ahp0rd1l1etg.gz",
    "https://nihcc.box.com/shared/static/v5e3goj22zr6h8tzualxfsqlqaygfbsn.gz",
    "https://nihcc.box.com/shared/static/asi7ikud9jwnkrnkj99jnpfkjdes7l6l.gz",
    "https://nihcc.box.com/shared/static/jn1b4mw4n6lnh74ovmcjb8y48h8xj07n.gz",
    "https://nihcc.box.com/shared/static/tvpxmn7qyrgl0w8wfh9kqfjskv6nmm1j.gz",
    "https://nihcc.box.com/shared/static/upyy3ml7qdumlgk2rfcvlb9k6gvqq2pj.gz",
    "https://nihcc.box.com/shared/static/l6nilvfa9cg3s28tqv1qc1olm3gnz54p.gz",
    "https://nihcc.box.com/shared/static/hhq8fkdgvcari67vfhs7ppg2w6ni4jze.gz",
    "https://nihcc.box.com/shared/static/ioqwiy20ihqwyr8pf4c24eazhh281pbu.gz",
]
NIH_LABELS = "https://nihcc.app.box.com/index.php?rm=box_download_shared_file&vanity_name=ChestXray-NIHCC&file_id=f_219760887468"
UA = {"User-Agent": "radkit-dataset-fetch/1.0"}


# data.lhncbc.nlm.nih.gov currently presents NLM's "*.nlm.nih.gov" certificate, which does not cover that
# deeper host name. With NLM_CERT_WORKAROUND=1, and for that host only, the certificate chain is still fully
# verified and the certificate must be NLM's own (*.nlm.nih.gov); only the name match is relaxed.
NLM_HOST = "data.lhncbc.nlm.nih.gov"
NLM_CERT_NAME = "*.nlm.nih.gov"


def get_nlm(url):
    u = urllib.parse.urlsplit(url)
    ctx = ssl.create_default_context()
    ctx.check_hostname = False
    ctx.verify_mode = ssl.CERT_REQUIRED
    conn = http.client.HTTPSConnection(u.hostname, 443, context=ctx, timeout=300)
    conn.connect()
    cert = conn.sock.getpeercert()
    names = [v for k, v in cert.get("subjectAltName", ()) if k == "DNS"]
    if NLM_CERT_NAME not in names:
        conn.close()
        sys.exit(f"Refusing {u.hostname}: its certificate is for {names}, not {NLM_CERT_NAME}")
    conn.request("GET", u.path + (f"?{u.query}" if u.query else ""), headers=UA)
    r = conn.getresponse()
    if r.status != 200:
        sys.exit(f"{url}: HTTP {r.status}")
    data = r.read()
    conn.close()
    return data


def get(url):
    if os.environ.get("NLM_CERT_WORKAROUND") == "1" and urllib.parse.urlsplit(url).hostname == NLM_HOST:
        return get_nlm(url)
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=300) as r:
        return r.read()


def shrink_save(raw, out, side=1024):
    tmp = out + ".src"
    with open(tmp, "wb") as f:
        f.write(raw)
    im = load_grey(tmp, side)
    if out.endswith(".jpg"):
        im.save(out, quality=95)
    else:
        im.save(out)
    os.remove(tmp)


def tb_sets():
    for name, base in SETS.items():
        d = os.path.join(DATA, name)
        os.makedirs(d, exist_ok=True)
        html = get(base + "index.html").decode("utf-8", "replace")
        files = sorted(set(re.findall(r'href=["\'](?:\./)?([A-Za-z0-9_]+_[01]\.png)["\']', html)))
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
    have = len([f for f in os.listdir(d) if f.endswith((".png", ".jpg"))])
    if have >= limit:
        print(f"nih: {have} images already")
        return
    n = 0
    for k, url in enumerate(NIH_ARCHIVES):
        print(f"nih: archive {k + 1} (about 2-4 GB, streamed)", flush=True)
        req = urllib.request.Request(url, headers=UA)
        with urllib.request.urlopen(req, timeout=600) as r, tarfile.open(fileobj=r, mode="r|gz") as tar:
            for m in tar:
                if not m.name.endswith(".png"):
                    continue
                # 640 px JPEG (quality 95): the models read 224 / 512 px, and this keeps 112k films near 8 GB.
                out = os.path.join(d, os.path.basename(m.name)[:-4] + ".jpg")
                if not os.path.exists(out) and not os.path.exists(out[:-4] + ".png"):
                    shrink_save(tar.extractfile(m).read(), out, 640)
                n += 1
                if n % 500 == 0:
                    print(f"  nih {n}", flush=True)
                if n >= limit:
                    return


if __name__ == "__main__":
    tb_sets()
    nih(int(os.environ.get("NIH_LIMIT", "120000")))
    print("done")
