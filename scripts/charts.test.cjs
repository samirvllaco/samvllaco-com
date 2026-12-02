// Each stat in the home Fixes panel has its own chart (DESIGN.md, Content): no two share a path. Run: node scripts/charts.test.cjs
const src = require("fs").readFileSync(require("path").join(__dirname, "../components/Fixes.jsx"), "utf8");
const block = src.slice(src.indexOf("CHARTS"), src.indexOf("];", src.indexOf("CHARTS")));
const paths = [...block.matchAll(/d: "([^"]+)"/g)].map((m) => m[1]);
const dup = paths.filter((d, i) => paths.indexOf(d) !== i);
if (!paths.length) { console.error("charts: no CHARTS paths found"); process.exit(1); }
if (dup.length) { console.error(`charts: ${dup.length} stat(s) reuse another stat's curve`); process.exit(1); }
console.log(`charts: ${paths.length} line charts, all different`);
