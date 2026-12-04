#!/usr/bin/env python3
"""Portfolio reel for one case study (owner, 4 Dec 2026: motion "like" the TravelWith and N3XT references, built from
the real screens, never AI video). Cuts the project's own shots into one seamless 12 s loop at 1600x1200, 60fps:

  icon at rest -> the icon tile grows into the hero shot -> slow push -> three feature clips joined by blur dissolves
  -> the last clip folds back into the icon tile -> icon at rest (the same frame as the first, so the loop has no seam).

Motion blur: every output frame averages two sub-frames. Usage:
  python3 scripts/reel.py <slug> [--clips 03,06,12] [--out public/work/<slug>-reel.mp4] [--seconds 12]
"""
import argparse, json, re, subprocess, sys
from pathlib import Path
import cv2, numpy as np

ROOT = Path(__file__).resolve().parent.parent
WORK = ROOT / "public" / "work"
W, H, FPS, SUB = 1600, 1200, 60, 2


def project(slug):
    for line in (ROOT / "lib" / "work.js").read_text().splitlines():
        m = re.match(r'\s*(\{"platform".*\}),?\s*$', line)
        if m and f'"slug":"{slug}"' in line:
            return json.loads(m.group(1))
    sys.exit(f"no project {slug}")


def file_of(src):
    return WORK / src.split("?")[0].replace("/work/", "")


def bezier(x1, y1, x2, y2):
    def f(t):
        t = min(max(t, 0.0), 1.0)
        lo, hi = 0.0, 1.0
        for _ in range(30):
            u = (lo + hi) / 2
            x = 3 * u * (1 - u) ** 2 * x1 + 3 * u * u * (1 - u) * x2 + u ** 3
            lo, hi = (u, hi) if x < t else (lo, u)
        u = (lo + hi) / 2
        return 3 * u * (1 - u) ** 2 * y1 + 3 * u * u * (1 - u) * y2 + u ** 3
    return f


IO = bezier(0.77, 0, 0.175, 1)      # in-out for morphs
OUT = bezier(0.23, 1, 0.32, 1)      # ease-out for entrances
INQ = bezier(0.55, 0, 1, 0.45)      # ease-in for exits

YY, XX = np.mgrid[0:H, 0:W].astype(np.float32)


def rrect_alpha(x, y, w, h, r):
    """Anti-aliased rounded-rect mask from a signed distance."""
    cx, cy, hx, hy = x + w / 2, y + h / 2, w / 2 - r, h / 2 - r
    qx, qy = np.abs(XX - cx) - hx, np.abs(YY - cy) - hy
    dx, dy = np.maximum(qx, 0), np.maximum(qy, 0)
    d = np.sqrt(dx * dx + dy * dy) + np.minimum(np.maximum(qx, qy), 0) - r
    return np.clip(0.5 - d, 0, 1)[..., None]


def xform(img, scale, cx=W / 2, cy=H / 2, dx=0.0, dy=0.0, blur=0.0):
    m = np.float32([[scale, 0, (1 - scale) * cx + dx], [0, scale, (1 - scale) * cy + dy]])
    out = cv2.warpAffine(img, m, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE) if (scale != 1 or dx or dy) else img
    if blur > 0.3:
        out = cv2.GaussianBlur(out, (0, 0), blur)
    return out


class Clip:
    """Frames of an mp4, read forward on demand (the reel only moves forward in time)."""
    def __init__(self, path):
        self.cap, self.i, self.f = cv2.VideoCapture(str(path)), -1, None
        self.n = int(self.cap.get(cv2.CAP_PROP_FRAME_COUNT))

    def at(self, t):
        k = min(max(int(round(t * FPS)), 0), self.n - 1)
        while self.i < k:
            ok, f = self.cap.read()
            if not ok:
                break
            self.i, self.f = self.i + 1, f.astype(np.float32)
        return self.f


def fit(img):
    h, w = img.shape[:2]
    if (w, h) == (W, H):
        return img.astype(np.float32)
    s = max(W / w, H / h)
    r = cv2.resize(img, (round(w * s), round(h * s)), interpolation=cv2.INTER_AREA)
    y, x = (r.shape[0] - H) // 2, (r.shape[1] - W) // 2
    return r[y:y + H, x:x + W].astype(np.float32)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("slug")
    ap.add_argument("--clips", default="")
    ap.add_argument("--out", default="")
    ap.add_argument("--seconds", type=float, default=12.0)
    ap.add_argument("--rest", type=float, default=2.0, help="logo clip time used for the icon at rest")
    ap.add_argument("--preview", action="store_true", help="only write a few stills")
    ap.add_argument("--at", default="", help="with --preview: comma-separated times")
    a = ap.parse_args()
    p = project(a.slug)
    shots = [s for s in (p.get("moreScreens") or []) + (p.get("screens") or []) if s.get("video")]
    logo = next((s for s in shots if s["h"] == 480), None)
    feats = [s for s in shots if s["h"] != 480]
    if a.clips:
        want = a.clips.split(",")
        feats = [s for k in want for s in feats if f"-{k}-anim" in s["video"] or f"-{k}." in s["src"]]
    feats = feats[:3]
    if not logo or len(feats) < 3:
        sys.exit(f"{a.slug}: needs a logo clip and three feature clips (has logo={bool(logo)}, clips={len(feats)})")

    # The icon at rest: one still of the logo clip, centred on a full frame of its own ground.
    cap = cv2.VideoCapture(str(file_of(logo["video"])))
    f0 = cap.read()[1]
    cap.set(cv2.CAP_PROP_POS_FRAMES, int(a.rest * FPS))
    rest = cap.read()[1]
    ground = np.median(np.concatenate([rest[:8].reshape(-1, 3), rest[-8:].reshape(-1, 3)]), axis=0)
    still = np.empty((H, W, 3), np.float32); still[:] = ground
    oy = (H - rest.shape[0]) // 2
    still[oy:oy + rest.shape[0]] = rest
    d = np.abs(rest.astype(int) - f0.astype(int)).sum(2) > 150
    ys, xs = np.where(d)
    bx, by, bw, bh = xs.min(), ys.min() + oy, xs.max() - xs.min(), ys.max() - ys.min()
    pad = 0.08  # trim the glow off the detected box
    icon = (bx + bw * pad, by + bh * pad, bw * (1 - 2 * pad), bh * (1 - 2 * pad))
    ir = min(icon[2], icon[3]) * 0.24
    hero = fit(cv2.imread(str(file_of(p["big"]))))
    clips = [Clip(file_of(s["video"])) for s in feats]

    T = a.seconds
    # Timeline (seconds). Scenes overlap by the length of their dissolves.
    m1 = (0.5, 1.3)                      # icon grows into the hero
    hero_end = 3.5
    seg = (T - 1.2 - hero_end) / 3 + 0.4  # each clip's span, dissolves included
    cs = [hero_end - 0.3 + k * (seg - 0.4) for k in range(3)]
    m2 = (T - 1.5, T - 0.7)              # last clip folds into the icon
    DIS = 0.6

    def morph_frame(content, p, growing):
        e = IO(p)
        x0, y0, w0, h0 = icon
        x, y, w, h = x0 + (0 - x0) * e, y0 + (0 - y0) * e, w0 + (W - w0) * e, h0 + (H - h0) * e
        r = ir * (1 - e)
        al = rrect_alpha(x, y, w, h, max(r, 0.01))
        k = 0.55 + 0.45 * e  # the shot grows with its window, from about half size
        cxm, cym = x + w / 2, y + h / 2
        inner = xform(content, k, cxm, cym, dx=0, dy=0, blur=6 * (1 - e))
        # the icon tile fades out as the window opens (or in as it closes)
        ia = float(np.clip(1 - e / 0.45, 0, 1)) ** 2  # a slow, eased crossfade, so the tile never pops (loop-check, 4 Dec 2026)
        if ia > 0:
            tile = xform(still, w / icon[2], icon[0] + icon[2] / 2, icon[1] + icon[3] / 2,
                         dx=cxm - (icon[0] + icon[2] / 2), dy=cym - (icon[1] + icon[3] / 2))
            inner = inner * (1 - ia) + tile * ia
        # a soft shadow under the window while it is small
        sh = cv2.GaussianBlur(al[..., 0], (0, 0), 24)[..., None] * 0.45 * (1 - e)
        base = still * (1 - sh)
        return base * (1 - al) + inner * al

    def scene(t):
        if t < m1[0] or t >= T - 0.7 + 1e-9 and t >= m2[1]:
            return still
        if t < m1[1]:
            return morph_frame(xform(hero, 1.0), (t - m1[0]) / (m1[1] - m1[0]), True)
        layers = []
        # hero, pushed in slowly
        if t < cs[0] + DIS:
            hp = (t - m1[1]) / (hero_end - m1[1])
            layers.append(("hero", xform(hero, 1 + 0.04 * OUT(max(hp, 0))), m1[1], cs[0]))
        for k, c0 in enumerate(cs):
            c1 = c0 + seg
            if c0 <= t < c1 + DIS or (k == 2 and t < m2[1]):
                ct = 1.0 + (t - c0)
                img = clips[k].at(ct)
                layers.append((k, xform(img, 1 + 0.03 * OUT((t - c0) / seg)), c0, c1 if k < 2 else 1e9))
        if t >= m2[0]:
            last = [l for l in layers if l[0] == 2][0][1]
            return morph_frame(last, 1 - (t - m2[0]) / (m2[1] - m2[0]), False)
        # blur dissolve between the scene going out and the one coming in
        out = None
        for name, img, start, end in layers:
            if out is None:
                out = img
                continue
            p = (t - start) / DIS
            if p >= 1:
                out = img
                continue
            pin = OUT(min(p / 0.8, 1))
            prev = xform(out, 1 - 0.04 * INQ(p), blur=14 * INQ(p))
            nxt = xform(img, 1.05 - 0.05 * OUT(p), blur=14 * (1 - pin))
            out = prev * (1 - pin) + nxt * pin
        return out

    n = int(round(T * FPS))
    if a.preview:
        times = [float(x) for x in a.at.split(",")] if a.at else (0.0, 0.8, 1.1, 2.0, cs[0] + 0.3, cs[1] + 0.3, m2[0] + 0.4, T - 0.2)
        for t in times:
            cv2.imwrite(f"/tmp/reel/{a.slug}-{t:05.2f}.jpg", np.clip(scene(t), 0, 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 85])
        return
    out = a.out or str(WORK / f"{a.slug}-reel.mp4")
    ff = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                           "-c:v", "libx264", "-preset", "slow", "-crf", "20", "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-an", out],
                          stdin=subprocess.PIPE)
    for i in range(n):
        acc = np.zeros((H, W, 3), np.float32)
        for s in range(SUB):
            acc += scene((i + s / SUB) / FPS)
        ff.stdin.write(np.clip(acc / SUB, 0, 255).astype(np.uint8).tobytes())
        if i % 120 == 0:
            print(f"{a.slug} {i}/{n}", flush=True)
    ff.stdin.close(); ff.wait()
    print("wrote", out)


if __name__ == "__main__":
    main()
