"""Exports RADKIT's handwriting line reader (TrOCR-small, fine-tuned for French exam requests)
to two ONNX files run in the browser by onnxruntime-web, plus its vocabulary.

  python export_trocr.py <checkpoint dir> <tokenizer dir> <out dir>

Writes  trocr-enc.<tag>.onnx   pixel_values [1,3,384,384] -> hidden [1,577,384]
        trocr-dec.<tag>.onnx   ids [1,n] int64, hidden -> logits of the last position [1,V]
        trocr-vocab.<tag>.json sentencepiece pieces by id
Weights are quantised to int8 (dynamic, MatMul/Gemm only), which keeps the reading identical on
our test lines while dividing the download by four.
"""
import json, os, sys
import torch
from transformers import AutoTokenizer, VisionEncoderDecoderModel
from onnxruntime.quantization import QuantType, quantize_dynamic

ckpt, tokdir, out = sys.argv[1:4]
tag = os.environ.get('TAG', 'v1')
os.makedirs(out, exist_ok=True)
model = VisionEncoderDecoderModel.from_pretrained(ckpt).eval()
tok = AutoTokenizer.from_pretrained(tokdir)


class Enc(torch.nn.Module):
    def __init__(self, m):
        super().__init__(); self.m = m

    def forward(self, pixel_values):
        return self.m.encoder(pixel_values=pixel_values).last_hidden_state


class Dec(torch.nn.Module):
    def __init__(self, m):
        super().__init__(); self.m = m

    def forward(self, input_ids, hidden):
        h = hidden
        if getattr(self.m, "enc_to_dec_proj", None) is not None:
            h = self.m.enc_to_dec_proj(h)
        logits = self.m.decoder(input_ids=input_ids, encoder_hidden_states=h, use_cache=False).logits
        return logits[:, -1, :]


tmp = os.path.join(out, 'tmp'); os.makedirs(tmp, exist_ok=True)
pv = torch.randn(1, 3, 384, 384)
with torch.no_grad():
    hid = Enc(model)(pv)
    torch.onnx.export(Enc(model), (pv,), f'{tmp}/enc.onnx', input_names=['pixel_values'], output_names=['hidden'], opset_version=17, dynamo=False)
    ids = torch.tensor([[2, 0, 100, 200]])
    torch.onnx.export(Dec(model), (ids, hid), f'{tmp}/dec.onnx', input_names=['ids', 'hidden'], output_names=['logits'],
                      dynamic_axes={'ids': {1: 'n'}}, opset_version=17, dynamo=False)
for name in ('enc', 'dec'):
    quantize_dynamic(f'{tmp}/{name}.onnx', f'{out}/trocr-{name}.{tag}.onnx', weight_type=QuantType.QInt8, op_types_to_quantize=['MatMul', 'Gemm', 'Gather'])
pieces = [tok.convert_ids_to_tokens(i) for i in range(len(tok))]
json.dump(pieces, open(f'{out}/trocr-vocab.{tag}.json', 'w'), ensure_ascii=False, separators=(',', ':'))
for f in os.listdir(tmp): os.remove(os.path.join(tmp, f))
os.rmdir(tmp)
for f in sorted(os.listdir(out)):
    if f.startswith('trocr-'): print(f, round(os.path.getsize(os.path.join(out, f)) / 1e6, 1), 'MB')
