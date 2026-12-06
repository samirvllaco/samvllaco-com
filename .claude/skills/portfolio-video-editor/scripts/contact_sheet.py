#!/usr/bin/env python3
"""Timestamped contact sheet. Usage: contact_sheet.py VIDEO OUT.jpg [--every 10] [--cols 6] [--start 0] [--end 0] [--tile 370]"""
import argparse, cv2
from PIL import Image, ImageDraw
p = argparse.ArgumentParser()
p.add_argument("video"); p.add_argument("out")
p.add_argument("--every", type=float, default=10); p.add_argument("--cols", type=int, default=6)
p.add_argument("--start", type=float, default=0); p.add_argument("--end", type=float, default=0)
p.add_argument("--tile", type=int, default=370)
p.add_argument("--crop", default="", help="x,y,w,h in source pixels")
a = p.parse_args()
cap = cv2.VideoCapture(a.video)
fps = cap.get(cv2.CAP_PROP_FPS); n = cap.get(cv2.CAP_PROP_FRAME_COUNT); dur = n / fps
end = a.end or dur
w, h = cap.get(cv2.CAP_PROP_FRAME_WIDTH), cap.get(cv2.CAP_PROP_FRAME_HEIGHT)
cx, cy, cw, ch = (map(int, a.crop.split(",")) if a.crop else (0, 0, int(w), int(h)))
w, h = cw, ch
tw = a.tile; th = round(tw * h / w)
times = []; t = a.start
while t < end: times.append(t); t += a.every
rows = -(-len(times) // a.cols)
sheet = Image.new("RGB", (a.cols * tw, rows * th), (16, 16, 18))
for i, t in enumerate(times):
    cap.set(cv2.CAP_PROP_POS_MSEC, t * 1000); ok, f = cap.read()
    if not ok: continue
    im = Image.fromarray(cv2.cvtColor(cv2.resize(f[cy:cy+ch, cx:cx+cw], (tw, th), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2RGB))
    d = ImageDraw.Draw(im); label = f"{int(t//60)}:{int(t%60):02d}"
    d.rectangle([0, 0, 44, 16], fill=(0, 0, 0)); d.text((4, 3), label, fill=(255, 255, 255))
    sheet.paste(im, ((i % a.cols) * tw, (i // a.cols) * th))
sheet.save(a.out, quality=88); print(a.out, sheet.size, len(times), "frames", f"{dur:.1f}s")
