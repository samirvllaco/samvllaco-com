# Builds the About pass head turn (public/me/sam-turn-512.webp) from the two Higgsfield clips (owner, 3 Dec 2026).
# 1. Frames in head-angle order, eyes open only (the clips' blinks and closed-eye turns are left out).
# 2. Optical-flow in-betweens (tween) were tried for the two places frames are left out: the pose change is too big and
#    they ghost, so the gaps stay and the page passes through them quickly instead (AboutBadge snaps off them).
# 3. The man is cut out of every frame (rembg, u2net_human_seg) and laid over ONE background plate (median of the
#    background in all frames), so only he moves and the background never changes.
# 4. 60 frames per side are picked evenly by measured motion (front shared; owner, 3 Dec 2026: "fit more frames") and
#    packed into 8x8 sheets of 64 frames each (public/me/sam-turn-512-<n>.webp), so no sheet passes 4096 px (iOS limit).
# Run: python3 scripts/turn-frames.py <dir with FA/ and FB/ png frames of the two clips>
import sys, os, json
import numpy as np, cv2
from PIL import Image
from rembg import remove, new_session

SRC = sys.argv[1]
QUICK = len(sys.argv) > 2  # a small trial run: a few frames per side only
S = 512
def rd(c, i): return cv2.resize(cv2.imread(f"{SRC}/F{c}/{i:03d}.png"), (S, S), interpolation=cv2.INTER_AREA)

def tween(a, b, n):
    """n frames between a and b: both warped toward the middle by optical flow, then blended."""
    ga, gb = cv2.cvtColor(a, cv2.COLOR_BGR2GRAY), cv2.cvtColor(b, cv2.COLOR_BGR2GRAY)
    dis = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
    fab, fba = dis.calc(ga, gb, None), dis.calc(gb, ga, None)
    h, w = ga.shape; gx, gy = np.meshgrid(np.arange(w, dtype=np.float32), np.arange(h, dtype=np.float32))
    out = []
    for k in range(1, n + 1):
        t = k / (n + 1)
        wa = cv2.remap(a, gx - fba[..., 0] * t, gy - fba[..., 1] * t, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
        wb = cv2.remap(b, gx - fab[..., 0] * (1 - t), gy - fab[..., 1] * (1 - t), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
        out.append(cv2.addWeighted(wa, 1 - t, wb, t, 0))
    return out

# left: far left -> front (clip A plays left -> front but drifts further left first, so its start is reversed)
left = [rd("A", i) for i in range(58, 0, -1)]
left += [rd("A", i) for i in list(range(100, 119)) + list(range(130, 143))]
# right: front -> far right. The turn itself (B41-51) closes the eyes once, like a real blink while turning; it is kept
# so the head travels through real frames instead of jumping, and marked so the pointer never rests on it (BLINK).
# After B66 the eyes drift down, so the profile stops there (owner, 3 Dec 2026: "super smooth and realistic").
RB = list(range(1, 67))
right = [rd("B", i) for i in RB]
BLINK = set(range(42, 50))

sess = new_session("u2net_human_seg")
def matte(f): return np.asarray(remove(Image.fromarray(cv2.cvtColor(f, cv2.COLOR_BGR2RGB)), session=sess, only_mask=True), dtype=np.float32)[..., None] / 255
if QUICK: left, right = left[::12], right[::12]
allf = left + right
mats = [matte(f) for f in allf]
# one background: per pixel, the median of the frames where that pixel is background; never-seen pixels are inpainted
idx = list(range(0, len(allf), 4))
stack = np.stack([allf[i] for i in idx]).astype(np.float32); bgw = np.stack([mats[i][..., 0] for i in idx]) < 0.05
plate = np.ma.median(np.ma.array(stack, mask=~np.repeat(bgw[..., None], 3, -1)), axis=0).filled(0)
hole = ((bgw.sum(0) < 3) * 255).astype(np.uint8)
plate = cv2.inpaint(plate.astype(np.uint8), hole, 9, cv2.INPAINT_TELEA)
plate = cv2.GaussianBlur(plate, (0, 0), 6)  # the studio wall is smooth; this removes noise and grain
comp = [(f * m + plate * (1 - m)).astype(np.uint8) for f, m in zip(allf, mats)]
cl, cr = comp[:len(left)], comp[len(left):]

def pick(seq, n):
    """n frames evenly spaced by motion; a jump (a gap) counts as an ordinary step, and is reported."""
    g = [cv2.cvtColor(cv2.resize(f, (96, 96)), cv2.COLOR_BGR2GRAY).astype(np.float32) for f in seq]
    d = [float(np.abs(a - b).mean()) for a, b in zip(g, g[1:])]
    med = float(np.median(d)); cap = [min(x, med * 3) for x in d]
    c = [0.0]
    for x in cap: c.append(c[-1] + x)
    js = []
    for k in range(n):
        j = min(range(len(c)), key=lambda q: abs(c[q] - c[-1] * k / (n - 1)))
        if not js or j != js[-1]: js.append(j)
    gaps = [i for i in range(len(js) - 1) if sum(d[js[i]:js[i + 1]]) > med * 12]
    return [seq[j] for j in js], gaps, js

n = 5 if QUICK else int(os.environ.get("TURN_N", 60))
fl, gl, _ = pick(cl, n); fr, gr, jr = pick(cr, n)
frames = fl + fr[1:]
gaps = gl
# frames the pointer never rests on: the blink in the right turn
norest = [len(fl) - 1 + k for k, j in enumerate(jr) if k and RB[j] in BLINK] if not QUICK else []
COLS, PER = 8, 64
for sh in range((len(frames) + PER - 1) // PER):
    part = frames[sh * PER:(sh + 1) * PER]; rows = (len(part) + COLS - 1) // COLS
    sp = np.zeros((rows * S, COLS * S, 3), np.uint8)
    for k, f in enumerate(part): sp[(k // COLS) * S:(k // COLS + 1) * S, (k % COLS) * S:(k % COLS + 1) * S] = f
    Image.fromarray(cv2.cvtColor(sp, cv2.COLOR_BGR2RGB)).save(f"public/me/sam-turn-512-{sh}.webp", "WEBP", quality=70, method=6)
print(json.dumps({"frames": len(frames), "front": len(fl) - 1, "cols": COLS, "per": PER, "size": S, "gaps": gaps, "norest": norest}))
