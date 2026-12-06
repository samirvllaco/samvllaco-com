// Check every URL in the generated public sitemap at mobile and desktop sizes.
// Local export only: no live form submissions or payment, no provider iframe audits.
const { chromium } = require("playwright");
const fs = require("node:fs/promises");
const path = require("node:path");
const origin = process.env.UX_ORIGIN || "http://localhost:4173";
const shard = Number(process.env.UX_SHARD || 0);
const total = Number(process.env.UX_SHARDS || 1);
if (!Number.isInteger(shard) || !Number.isInteger(total) || total < 1 || shard < 0 || shard >= total) throw Error("Invalid audit shard");
(async () => {
  const xml = await fs.readFile("out/sitemap.xml", "utf8");
  const urls = [...new Set([...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => new URL(m[1].replace(/&amp;/g, "&")).pathname))].sort();
  if (!urls.length) throw Error("Generated sitemap is empty");
  // Include exported, non-sitemap pages in internal QA without indexing or publishing them.
  const exported = [];
  async function walk(dir, parts = []) {
    for (const entry of await fs.readdir(dir, {withFileTypes:true})) {
      if (entry.isDirectory() && !entry.name.startsWith("_") && !entry.name.startsWith(".")) await walk(path.join(dir,entry.name), [...parts,entry.name]);
      if (entry.isFile() && entry.name === "index.html") {
        const route = "/" + parts.map(encodeURIComponent).join("/") + (parts.length ? "/" : "");
        if (route !== "/404/") exported.push(route);
      }
    }
  }
  await walk("out");
  const all = [...new Set([...urls,...exported])].sort();
  const routes = all.filter((_, i) => i % total === shard);
  const dir = path.join("artifacts", "all-pages", String(shard));
  await fs.mkdir(dir, { recursive: true });
  const browser = await chromium.launch();
  const checks = [];
  try {
    for (const width of [390,1440]) {
      const context = await browser.newContext({ viewport: {width,height:900}, reducedMotion:"reduce", isMobile:width===390, hasTouch:width===390 });
      // Local render audit only. Provider accessibility is covered separately by strict UX quality.
      await context.route("**/*", async route => {
        const req = route.request(), u = new URL(req.url());
        if (u.origin !== new URL(origin).origin) return route.abort();
        if (req.method() === "POST" && u.pathname === "/api/slop-score/event") return route.fulfill({status:200,contentType:"application/json",body:'{"ok":true}'});
        return route.continue();
      });
      let cursor = 0;
      await Promise.all(Array.from({length:Math.min(3,routes.length)},async()=>{
        while (cursor < routes.length) {
            const route = routes[cursor++];
            // A fresh page per route prevents late errors from the previous
            // navigation being attributed to an unrelated URL.
            const page = await context.newPage(), errors = [], diagnostics = [];
            page.on("pageerror", e => { errors.push(e.message); diagnostics.push({type:"pageerror",message:e.message,stack:e.stack}); });
            page.on("console", msg => {
              if (msg.type() === "error" && /hydrat|Minified React error|did not match/i.test(msg.text())) diagnostics.push({type:"console",message:msg.text(),location:msg.location()});
            });
            try {
            const issues = [];
            let metrics = {};
            try {
              const response = await page.goto(new URL(route,origin).href,{waitUntil:"domcontentloaded",timeout:30000});
              if (!response?.ok()) issues.push("HTTP "+response?.status());
              await page.locator("main").first().waitFor({state:"visible",timeout:8000});
              await page.waitForLoadState("load", {timeout:30000});
              await page.evaluate(() => document.fonts.ready);
              // Include deferred hydration and initial effects, not just DOM parsing.
              await page.waitForTimeout(600);
              metrics = await page.evaluate(() => {
                const vw = document.documentElement.clientWidth, main = document.querySelector("main");
                const clipped = [...document.querySelectorAll(".head-row :is(.brand-me,.head-cta,.mm-btn)")].filter(el=>{
                  const r=el.getBoundingClientRect(), s=getComputedStyle(el);
                  return r.width>1 && r.height>1 && s.visibility==="visible" && (r.left < -1 || r.right > vw+1);
                }).map(el=>el.className);
                return {viewport:vw,scrollWidth:document.documentElement.scrollWidth,headings:main?.querySelectorAll("h1").length||0,clipped};
              });
              if(metrics.scrollWidth>metrics.viewport+2) issues.push("horizontal overflow");
              if(metrics.clipped.length) issues.push("header clipping");
              if(!metrics.headings) issues.push("missing main heading");
              if(errors.length) issues.push(...errors.map(e=>"page error: "+e));
              for (const d of diagnostics.filter(d=>d.type==="console")) if(!errors.includes(d.message)) issues.push("hydration console: "+d.message);
            } catch(e) { issues.push(String(e.message)); }
            checks.push({route,width,metrics,issues, ...(diagnostics.length ? {diagnostics} : {})});
            if(issues.length) await page.screenshot({path:path.join(dir,encodeURIComponent(route)+"-"+width+".png"),timeout:5000}).catch(()=>{});
            } finally { await page.close(); }
        }
      }));
      await context.close();
    }
  } finally {await browser.close();}
  const failures=checks.filter(x=>x.issues.length);
  const report={sitemapRoutes:urls.length,exportedRoutes:all.length,shard,total,expected:routes.length*2,observed:checks.length,failures,checks};
  await fs.writeFile(path.join(dir,"report.json"),JSON.stringify(report,null,2));
  console.log(JSON.stringify({sitemapRoutes:urls.length,exportedRoutes:all.length,shard,total,expected:report.expected,observed:checks.length,failures},null,2));
  if(checks.length!==report.expected||failures.length) process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1});
