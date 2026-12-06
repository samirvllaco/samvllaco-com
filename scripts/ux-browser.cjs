// Representative browser audit. No external form submission or paid scan.
const { chromium } = require("playwright");
const { AxeBuilder } = require("@axe-core/playwright");
const fs = require("node:fs/promises");
const path = require("node:path");
const origin = process.env.UX_ORIGIN || "http://localhost:4173";
const out = process.env.UX_OUT || "artifacts/ux";
const routes = process.argv.slice(2);
const pages = routes.length ? routes : ["/","/services/","/work/","/work/marketing-dashboard/","/about/","/writing/","/resources/","/tools/","/free-audit/","/slop-score/","/book/","/pricing/","/products/","/privacy/","/locations/","/locations/us/","/locations/ca/toronto/","/locations/au/perth/","/work/mobile-banking/","/services/ux-audit/","/writing/ux-audit-checklist/","/tools/contrast-checker/"];
const widths = [320, 390, 768, 1024, 1440, 1920, 2560];
const motion = process.env.UX_MOTION === "normal" ? "no-preference" : "reduce";
const report = { origin, motion, date: new Date().toISOString(), pages: [], findings: [], providerFindings: [] };
const slug = p => p.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "") || "home";
(async () => {
  await fs.mkdir(out, { recursive: true });
  const browser = await chromium.launch({ headless: true });
  try {
    for (const width of widths) {
      const context = await browser.newContext({ viewport: { width, height: width <= 390 ? 844 : 960 }, reducedMotion: motion, isMobile: width <= 390, hasTouch: width <= 390, deviceScaleFactor: 1 });
      await context.addInitScript(() => {
        window.__uxShifts = [];
        try { new PerformanceObserver(list => { for (const e of list.getEntries()) if (!e.hadRecentInput) window.__uxShifts.push({ value: e.value, time: e.startTime, sources: (e.sources || []).map(s => s.node?.className?.toString().slice(0,120) || s.node?.nodeName || "") }); }).observe({ type: "layout-shift", buffered: true }); } catch {}
      });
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
          await page.screenshot({ path: path.join(out, file), fullPage: true, animations: motion === "reduce" ? "disabled" : "allow", timeout: 45000 });
          const metrics = await page.evaluate(() => ({ viewport: document.documentElement.clientWidth, scrollWidth: document.documentElement.scrollWidth, height: document.documentElement.scrollHeight }));
          if (metrics.scrollWidth > metrics.viewport + 2) add("horizontal-overflow", metrics);
          if (route === "/pricing/") {
            const card = page.locator(".membership-card");
            try {
              if (await card.count() !== 1) throw new Error("Expected one membership card");
              if (await card.locator('a[href="/book/?offer=monthly"]').count() !== 1) throw new Error("Membership CTA missing or duplicated");
              const geometry = await card.evaluate(el => {
                const r = el.getBoundingClientRect(), mast = el.querySelector(".membership-masthead"), cta = el.querySelector(".hero2-btn"), m = mast.getBoundingClientRect(), c = cta.getBoundingClientRect();
                return { viewport: document.documentElement.clientWidth, left:r.left, right:r.right, mastOverflow:mast.scrollWidth > mast.clientWidth + 1, cardOverflow:el.scrollWidth > el.clientWidth + 1, mastTop:m.top, mastBottom:m.bottom, ctaTop:c.top, ctaHeight:c.height };
              });
              if (geometry.left < -1 || geometry.right > geometry.viewport + 1 || geometry.mastOverflow || geometry.cardOverflow || geometry.mastBottom > geometry.ctaTop || geometry.ctaHeight < 44) throw new Error(JSON.stringify(geometry));
              metrics.membershipCard = geometry;
            } catch(e) { add("membership-card-geometry", String(e.message)); }
          }
          const headerBounds = await page.evaluate(() => {
            const view = document.documentElement.clientWidth;
            return [...document.querySelectorAll(".head-row :is(.brand-me,.head-cta,.mm-btn)")].filter(el => el.getBoundingClientRect().width > 1 && getComputedStyle(el).visibility === "visible" && getComputedStyle(el).display !== "none").map(el => { const r = el.getBoundingClientRect(); return { name: el.className, left: r.left, right: r.right, viewport: view }; }).filter(r => r.left < -1 || r.right > view + 1);
          });
          if (headerBounds.length) add("header-control-clipping", headerBounds);
          const pinnedFilters = await page.evaluate(() => [...document.querySelectorAll(".ig2-bar,.dir-tools,.ig2-tsec > .ig2-h")].filter(el => ["sticky","fixed"].includes(getComputedStyle(el).position)).map(el => el.className));
          if (pinnedFilters.length) add("pinned-search-or-filter", pinnedFilters);
          if (width >= 1261 && ["/writing/","/resources/","/work/","/services/"].includes(route)) {
            await page.evaluate(() => window.scrollTo({ top: 400, behavior: "instant" }));
            await page.waitForTimeout(550);
            const header = await page.evaluate(() => {
              const row = document.querySelector(".head-row"); if (!row) return null;
              const r = row.getBoundingClientRect();
              const parts = [...row.querySelectorAll(":scope > :is(.brand-me,.head-nav,.head-end)")].filter(el => el.getBoundingClientRect().width > 1).map(el => { const b=el.getBoundingClientRect(); return { name:el.className, left:b.left,right:b.right }; });
              return { left:r.left,right:r.right,parts,overlaps:parts.some((a,i) => parts.slice(i+1).some(b=>Math.min(a.right,b.right)-Math.max(a.left,b.left)>1)) };
            });
            if (header && (header.overlaps || header.parts.some(p=>p.left<header.left-1 || p.right>header.right+1))) add("floating-header-overlap",header);
            await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
          }
          if (route === "/") {
            try {
              const directory = page.locator(".fo-directory");
              const summary = directory.locator("summary");
              const links = directory.locator(".foot-map a[href]");
              if (await directory.getAttribute("open") !== null) throw new Error("Directory must start collapsed");
              if (await links.count() < 20) throw new Error("Missing server-rendered directory links");
              if (await links.first().isVisible()) throw new Error("Collapsed links are visible");
              if (!await directory.locator('a[href="/pricing/"]').count()) throw new Error("Pricing link lost");
              await summary.focus();
              await page.keyboard.press("Enter");
              await links.first().waitFor({ state: "visible" });
              const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 2);
              if (overflow) throw new Error("Expanded directory overflows viewport");
              await summary.focus();
              await page.keyboard.press("Enter");
              await links.first().waitFor({ state: "hidden" });
              await page.evaluate(() => { document.activeElement?.blur(); window.scrollTo(0, 0); });
            } catch(e) { add("footer-directory", String(e.message)); }
            const rhythm = await page.evaluate(() => {
              const root = document.querySelector(".home-rhythm");
              if (!root) return null;
              const spacing = parseFloat(getComputedStyle(root).getPropertyValue("--home-section-space"));
              const sections = [...root.querySelectorAll(":scope > section")].filter(el => el.getBoundingClientRect().height > 0);
              return { spacing, sections: sections.map((el, i) => {
                const prev = sections[i-1], s = getComputedStyle(el), r = el.getBoundingClientRect(), p = prev?.getBoundingClientRect();
                const band = el.classList.contains("band-light"), previousBand = !!prev?.classList.contains("band-light");
                return { name: el.getAttribute("aria-labelledby") || el.className, top: Math.round(r.top + scrollY), height: Math.round(r.height), marginTop: parseFloat(s.marginTop), paddingTop: parseFloat(s.paddingTop), paddingBottom: parseFloat(s.paddingBottom), expectedMargin: i ? spacing / (band || previousBand ? 2 : 1) : null, actualGap: p ? Math.round(r.top - p.bottom) : null, band };
              }) };
            });
            metrics.sectionRhythm = rhythm;
            const seams = await page.evaluate(() => {
              const grid = document.querySelector(".home-rhythm .bx2-grid");
              if (!grid) return null;
              const style = getComputedStyle(grid), rect = grid.getBoundingClientRect();
              const next = grid.closest("section")?.nextElementSibling;
              const ns = next ? getComputedStyle(next) : null;
              const cells = [...grid.querySelectorAll(":scope > .bx2-c")].map(el => {
                const r = el.getBoundingClientRect(), s = getComputedStyle(el);
                return { name: el.className, left:r.left, right:r.right, top:r.top, bottom:r.bottom, borders:[s.borderTopWidth,s.borderRightWidth,s.borderBottomWidth,s.borderLeftWidth].map(parseFloat) };
              });
              const overlaps = [];
              for(let i=0;i<cells.length;i++) for(let j=i+1;j<cells.length;j++) {
                const a=cells[i], b=cells[j];
                const w=Math.min(a.right,b.right)-Math.max(a.left,b.left), h=Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top);
                if(w>1 && h>1) overlaps.push([a.name,b.name,w,h]);
              }
              return { gap:parseFloat(style.gap), shadow:style.boxShadow, top:parseFloat(style.borderTopWidth), bottom:parseFloat(style.borderBottomWidth), nextBorder:ns?.borderImageSource, nextTopWidth:ns?.borderTopWidth, nextImageTop:ns?.borderImageWidth.split(/\s+/)[0], cellBorders:cells.filter(c=>c.borders.some(v=>v>0)), overlaps, left:rect.left, right:rect.right };
            });
            metrics.bentoSeams = seams;
            const resourcesSeam = await page.evaluate(() => {
              const el = document.querySelector(".home-rhythm > .hres");
              if (!el?.nextElementSibling?.classList.contains("band-light")) return null;
              const s = getComputedStyle(el);
              const note = el.querySelector(".engagement-note"), grid = el.querySelector(".hres-grid");
              return { bottom: parseFloat(s.borderBottomWidth), image: s.borderImageSource, linkGap: note && grid ? note.getBoundingClientRect().top - grid.getBoundingClientRect().bottom : null, expectedGap: parseFloat(s.getPropertyValue("--home-card-gap")) };
            });
            metrics.resourcesSeam = resourcesSeam;
            const footerSpacing = await page.evaluate(() => [...document.querySelectorAll(".home-rhythm > :is(.hres,.engagements)")].map(section => {
              const grid = section.querySelector(":scope > :is(.solutions-grid,.hres-grid,.engagement-grid)");
              const note = section.querySelector(":scope > .engagement-note");
              if (!grid || !note) return null;
              const g = grid.getBoundingClientRect(), n = note.getBoundingClientRect();
              return { section: section.className, gap: n.top - g.bottom, expected: parseFloat(getComputedStyle(section).getPropertyValue("--home-card-gap")) };
            }).filter(Boolean));
            metrics.gridFooterSpacing = footerSpacing;
            const processRhythm = await page.evaluate(() => {
              const side = document.querySelector(".home-rhythm .hw-side");
              const head = side?.querySelector(".hw-head"), steps = side?.querySelector(".hw-steps");
              if (!head || !steps) return null;
              return { actual: steps.getBoundingClientRect().top - head.getBoundingClientRect().bottom, expected: parseFloat(getComputedStyle(side).getPropertyValue("--home-content-space")) };
            });
            metrics.processRhythm = processRhythm;
            if (processRhythm && Math.abs(processRhythm.actual - processRhythm.expected) > 1) add("process-heading-spacing", processRhythm);
            const instruments = await page.evaluate(() => {
              const design = document.querySelector(".bx2 .dp2-card"), build = document.querySelector(".bx2 .bp2-card"), marker = document.querySelector(".bx2 .bd-you");
              if (!design || !build || !marker) return null;
              const inspect = el => ({ width: el.clientWidth, scroll: el.scrollWidth, canvas: !!el.querySelector(".bx-instrument-canvas") });
              return { design: inspect(design), build: inspect(build), markerPosition: getComputedStyle(marker).position };
            });
            metrics.bentoInstruments = instruments;
            if (instruments && (!instruments.design.canvas || !instruments.build.canvas || instruments.markerPosition !== "absolute" || instruments.design.scroll > instruments.design.width + 2 || instruments.build.scroll > instruments.build.width + 2)) add("bento-instrument-geometry", instruments);

            for (const item of footerSpacing) if (Math.abs(item.gap - item.expected) > 1 || item.expected % 4 !== 0) add("grid-footer-spacing", item);

            if (resourcesSeam && (resourcesSeam.bottom !== 1 || resourcesSeam.image === "none" || resourcesSeam.linkGap === null || Math.abs(resourcesSeam.linkGap - resourcesSeam.expectedGap) > 1)) add("resources-closing-seam", resourcesSeam);

            if (seams && (seams.gap !== 1 || seams.shadow !== "none" || seams.top !== 1 || seams.bottom !== 1 || (parseFloat(seams.nextTopWidth || "0") > 0 || (seams.nextBorder != null && seams.nextBorder !== "none" && parseFloat(seams.nextImageTop || "0") > 0)) || seams.cellBorders.length || seams.overlaps.length)) add("bento-seams", seams);

            if (!rhythm) add("section-rhythm", { reason: "missing homepage rhythm root" });
            else for (const s of rhythm.sections) {
              if (s.expectedMargin !== null && Math.abs(s.marginTop - s.expectedMargin) > 1) add("section-rhythm", s);
              if (s.band && (Math.abs(s.paddingTop - rhythm.spacing / 2) > 1 || Math.abs(s.paddingBottom - rhythm.spacing / 2) > 1)) add("section-band-padding", s);
              if (s.actualGap !== null && s.actualGap < -2) add("section-overlap", s);
            }
          }

          // Session-window CLS, not a sum of unrelated shifts over the visit.
          const shifts = await page.evaluate(() => window.__uxShifts || []);
          let cls = 0, sum = 0, first = 0, last = 0;
          for (const s of shifts) { if (s.time - last > 1000 || s.time - first > 5000) { sum = 0; first = s.time; } sum += s.value; last = s.time; cls = Math.max(cls, sum); }
          metrics.cls = cls;
          if (cls > .1) add("layout-shift", { cls, shifts });
          // Catch unexpected overlap among adjacent, non-positioned visible text blocks. Intentional overlays and hidden reserve nodes are excluded.
          const overlaps = await page.evaluate(() => {
            const out = [], seen = new Set();
            const visible = e => { const s = getComputedStyle(e), r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && s.visibility === "visible" && s.display !== "none" && Number(s.opacity) > .01 && !e.closest("[aria-hidden=true],[inert],[data-ds-demo],.hw-gs,.hs-meta-stack"); };
            const nodes = [...document.querySelectorAll("main h1,main h2,main h3,main p,main label")].filter(e => visible(e) && e.textContent.trim().length > 0);
            for (const a of nodes) { const b = a.nextElementSibling; if (!b || !nodes.includes(b) || seen.has(a)) continue; seen.add(a); const sa = getComputedStyle(a), sb = getComputedStyle(b); if (["absolute","fixed","sticky"].includes(sa.position) || ["absolute","fixed","sticky"].includes(sb.position) || sa.transform !== "none" || sb.transform !== "none") continue; const x = a.getBoundingClientRect(), y = b.getBoundingClientRect(); const w = Math.min(x.right,y.right)-Math.max(x.left,y.left), h = Math.min(x.bottom,y.bottom)-Math.max(x.top,y.top); if (w > 8 && h > 4) out.push({ a: a.textContent.trim().slice(0,80), b: b.textContent.trim().slice(0,80), w: Math.round(w), h: Math.round(h) }); }
            return out;
          });
          for (const overlap of overlaps) add("text-overlap", overlap);
          const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
          for (const v of axe.violations) {
            const local = [], provider = [];
            for (const n of v.nodes) {
              const detail = { target: n.target, summary: n.failureSummary };
              // Identify findings inside the external booking frame; never exempt the iframe element itself.
              const selector = n.target?.[0];
              let external = false;
              if (n.target?.length > 1 && typeof selector === "string") {
                try { const frame = page.locator(selector).first(); const src = await frame.getAttribute("src", { timeout: 1500 }); external = !!src && ["https://cal.com", "https://app.cal.com"].includes(new URL(src, origin).origin); } catch {}
              }
              (external ? provider : local).push(detail);
            }
            if (local.length) add("axe:" + v.id, { impact: v.impact, help: v.help, nodes: local });
            if (provider.length) {
              const finding = { route, width, rule: "axe:" + v.id, provider: "Cal.com", detail: { impact: v.impact, help: v.help, nodes: provider } };
              report.providerFindings.push(finding);
              issues.push(finding); // provider findings remain in the strict audit gate
            }
          }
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
          if (route === "/") {
            try {
              const design = page.locator(".bx2 .dp2-btn");
              const radius = page.locator(".bx2 .bp2-ruler input");
              await radius.scrollIntoViewIfNeeded();
              await radius.focus();
              await radius.press("Home");
              await page.waitForFunction(() => document.querySelector(".bx2 .dp2-btn")?.style.borderRadius === "0px");
              await radius.press("End");
              await page.waitForFunction(() => document.querySelector(".bx2 .dp2-btn")?.style.borderRadius === "24px");
              if ((await design.getAttribute("aria-pressed")) !== "true") add("bento-sync-selection", "Radius change did not select the design button");
              metrics.bentoSync = true;
            } catch (e) { metrics.bentoSync = false; add("bento-sync", String(e.message)); }
          }
          // Mobile AI uses a mocked status only; no question, lead or real booking is submitted.
          if (route === "/" && width <= 390) {
            const aiPage = await context.newPage();
            try {
              await aiPage.route("**/api/ask/status", r => r.fulfill({ json: { ready: true, siteKey: null } }));
              await aiPage.goto(new URL("/", origin).href, { waitUntil: "domcontentloaded" });
              await aiPage.waitForFunction(() => {
                window.dispatchEvent(new Event("ask:open"));
                return !!document.querySelector("#ask-panel");
              }, null, { timeout: 15000, polling: 250 });
              const panel = aiPage.locator("#ask-panel");
              await panel.waitFor({ state: "visible" });
              await aiPage.waitForFunction(() => document.activeElement?.classList.contains("ask-x"));
              const ball = await panel.locator(".ask-ball").boundingBox();
              if (!ball || Math.abs(ball.width - 48) > 1) throw new Error("Greeting sphere is not compact");
              const chips = panel.locator(".ask-chips");
              if (!await chips.isVisible()) throw new Error("Quick questions unavailable at rest");
              await aiPage.screenshot({ path: path.join(out, "ai-compact-" + width + ".png"), animations: "disabled" });
              await panel.locator("#ask-in").focus();
              await chips.waitFor({ state: "hidden" });
              await panel.locator(".ask-orb").waitFor({ state: "hidden" });
              if (!await panel.locator(".ask-form").isVisible()) throw new Error("Composer is hidden while typing");
              await aiPage.screenshot({ path: path.join(out, "ai-typing-" + width + ".png"), animations: "disabled" });
              await panel.locator(".ask-x").focus();
              await chips.waitFor({ state: "visible" });
              await panel.locator(".ask-x").click();
              await panel.waitFor({ state: "hidden" });
              metrics.mobileAiCompact = true;
            } catch(e) { metrics.mobileAiCompact = false; add("mobile-ai-compact", String(e.message)); }
            finally { await aiPage.close(); }
          }
          // Reproduce the end-of-cycle race with motion enabled, independently of reduced-motion screenshots.
          if (route === "/" && width === 1440) {
            const motionPage = await browser.newPage({ viewport: { width, height: 960 }, reducedMotion: "no-preference" });
            try {
              await motionPage.goto(new URL("/", origin).href, { waitUntil: "domcontentloaded" });
              await motionPage.locator(".hero-show").waitFor({ state: "visible" });
              await motionPage.evaluate(() => document.documentElement.classList.add("is-live"));
              await motionPage.waitForFunction(() => document.querySelector(".hero-show")?.hasAttribute("data-live"));
              const name = motionPage.locator(".hs-status .hs-meta:not(.hs-meta-ghost) .hs-name");
              const before = await name.textContent();
              await motionPage.getByRole("button", { name: "Pause project rotation" }).click();
              await motionPage.waitForFunction(() => document.querySelector(".hero-show")?.hasAttribute("data-paused"));
              await motionPage.locator(".hero-show .hs-prog").dispatchEvent("animationend", { animationName: "hs-fill" });
              if (await name.textContent() !== before) throw new Error("Paused rotation advanced");
              await motionPage.getByRole("button", { name: "Resume project rotation" }).click();
              await motionPage.waitForFunction(previous => document.querySelector(".hs-status .hs-meta:not(.hs-meta-ghost) .hs-name")?.textContent !== previous, before, { timeout: 2500 });
              metrics.heroRotationResume = true;
            } catch (e) { metrics.heroRotationResume = false; add("hero-rotation-resume", String(e.message)); }
            finally { await motionPage.close(); }
          }
          for (const e of errors) add("page-error", e);
          report.pages.push({ route, width, screenshot: file, metrics, focus, issueCount: issues.length });
        } catch (e) { add("audit-failed", String(e.message)); report.pages.push({ route, width, issueCount: issues.length }); }
        finally { report.findings.push(...issues); await page.close(); await fs.writeFile(path.join(out,"report.json"), JSON.stringify(report,null,2)); }
      }
      await context.close();
    }
  } finally { await browser.close(); }
  console.log(JSON.stringify({ pages: report.pages.length, findings: report.findings.length, providerFindings: report.providerFindings.length, report: path.join(out,"report.json") },null,2));
  for (const f of report.findings) console.log(JSON.stringify({ route: f.route, width: f.width, rule: f.rule, detail: f.detail }));
  if (process.env.UX_STRICT === "1" && report.findings.length) process.exitCode = 1;
})().catch(e => { console.error(e); process.exitCode = 1; });
