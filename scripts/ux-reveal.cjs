// Real pointer/touch regression: click only the exposed part, never use locator.click
// (which would scroll the target into view first). Evidence shows before/after interaction.
const { chromium } = require("playwright");
const fs = require("node:fs/promises");
const path = require("node:path");
const origin = process.env.UX_ORIGIN || "http://localhost:4173";
const out = path.join(process.env.UX_OUT || "artifacts/ux", "clipped-controls");
const cases = [
  ["/work/", "#work-categories", "aria-selected"],
  ["/writing/", ".wf2-rail .ig2-chips", "aria-pressed"],
  ["/resources/", ".wf2-rail .ig2-chips", "aria-pressed"],
  ["/fix-ai-slop-ui/", ".ba-tabs", "aria-selected"],
];
(async () => {
  await fs.mkdir(out, { recursive: true });
  const browser = await chromium.launch({ headless: true });
  const results = [];
  try {
    for (const device of [{ width: 320, touch: false }, { width: 390, touch: true }]) {
      const context = await browser.newContext({ viewport: { width: device.width, height: 844 }, hasTouch: device.touch, isMobile: device.touch, reducedMotion: "reduce" });
      for (const [route, selector, state] of cases) {
        const page = await context.newPage();
        const prefix = route.replace(/\//g, "") + "-" + device.width;
        const record = { route, width: device.width, input: device.touch ? "tap" : "click" };
        try {
          await page.goto(new URL(route, origin).href, { waitUntil: "load" });
          await page.locator(selector).first().waitFor({ state: "visible" });
          await page.evaluate(() => document.fonts.ready);
          await page.evaluate(sel => document.querySelector(sel).scrollIntoView({ block: "center", inline: "nearest", behavior: "instant" }), selector);
          await page.waitForTimeout(300);
          const target = await page.evaluate(({selector, state}) => {
            const row = document.querySelector(selector);
            row.scrollLeft = 0;
            const max = row.scrollWidth - row.clientWidth;
            const r = row.getBoundingClientRect(), right = r.left + row.clientLeft + row.clientWidth;
            const buttons = [...row.querySelectorAll("button")];
            for (let i = 0; i < buttons.length; i++) {
              const b = buttons[i], box = b.getBoundingClientRect();
              if (b.disabled || b.getAttribute(state) === "true" || box.width < 48 || box.width > row.clientWidth) continue;
              const shift = box.left - right + 32;
              if (shift < 0 || shift > max) continue;
              row.scrollLeft = shift;
              const a = b.getBoundingClientRect(), x = (Math.max(a.left, r.left) + Math.min(a.right, right)) / 2, y = (a.top + a.bottom) / 2;
              if (a.right <= right + 2 || !b.contains(document.elementFromPoint(x, y))) { row.scrollLeft = 0; continue; }
              return { index: i, x, y, label: b.textContent.trim(), before: row.scrollLeft, beforeY: scrollY };
            }
            return null;
          }, {selector,state});
          if (!target) throw new Error("No partially clipped selectable control found");
          await page.locator(selector).first().screenshot({ path: path.join(out, prefix + "-before.png") });
          if (device.touch) await page.touchscreen.tap(target.x, target.y);
          else await page.mouse.click(target.x, target.y);
          await page.waitForFunction(({selector,state,index}) => {
            const row = document.querySelector(selector), b = row.querySelectorAll("button")[index];
            const r = row.getBoundingClientRect(), a = b.getBoundingClientRect(), css = getComputedStyle(row);
            const end = parseFloat(css.scrollPaddingRight) || 0, start = parseFloat(css.scrollPaddingLeft) || 0;
            const factor = Math.min(1, Math.max(0, row.clientWidth - a.width) / Math.max(1, start + end));
            return b.getAttribute(state) === "true" && a.left >= r.left + row.clientLeft - 2 && a.right <= r.left + row.clientLeft + row.clientWidth - end * factor + 2;
          }, {selector,state,index:target.index}, { timeout: 5000 });
          await page.locator(selector).first().screenshot({ path: path.join(out, prefix + "-after.png") });
          record.label = target.label;
          record.before = target.before;
          record.after = await page.locator(selector).first().evaluate(el => el.scrollLeft);
          if (route === "/fix-ai-slop-ui/") {
            const tabs = page.locator(selector).getByRole("tab");
            await page.locator(selector).locator('[aria-selected="true"]').focus();
            await page.keyboard.press("End");
            await page.waitForFunction(sel => document.querySelector(sel).lastElementChild.getAttribute("aria-selected")==="true", selector);
            if (await tabs.last().getAttribute("tabindex") !== "0") throw Error("Last comparison tab not keyboard active");
            await page.keyboard.press("Home");
            await page.waitForFunction(sel => document.querySelector(sel).firstElementChild.getAttribute("aria-selected")==="true", selector);
            if (await tabs.first().getAttribute("tabindex") !== "0") throw Error("First comparison tab not keyboard active");
            record.keyboardPassed = true;
          }
          if (route === "/work/") {
            const tabs = page.locator(selector).getByRole("tab");
            await page.locator(selector).locator('[aria-selected="true"]').focus();
            await page.keyboard.press("End");
            await page.waitForFunction(sel => document.querySelector(sel).lastElementChild.getAttribute("aria-selected")==="true", selector);
            await page.keyboard.press("Home");
            await page.waitForFunction(sel => document.querySelector(sel).firstElementChild.getAttribute("aria-selected")==="true", selector);
            await page.locator('.wf2-seg[aria-label="Device"] button').first().click();
            if (!await page.locator(selector+' button:has(.is-0)').count()) await page.locator('.wf2-seg[aria-label="Look"] button').last().click();
            const emptyTab = page.locator(selector+' button:has(.is-0)').last();
            await emptyTab.click();
            await page.getByText("No projects match these filters.",{exact:true}).waitFor();
            await page.getByRole("button",{name:"Clear filters",exact:true}).click();
            await page.waitForFunction(sel => document.querySelector(sel).firstElementChild.getAttribute("aria-selected")==="true",selector);
            if (await page.locator('.wf2-seg button[aria-pressed="true"]').count()) throw Error("Clear filters did not reset device and look");
            if (await page.getByText("No projects match these filters.",{exact:true}).count()) throw Error("Empty state remained after clearing filters");
            await page.locator(".work-card").first().waitFor({state:"visible"});
            record.filterRecoveryPassed = true;
          }
          record.passed = true;
        } catch (e) {
          record.passed = false;
          record.error = String(e.message);
          await page.screenshot({ path: path.join(out, prefix + "-failure.png") }).catch(() => {});
        } finally { results.push(record); await page.close(); }
      }
      await context.close();
    }
  } finally { await browser.close(); }
  await fs.writeFile(path.join(out, "report.json"), JSON.stringify(results, null, 2));
  console.log(JSON.stringify(results, null, 2));
  if (results.some(r => !r.passed)) process.exitCode = 1;
})().catch(e => { console.error(e); process.exitCode = 1; });
