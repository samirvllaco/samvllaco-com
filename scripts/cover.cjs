// Article cover (1400x788 PNG, convert to WebP) and share image (1200x630 JPG) in the site's article style.
// Style (owner, 30 Nov 2026: "also use this for thumbnail of blogs"): near-black canvas, one wide curve rising from
// the lower left to the right edge, filled with a deep-to-pale wash of one of three brand-blue tones (blue, deep, sky) and a
// fine dot dither; the chip and title sit on the dark top, the byline on the deep part of the curve.
// Run: node scripts/cover.cjs '[["slug","Chip text","Title on the cover"]]'  (or `all` to redo every article from lib/site.js),
// then convert public/writing/<slug>.png to WebP at quality 80 (cwebp -q 80).
// Needs the Inter font installed on the machine.
const { chromium } = require('playwright'); const path = require('path');
const ROOT = path.join(__dirname, '..');

// [deep, mid, light, pale, chip text].
// Brand only (owner, 30 Nov 2026: "thumbnails should have our brand color"): the site's blues, ice to #62c1fd to
// #2f6bff to deep blue. The three tones keep the brand ramp and only shift where the light sits, so the grid still varies.
const PAL = {
  blue: ['#0b2a8a', '#2f6bff', '#62c1fd', '#e2f0ff', '#62c1fd'],
  deep: ['#071c5c', '#1834aa', '#2f6bff', '#a9d8ff', '#7cc0ff'],
  sky: ['#0d3fa8', '#2f6bff', '#8fd3ff', '#f2f8ff', '#8fd3ff'],
};
// Tones go blue, deep, sky in publishing order, counted from the oldest story, so the grid always alternates and a new
// story never changes the colour of an older one.
let ORDER = [];
const pick = (slug) => { const i = ORDER.indexOf(slug); return Object.keys(PAL)[(i < 0 ? ORDER.length : ORDER.length - 1 - i) % 3]; };

function page(w, h, chip, title, pal) {
  const s = w / 1400, [d, m, l, p, ct] = PAL[pal];
  return `<html><head><style>*{margin:0;box-sizing:border-box}
body{width:${w}px;height:${h}px;overflow:hidden;font-family:Inter,sans-serif;background:#09090b;color:#fff;position:relative}
svg.c{position:absolute;inset:0}
.dith{position:absolute;inset:0;background-image:radial-gradient(rgba(255,255,255,.5) .6px,transparent .9px);background-size:${3 * s}px ${3 * s}px;opacity:.2;mix-blend-mode:overlay}
.chip{position:absolute;left:${92 * s}px;top:${80 * s}px;padding:${8 * s}px ${20 * s}px;border-radius:${8 * s}px;background:rgba(255,255,255,.08);box-shadow:inset 0 0 0 1px rgba(255,255,255,.12);color:${ct};font-weight:600;font-size:${24 * s}px}
h1{position:absolute;left:${92 * s}px;width:${980 * s}px;top:${164 * s}px;font-size:${68 * s}px;line-height:1.08;font-weight:600;letter-spacing:-.03em;text-wrap:balance}
.by{position:absolute;left:${92 * s}px;bottom:${64 * s}px;font-size:${22 * s}px;color:rgba(255,255,255,.82)}.by b{color:#fff;font-weight:600}
.url{position:absolute;right:${92 * s}px;bottom:${64 * s}px;font-size:${22 * s}px;font-weight:600;color:rgba(14,14,16,.72)}</style></head><body>
<svg class="c" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none"><defs>
<linearGradient id="g" x1="${w * .05}" y1="${h * .62}" x2="${w}" y2="${h * 1.1}" gradientUnits="userSpaceOnUse">
<stop offset="0" stop-color="#09090b"/><stop offset=".22" stop-color="${d}"/><stop offset=".5" stop-color="${m}"/><stop offset=".78" stop-color="${l}"/><stop offset="1" stop-color="${p}"/></linearGradient>
<linearGradient id="e" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#09090b" stop-opacity=".85"/><stop offset=".18" stop-color="#09090b" stop-opacity="0"/></linearGradient>
<filter id="b"><feGaussianBlur stdDeviation="${6 * s}"/></filter></defs>
<path d="M0 ${h * .8} C ${w * .38} ${h * .76} ${w * .74} ${h * .62} ${w} ${h * .38} L ${w} ${h} L 0 ${h} Z" fill="url(#g)"/>
<path d="M0 ${h * .8} C ${w * .38} ${h * .76} ${w * .74} ${h * .62} ${w} ${h * .38}" fill="none" stroke="#09090b" stroke-opacity=".7" stroke-width="${10 * s}" filter="url(#b)"/>
</svg><div class="dith"></div>
<div class="chip">${chip}</div><h1>${title}</h1><p class="by"><b>Sam Vllaco</b> · UI/UX and product designer</p><p class="url">samvllaco.com</p></body></html>`;
}

(async () => {
  let items;
  const { ARTICLES } = await import(path.join(ROOT, 'lib/site.js'));
  ORDER = ARTICLES.map((a) => a.slug);
  if (process.argv[2] === 'all') {
    items = ARTICLES.map((a) => [a.slug, a.category, /^Cover: /.test(a.coverAlt || '') ? a.coverAlt.slice(7) : a.short]);
  } else items = JSON.parse(process.argv[2]);
  const b = await chromium.launch();
  for (const [slug, chip, title] of items) {
    for (const [w, h, file, type] of [[1400, 788, path.join(ROOT, 'public/writing', `${slug}.png`), 'png'], [1200, 630, path.join(ROOT, 'public/og', `writing-${slug}.jpg`), 'jpeg']]) {
      const p = await b.newPage({ viewport: { width: w, height: h } }); await p.setContent(page(w, h, chip, title, pick(slug))); await p.waitForTimeout(150);
      await p.screenshot({ path: file, type, quality: type === 'jpeg' ? 85 : undefined }); await p.close();
    }
    console.log(slug, pick(slug));
  }
  await b.close();
})();
