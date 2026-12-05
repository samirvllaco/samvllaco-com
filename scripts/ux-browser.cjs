// Representative browser audit. No external form submission or paid scan.
const { chromium } = require("playwright");
const { AxeBuilder } = require("@axe-core/playwright");
const fs = require("node:fs/promises");
const path = require("node:path");
const origin = process.env.UX_ORIGIN || "http://localhost:4173";
const out = process.env.UX_OUT || "artifacts/ux";
const routes = process.argv.slice(2);
const pages = routes.length ? routes : ["/", "/services/", "/work/", "/work/marketing-dashboard/", "/about/", "/resources/", "/tools/", "/free-audit/", "/slop-score/", "/book/", "/pricing/", "/products/", "/privacy/"];
const widths = [320, 390, 768, 1440];
const report = { origin, date: new Date().toISOString(), pages: [], findings: [] };
const slug = p => p.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "") || "home";
(async () => {
  await fs.mkdir(out, { recursive: true });
  const browser = await chromium.launch({ headless: true });
  try {
    for (const width of widths) {
      const context = await browser.newContext({ viewport: { width, height: width <= 390 ? 844 : 960 }, reducedMotion: "reduce", isMobile: width <= 390, hasTouch: width <= 390, deviceScaleFactor: 1 });
      for (const route of pages) {
        const page = await context.newPage(), issues = [], errors = [];
        page.on("pageerror", error => errors.push(error.message));
        const add = (rule, detail) => issues.push({ route, width, rule, detail });
        const file = slug(route) + "-" + width + ".png";
        try {
          const res = await page.goto(new URL(route, origin).href, { waitUntil: "domcontentloaded", timeout: 45000 });
          if (!res?.ok()) throw new Error("HTTP " + res?.status());
          await page.locator("main").waitFor({ state: "visible", timeout: 15000 });
          await page.evaluate(() => document.fonts.ready);
          await page.screenshot({ path: path.join(out, file), fullPage: true, animations: "disabled", timeout: 45000 });
          const metrics = await page.evaluate(() => ({ viewport: document.documentElement.clientWidth, scrollWidth: document.documentElement.scrollWidth, height: document.documentElement.scrollHeight }));
          if (metrics.scrollWidth > metrics.viewport + 2) add("horizontal-overflow", metrics);
          const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
          for (const v of axe.violations) add("axe:" + v.id, { impact: v.impact, help: v.help, nodes: v.nodes.map(n => ({ target: n.target, summary: n.failureSummary })) });
          const focus = [];
          for (let i = 0; i < 16; i++) {
            await page.keyboard.press("Tab");
            const f = await page.evaluate(() => {
              const e = document.activeElement;
              if (!e || e === document.body || e === document.documentElement) return null;
              const r = e.getBoundingClientRect(), s = getComputedStyle(e);
              return { tag: e.tagName, label: (e.getAttribute("aria-label") || e.textContent || "").trim().slice(0,80), x: r.x, y: r.y, w: r.width, h: r.height, hidden: !r.width || !r.height || s.visibility === "hidden" || s.display === "none" || !!e.closest("[inert],[aria-hidden=true]") };
            });
            if (f) { focus.push(f); if (f.hidden) add("hidden-keyboard-focus", f); }
          }
          for (const e of errors) add("page-error", e);
          report.pages.push({ route, width, screenshot: file, metrics, focus, issueCount: issues.length });
        } catch (e) { add("audit-failed", String(e.message)); report.pages.push({ route, width, issueCount: issues.length }); }
        finally { report.findings.push(...issues); await page.close(); await fs.writeFile(path.join(out,"report.json"), JSON.stringify(report,null,2)); }
      }
      await context.close();
    }
  } finally { await browser.close(); }
  console.log(JSON.stringify({ pages: report.pages.length, findings: report.findings.length, report: path.join(out,"report.json") },null,2));
  if (process.env.UX_STRICT === "1" && report.findings.length) process.exitCode = 1;
})().catch(e => { console.error(e); process.exitCode = 1; });
