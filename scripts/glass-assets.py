"""Turn the glass 3D renders (transparent PNGs from ChatGPT) into site assets.

usage: python3 scripts/glass-assets.py <dir with PNGs>
  card.png, sofa.png, golf.png...           -> public/work/emblem/<name>-192.webp (cut out, square, alpha)
  free-audit.png, slop-score.png, ...       -> public/tools/thumb/<slug>.webp (800x500 on the thumb panel
                                               colour with a soft grey key light, owner 4 Dec 2026: glass style)
"""
import sys, pathlib
import numpy as np
from PIL import Image, ImageFilter

EMBLEMS = {"card", "sofa", "golf", "safe", "pills", "pin"}
GROUND = np.array([0x18, 0x18, 0x1B], np.float32)  # --gray-850
LIGHT = np.array([0x33, 0x35, 0x38], np.float32)   # soft grey radial light behind the object


def bbox(a, t=8):
    ys, xs = np.where(a > t)
    return xs.min(), ys.min(), xs.max(), ys.max()


def emblem(img, out):
    a = np.asarray(img)[..., 3]
    x0, y0, x1, y1 = bbox(a)
    s = int(max(x1 - x0, y1 - y0) * 1.06)
    cx, cy = (x0 + x1) // 2, (y0 + y1) // 2
    sq = Image.new("RGBA", (s, s))
    sq.paste(img.crop((cx - s // 2, cy - s // 2, cx - s // 2 + s, cy - s // 2 + s)), (0, 0))
    sq.resize((192, 192), Image.LANCZOS).save(out, "WEBP", quality=90, method=6)


def thumb(img, out, W=800, H=500):
    a = np.asarray(img)[..., 3]
    x0, y0, x1, y1 = bbox(a)
    obj = img.crop((x0, y0, x1 + 1, y1 + 1))
    k = min(W * 0.62 / obj.width, H * 0.70 / obj.height)
    obj = obj.resize((max(1, round(obj.width * k)), max(1, round(obj.height * k))), Image.LANCZOS)
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    r = np.sqrt(((xx - W / 2) / (W * 0.42)) ** 2 + ((yy - H * 0.48) / (H * 0.55)) ** 2)
    t = np.clip(1 - r, 0, 1)[..., None] ** 1.6
    bg = Image.fromarray((GROUND + (LIGHT - GROUND) * t).astype(np.uint8), "RGB").convert("RGBA")
    # soft floor shadow under the object
    sh = Image.new("L", (W, H), 0)
    m = Image.fromarray((np.asarray(obj)[..., 3] > 8).astype(np.uint8) * 90, "L")
    sh.paste(m, ((W - obj.width) // 2, (H - obj.height) // 2 + 24))
    sh = sh.filter(ImageFilter.GaussianBlur(28))
    bg = Image.composite(Image.new("RGBA", (W, H), (0, 0, 0, 255)), bg, sh)
    bg.alpha_composite(obj, ((W - obj.width) // 2, (H - obj.height) // 2))
    bg.convert("RGB").save(out, "WEBP", quality=84, method=6)


def main(src):
    root = pathlib.Path(__file__).resolve().parent.parent
    for p in sorted(pathlib.Path(src).glob("*.png")):
        img = Image.open(p).convert("RGBA")
        if p.stem in EMBLEMS:
            out = root / "public/work/emblem" / f"{p.stem}-192.webp"
            emblem(img, out)
        else:
            out = root / "public/tools/thumb" / f"{p.stem}.webp"
            thumb(img, out)
        print("wrote", out.relative_to(root))


if __name__ == "__main__":
    main(sys.argv[1])
