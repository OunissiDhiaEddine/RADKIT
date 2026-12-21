"""Builds radkit-train.ipynb (the Kaggle notebook) from the cells below. Edit here, then run:

    python scripts/model/kaggle/make_notebook.py
"""
import json
import os

MD, CODE = "markdown", "code"

CELLS = [
    (MD, """# RADKIT: make the chest X-ray models robust to phone photos

Runs on Kaggle's free GPU. Nothing to install on your computer.

**Before running** (right-hand panel):
1. **Session options > Accelerator:** `GPU T4 x2`. Not P100: current PyTorch no longer supports it.
2. **Session options > Internet:** on (needs a verified phone number).
3. **Add Input:** `NIH Chest X-rays` (by National Institutes of Health Chest X-Ray Dataset) and
   `Pulmonary Chest X-Ray Abnormalities` (the Shenzhen + Montgomery TB sets, by kmader).
4. Optional: your CheXphoto copy (real phone photos), to score the models on real photos.

**Run:** *Save Version > Save & Run All (Commit)*. It runs in the background, so you can close the tab.
It takes about 6-8 hours. When the version finishes, open it and download **radkit-results.zip** from Output.

**If it stops at the 12-hour limit:** it pauses itself first. Open the notebook, *Add Input > Your Work >
Notebook Output* of the stopped version, and run again: it continues where it stopped."""),
    (CODE, """# Settings
REPO = "https://github.com/OunissiDhiaEddine/RADKIT.git"
BRANCH = "claude/project-thread-ief3pk"
EPOCHS = 4
MODELS = ["dense", "res"]      # DenseNet-121 (fast mode), ResNet-50 512 px (precision mode)
SESSION_HOURS = 11.25           # pause before Kaggle's 12 h limit, leaving time to save the output"""),
    (CODE, """import os, shutil, subprocess, sys, time, glob, json
T0 = time.time()
os.environ["RADKIT_DEADLINE"] = str(T0 + SESSION_HOURS * 3600 - 45 * 60)  # training pauses here (eval + saving after)

def run(cmd, ok=(0,)):
    \"\"\"Run a command and stream its output into the notebook log. Returns the exit code.\"\"\"
    print("$", " ".join(cmd), flush=True)
    p = subprocess.Popen(cmd, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, bufsize=1)
    for line in p.stdout:
        if "Warning" not in line:
            print(line, end="", flush=True)
    p.wait()
    if p.returncode not in ok:
        raise SystemExit(f"failed ({p.returncode}): {' '.join(cmd)}")
    return p.returncode

run(["nvidia-smi", "--query-gpu=name,memory.total", "--format=csv"])
import torch
assert torch.cuda.is_available(), "No GPU: set Accelerator to GPU T4 x2 and run again."
cap = torch.cuda.get_device_capability(0)
assert cap >= (7, 0), f"GPU {torch.cuda.get_device_name(0)} is too old for this PyTorch: choose GPU T4 x2."
print("torch", torch.__version__, torch.cuda.get_device_name(0))"""),
    (CODE, """# Code and packages (pinned to the branch; the repository is public)
W = "/kaggle/working"
# Scratch space: the biggest writable local disk (not kept). Kept output: /kaggle/working (20 GB max).
cands = [d for d in ("/kaggle/temp", "/tmp") if os.path.isdir(d) and os.access(d, os.W_OK)]
SCRATCH = max(cands, key=lambda d: shutil.disk_usage(d).free)
free = shutil.disk_usage(SCRATCH).free / 1e9
print(f"scratch {SCRATCH}: {free:.0f} GB free")
assert free > 20, "Need about 20 GB of scratch disk."
SRC = f"{SCRATCH}/RADKIT"  # /kaggle/src is read-only
if not os.path.exists(SRC):
    run(["git", "clone", "--depth", "1", "-b", BRANCH, REPO, SRC])
run(["git", "-C", SRC, "log", "-1", "--format=%h %s"])
run([sys.executable, "-m", "pip", "install", "-q", "torchxrayvision", "onnx", "onnxruntime", "scikit-image"])
os.environ.update({
    "RADKIT_DATA": f"{SCRATCH}/radkit-data",
    "RADKIT_LOGS": f"{W}/logs",
    "RADKIT_CKPT": f"{W}/ckpt",
    "XRV_CACHE": f"{SCRATCH}/xrv/",
    "PYTHONUNBUFFERED": "1",
})
for d in ("RADKIT_DATA", "RADKIT_LOGS", "RADKIT_CKPT", "XRV_CACHE"):
    os.makedirs(os.environ[d], exist_ok=True)
os.makedirs(f"{SRC}/public/models", exist_ok=True)
os.makedirs(f"{W}/results", exist_ok=True)

# Resume: progress from an earlier run of this notebook, attached as input
for f in glob.glob("/kaggle/input/**/ckpt/ckpt_*.pt", recursive=True):
    dst = os.path.join(os.environ["RADKIT_CKPT"], os.path.basename(f))
    if not os.path.exists(dst):
        print("resume file", f); shutil.copy(f, dst)
for f in glob.glob("/kaggle/input/**/results/*", recursive=True):
    dst = os.path.join(f"{W}/results", os.path.basename(f))
    if os.path.isfile(f) and not os.path.exists(dst):
        print("earlier result", f); shutil.copy(f, dst)
for f in glob.glob(f"{W}/results/*.onnx"):
    shutil.copy(f, f"{SRC}/public/models/")"""),
    (CODE, """# Data: NIH (112k films) + TB sets, shrunk to 640 px JPEG in scratch (about 30 min)
TRAIN = f"{SRC}/scripts/model/train"
run([sys.executable, f"{SRC}/scripts/model/kaggle/prep.py", "/kaggle/input"])

# The app's original models, rebuilt from the published weights (same files the app ships)
os.chdir(SRC)
run([sys.executable, "scripts/model/export_xrv.py"])"""),
    (CODE, """# Robust fine-tuning: DenseNet (about 1 h), then ResNet (about 3-4 h)
paused = False
for m in MODELS:
    if os.path.exists(f"{W}/results/MODEL_EVAL_ROBUST_{m}.md"):
        print(m, "already finished in an earlier run"); continue
    code = run([sys.executable, f"{TRAIN}/train_robust.py", "--model", m, "--epochs", str(EPOCHS), "--workers", "4"],
               ok=(0, 3))
    if code == 3:
        paused = True
        print("\\nPAUSED before the session limit. Progress is saved in the output (ckpt/). "
              "Attach this version's output as input and run again to continue.")
        break
    shutil.copy(f"{SRC}/docs/MODEL_EVAL_ROBUST_{m}.md", f"{W}/results/")
    for f in glob.glob(f"{SRC}/public/models/*-robust.v1.onnx"):
        shutil.copy(f, f"{W}/results/")"""),
    (CODE, """# TB detector + chest X-ray check, trained on the (robust, if kept) models' outputs (about 1 h)
if not paused:
    if os.path.exists(f"{SRC}/public/models/xrv-densenet121-robust.v1.onnx"):
        os.environ["DENSE_FILE"] = "xrv-densenet121-robust.v1.onnx"
    if os.path.exists(f"{SRC}/public/models/xrv-resnet50-512-robust.v1.onnx"):
        os.environ["RES_FILE"] = "xrv-resnet50-512-robust.v1.onnx"
    os.chdir(TRAIN)
    run([sys.executable, "extract.py"])
    run([sys.executable, "fit.py"])
    os.chdir(SRC)
    for f in ["public/models/tb-head.v1.json", "public/models/cxr-gate.v1.json", "public/models/cxr-gate.v1.bin",
              "docs/MODEL_EVAL.md"]:
        shutil.copy(f, f"{W}/results/")"""),
    (CODE, """# Optional: real phone photos (CheXphoto), if attached
if not paused:
    roots = [d for d in glob.glob("/kaggle/input/*") if glob.glob(f"{d}/**/*.csv", recursive=True)
             and "chexphoto" in d.lower()]
    if roots:
        os.chdir(TRAIN)
        run([sys.executable, "eval_photos.py", roots[0], "3000"])
        os.chdir(SRC)
        shutil.copy("docs/MODEL_EVAL_PHOTOS.md", f"{W}/results/")
    else:
        print("CheXphoto not attached: skipped")"""),
    (CODE, """# Results to download: radkit-results.zip (models, TB detector, X-ray check, reports)
shutil.make_archive(f"{W}/radkit-results", "zip", f"{W}/results")
for f in sorted(os.listdir(f"{W}/results")):
    print(f"{os.path.getsize(f'{W}/results/{f}') / 1e6:8.1f} MB  {f}")
for f in sorted(glob.glob(f"{W}/results/*.md")):
    print("\\n" + open(f).read())
print(f"\\n{'PAUSED: run again with this output attached' if paused else 'FINISHED'} "
      f"after {(time.time() - T0) / 3600:.1f} h")"""),
]


CAL_CELLS = [
    (MD, """# RADKIT: operating points for the fine-tuned ResNet

Short follow-up to radkit-train (about 15 min on the GPU). Scores every held-out NIH film and the TB sets, clean and
as simulated phone photos, with the original ResNet, the fine-tuned ResNet and the DenseNet (dump_scores.py), then
picks the new points (pick_points.py). Inputs: NIH Chest X-rays, Pulmonary Chest X-Ray Abnormalities, and the
output of the radkit-train run (it holds xrv-resnet50-512-robust.v1.onnx). Writes the new operating points and a
report to the output, in radkit-calibration.zip (scores.npz holds every raw score)."""),
    (CODE, """REPO = "https://github.com/OunissiDhiaEddine/RADKIT.git"
BRANCH = "claude/project-thread-ief3pk"
"""),
    (CODE, """import os, shutil, subprocess, sys, glob
def run(cmd):
    print("$", " ".join(cmd), flush=True)
    p = subprocess.Popen(cmd, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, bufsize=1)
    for line in p.stdout:
        if "Warning" not in line:
            print(line, end="", flush=True)
    if p.wait():
        raise SystemExit(f"failed ({p.returncode}): {' '.join(cmd)}")

W = "/kaggle/working"
cands = [d for d in ("/kaggle/temp", "/tmp") if os.path.isdir(d) and os.access(d, os.W_OK)]
SCRATCH = max(cands, key=lambda d: shutil.disk_usage(d).free)
SRC = f"{SCRATCH}/RADKIT"
if not os.path.exists(SRC):
    run(["git", "clone", "--depth", "1", "-b", BRANCH, REPO, SRC])
run(["git", "-C", SRC, "log", "-1", "--format=%h %s"])
run([sys.executable, "-m", "pip", "install", "-q", "torchxrayvision", "onnx", "scikit-image"])
try:  # GPU inference when it installs cleanly; otherwise CPU (slower, same numbers)
    run([sys.executable, "-m", "pip", "install", "-q", "onnxruntime-gpu"])
except SystemExit:
    run([sys.executable, "-m", "pip", "install", "-q", "onnxruntime"])
os.environ["XRV_CACHE"] = f"{SCRATCH}/xrv/"
os.makedirs(f"{SRC}/public/models", exist_ok=True)
os.makedirs(f"{W}/results", exist_ok=True)
os.chdir(SRC)
run([sys.executable, "scripts/model/export_xrv.py", "resnet", "densenet"])
tuned = glob.glob("/kaggle/input/**/xrv-resnet50-512-robust.v1.onnx", recursive=True)
assert tuned, "Attach the radkit-train output (Add Input > Your Work) that holds xrv-resnet50-512-robust.v1.onnx"
shutil.copy(tuned[0], f"{SRC}/public/models/")
labels = [os.path.join(d, f) for d, _, fs in os.walk("/kaggle/input", followlinks=True) for f in fs
          if f.startswith("Data_Entry_2017") and f.endswith(".csv")]
assert labels, "Attach the NIH Chest X-rays dataset"
print("NIH labels at", labels[0])  # mount depth varies when notebook outputs are attached"""),
    (CODE, """os.chdir(f"{SRC}/scripts/model/train")
M = f"{SRC}/public/models"
run([sys.executable, "dump_scores.py", "/kaggle/input", f"{W}/results/scores.npz",
     f"res_orig={M}/xrv-resnet50-512-all.v1.onnx:512", f"res_tuned={M}/xrv-resnet50-512-robust.v1.onnx:512",
     f"dense={M}/xrv-densenet121-all.v2.onnx:224"])
run([sys.executable, "pick_points.py", f"{W}/results/scores.npz", "res_tuned"])
shutil.make_archive(f"{W}/radkit-calibration", "zip", f"{W}/results")
print("FINISHED")"""),
]


GATE_CELLS = [
    (MD, """# RADKIT: chest X-ray check v2

Refits the "is this a frontal chest X-ray?" check on NIH + Shenzhen + Montgomery films, each used clean, as a
simulated phone photo and loosely framed (fit_gate.py). About 20 min. Inputs: NIH Chest X-rays and Pulmonary Chest
X-Ray Abnormalities. Writes cxr-gate.v2.bin/.json and a report to the output, in radkit-gate.zip."""),
    CAL_CELLS[1],
    (CODE, CAL_CELLS[2][1].split("tuned = glob")[0].replace('"resnet", "densenet"', '"densenet"')),
    (CODE, """os.chdir(f"{SRC}/scripts/model/train")
run([sys.executable, "fit_gate.py", "/kaggle/input", f"{W}/results", f"{SRC}/public/models/xrv-densenet121-all.v2.onnx",
     "8000"])
shutil.make_archive(f"{W}/radkit-gate", "zip", f"{W}/results")
print("FINISHED")"""),
]


TB_CELLS = [
    (MD, """# RADKIT: tuberculosis head v2

Refits the TB head with NIH films as non-TB examples and simulated phone photos, threshold at 90 % specificity
(fit_tb.py). About 30 min on the GPU. Inputs: NIH Chest X-rays, Pulmonary Chest X-Ray Abnormalities, Tuberculosis
(TB) Chest X-ray Database, and the
radkit-train output (it holds xrv-resnet50-512-robust.v1.onnx). Writes tb-head.v2.json and MODEL_TB.md, in
radkit-tb.zip."""),
    CAL_CELLS[1],
    (CODE, CAL_CELLS[2][1].replace('"resnet", "densenet"', '"densenet"')),
    (CODE, """os.chdir(f"{SRC}/scripts/model/train")
M = f"{SRC}/public/models"
run([sys.executable, "fit_tb.py", "/kaggle/input", f"{W}/results", f"{M}/xrv-densenet121-all.v2.onnx",
     f"{M}/xrv-resnet50-512-robust.v1.onnx", "8000"])
shutil.make_archive(f"{W}/radkit-tb", "zip", f"{W}/results")
print("FINISHED")"""),
]


VIEW_CELLS = [
    (MD, """# RADKIT: frontal chest film check v3

Trains the "is this a frontal chest film?" check as a classifier (fit_view.py): frontal chest films vs other
radiographs (MURA, CheXpert lateral) and non-X-ray pictures, each used clean, as a phone photo and loosely framed.
About 30 min. Inputs: NIH Chest X-rays, Pulmonary Chest X-Ray Abnormalities, CheXpert-v1.0-small, MURA v1.1 and
Intel Image Classification. Writes cxr-view.v1.json and MODEL_VIEW.md, in radkit-view.zip."""),
    CAL_CELLS[1],
    GATE_CELLS[2],
    (CODE, """os.chdir(f"{SRC}/scripts/model/train")
run([sys.executable, "fit_view.py", "/kaggle/input", f"{W}/results", f"{SRC}/public/models/xrv-densenet121-all.v2.onnx"])
shutil.make_archive(f"{W}/radkit-view", "zip", f"{W}/results")
print("FINISHED")"""),
]


def write(cells, name):
    nb = {"nbformat": 4, "nbformat_minor": 5,
          "metadata": {"kernelspec": {"name": "python3", "display_name": "Python 3", "language": "python"},
                       "language_info": {"name": "python"}},
          "cells": []}
    for i, (kind, src) in enumerate(cells):
        c = {"cell_type": kind, "id": f"c{i}", "metadata": {}, "source": src.splitlines(keepends=True)}
        if kind == CODE:
            c.update(execution_count=None, outputs=[])
        nb["cells"].append(c)
    out = os.path.join(os.path.dirname(__file__), name)
    with open(out, "w") as f:
        json.dump(nb, f, indent=1)
    print("wrote", out)


def main():
    write(CELLS, "radkit-train.ipynb")
    write(CAL_CELLS, "radkit-calibrate.ipynb")
    write(GATE_CELLS, "radkit-gate.ipynb")
    write(TB_CELLS, "radkit-tb.ipynb")
    write(VIEW_CELLS, "radkit-view.ipynb")


if __name__ == "__main__":
    main()
