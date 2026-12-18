"""Fine-tunes TrOCR-small (French) for RADKIT's request reader on CPU.

Data: half RIMES-2011 lines (French handwritten letters, Teklia/RIMES-2011-line on Hugging Face, MIT),
half synthetic exam-request lines (reqtext.py) drawn in Google handwriting fonts from @fontsource
(render.py). The 52 fonts of scripts/handwriting-eval/fonts.txt are excluded (EXCLUDE json), so the
held-out test stays unseen. Env: INIT, TOKENIZER, OUT, STEPS, BS, LR, SYN, FONTS, RIMES, EXCLUDE, BF16.
The published v1 ran STEPS=1800 BS=12 LR=4e-5 with bf16 autocast (~1.5 h on 4 CPU cores).
"""
import sys, io, os, time, random, glob, json, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, torch, pandas as pd
from PIL import Image
from transformers import VisionEncoderDecoderModel, AutoTokenizer
from render import render, degrade, usable_fonts
from reqtext import line
torch.set_num_threads(4)
cfg = dict(init=os.environ.get('INIT', 'personalizedrefrigerator/trocr-small-fr'), out=os.environ.get('OUT', 'ckpt'), steps=int(os.environ.get('STEPS', 3000)), bs=int(os.environ.get('BS', 12)),
           lr=float(os.environ.get('LR', 3e-5)), syn=float(os.environ.get('SYN', 0.5)), seed=1)
random.seed(cfg['seed']); torch.manual_seed(cfg['seed'])
tok = AutoTokenizer.from_pretrained(os.environ.get('TOKENIZER', 'microsoft/trocr-small-handwritten'))
model = VisionEncoderDecoderModel.from_pretrained(cfg['init'])
model.config.decoder_start_token_id = 2; model.config.pad_token_id = tok.pad_token_id; model.config.eos_token_id = 2
fonts = usable_fonts(sorted(glob.glob(os.path.join(os.environ.get('FONTS', 'fonts'), '*.woff'))))
excl = set(json.load(open(os.environ.get('EXCLUDE', 'excluded_fonts.json'))))
train_fonts = [f for f in fonts if os.path.basename(f).split('-latin')[0] not in excl]
print('train fonts', len(train_fonts), 'excluded', len(fonts) - len(train_fonts), flush=True)
rimes = pd.read_parquet(os.environ.get('RIMES', 'rimes/data/train.parquet'))
def pix(img):
    a = np.asarray(img.convert('RGB').resize((384, 384), Image.BICUBIC), np.float32) / 255
    return torch.from_numpy((a - 0.5) / 0.5).permute(2, 0, 1)
def sample():
    if random.random() < cfg['syn']:
        while True:
            t = line(); im = render(t, random.choice(train_fonts))
            if im is not None: return im, t
    r = rimes.iloc[random.randrange(len(rimes))]
    im = Image.open(io.BytesIO(r['image']['bytes'])).convert('RGB')
    if random.random() < 0.5: im = degrade(im)
    return im, r['text'].strip()
opt = torch.optim.AdamW(model.parameters(), lr=cfg['lr'], weight_decay=0.01)
sched = torch.optim.lr_scheduler.LambdaLR(opt, lambda s: min(1, (s + 1) / 150) * max(0.05, 1 - s / cfg['steps']))
model.train(); t0 = time.time(); ema = None
for step in range(cfg['steps']):
    batch = [sample() for _ in range(cfg['bs'])]
    pv = torch.stack([pix(i) for i, _ in batch])
    lab = tok([t for _, t in batch], padding=True, truncation=True, max_length=64, return_tensors='pt').input_ids
    lab[lab == tok.pad_token_id] = -100
    with torch.autocast('cpu', dtype=torch.bfloat16, enabled=os.environ.get('BF16', '1') == '1'):
        loss = model(pixel_values=pv, labels=lab).loss
    loss.backward(); torch.nn.utils.clip_grad_norm_(model.parameters(), 1.0); opt.step(); sched.step(); opt.zero_grad()
    ema = loss.item() if ema is None else 0.98 * ema + 0.02 * loss.item()
    if step % 25 == 0 or step < 6: print(f'step {step} loss {ema:.3f} {(time.time()-t0)/(step+1):.2f}s/step', flush=True)
    if (step + 1) % 500 == 0 or step + 1 == cfg['steps']:
        model.save_pretrained(cfg['out']); print('saved', step + 1, flush=True)
