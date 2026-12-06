#!/usr/bin/env python3
"""Per-second activity of a screen recording. Usage: motion_map.py VIDEO OUT.csv  -> CSV: second,activity (0-100), prints idle and busy stretches."""
import sys, cv2, numpy as np
cap = cv2.VideoCapture(sys.argv[1]); fps = cap.get(cv2.CAP_PROP_FPS)
step = max(1, int(round(fps / 4))); prev = None; acc = {}; i = 0
while True:
    ok, f = cap.read()
    if not ok: break
    if i % step == 0:
        g = cv2.GaussianBlur(cv2.cvtColor(cv2.resize(f, (222, 144)), cv2.COLOR_BGR2GRAY), (3, 3), 0).astype(np.float32)
        if prev is not None: acc.setdefault(int(i / fps), []).append(float((np.abs(g - prev) > 12).mean() * 100))
        prev = g
    i += 1
secs = sorted(acc); act = [float(np.mean(acc[s])) for s in secs]
open(sys.argv[2], "w").write("second,activity\n" + "\n".join(f"{s},{a:.3f}" for s, a in zip(secs, act)))
def runs(cond):
    out, st = [], None
    for s, a in zip(secs, act):
        if cond(a) and st is None: st = s
        if not cond(a) and st is not None:
            if s - st >= 5: out.append((st, s))
            st = None
    if st is not None and secs[-1] - st >= 5: out.append((st, secs[-1]))
    return out
fm = lambda r: ", ".join(f"{a}-{b}s" for a, b in r) or "none"
print("duration", secs[-1] + 1, "s | idle (<0.15%):", fm(runs(lambda a: a < 0.15)), "| busy (>2%):", fm(runs(lambda a: a > 2)))
