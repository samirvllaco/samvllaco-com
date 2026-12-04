#!/usr/bin/env python3
"""Real-world shots for case studies (owner, 4 Dec 2026, Higgsfield plan): the project's real screen placed on a
generated photo whose screen is pure black (a studio desk monitor or a phone in a hand, gpt_image_2_6 on Higgsfield).
The screen is laid only where the photo is dark, so fingers and the bezel stay on top; it is dimmed a touch and gets a
faint glass reflection to sit in the light of the room. Output 1600x1200 webp.

  python3 scripts/scene.py desk <scene.png> <screen.webp> <out.webp>
  python3 scripts/scene.py hand <scene.png> <screen-with-alpha.webp> <out.webp>
"""
import sys
import cv2, numpy as np


def screen_box(scene):
    dark = (scene.max(2) < 14).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(dark)
    i = 1 + int(np.argmax(st[1:, 4]))
    x, y, w, h, _ = st[i]
    return x, y, w, h, (lab == i)


def tight(img):
    """Crop a screen shot to its window: drop the flat margin around it (sampled at the corner)."""
    bg = img[2, 2].astype(int)
    d = np.abs(img[..., :3].astype(int) - bg).sum(2) > 40
    # rows and columns that are mostly window, so a soft shadow round it does not count
    rows, cols = np.where(d.mean(1) > 0.3)[0], np.where(d.mean(0) > 0.3)[0]
    y0, y1, x0, x1 = rows.min(), rows.max(), cols.min(), cols.max()
    c = 8  # trim the window's own rounded corner and edge
    return img[y0 + c:y1 - c, x0 + c:x1 - c]


def main():
    kind, scene_p, scr_p, out = sys.argv[1:5]
    scene = cv2.imread(scene_p)
    x, y, w, h, hole = screen_box(scene)
    scr = cv2.imread(scr_p, cv2.IMREAD_UNCHANGED)
    if kind == "desk":
        scr = tight(scr[..., :3])
        s = max(w / scr.shape[1], h / scr.shape[0])
        r = cv2.resize(scr, (round(scr.shape[1] * s), round(scr.shape[0] * s)), interpolation=cv2.INTER_AREA)
        oy, ox = 0, (r.shape[1] - w) // 2  # keep the top of the app (its nav) in view
        face = r[oy:oy + h, ox:ox + w].astype(np.float32)
        a = np.ones((h, w), np.float32)
    else:
        inset = round(w * 0.045)  # the phone's own black bezel round the glass
        tw = w - 2 * inset
        r = cv2.resize(scr, (tw, round(scr.shape[0] * tw / scr.shape[1])), interpolation=cv2.INTER_AREA)
        th = min(r.shape[0], h - 2 * inset)
        r = r[:th]
        face = np.zeros((h, w, 3), np.float32); a = np.zeros((h, w), np.float32)
        oy = (h - th) // 2
        face[oy:oy + th, inset:inset + tw] = r[..., :3]
        a[oy:oy + th, inset:inset + tw] = r[..., 3] / 255.0 if r.shape[2] == 4 else 1
    # only where the photo is dark (fingers and the bezel stay on top), softened by a pixel
    m = cv2.GaussianBlur(hole[y:y + h, x:x + w].astype(np.float32), (0, 0), 0.8) * a
    face *= 0.94  # the room is dimmer than a flat screenshot
    # a faint glass reflection across the top left
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    refl = np.clip(1 - (xx / w + yy / h) * 1.4, 0, 1) * 10
    face = np.clip(face + refl[..., None], 0, 255)
    out_img = scene.astype(np.float32)
    roi = out_img[y:y + h, x:x + w]
    out_img[y:y + h, x:x + w] = roi * (1 - m[..., None]) + face * m[..., None]
    out_img = out_img.astype(np.uint8)
    H, W = out_img.shape[:2]
    s = 1200 / H
    out_img = cv2.resize(out_img, (round(W * s), 1200), interpolation=cv2.INTER_AREA)
    cx = (out_img.shape[1] - 1600) // 2
    out_img = out_img[:, cx:cx + 1600]
    cv2.imwrite(out, out_img, [cv2.IMWRITE_WEBP_QUALITY, 82])
    print("wrote", out, out_img.shape)


if __name__ == "__main__":
    main()
