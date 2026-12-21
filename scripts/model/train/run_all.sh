#!/usr/bin/env bash
# Full pipeline: download public data, score it with the app's models, train the TB head and the
# chest-X-ray check, and write docs/MODEL_EVAL.md. About 4 GB of downloads and 30–60 min on a laptop.
set -euo pipefail
cd "$(dirname "$0")"
PY=${PYTHON:-python3}
if [ ! -d ../../../.venv-model ]; then
  "$PY" -m venv ../../../.venv-model
fi
source ../../../.venv-model/bin/activate
pip install -q --upgrade pip
pip install -q "onnxruntime>=1.20" "numpy>=1.26" "pillow>=10" "scikit-learn>=1.4" "scikit-image>=0.22"
python download.py
python extract.py
python fit.py
