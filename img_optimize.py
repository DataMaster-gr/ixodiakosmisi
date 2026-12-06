#!/usr/bin/env python3
"""Make the WebP copies the pages use for faster loading. Run after replacing a source JPG/PNG: python3 img_optimize.py"""
import os
from PIL import Image
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), "img")
PHOTO_Q = 78
JOBS = [  # (source, output, width or None = keep)
    ("hero-banner.jpg", "hero-banner.webp", None),
    ("hero-banner-m.jpg", "hero-banner-m.webp", None),
    ("hero-banner-m.jpg", "hero-banner-m-760.webp", 760),
    ("hero-dj.jpg", "hero-dj.webp", None),
    ("hero-dj-m.jpg", "hero-dj-m.webp", None),
]
LOGO = [("logo-mark.webp", "logo-mark-240.webp", 240), ("logo-mark.webp", "logo-mark-360.webp", 360)]

def resize(im, w):
    if not w or im.width <= w: return im
    return im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)

for src, out, w in JOBS:
    im = resize(Image.open(os.path.join(D, src)).convert("RGB"), w)
    im.save(os.path.join(D, out), "WEBP", quality=PHOTO_Q, method=6)
for src, out, w in LOGO:
    im = resize(Image.open(os.path.join(D, src)).convert("RGBA"), w)
    im.save(os.path.join(D, out), "WEBP", quality=82, alpha_quality=85, method=6)
for _, out, _ in JOBS + LOGO:
    print(out, os.path.getsize(os.path.join(D, out)) // 1024, "KB")
