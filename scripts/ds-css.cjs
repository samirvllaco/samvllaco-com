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
const BASE = path.join(__dirname, "ds-baseline.json");
const base = fs.existsSync(BASE) ? JSON.parse(fs.readFileSync(BASE, "utf8")) : {};
const bad = [];
if (base.rawColors != null && raw > base.rawColors) bad.push(`raw-color: ${raw - base.rawColors} new raw colours. A raw hex has no meaning; use a semantic token (--content-primary, --content-tertiary, --surface-card, --border-subtle, --action-primary).`);
if (base.offRadii != null && radii > base.offRadii) bad.push(`radius: ${radii - base.offRadii} new corners off the scale. Use --r-sm 4, --r-inner 6, --r-card 8 or --r-bento 10.`);
const next = { rawColors: Math.min(raw, base.rawColors ?? raw), offRadii: Math.min(radii, base.offRadii ?? radii), note: "Counts in app/globals.css outside token definitions. They may only go down (scripts/ds-css.cjs, run before every build)." };
fs.writeFileSync(BASE, JSON.stringify(next, null, 2) + "\n");
if (bad.length) { console.error("✖ Design system check failed\n  " + bad.join("\n  ")); process.exit(1); }
console.log(`✓ design system: ${raw} raw colours (baseline ${next.rawColors}), ${radii} off-scale radii (baseline ${next.offRadii})`);
