// Tablet check (owner, 9 Dec 2026: "improve tablet reponsivity", "is tablet layout correct").
// Run with the built site served:  npm run build && npx serve out -l 4173
// then:                           NODE_PATH=$(npm root -g) node scripts/tablet-check.cjs [/page/ ...]
// With no pages it loads one page per template (the first page of each top-level section and path depth, from
// out/sitemap.xml) at 744, 820, 893, 1024 and 1180 wide on touch, and reports:
//   height  page height left under the footer: document height minus the footer's bottom, more than 8px (a hidden
//           tab or pane that still counts as height left 315px of empty page on /book/)
//   width   sideways overflow: the document is wider than the screen
// Prints one line per problem and exits 1 when there are any.
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");

const BASE = process.env.BASE || "http://localhost:4173";
const WIDTHS = [744, 820, 893, 1024, 1180];

function templates() {
  const xml = fs.readFileSync(path.join(__dirname, "..", "out", "sitemap.xml"), "utf8");
  const all = [...xml.matchAll(/<loc>https:\/\/samvllaco\.com([^<]*)<\/loc>/g)].map((m) => m[1] || "/");
  const seen = new Set();
  const urls = [];
  for (const u of all) {
    const parts = u.split("/").filter(Boolean);
    const key = `${parts[0] || ""}|${parts.length}`;
    if (!seen.has(key)) { seen.add(key); urls.push(u); }
  }
  return urls;
}

(async () => {
  const list = process.argv.slice(2).length ? process.argv.slice(2) : templates();
  const b = await chromium.launch();
  const found = [];
  for (const w of WIDTHS) {
    const ctx = await b.newContext({ viewport: { width: w, height: 1000 }, isMobile: true, hasTouch: true });
    // Only the local site loads: outside requests (fonts, embeds) would slow the run and change page height.
    await ctx.route("**/*", (r) => (new URL(r.request().url()).origin === new URL(BASE).origin ? r.continue() : r.abort()));
    const p = await ctx.newPage();
    for (const u of list) {
      try { await p.goto(BASE + u, { waitUntil: "load", timeout: 20000 }); await p.waitForTimeout(500); } catch { found.push(`${w} ${u}  did not load (is the server up?)`); continue; }
      const r = await p.evaluate(() => {
        const f = document.querySelector(".site-footer");
        const fb = f ? Math.round(f.getBoundingClientRect().bottom + scrollY) : null;
        return { height: fb ? document.documentElement.scrollHeight - fb : 0, width: document.documentElement.scrollWidth - innerWidth };
      });
      if (r.height > 8) found.push(`${w} ${u}  height  ${r.height}px of page under the footer`);
      if (r.width > 0) found.push(`${w} ${u}  width   ${r.width}px wider than the screen`);
    }
    await ctx.close();
  }
  await b.close();
  for (const x of found) console.log(x);
  console.log(`\n${found.length} tablet problems, ${list.length} pages x ${WIDTHS.length} widths`);
  process.exit(found.length ? 1 : 0);
})();
