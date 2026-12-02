// Article cover (1400x788 PNG, convert to WebP) and share image (1200x630 JPG) in the site's article style.
// Style: see the 2 Dec 2026 note above page() (the blue glow). Before that (owner, 30 Nov 2026): near-black canvas, one wide curve rising from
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

// Owner, 2 Dec 2026 ("use this as thumbnail for blogs"): every cover is the blue glow in scripts/assets/cover-glow.png
// (near-black top, a brand-blue light rising from the bottom centre), shown full width and anchored to the foot, with the
// chip, title, byline and address all on the dark top, so no words sit on the bright light. One look for every story, so pal is unused.
const GLOW = 'data:image/png;base64,' + require('fs').readFileSync(path.join(__dirname, 'assets/cover-glow.png')).toString('base64');
// Insights covers with a photo (owner, 2 Dec 2026): when scripts/assets/cover-src/<slug>.webp exists (a calm generated
// photo, see scripts/TASK_COVERS.md), scripts/cover-photo.py turns it into the blue dithered background and the words sit
// on its dark left side like a magazine cover: the topic in small caps, the title in two lines. No byline or address.
const fs = require('fs'); const { execFileSync } = require('child_process');
function photoPage(w, h, chip, title, bg) {
  const s = w / 1400;
  return `<html><head><style>*{margin:0;box-sizing:border-box}
body{width:${w}px;height:${h}px;overflow:hidden;font-family:Inter,sans-serif;background:#03062a url(${bg}) center / cover no-repeat;color:#fff;position:relative}
.t{position:absolute;left:${96 * s}px;top:50%;transform:translateY(-50%);width:${640 * s}px;display:flex;flex-direction:column;gap:${16 * s}px}
.k{font-size:${20 * s}px;line-height:1.2;font-weight:600;letter-spacing:.14em;text-transform:uppercase;color:#8fd3ff}
h1{font-size:${68 * s}px;line-height:1.06;font-weight:600;letter-spacing:-.03em;text-wrap:balance;text-shadow:0 ${2 * s}px ${24 * s}px rgba(3,6,36,.6)}</style></head><body>
<div class="t"><p class="k">${chip}</p><h1>${title}</h1></div></body></html>`;
}
function page(w, h, chip, title) {
  const s = w / 1400;
  return `<html><head><style>*{margin:0;box-sizing:border-box}
body{width:${w}px;height:${h}px;overflow:hidden;font-family:Inter,sans-serif;background:#04050a url(${GLOW}) center bottom / 100% auto no-repeat;color:#fff;position:relative}
.dith{position:absolute;inset:0;background-image:radial-gradient(rgba(255,255,255,.5) .6px,transparent .9px);background-size:${3 * s}px ${3 * s}px;opacity:.12;mix-blend-mode:overlay}
.top{position:absolute;left:${92 * s}px;top:${80 * s}px;width:${980 * s}px;display:flex;flex-direction:column;align-items:flex-start;gap:${40 * s}px}
.chip{padding:${8 * s}px ${20 * s}px;border-radius:${8 * s}px;background:rgba(255,255,255,.08);box-shadow:inset 0 0 0 1px rgba(255,255,255,.12);color:#8fd3ff;font-weight:600;font-size:${24 * s}px}
h1{font-size:${68 * s}px;line-height:1.08;font-weight:600;letter-spacing:-.03em;text-wrap:balance;margin-top:${-8 * s}px}
.by{font-size:${22 * s}px;color:rgba(255,255,255,.72);margin-top:${-12 * s}px}.by b{color:#fff;font-weight:600}
.url{position:absolute;right:${92 * s}px;top:${88 * s}px;font-size:${22 * s}px;font-weight:600;color:rgba(255,255,255,.72)}</style></head><body>
<div class="dith"></div>
<div class="top"><div class="chip">${chip}</div><h1>${title}</h1><p class="by"><b>Sam Vllaco</b> · UI/UX and product designer</p></div><p class="url">samvllaco.com</p></body></html>`;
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
      const src = path.join(ROOT, 'scripts/assets/cover-src', `${slug}.webp`);
      let html;
      if (fs.existsSync(src)) {
        const tmp = path.join(require('os').tmpdir(), `cover-${slug}-${w}.png`);
        execFileSync('python3', [path.join(ROOT, 'scripts/cover-photo.py'), src, tmp, String(w), String(h)]);
        html = photoPage(w, h, chip, title, 'data:image/png;base64,' + fs.readFileSync(tmp).toString('base64'));
      } else html = page(w, h, chip, title);
      const p = await b.newPage({ viewport: { width: w, height: h } }); await p.setContent(html); await p.waitForTimeout(150);
      await p.screenshot({ path: file, type, quality: type === 'jpeg' ? 85 : undefined }); await p.close();
    }
    console.log(slug);
  }
  await b.close();
})();
