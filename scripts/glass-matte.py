"""Recover a transparent PNG from two captures of the same render, one over black and one over white.
usage: python3 scripts/glass-matte.py <over-black.png> <over-white.png> <out.png>"""
import sys
import numpy as np
from PIL import Image
b = Image.open(sys.argv[1]).convert("RGB")
w = Image.open(sys.argv[2]).convert("RGB").resize(b.size, Image.LANCZOS)
B = np.asarray(b, np.float32) / 255
W = np.asarray(w, np.float32) / 255
a = np.clip(1 - (W - B).mean(2), 0, 1)
c = np.where(a[..., None] > 1e-3, B / np.maximum(a[..., None], 1e-3), 0)
out = np.dstack([np.clip(c, 0, 1), a]) * 255
Image.fromarray(out.astype(np.uint8), "RGBA").save(sys.argv[3])
print(sys.argv[3], b.size, "alpha>0.5:", round(float((a > .5).mean()), 3))
