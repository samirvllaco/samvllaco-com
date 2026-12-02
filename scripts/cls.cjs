// Usage (with npx serve out -l 4173 or python3 -m http.server 4173 in out/): NODE_PATH=$(npm root -g) node scripts/cls.cjs /tmp/cls.json /page/ /other/
// Layout shift audit: slow 4G, cache off, 390 and 1440. Logs every layout-shift entry with its sources, on load, during a
// slow scroll and after interactions. Usage: node audit.cjs out.json /page/ ...
const { chromium } = require("playwright");
const fs = require("fs");
const BASE = process.env.BASE || "http://localhost:4173";
const out = process.argv[2]; const pages = process.argv.slice(3);
const INIT = `
  window.__ls = [];
  const path = (n) => { if (!n || n.nodeType !== 1) return n && n.nodeName || "?"; const p = []; for (let e = n; e && e.nodeType === 1 && p.length < 4; e = e.parentElement) { let s = e.tagName.toLowerCase(); if (e.id) s += "#" + e.id; const c = (e.getAttribute("class") || "").split(/\\s+/).filter(Boolean).slice(0, 2); if (c.length) s += "." + c.join("."); p.unshift(s); } return p.join(" > "); };
  new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__ls.push({ t: Math.round(e.startTime), v: +e.value.toFixed(4), input: e.hadRecentInput, y: Math.round(scrollY), phase: window.__phase || "load", src: (e.sources || []).map((s) => ({ n: path(s.node), from: [Math.round(s.previousRect.x), Math.round(s.previousRect.y), Math.round(s.previousRect.width), Math.round(s.previousRect.height)], to: [Math.round(s.currentRect.x), Math.round(s.currentRect.y), Math.round(s.currentRect.width), Math.round(s.currentRect.height)] })) }); }).observe({ type: "layout-shift", buffered: true });
`;
(async () => {
  const b = await chromium.launch();
  const res = [];
  for (const vw of [390, 1440]) {
    for (const u of pages) {
      const ctx = await b.newContext({ viewport: { width: vw, height: vw < 500 ? 844 : 900 }, isMobile: vw < 500, hasTouch: vw < 500, deviceScaleFactor: 1 });
      await ctx.addInitScript(INIT);
      const p = await ctx.newPage();
      const cdp = await ctx.newCDPSession(p);
      await cdp.send("Network.enable"); await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });
      await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 150, downloadThroughput: 1.6 * 1024 * 1024 / 8, uploadThroughput: 750 * 1024 / 8 });
      try { await p.goto(BASE + u, { waitUntil: "load", timeout: 90000 }); } catch (e) { res.push({ vw, u, err: e.message.slice(0, 80) }); await ctx.close(); continue; }
      await p.waitForTimeout(4000);
      // first interaction (wakes ambient motion), then a slow scroll to the end and back
      await p.evaluate(() => { window.__phase = "scroll"; });
      if (vw > 500) await p.mouse.move(200, 300); else await p.touchscreen.tap(5, 300).catch(() => {});
      await p.evaluate(async () => { const H = () => document.documentElement.scrollHeight; for (let y = 0; y < H(); y += 300) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 180)); } await new Promise((r) => setTimeout(r, 1200)); window.scrollTo(0, 0); await new Promise((r) => setTimeout(r, 800)); });
      const ls = await p.evaluate(() => window.__ls);
      res.push({ vw, u, ls });
      await ctx.close();
    }
  }
  fs.writeFileSync(out, JSON.stringify(res, null, 1));
  // summary
  for (const r of res) {
    if (r.err) { console.log(r.vw, r.u, "ERR", r.err); continue; }
    const cls = r.ls.filter((e) => !e.input).reduce((a, e) => a + e.v, 0);
    const big = r.ls.filter((e) => e.v >= 0.001);
    console.log(`${r.vw} ${r.u} CLS ${cls.toFixed(4)} entries ${r.ls.length}`);
    for (const e of big) console.log(`   ${e.phase} t${e.t} y${e.y} v${e.v}${e.input ? " (input)" : ""} | ${e.src.map((s) => s.n.split(" > ").slice(-2).join(" > ") + " " + s.from.join(",") + "->" + s.to.join(",")).join(" ; ").slice(0, 300)}`);
  }
  await b.close();
})();
