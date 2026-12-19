// Design system CI check (owner, 29 Nov 2026: "implement CI checks that fail on misuse"). Runs before every build
// (npm "prebuild"), so Cloudflare Pages refuses to publish a change that breaks it. No browser needed.
//   raw-color   new raw hex or rgb colours in app/globals.css outside token definitions (count may only go down;
//               baseline in scripts/ds-baseline.json). Use a semantic token: --content-primary, --surface-card...
//   radius      a new border-radius in px that is not on the scale (4, 6, 8, 10) and not a token.
//   primary     a page or component with more than one hero2-btn-primary in the same JSX return... is checked in the
//               browser by scripts/ds-lint.cjs (limit-per-view).
const fs = require("fs"), path = require("path");
const CSS = fs.readFileSync(path.join(__dirname, "..", "app", "globals.css"), "utf8");
const lines = CSS.split("\n").filter((l) => !/^\s*--[\w-]+\s*:/.test(l) && !/^\s*:root[^{]*\{\s*--/.test(l));
const raw = lines.join("\n").match(/#[0-9a-fA-F]{3,8}\b|rgba?\(\s*\d/g)?.length || 0;
const radii = (lines.join("\n").match(/border-radius:\s*(\d+(?:\.\d+)?)px/g) || []).map((m) => Number(m.match(/[\d.]+/)[0])).filter((v) => ![0, 1, 2, 3, 4, 6, 8, 10].includes(v)).length;
// hover-zoom: a hover rule that scales something up (owner, 29 Nov 2026: "don't zoom buttons on hover, use our hover
// effects"). Why: the site's hover is a wipe from the left and a 3px icon nudge; a zoom reads as a different product.
const hoverZoom = (CSS.match(/:hover[^{]*\{[^}]*(scale\(1\.\d|scale:\s*1\.\d)/g) || []).length;
// green: green paint outside live/available dots and success ticks (owner, 29 Nov 2026: "green is not our pattern").
// Why: green means "live" here; on a chip or badge it reads as a status that isn't there. Use the neutral chip.
const green = lines.filter((l) => /#(34c759|30d158|3ecf7a)\b|rgba\((52, 199, 89|48, 209, 88)/i.test(l) && !/live|dot|-on\b|vid-on|\bok\b|tick|done|shield|got|\.b0|nav-dot|online|ping|brand-me|mx-call|aw-/i.test(l)).length;
// jsx-color: raw hex colours written as strings in JSX (owner, 30 Nov 2026, learn-taste: the About highlight was "#8e8e93").
// Why: the CSS check missed them. Pass a token instead, e.g. "var(--gray-500)" (in SVG use style={{ fill }}).
const jsxFiles = [];
(function walk(d) { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); if (fs.statSync(p).isDirectory()) walk(p); else if (/\.jsx$/.test(f) && !/ContrastChecker/.test(f)) jsxFiles.push(p); } })(path.join(__dirname, "..", "app"));
(function walk(d) { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); if (fs.statSync(p).isDirectory()) walk(p); else if (/\.jsx$/.test(f) && !/ContrastChecker/.test(f)) jsxFiles.push(p); } })(path.join(__dirname, "..", "components"));
const jsxColor = jsxFiles.reduce((n, f) => n + (fs.readFileSync(f, "utf8").match(/["'`]#[0-9a-fA-F]{3,8}["'`]/g) || []).length, 0);
// warm: orange, amber or gold anywhere (owner, 30 Nov 2026: "lets get rid of orange"; DESIGN.md › Color). Hue 15 to 56
// degrees with strong colour, in globals.css and .jsx, skipping rating stars, the Slop Score bands and the hidden certificates.
const isWarm = (r, g, b) => { r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn; if (!d) return false;
  const sat = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn); let h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h = (h * 60 + 360) % 360;
  return h >= 15 && h <= 56 && sat > 0.45 && l > 0.25; };
const WARM_SKIP = /stars|star|\.b[0-4] \{|band|cert|eng-gold|--orange|mega-gold|gold-g|stopColor="#(?:fff0b3|e9b84a|b9801f|f3cf6b|ffe9a0|e2ab3b)/i;
const warmIn = (text) => text.split("\n").filter((l) => !WARM_SKIP.test(l)).reduce((n, l) => {
  for (const m of l.matchAll(/#([0-9a-fA-F]{6})\b/g)) if (isWarm(parseInt(m[1].slice(0, 2), 16), parseInt(m[1].slice(2, 4), 16), parseInt(m[1].slice(4), 16))) n++;
  for (const m of l.matchAll(/rgba?\((\d+),\s*(\d+),\s*(\d+)/g)) if (isWarm(+m[1], +m[2], +m[3])) n++;
  return n; }, 0);
const warm = warmIn(CSS) + jsxFiles.filter((f) => !/PortraitGlow|Testimonials|Footer/.test(f)).reduce((n, f) => n + warmIn(fs.readFileSync(f, "utf8")), 0);
// promise: a refund, money-back or pause line in .jsx or lib that does not read its terms from lib/plans.js (owner, 30 Nov
// 2026; DESIGN.md › Content). The ebook page keeps its own money-back line; dashboards data talks about refunds as a metric.
const PROMISE = /\d+% back|refund|pause anytime|pause or cancel/i;
const promiseFiles = [...jsxFiles, ...fs.readdirSync(path.join(__dirname, "..", "lib")).filter((f) => f.endsWith(".js")).map((f) => path.join(__dirname, "..", "lib", f))]
  .filter((f) => !/fix-ai-slop-ui|plans\.js|dashboards\.js/.test(f));
const promise = promiseFiles.reduce((n, f) => n + fs.readFileSync(f, "utf8").split("\n").filter((l) => PROMISE.test(l) && !/^\s*(\/\/|\{\/\*|\*)/.test(l) && !/MONTHLY_TERMS|SLOP_REFUND|PRICED/.test(l)).length, 0);
// outline-icon: an icon drawn in CSS (mask, background or --m with an SVG data URL) as strokes (owner, 1 Dec 2026: "here
// you still use old style icons"; DESIGN.md › Icons). Why: 48 outline icons on the ebook page survived the filled-icon pass
// because they lived in CSS. Checks, arrows and ticks stay strokes: those selectors are listed in OUTLINE_OK.
const OUTLINE_OK = /\.eb-ticks|\.eb-why-us|\.pr-items|\.sx-steps|\.sx-unlock|\.hm-ok|\.hm-files|\.hx-ok/;
const outlineIcon = CSS.split("\n").filter((l) => /url\("data:image\/svg\+xml[^"]*stroke=/.test(l) && !OUTLINE_OK.test(l)).length;
// small-field: a rule for an input, textarea or select with a font size under 16px. iOS zooms the page into such a field when
// it gets focus (CX audit, 9 Dec 2026: the Insights search at 15px). `.cp2-f` is allowed: the home Code card keeps 12px on a mouse
// and takes 16px under (pointer: coarse).
const smallField = [];
for (const m of CSS.matchAll(/([^{}]*(?<![-.\w])(?:input|textarea|select)\b(?!-)[^{}]*)\{([^{}]*)\}/g)) {
  const f = /(?:^|;|\s)font-size:\s*([\d.]+)(rem|em|px)/.exec(m[2]); if (!f) continue;
  const px = f[2] === "px" ? +f[1] : +f[1] * 16; const sel = m[1].trim().split("\n").pop();
  if (px < 16 && !/\.cp2-f/.test(sel)) smallField.push(`${sel.slice(0, 70)} (${px}px)`);
}
const BASE = path.join(__dirname, "ds-baseline.json");
const base = fs.existsSync(BASE) ? JSON.parse(fs.readFileSync(BASE, "utf8")) : {};
const bad = [];
if (base.rawColors != null && raw > base.rawColors) bad.push(`raw-color: ${raw - base.rawColors} new raw colours. A raw hex has no meaning; use a semantic token (--content-primary, --content-tertiary, --surface-card, --border-subtle, --action-primary).`);
if (base.offRadii != null && radii > base.offRadii) bad.push(`radius: ${radii - base.offRadii} new corners off the scale. Use --r-sm 4, --r-inner 6, --r-card 8 or --r-bento 10.`);
if (base.hoverZoom != null && hoverZoom > base.hoverZoom) bad.push(`hover-zoom: ${hoverZoom - base.hoverZoom} new hover rules that scale up. Our hover is a layer wiping in from the left and a 3px icon nudge; never a zoom.`);
if (base.green != null && green > base.green) bad.push(`green: ${green - base.green} new green paints outside live dots and ticks. Green means live here; chips and badges use the neutral chip.`);
if (base.jsxColor != null && jsxColor > base.jsxColor) bad.push(`jsx-color: ${jsxColor - base.jsxColor} new raw hex colours in .jsx. Pass a token ("var(--gray-500)", "var(--accent)"); in SVG set it with style={{ fill }}.`);
if (base.warm != null && warm > base.warm) bad.push(`warm: ${warm - base.warm} new orange, amber or gold colours. Use the brand blues (--blue-300 text and lines, --blue-500 fills); only stars and status bands stay warm.`);
// thin-progress: a tab progress line under 4px (owner, 1 Dec 2026: "this lines should be like second image"): every timed
// tab uses the fixes line, 4px with a blue fill and a bright head.
const thinProgress = CSS.split("\n").filter((l) => /tabs?\b[^{]*\{[^}]*\bheight:\s*[123]px/.test(l)).length;
if (thinProgress > 0) bad.push(`thin-progress: ${thinProgress} tab progress lines under 4px. Use the fixes progress line: 4px, blue fill, bright head (DESIGN.md › Motion).`);
// plus-deco: a "+" drawn in CSS as decoration (owner, 1 Dec 2026: "remove plus, never use as pattern / decoration").
const plusDeco = CSS.split("\n").filter((l) => /content:\s*["']\+["']/.test(l)).length;
if (plusDeco > 0) bad.push(`plus-deco: ${plusDeco} CSS rules draw a "+" as decoration. Never use plus marks as a pattern or corner decoration (DESIGN.md).`);
if (smallField.length) bad.push(`small-field: ${smallField.length} field rules under 16px (iOS zooms the page when one gets focus). Use 1rem or more: ${smallField.slice(0, 3).join("; ")}`);
if (outlineIcon > 0) bad.push(`outline-icon: ${outlineIcon} CSS icons drawn as strokes. Interface icons are filled Heroicons (DESIGN.md › Icons); only checks, arrows, chevrons, close and plus/minus stay strokes (add their selector to OUTLINE_OK).`);
if (base.promise != null && promise > base.promise) bad.push(`promise: ${promise - base.promise} new refund or pause lines that don't use lib/plans.js. Read MONTHLY_TERMS, SLOP_REFUND or PRICED; only Sam sets these terms. The priced tokens went on 19 Dec 2026.`);
const next = { promise: Math.min(promise, base.promise ?? promise), warm: Math.min(warm, base.warm ?? warm), jsxColor: Math.min(jsxColor, base.jsxColor ?? jsxColor), rawColors: Math.min(raw, base.rawColors ?? raw), offRadii: Math.min(radii, base.offRadii ?? radii), hoverZoom: Math.min(hoverZoom, base.hoverZoom ?? hoverZoom), green: Math.min(green, base.green ?? green), note: "Counts in app/globals.css outside token definitions, plus hex strings in .jsx (jsxColor). They may only go down (scripts/ds-css.cjs, run before every build)." };
fs.writeFileSync(BASE, JSON.stringify(next, null, 2) + "\n");
if (bad.length) { console.error("✖ Design system check failed\n  " + bad.join("\n  ")); process.exit(1); }
console.log(`✓ design system: ${outlineIcon} outline CSS icons, ${raw} raw colours, ${radii} off-scale radii, ${hoverZoom} hover zooms, ${green} green outside status, ${jsxColor} hex in jsx, ${warm} warm, ${promise} promise lines (none above baseline)`);
