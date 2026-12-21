"""Simulates a phone photo of a chest film or of a viewing screen, on an 8-bit grey square image.

Used to train the models to stay stable on photos (train_robust.py) and to measure that (eval sets).
Every effect is mild to moderate: the app's quality checks already turn away the worst photos.
"""
import io
import math

import numpy as np
from PIL import Image, ImageFilter


def _perspective(im, rng, strength):
    w, h = im.size
    d = strength * w
    src = [(rng.uniform(-d, d), rng.uniform(-d, d)), (w + rng.uniform(-d, d), rng.uniform(-d, d)),
           (w + rng.uniform(-d, d), h + rng.uniform(-d, d)), (rng.uniform(-d, d), h + rng.uniform(-d, d))]
    dst = [(0, 0), (w, 0), (w, h), (0, h)]
    A, B = [], []
    for (x, y), (u, v) in zip(dst, src):
        A += [[x, y, 1, 0, 0, 0, -u * x, -u * y], [0, 0, 0, x, y, 1, -v * x, -v * y]]
        B += [u, v]
    coeffs = np.linalg.solve(np.array(A, float), np.array(B, float))
    return im.transform((w, h), Image.PERSPECTIVE, tuple(coeffs), Image.BILINEAR, fillcolor=int(rng.uniform(0, 40)))


def _moire(a, rng, amp):
    h, w = a.shape
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    ang = rng.uniform(0, math.pi)
    freq = rng.uniform(0.25, 0.9)  # cycles per pixel band: screen pixel grid beating with the sensor
    pat = np.sin((xx * math.cos(ang) + yy * math.sin(ang)) * freq) * np.sin(
        (xx * math.cos(ang + 1.3) + yy * math.sin(ang + 1.3)) * freq * rng.uniform(0.9, 1.1))
    return a + amp * pat


def _glare(a, rng):
    h, w = a.shape
    cy, cx = rng.uniform(0, h), rng.uniform(0, w)
    r = rng.uniform(0.08, 0.3) * w
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    blob = np.exp(-(((yy - cy) ** 2 + (xx - cx) ** 2) / (2 * r * r)))
    return a + blob * rng.uniform(30, 110)


def _vignette(a, rng):
    h, w = a.shape
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    d = np.sqrt(((yy - h / 2) / (h / 2)) ** 2 + ((xx - w / 2) / (w / 2)) ** 2)
    return a * (1 - rng.uniform(0.1, 0.35) * np.clip(d - 0.4, 0, None))


def degrade(im: Image.Image, rng: np.random.Generator, level: float = 1.0) -> Image.Image:
    """im: 'L' image. level 0..1 scales how many and how strong the effects are."""
    p = lambda base: rng.random() < base * level  # noqa: E731
    if p(0.7):
        im = _perspective(im, rng, 0.06 * level)
    if p(0.5):
        im = im.rotate(rng.uniform(-6, 6) * level, resample=Image.BILINEAR, fillcolor=int(rng.uniform(0, 40)))
    a = np.asarray(im, np.float32)
    # tone: screen gamma, auto-exposure, low contrast of a photographed monitor
    if p(0.8):
        a = 255 * (np.clip(a / 255, 0, 1) ** rng.uniform(0.7, 1.4))
    if p(0.8):
        c = rng.uniform(0.55, 1.15)
        a = (a - 128) * c + 128 + rng.uniform(-30, 30)
    if p(0.35):
        a = _moire(a, rng, rng.uniform(3, 12) * level)
    if p(0.3):
        a = _glare(a, rng)
    if p(0.4):
        a = _vignette(a, rng)
    a = np.clip(a, 0, 255)
    im = Image.fromarray(a.astype(np.uint8))
    if p(0.6):
        im = im.filter(ImageFilter.GaussianBlur(rng.uniform(0.3, 1.6) * level))
    if p(0.6):
        a = np.asarray(im, np.float32) + rng.normal(0, rng.uniform(1, 7) * level, (im.height, im.width))
        im = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))
    if p(0.7):
        buf = io.BytesIO()
        im.save(buf, "JPEG", quality=int(rng.uniform(35, 90)))
        im = Image.open(io.BytesIO(buf.getvalue())).convert("L")
    return im
