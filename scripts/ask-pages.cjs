#!/usr/bin/env node
// Ask AI site map coverage (DESIGN.md › Interaction, 4 Dec 2026): every top-level page of the site must be named in the
// SITE MAP of slopscore/src/ask.js, so the chat can link it. Runs in prebuild; add a new page to the map (then run
// `node slopscore/build.mjs`), or to SKIP with a reason when it is not a page visitors should be sent to.
const fs = require("fs"), path = require("path");
const root = path.join(__dirname, "..");
const SKIP = {
  lab: "unlinked previews, noindex",
  building: "internal status page",
  pricing: "redirects to /book/",
  review: "thank-you page after a purchase",
  audit: "short link to /free-audit/",
  "slop-score": "listed under FREE TOOLS",
  globe: "unlinked, noindex",
  "testimonials-preview": "unlinked preview, noindex",
};
const ask = fs.readFileSync(path.join(root, "slopscore/src/ask.js"), "utf8");
const app = path.join(root, "app");
const missing = fs.readdirSync(app, { withFileTypes: true })
  .filter((d) => d.isDirectory() && !d.name.startsWith("[") && !d.name.startsWith("(") && !d.name.startsWith("_") && d.name !== "api")
  .filter((d) => fs.existsSync(path.join(app, d.name, "page.jsx")) || fs.readdirSync(path.join(app, d.name)).some((f) => f.startsWith("[")))
  .map((d) => d.name)
  .filter((n) => !SKIP[n] && !ask.includes(`/${n}/`));
if (missing.length) {
  console.error(`✖ Ask AI site map: ${missing.length} page(s) not in slopscore/src/ask.js SITE MAP: ${missing.map((m) => "/" + m + "/").join(", ")}\n  Add each to the SITE MAP (or to SKIP in scripts/ask-pages.cjs with a reason), then run node slopscore/build.mjs.`);
  process.exit(1);
}
console.log("✓ Ask AI site map covers every page");
