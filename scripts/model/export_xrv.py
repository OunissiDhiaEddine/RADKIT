"""Rebuild the on-device chest X-ray models in public/models/ from TorchXRayVision.

    pip install torchxrayvision onnx onnxruntime
    python scripts/model/export_xrv.py

Models (Cohen et al., "TorchXRayVision: A library of chest X-ray datasets and models", MIDL 2022; Apache-2.0):
- densenet121-res224-all: DenseNet-121, 224 px, trained on NIH, PadChest, CheXpert, MIMIC-CXR, Google, OpenI, RSNA.
- resnet50-res512-all:    ResNet-50, 512 px, trained on PadChest, NIH, RSNA, SIIM, VinDr-CXR.

Each ONNX file takes "image": float32 [1, 1, S, S], 8-bit grey rescaled to [-1024, 1024], and returns
- "probs": [1, 18] raw sigmoid scores (operating-point normalisation is done in the app, src/camera/findings.ts),
- "cam":   [1, 18, h, w] class activation maps (classifier weights x last feature map) for the heatmap,
- "feats": [1, C] pooled image features, used by the TB head and the "is this a chest X-ray" check.
Weights are stored as float16 and cast back to float32 inside the graph: half the download, same runtime precision.
"""
import json
import sys

import numpy as np
import onnx
import torch
import torch.nn as nn
import torch.nn.functional as F
import torchxrayvision as xrv
from onnx import TensorProto, helper, numpy_helper


class DenseWrap(nn.Module):
    def __init__(self, m):
        super().__init__()
        self.f = m.features
        self.c = m.classifier

    def forward(self, x):
        f = F.relu(self.f(x))
        feats = f.mean(dim=(2, 3))
        cam = torch.einsum("kc,bchw->bkhw", self.c.weight, f) + self.c.bias[None, :, None, None]
        return torch.sigmoid(self.c(feats)), cam, feats


class ResWrap(nn.Module):
    def __init__(self, m):
        super().__init__()
        r = m.model
        self.body = nn.Sequential(r.conv1, r.bn1, r.relu, r.maxpool, r.layer1, r.layer2, r.layer3, r.layer4)
        self.c = r.fc

    def forward(self, x):
        f = self.body(x)
        feats = f.mean(dim=(2, 3))
        cam = torch.einsum("kc,bchw->bkhw", self.c.weight, f) + self.c.bias[None, :, None, None]
        return torch.sigmoid(self.c(feats)), cam, feats


def half_weights(path):
    model = onnx.load(path)
    g = model.graph
    casts, halves = [], []
    for init in list(g.initializer):
        a = numpy_helper.to_array(init)
        if a.dtype == np.float32 and a.size > 1024:
            halves.append(numpy_helper.from_array(a.astype(np.float16), init.name + "_fp16"))
            casts.append(helper.make_node("Cast", [init.name + "_fp16"], [init.name], to=TensorProto.FLOAT))
            g.initializer.remove(init)
    g.initializer.extend(halves)
    for c in reversed(casts):
        g.node.insert(0, c)
    onnx.checker.check_model(model)
    onnx.save(model, path)


def build(name, out_dir="public/models"):
    if name == "densenet":
        m, size, wrap, out = xrv.models.DenseNet(weights="densenet121-res224-all"), 224, DenseWrap, "xrv-densenet121-all.v2.onnx"
    else:
        m, size, wrap, out = xrv.models.ResNet(weights="resnet50-res512-all"), 512, ResWrap, "xrv-resnet50-512-all.v1.onnx"
    m.eval()
    w = wrap(m).eval()
    path = f"{out_dir}/{out}"
    x = torch.randn(1, 1, size, size) * 300
    torch.onnx.export(w, (x,), path, input_names=["image"], output_names=["probs", "cam", "feats"],
                      opset_version=17, dynamo=False)
    half_weights(path)
    th = [None if np.isnan(t) else round(float(t), 5) for t in m.op_threshs.numpy()]
    return {"file": out, "size": size, "labels": list(m.pathologies), "op_threshs": th}


if __name__ == "__main__":
    which = sys.argv[1:] or ["densenet", "resnet"]
    print(json.dumps([build(n) for n in which], indent=1))
