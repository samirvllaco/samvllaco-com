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
const green = lines.filter((l) => /#(34c759|30d158|3ecf7a)\b|rgba\((52, 199, 89|48, 209, 88)/i.test(l) && !/live|dot|-on\b|vid-on|\bok\b|tick|done|shield|got|\.b0|is-work|world|nav-dot|online|avail|ping|brand-me|mx-call|aw-/i.test(l)).length;
// jsx-color: raw hex colours written as strings in JSX (owner, 30 Nov 2026, learn-taste: the About highlight was "#8e8e93").
// Why: the CSS check missed them. Pass a token instead, e.g. "var(--gray-500)" (in SVG use style={{ fill }}).
const jsxFiles = [];
(function walk(d) { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); if (fs.statSync(p).isDirectory()) walk(p); else if (/\.jsx$/.test(f) && !/ContrastChecker/.test(f)) jsxFiles.push(p); } })(path.join(__dirname, "..", "app"));
(function walk(d) { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); if (fs.statSync(p).isDirectory()) walk(p); else if (/\.jsx$/.test(f) && !/ContrastChecker/.test(f)) jsxFiles.push(p); } })(path.join(__dirname, "..", "components"));
const jsxColor = jsxFiles.reduce((n, f) => n + (fs.readFileSync(f, "utf8").match(/["'`]#[0-9a-fA-F]{3,8}["'`]/g) || []).length, 0);
const BASE = path.join(__dirname, "ds-baseline.json");
const base = fs.existsSync(BASE) ? JSON.parse(fs.readFileSync(BASE, "utf8")) : {};
const bad = [];
if (base.rawColors != null && raw > base.rawColors) bad.push(`raw-color: ${raw - base.rawColors} new raw colours. A raw hex has no meaning; use a semantic token (--content-primary, --content-tertiary, --surface-card, --border-subtle, --action-primary).`);
if (base.offRadii != null && radii > base.offRadii) bad.push(`radius: ${radii - base.offRadii} new corners off the scale. Use --r-sm 4, --r-inner 6, --r-card 8 or --r-bento 10.`);
if (base.hoverZoom != null && hoverZoom > base.hoverZoom) bad.push(`hover-zoom: ${hoverZoom - base.hoverZoom} new hover rules that scale up. Our hover is a layer wiping in from the left and a 3px icon nudge; never a zoom.`);
if (base.green != null && green > base.green) bad.push(`green: ${green - base.green} new green paints outside live dots and ticks. Green means live here; chips and badges use the neutral chip.`);
if (base.jsxColor != null && jsxColor > base.jsxColor) bad.push(`jsx-color: ${jsxColor - base.jsxColor} new raw hex colours in .jsx. Pass a token ("var(--gray-500)", "var(--accent)"); in SVG set it with style={{ fill }}.`);
const next = { jsxColor: Math.min(jsxColor, base.jsxColor ?? jsxColor), rawColors: Math.min(raw, base.rawColors ?? raw), offRadii: Math.min(radii, base.offRadii ?? radii), hoverZoom: Math.min(hoverZoom, base.hoverZoom ?? hoverZoom), green: Math.min(green, base.green ?? green), note: "Counts in app/globals.css outside token definitions, plus hex strings in .jsx (jsxColor). They may only go down (scripts/ds-css.cjs, run before every build)." };
fs.writeFileSync(BASE, JSON.stringify(next, null, 2) + "\n");
if (bad.length) { console.error("✖ Design system check failed\n  " + bad.join("\n  ")); process.exit(1); }
console.log(`✓ design system: ${raw} raw colours, ${radii} off-scale radii, ${hoverZoom} hover zooms, ${green} green outside status, ${jsxColor} hex in jsx (none above baseline)`);
