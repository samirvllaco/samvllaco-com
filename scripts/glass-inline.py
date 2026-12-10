#!/usr/bin/env python3
"""Inline copies of the glass pictures on the "What do you need to solve?" cards, with a class on every part that moves
on hover (owner, 10 Dec 2026: "I want all of this 3D illustrations animated in hover"). Reads the same SVG files the
<img> used, prefixes their gradient ids so four can sit in one page, and writes lib/glass-inline.js.
Run after changing one of the source pictures: python3 scripts/glass-inline.py"""
import json, re, xml.etree.ElementTree as ET
from pathlib import Path
NS = "http://www.w3.org/2000/svg"; ET.register_namespace("", NS)
ROOT = Path(__file__).resolve().parent.parent
T = lambda n: "{%s}%s" % (NS, n)

def wrap(parent, child, cls):
    """<g class=cls><g class=cls-in>child</g></g>: the outer takes the pose (a transition), the inner the loop."""
    i = list(parent).index(child); outer = ET.Element(T("g"), {"class": cls}); inner = ET.SubElement(outer, T("g"), {"class": "ga-in"})
    parent.remove(child); inner.append(child); parent.insert(i, outer); return outer

def audit(svg, kids):
    sh, s1, s2, s3, lens = kids
    sh.set("class", "ga-shadow"); wrap(svg, s1, "ga-part ga-a1"); wrap(svg, s2, "ga-part ga-a2"); wrap(svg, s3, "ga-part ga-a3"); wrap(svg, lens, "ga-part ga-lens")
    tiles = [r for r in s3 if r.tag == T("rect")][4:]  # the search bar stays, the two result tiles (3 rects each) press in turn
    for n, r in enumerate(tiles): r.set("class", "ga-tile ga-tile%d" % (n // 3 + 1))
    glint = lens.find(T("path")); glint.set("class", "ga-glint"); glint.set("pathLength", "1")

def panes(svg, kids):
    sh, p1, p2, p3 = kids
    sh.set("class", "ga-shadow"); wrap(svg, p1, "ga-part ga-p1"); wrap(svg, p2, "ga-part ga-p2"); wrap(svg, p3, "ga-part ga-p3")
    for p in (p1, p2, p3): list(p)[2].set("class", "ga-sheen")

def doc(svg, kids):
    sh, page, pen = kids
    sh.set("class", "ga-shadow"); wrap(svg, page, "ga-part ga-page"); wrap(svg, pen, "ga-part ga-pen")
    list(page)[2].set("class", "ga-fold")
    for n, r in enumerate([r for r in page if r.tag == T("rect")]): r.set("class", "ga-line ga-line%d" % (n + 1))

def slab(svg, kids):
    """The face (with its sheen and the code) is one group that presses into the side like a key; each glyph is its own
    group so < / > type in one by one, part and spin (owner, 10 Dec 2026: "doesnt match detail and level of movement")."""
    sh, s = kids
    sh.set("class", "ga-shadow"); wrap(svg, s, "ga-part ga-slab")
    side, face, sheen, thick, thin = list(s)
    sheen.set("class", "ga-sheen")
    top = ET.SubElement(s, T("g"), {"class": "ga-top"})
    for e in (face, sheen): s.remove(e); top.append(e)
    subs = ["M" + d.strip() for d in thick.get("d").split("M") if d.strip()]  # <, >, /
    for n, d in ((1, subs[0]), (2, subs[2]), (3, subs[1])):
        g = ET.SubElement(top, T("g"), {"class": "ga-glyph ga-b%d" % n})
        for src in (thick, thin):
            a = dict(src.attrib); a.update({"d": d, "class": "ga-code", "pathLength": "1"}); ET.SubElement(g, T("path"), a)
    s.remove(thick); s.remove(thin)

def lens(svg, kids):
    sh, l = kids[0], kids[-1]
    sh.set("class", "ga-shadow"); wrap(svg, l, "ga-part ga-lens")
    glint = l.find(T("path")); glint.set("class", "ga-glint"); glint.set("pathLength", "1")

def gauge(svg, kids):
    sh, d = kids
    sh.set("class", "ga-shadow"); wrap(svg, d, "ga-part ga-dial")
    list(d)[2].set("class", "ga-sheen"); list(d)[4].set("class", "ga-needle")

def discs(svg, kids):
    sh, a, b = kids
    sh.set("class", "ga-shadow"); wrap(svg, a, "ga-part ga-c1"); wrap(svg, b, "ga-part ga-c2")
    for d in (a, b): list(d)[2].set("class", "ga-sheen")

def calc(svg, kids):
    sh, c, k1, k2, k3 = kids
    sh.set("class", "ga-shadow"); wrap(svg, c, "ga-part ga-calc")
    for n, k in enumerate((k1, k2, k3)): wrap(svg, k, "ga-part ga-coin%d" % (n + 1))  # bottom, middle, top
    rects = list(c); rects[3].set("class", "ga-sheen")
    for j, r in enumerate(rects[4:]):  # nine keys, three rects each: the shadow stays, the cap and its sheen press
        if j % 3: r.set("class", "ga-key ga-key%d" % (j // 3 + 1))

def cards(svg, kids):
    sh, a, b, c = kids
    sh.set("class", "ga-shadow")
    for n, k in enumerate((a, b, c)):
        wrap(svg, k, "ga-part ga-g%d" % (n + 1)); list(k)[2].set("class", "ga-sheen"); list(k)[4].set("class", "ga-line")

ART = {"/tools/thumb/slop-score-spectral.svg": ("ss", gauge), "/tools/thumb/contrast-checker-spectral.svg": ("cc", discs),
       "/tools/thumb/design-cost-calculator-spectral.svg": ("dc", calc), "/media/glass-cards-spectral.svg": ("gc", cards),
       "/media/glass-lens-spectral.svg": ("ln", lens), "/tools/thumb/free-audit-spectral.svg": ("au", audit), "/media/glass-panes-spectral.svg": ("pn", panes),
       "/tools/thumb/design-md-generator-spectral.svg": ("dm", doc), "/media/glass-slab-spectral.svg": ("sl", slab)}
out = {}
for url, (pre, fn) in ART.items():
    src = (ROOT / "public" / url.lstrip("/")).read_text()
    src = re.sub(r'id="([^"]+)"', lambda m: 'id="ga_%s_%s"' % (pre, m.group(1)), src); src = re.sub(r'url\(#([^)]+)\)', lambda m: 'url(#ga_%s_%s)' % (pre, m.group(1)), src)
    svg = ET.fromstring(src); fn(svg, [k for k in svg if k.tag != T("defs")])
    for a in ("width", "height"): svg.attrib.pop(a, None)
    svg.set("class", "ga ga-" + pre); svg.set("aria-hidden", "true"); svg.set("focusable", "false")
    out[url] = ET.tostring(svg, encoding="unicode")
(ROOT / "lib" / "glass-inline.js").write_text("// Generated by scripts/glass-inline.py from the pictures in public/. Do not edit by hand.\nexport const GLASS_INLINE = " + json.dumps(out, indent=1) + ";\n")
print({k: len(v) for k, v in out.items()})
