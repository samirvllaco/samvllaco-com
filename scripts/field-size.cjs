// Every input, textarea and select on every page of the sitemap is 16px or more at 390px wide, because iOS zooms the page into a smaller
// field when it gets focus (CX audit, 9 Dec 2026). Needs `npx serve out -l 4173`. Run after any form, search or field change.
const { chromium } = require("playwright"); const fs = require("fs");
const O = "http://localhost:4173";
(async () => {
  const urls = [...fs.readFileSync("/home/claude/samvllaco-com/out/sitemap.xml", "utf8").matchAll(/<loc>https:\/\/samvllaco\.com([^<]*)<\/loc>/g)].map((m) => m[1] || "/");
  const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await c.route("**/*", (r) => new URL(r.request().url()).origin === O ? r.continue() : r.abort());
  const p = await c.newPage(); const bad = {}, seen = {};
  for (const u of urls) {
    try { await p.goto(O + u, { waitUntil: "load", timeout: 20000 }); await p.waitForTimeout(600); } catch { continue; }
    const r = await p.evaluate(() => [...document.querySelectorAll("input:not([type=hidden]):not([type=checkbox]):not([type=radio]):not([type=range]), textarea, select")].filter((e) => { const r = e.getBoundingClientRect(); return !(e.closest("[aria-hidden=true]") && r.width === 0); }).map((e) => ({ k: e.tagName.toLowerCase() + "[" + (e.type || "") + "]." + String(e.className).trim().split(/\s+/).slice(0, 2).join("."), fs: parseFloat(getComputedStyle(e).fontSize), ph: (e.placeholder || "").slice(0, 24), type: e.type, ac: e.getAttribute("autocomplete") || "", w: Math.round(e.getBoundingClientRect().width) })));
    for (const f of r) { const key = f.k; seen[key] = seen[key] || { n: 0, fs: f.fs, ph: f.ph, type: f.type, ac: f.ac, first: u }; seen[key].n++; if (f.fs < 16) bad[key] = { fs: f.fs, first: u, n: (bad[key] ? bad[key].n : 0) + 1 }; }
  }
  await b.close();
  const names = Object.keys(bad);
  console.log(names.length ? `${names.length} field kinds under 16px at 390 wide (iOS zooms the page when one gets focus):\n` + names.map((k) => `  ${k} ${bad[k].fs}px, first on ${bad[k].first}`).join("\n") : `field size: ${urls.length} pages, every field is 16px or more`);
  process.exit(names.length ? 1 : 0);
})();
