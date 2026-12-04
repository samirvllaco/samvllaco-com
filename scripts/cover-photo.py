# Insights cover background (owner, 2 Dec 2026: covers like the reference, "image generation + filter on top", Insights
# only, calm places): any photo -> the house look, so every generated photo reads as one series.
#   python3 scripts/cover-photo.py <photo> <out.png> <width> <height> [nofade]
# nofade: in-article photos (second image per story) have no words on top, so they skip the left fade.
# Steps: cover-crop, levels, a brand-blue gradient map (Ground -> Deep -> Brand #2f6bff -> Sky -> Ice; 4 Dec 2026, owner's
# Loom: the old map leaned violet, "not from our branding"), a fine ordered dither on a
# 3px grid mixed in so the photo stays readable, a soft bloom on the lights, and a dark fade on the left third where the
# words sit. No text here; scripts/cover.cjs sets the words on top.
import sys, numpy as np
from PIL import Image, ImageFilter
src, out, W, H = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
im = Image.open(src).convert("RGB"); r = max(W / im.width, H / im.height)
im = im.resize((round(im.width * r), round(im.height * r)), Image.LANCZOS)
l, t = (im.width - W) // 2, (im.height - H) // 2; im = im.crop((l, t, l + W, t + H))
g = np.asarray(im.convert("L"), np.float32) / 255
lo, hi = np.percentile(g, 2), np.percentile(g, 99.5)
g = np.clip((g - lo) / max(hi - lo, 1e-3), 0, 1) ** 0.85
cell = max(2, round(3 * W / 1400))
B = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]], np.float32) / 16
s = np.asarray(Image.fromarray((g * 255).astype(np.uint8)).resize((W // cell, H // cell), Image.BOX), np.float32) / 255
th = np.tile(B, (s.shape[0] // 4 + 1, s.shape[1] // 4 + 1))[: s.shape[0], : s.shape[1]]
d = np.asarray(Image.fromarray(((s > th) * 255).astype(np.uint8)).resize((W, H), Image.NEAREST), np.float32) / 255
v = np.clip(0.62 * g + 0.38 * d * np.clip(g * 1.5 + 0.08, 0, 1), 0, 1)
import os, json as _j
stops = _j.loads(os.environ["COVER_STOPS"]) if os.environ.get("COVER_STOPS") else [(0, (12, 13, 18)), (0.38, (14, 27, 70)), (0.66, (47, 107, 255)), (0.86, (150, 200, 250)), (1, (236, 245, 255))]
rgb = np.zeros((H, W, 3), np.float32)
for (a, ca), (b, cb) in zip(stops, stops[1:]):
    m = (v >= a) & (v <= b); u = ((v - a) / (b - a))[..., None]
    rgb[m] = (np.array(ca, np.float32) + (np.array(cb, np.float32) - np.array(ca, np.float32)) * u)[m]
img = Image.fromarray(rgb.astype(np.uint8))
bloom = np.asarray(img.filter(ImageFilter.GaussianBlur(W / 70)), np.float32)
base = np.maximum(np.asarray(img, np.float32), bloom * 0.9) * 0.3 + np.asarray(img, np.float32) * 0.7
# the fade grows with how bright the photo is where the words sit (left 45%, middle 40% of the height), so a bright
# lake or sky still gives white words enough contrast
zone = base[int(H * .3):int(H * .7), : int(W * .45)].mean() / 255
x = np.linspace(0, 1, W)[None, :, None]; fade = np.clip(1 - x / 0.62, 0, 1) ** 1.4 * float(np.clip(0.55 + zone * 1.2, 0.62, 0.88))
if len(sys.argv) > 5 and sys.argv[5] == "nofade": fade = fade * 0
base = base * (1 - fade) + np.array(stops[0][1], np.float32) * fade
Image.fromarray(np.clip(base, 0, 255).astype(np.uint8)).save(out)
