#!/usr/bin/env python3
"""Perfect-loop check for a video (DESIGN.md › Animation principles: every loop is a perfect loop).
Fails when the last frame does not run into the first (mean difference over 0.5) or when one frame jumps more than
3 times the clip's 95th-percentile step and over 12 (a hard cut, not motion). Streams frames, so memory stays small.
  python3 scripts/loop-check.py public/work/*-reel.mp4
"""
import sys
import cv2, numpy as np

bad = 0
for path in sys.argv[1:]:
    cap = cv2.VideoCapture(path)
    first = prev = None
    steps = []
    while True:
        ok, f = cap.read()
        if not ok:
            break
        f = cv2.resize(f, (320, round(320 * f.shape[0] / f.shape[1]))).astype(np.int16)
        if first is None:
            first = f
        elif prev is not None:
            steps.append(float(np.abs(f - prev).mean()))
        prev = f
    if first is None:
        print(f"{path}: no frames"); bad += 1; continue
    seam = float(np.abs(first - prev).mean())
    p95 = float(np.percentile(steps, 95)) if steps else 0
    # a cut is a lone spike; a fast zoom ramps up and down over several frames (room-editor fold, 4 Dec 2026)
    nb = lambda i: max(steps[i - 1] if i else 0, steps[i + 1] if i + 1 < len(steps) else 0)
    cuts = [i + 1 for i, d in enumerate(steps) if d > max(12, 3 * p95) and d > 2 * nb(i)]
    ok = seam <= 0.5 and not cuts
    bad += not ok
    print(f"{'ok  ' if ok else 'FAIL'} {path}: seam {seam:.2f}, frames {len(steps) + 1}" + (f", hard cut at frames {cuts[:5]}" if cuts else ""))
sys.exit(1 if bad else 0)
