// Joined solid icons check (owner, 1 Dec 2026: "icon looks broken"; DESIGN.md › Icons). Every interface icon is one path
// that starts with "M0 0Z" and joins the Heroicons solid paths. A later part that opens with a relative "m" must become an
// absolute "M x y" with an "l" before its next points, or the part lands in the wrong place (the home and stack icons broke
// this way). scripts/icons-solid.json holds the correct join for every Heroicon the site uses and the two wrong joins (a plain
// join, and "m" swapped to "M" alone); any "M0 0Z" path equal to a wrong join fails. Runs before every build (npm prebuild, after ds-css). New icon: add it to the json
// with its correct join (see DESIGN.md › Icons).
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..");
const ICONS = Object.entries(JSON.parse(fs.readFileSync(path.join(__dirname, "icons-solid.json"), "utf8")));
const files = [];
for (const dir of ["components", "lib", "app"]) (function walk(d) { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); if (fs.statSync(p).isDirectory()) walk(p); else if (/\.(jsx?|mjs)$/.test(f)) files.push(p); } })(path.join(ROOT, dir));
const bad = [];
for (const f of files) {
  for (const m of fs.readFileSync(f, "utf8").matchAll(/M0 0Z[^"'`]*/g)) {
    const d = m[0], hit = ICONS.find(([, v]) => v.wrong.includes(d));
    if (hit) bad.push(`${path.relative(ROOT, f)}: ${hit[0]} is joined wrong (a later part starts with a relative move). Use the "d" from scripts/icons-solid.json.`);
  }
}
if (bad.length) { console.error("✖ Icon check failed\n  " + [...new Set(bad)].join("\n  ")); process.exit(1); }
console.log(`✓ icons: every joined solid icon matches its source (${ICONS.length} known)`);
