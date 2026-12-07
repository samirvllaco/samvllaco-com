// Browser integration tests with deterministic local API and calendar responses.
// Never send an actual inquiry, payment, booking, email or analytics event.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const origin = new URL(process.env.UX_ORIGIN || "http://localhost:4173").origin;
(async () => {
  const browser = await chromium.launch({ headless: true });
  try {
    for (const width of [390, 1440]) {
      const ctx = await browser.newContext({viewport: { width, height: 900 }, reducedMotion: "reduce"});
      try {
        let mode = "error";
        const submissions = [], events = [];
        await ctx.route("**/*", async route => {
          const req = route.request(), u = new URL(req.url());
          if (u.origin === origin) {
            if (u.pathname === "/api/message" || u.pathname === "/api/audit") {
              if (req.method() !== "POST") return route.fulfill({status:405,body:""});
              submissions.push({path:u.pathname, body:req.postDataJSON()});
              return route.fulfill({status:mode === "ok" ? 200 : 400, contentType:"application/json",body:JSON.stringify(mode === "ok" ? {ok:true} : {error:"email"})});
            }
            if (u.pathname === "/api/slop-score/event") {
              events.push(req.postDataJSON()); return route.fulfill({status:200,contentType:"application/json",body:'{"ok":true}'});
            }
            if (u.pathname.startsWith("/api/")) return route.fulfill({status:503,contentType:"application/json",body:'{"error":"mock"}'});
            return route.continue();
          }
          if (u.origin === "https://cal.com" && req.resourceType() === "document") {
            return route.fulfill({status:200,contentType:"text/html",body:'<!doctype html><title>Mock booking calendar</title><button id="complete">Complete mock booking</button><script>const send=(type,data)=>parent.postMessage({originator:"CAL",type,data},"*");send("__dimensionChanged",{iframeHeight:640});document.querySelector("button").onclick=()=>{send("bookingSuccessfulV2",{email:"private@example.invalid"});send("bookingSuccessful",{email:"private@example.invalid"});};</script>'});
          }
          return route.abort();
        });
        const page = await ctx.newPage();
        const wait = async (fn, label) => { for (let i=0;i<100;i++) { if (fn()) return; await new Promise(r=>setTimeout(r,100)); } throw Error(label); };
        const checkForm = async (url, endpoint, fields, success, offer) => {
          mode = "error";
          await page.goto(origin + url, {waitUntil:"domcontentloaded"});
          const form = page.locator("main form.fa-form").first();
          await form.waitFor({state:"visible"});
          await form.locator('[name="email"]').fill("qa@example.invalid");
          for (const [name,value] of Object.entries(fields)) await form.locator('[name="'+name+'"]').fill(value);
          const n = submissions.length;
          await form.locator('button[type="submit"]').click();
          await form.locator('[role="alert"]').filter({hasText:"Email needs an @"}).waitFor({state:"visible"});
          assert.equal(submissions.length,n+1);
          assert.equal(submissions[n].path,endpoint);
          assert.equal(await form.locator('[name="email"]').getAttribute("aria-invalid"),"true");
          assert.equal(await form.locator('[name="email"]').inputValue(),"qa@example.invalid");
          const before = events.filter(e=>e.type===success).length;
          mode = "ok";
          await form.locator('button[type="submit"]').click();
          await page.locator("main .fa-done").first().waitFor({state:"visible"});
          await wait(()=>events.filter(e=>e.type===success).length===before+1,"missing success event");
          assert.equal(submissions.length,n+2);
          if (offer) assert.match(submissions[n+1].body.message,/^Interested in: Trial week/);
        };
        await checkForm("/free-audit/","/api/audit",{url:"https://example.invalid"},"free_review_requested",false);
        await checkForm("/book/?offer=trial","/api/message",{message:"Test request, intercepted by QA only."},"contact_submitted",true);
        // A visitor from a case study may choose the calendar without losing their offer.
        await page.goto(origin+"/book/?offer=project&contact=call",{waitUntil:"domcontentloaded"});
        await page.locator('.cs[data-intent-ready] #cs-tab-call[aria-selected="true"]').waitFor({state:"visible"});
        await page.locator('#cs-tab-message').click();
        await page.locator('#cs-panel-message .fa-form').waitFor({state:"visible"});
        await page.locator('[data-contact-offer]').getByText("Fixed-scope project",{exact:true}).waitFor({state:"visible"});
        assert.equal(await page.locator('#cs-panel-message .contact-options').evaluate(el=>el.open),false,"Optional questions should not expand before a visitor asks");
        const draft = page.locator('#cs-panel-message textarea[name="message"]');
        await draft.fill("Draft retained when switching contact methods.");
        await page.locator('#cs-tab-message').focus();
        await page.keyboard.press("Home");
        await page.locator('#cs-tab-call[aria-selected="true"]').waitFor({state:"visible"});
        assert.equal(await page.locator('#cs-tab-call').evaluate(el=>el===document.activeElement),true,"Home should focus the first contact tab");
        await page.keyboard.press("End");
        await page.locator('#cs-tab-message[aria-selected="true"]').waitFor({state:"visible"});
        assert.equal(await draft.inputValue(),"Draft retained when switching contact methods.","Switching tabs should retain the message draft");
        await page.keyboard.press("ArrowLeft");
        await page.locator('#cs-tab-call[aria-selected="true"]').waitFor({state:"visible"});
        await page.keyboard.press("ArrowRight");
        await page.locator('#cs-tab-message[aria-selected="true"]').waitFor({state:"visible"});
        await page.goto(origin+"/book/",{waitUntil:"domcontentloaded"});
        const frame=page.frameLocator(".book-split iframe").first();
        const button=frame.locator("#complete");
        await button.waitFor({state:"visible"});
        const before=events.filter(e=>e.type==="booking_submitted").length;
        await button.click();
        await wait(()=>events.filter(e=>e.type==="booking_submitted").length===before+1,"missing booking success");
        await page.waitForTimeout(300);
        assert.equal(events.filter(e=>e.type==="booking_submitted").length,before+1,"duplicate booking event");
        for (const event of events) {
          const allowed = event.type === "site_page_viewed" ? ["type","path","ref"] : ["type","path"];
          assert.ok(Object.keys(event).every(k => allowed.includes(k)), "analytics leaked extra fields");
          assert.equal(typeof event.type, "string");
          assert.match(event.path, /^\/(?:free-audit|book)\/?$/, "unexpected page path or private URL data");
          assert.ok(!/[?#@]/.test(event.path), "analytics path contains private URL data");
          if ("ref" in event) assert.match(event.ref, /^(?:[a-z0-9.-]+)?$/i, "referrer must be a bare host");
          assert.ok(!JSON.stringify(event).includes("example.invalid"), "analytics leaked form or booking data");
        }
        console.log("Passed inquiry error/retry/success, context preservation, booking deduplication and event privacy at "+width+"px");
      } finally { await ctx.close(); }
    }

    // The verification service and scan endpoint are simulated only on this local export.
    const scanContext = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce" });
    try {
      const sent = [];
      await scanContext.route("**/turnstile/v0/api.js?render=explicit", route => route.fulfill({
        contentType: "application/javascript",
        body: `window.turnstile = {
          render(host, options) { window.mockVerification = options; return "qa-widget"; },
          reset() { window.mockVerification?.callback("retry-token"); },
          remove() {},
        };`,
      }));
      await scanContext.route(`${origin}/api/slop-score/**`, (route) => {
        if (route.request().url().endsWith("/status")) {
          return route.fulfill({ json: { ready: true, siteKey: "local-browser-test" } });
        }
        if (route.request().url().endsWith("/scan")) {
          sent.push(route.request().postDataJSON());
          return route.fulfill({ json: { id: "browser-test" } });
        }
        return route.fulfill({ json: { ok: true } });
      });
      const page = await scanContext.newPage();
      await page.goto(origin + "/slop-score/");
      await page.waitForFunction(() => Boolean(window.mockVerification));
      const input = page.getByRole("textbox", { name: "Your website" });
      const scan = page.getByRole("button", { name: "Check my site" });
      await input.fill("example.invalid");
      assert.equal(await scan.isEnabled(), false);
      assert.equal(sent.length, 0);
      await page.evaluate(() => window.mockVerification["expired-callback"]());
      await page.getByRole("button", { name: "Retry verification" }).click();
      assert.equal(await input.inputValue(), "example.invalid");
      await scan.click();
      await page.waitForURL("**/slop-score/r/browser-test");
      assert.deepEqual(sent, [{ url: "example.invalid", token: "retry-token", stream: true }]);
      console.log("Passed scanner readiness, expiry recovery, URL retention and single submission at 390px");
      await page.setViewportSize({ width: 320, height: 780 });
      for (const [path, label] of [["/tools/design-md-generator/", "Accent color"], ["/tools/contrast-checker/", "Text color"]]) {
        await page.goto(origin + path);
        assert.ok(await page.getByRole("textbox", { name: label, exact: true }).isVisible());
        const fields = await page.locator(".cc-ins").evaluate((el) => ({ width: el.clientWidth, scrollWidth: el.scrollWidth }));
        assert.ok(fields.scrollWidth <= fields.width + 1, `Color inputs overflow at 320px on ${path}`);
      }
      console.log("Passed named color inputs and internal reflow at 320px");
    } finally {
      await scanContext.close();
    }
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
