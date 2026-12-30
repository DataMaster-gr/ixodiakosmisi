#!/usr/bin/env python3
"""Smaller WebP copies of the photos, so the browser downloads each one near the size it is shown. Run after adding or
replacing a photo, then build.py: python3 make_sizes.py && python3 build.py .
  img/photos/<n>.jpg -> <n>-400.webp, <n>-900.webp (photos over 1000 px wide)
  img/<page>.jpg (header photo) and img/car-<n>.jpg (home carousel) -> -1000.webp
Only missing or outdated copies are made; --all remakes everything."""
import glob, os, sys
from PIL import Image
os.chdir(os.path.dirname(os.path.abspath(__file__)))
ALL, made = "--all" in sys.argv, 0
def make(src, width, min_w):
    global made
    out = f"{src[:-4]}-{width}.webp"
    if os.path.exists(out) and not ALL and os.path.getmtime(out) >= os.path.getmtime(src): return
    im = Image.open(src)
    if im.width < min_w: return
    im.convert("RGB").resize((width, round(im.height * width / im.width)), Image.LANCZOS).save(out, "WEBP", quality=78, method=6); made += 1
for p in sorted(glob.glob("img/photos/*.jpg")): make(p, 400, 500); make(p, 900, 1001)
for p in sorted(glob.glob("img/*.jpg")):
    if not p.endswith("-m.jpg") and os.path.exists(p[:-4] + ".webp"): make(p, 1000, 1200)
print("made", made)
