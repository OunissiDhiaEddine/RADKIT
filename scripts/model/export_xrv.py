"""Rebuild public/models/xrv-densenet121-all.v1.onnx from TorchXRayVision.

    pip install torchxrayvision onnx onnxruntime
    python scripts/model/export_xrv.py

Model: TorchXRayVision DenseNet-121 "densenet121-res224-all" (Apache-2.0),
Cohen et al., "TorchXRayVision: A library of chest X-ray datasets and models", MIDL 2022.

Input  "image": float32 [1, 1, 224, 224], 8-bit grey rescaled to [-1024, 1024].
Output "probs": float32 [1, 18] raw sigmoid scores (operating-point
         normalisation is applied in the app, see src/camera/findings.ts).
Output "cam":   float32 [1, 18, 7, 7] class activation maps (classifier
         weights x last feature map), used for the heatmap overlay.
Weights are stored as float16 and cast back to float32 inside the graph,
which halves the download without changing the runtime precision.
"""
import json

import numpy as np
import onnx
import torch
import torch.nn as nn
import torch.nn.functional as F
import torchxrayvision as xrv
from onnx import TensorProto, helper, numpy_helper

OUT = "public/models/xrv-densenet121-all.v1.onnx"


class Wrap(nn.Module):
    def __init__(self, m):
        super().__init__()
        self.f = m.features
        self.c = m.classifier

    def forward(self, x):
        f = F.relu(self.f(x))
        logits = self.c(f.mean(dim=(2, 3)))
        cam = torch.einsum("kc,bchw->bkhw", self.c.weight, f) + self.c.bias[None, :, None, None]
        return torch.sigmoid(logits), cam


def main():
    m = xrv.models.DenseNet(weights="densenet121-res224-all").eval()
    tmp = "/tmp/xrv-all-fp32.onnx"
    x = torch.randn(1, 1, 224, 224) * 300
    torch.onnx.export(Wrap(m).eval(), (x,), tmp, input_names=["image"], output_names=["probs", "cam"],
                      opset_version=17, dynamo=False)

    model = onnx.load(tmp)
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
    onnx.save(model, OUT)
    print(json.dumps({"labels": m.pathologies, "op_threshs": [round(float(t), 5) for t in m.op_threshs]}))


if __name__ == "__main__":
    main()
