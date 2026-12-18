"""Renders a text line as a phone photo of handwriting (one line crop, like Tesseract would give)."""
import random, io, math, glob, os
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from fontTools.ttLib import TTFont

R = random
NEED = set('abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789éèêàçôï+/°.,:?()-\'')

def usable_fonts(paths):
    ok = []
    for p in paths:
        try:
            cmap = TTFont(p).getBestCmap()
            if all(ord(c) in cmap for c in NEED): ok.append(p)
        except Exception: pass
    return ok

_cache = {}
def font(p, size):
    k = (p, size)
    if k not in _cache: _cache[k] = ImageFont.truetype(p, size)
    return _cache[k]

INKS = [(20, 30, 90), (10, 10, 10), (30, 40, 120), (40, 40, 40), (15, 25, 60), (60, 20, 20)]

def render(text, fontpath):
    size = R.randint(30, 64)
    f = font(fontpath, size)
    ink = tuple(max(0, min(255, c + R.randint(-15, 15))) for c in R.choice(INKS))
    stroke = R.choice([0, 0, 0, 1]) if size > 40 else 0
    # draw char by char with jitter so the writing is less regular than the font
    W = int(f.getlength(text) * 1.25 + size * 2 + 40); H = int(size * 2.4)
    layer = Image.new('L', (W, H), 0)
    d = ImageDraw.Draw(layer)
    x = size * 0.5 + R.uniform(0, 10); base = H * 0.25
    drift = R.uniform(-0.04, 0.04); space_k = R.uniform(0.85, 1.25); jit = R.uniform(0, 0.08)
    for i, ch in enumerate(text):
        if ch == ' ':
            x += f.getlength(' ') * space_k * R.uniform(0.8, 1.6); continue
        y = base + drift * x + R.gauss(0, size * jit * 0.5)
        d.text((x, y), ch, font=f, fill=255, stroke_width=stroke, stroke_fill=255)
        adv = f.getlength(text[i:i + 2]) - f.getlength(text[i + 1]) if i + 1 < len(text) and text[i + 1] != ' ' else f.getlength(ch)
        x += adv * R.uniform(0.92, 1.06) * (1 + R.uniform(-jit, jit))
    bbox = layer.getbbox()
    if not bbox: return None
    layer = layer.crop(bbox)
    # slant / rotation
    if R.random() < 0.6:
        sh = R.uniform(-0.25, 0.3)
        w, h = layer.size
        layer = layer.transform((w + int(abs(sh) * h), h), Image.AFFINE, (1, sh, -sh * h if sh > 0 else 0, 0, 1, 0), Image.BICUBIC)
    layer = layer.rotate(R.uniform(-3, 3), Image.BICUBIC, expand=True)
    # margins like a loose Tesseract box
    w, h = layer.size
    mx, my = int(R.uniform(0.02, 0.6) * size), int(R.uniform(0.05, 0.45) * size)
    canvas = Image.new('L', (w + 2 * mx, h + 2 * my), 0)
    canvas.paste(layer, (mx + R.randint(-mx // 2, mx // 2) if mx > 2 else mx, my + R.randint(-my // 2, my // 2) if my > 2 else my))
    alpha = np.asarray(canvas, dtype=np.float32) / 255 * R.uniform(0.75, 1.0)
    H, W = alpha.shape
    paper = np.array([R.randint(205, 255), R.randint(200, 252), R.randint(185, 248)], np.float32)
    bg = np.ones((H, W, 3), np.float32) * paper
    # lighting gradient / shadow
    gx = np.linspace(0, 1, W)[None, :, None]; gy = np.linspace(0, 1, H)[:, None, None]
    bg *= 1 - R.uniform(0, 0.45) * (gx if R.random() < 0.5 else 1 - gx) * R.random()
    bg *= 1 - R.uniform(0, 0.2) * gy
    if R.random() < 0.25:  # ruled line or form line
        yy = R.randint(int(H * 0.6), H - 1)
        bg[max(0, yy - 1):yy + 1] *= R.uniform(0.5, 0.85)
    if R.random() < 0.15:  # bit of a neighbouring line (descenders / ascenders) cut by the crop
        for _ in range(R.randint(2, 8)):
            cx = R.randint(0, W - 1); w2 = R.randint(2, max(3, size // 4))
            yy = R.choice([R.randint(0, max(1, H // 8)), R.randint(H - H // 8 - 1, H - 1)])
            alpha[yy:yy + 3, cx:cx + w2] = np.maximum(alpha[yy:yy + 3, cx:cx + w2], 0.8)
    inkc = np.array(ink, np.float32)
    img = bg * (1 - alpha[..., None]) + inkc * alpha[..., None]
    img += np.random.normal(0, R.uniform(0, 8), img.shape)
    im = Image.fromarray(np.clip(img, 0, 255).astype(np.uint8))
    return degrade(im)

def degrade(im):
    if R.random() < 0.5: im = im.filter(ImageFilter.GaussianBlur(R.uniform(0.2, 1.4)))
    if R.random() < 0.4:
        k = R.uniform(0.35, 0.8); w, h = im.size
        im = im.resize((max(8, int(w * k)), max(8, int(h * k))), Image.BILINEAR).resize((w, h), Image.BILINEAR)
    if R.random() < 0.6:
        b = io.BytesIO(); im.save(b, 'JPEG', quality=R.randint(25, 90)); im = Image.open(io.BytesIO(b.getvalue())).convert('RGB')
    if R.random() < 0.45: im = paper_normalise(im)
    return im

def paper_normalise(im):
    """Rough copy of RADKIT's prep.ts: grey, divide by local paper level, stretch."""
    g = np.asarray(im.convert('L'), np.float32)
    bgimg = Image.fromarray(g.astype(np.uint8)).filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.BoxBlur(max(3, min(g.shape) // 3)))
    out = np.minimum(1, g / np.maximum(np.asarray(bgimg, np.float32), 1)) * 255
    lo = np.percentile(out, 1); span = max(20, 245 - lo)
    out = np.clip((out - lo) / span * 255, 0, 255).astype(np.uint8)
    return Image.fromarray(out).convert('RGB')

if __name__ == '__main__':
    import sys
    sys.path.insert(0, os.path.dirname(__file__))
    from reqtext import line
    fonts = usable_fonts(sorted(glob.glob('/home/user/fonts/*.woff')))
    print(len(fonts), 'usable fonts')
    os.makedirs('/tmp/samples', exist_ok=True)
    for i in range(12):
        t = line(); fp = R.choice(fonts)
        render(t, fp).save(f'/tmp/samples/{i}.jpg'); print(i, os.path.basename(fp), t)
