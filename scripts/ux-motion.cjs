// Focused visual and animation regression in Chromium and WebKit.
// The scroll samples are diagnostic; CI timing is not a physical Safari benchmark.
const { chromium, webkit } = require("playwright");
const fs = require("node:fs/promises");
const assert = require("node:assert/strict");
const path = require("node:path");
const origin = process.env.UX_ORIGIN || "http://localhost:4173";
const out = path.join(process.env.UX_OUT || "artifacts/ux", "motion");
const widths = [320, 390, 768, 1024, 1440, 1920, 2560];
const report = [];
const problems = [];
async function capture(page, file) { await page.screenshot({ path: path.join(out, file), animations: "allow" }); }
async function prepare(browser, width, motion) {
  const context = await browser.newContext({viewport: {width,height:width <= 390 ? 844 : 960}, reducedMotion: motion, hasTouch: width <= 390});
  const page = await context.newPage();
  if (width <= 767) {
    await page.route("**/api/ask/status", route => route.fulfill({json:{ready:true,siteKey:null}}));
    await page.addInitScript(() => { try { sessionStorage.setItem("ask:sid","qa-mobile"); } catch {} });
  }
  await page.addInitScript(() => { try { sessionStorage.setItem("sv:intro","1"); } catch {} });
  await page.goto(origin + "/", {waitUntil:"domcontentloaded"});
  await page.locator("main").waitFor();
  await page.evaluate(() => document.fonts.ready);
  return {context,page};
}
async function checkTimezone(page) {
  const card = page.locator(".review-timezone");
  assert.equal(await card.count(),1,"Expected one shared timezone card");
  await card.scrollIntoViewIfNeeded();
  await page.waitForFunction(() => [...document.querySelectorAll(".review-timezone .ts-t")].length === 4 && [...document.querySelectorAll(".review-timezone .ts-t")].every(el=>el.textContent.trim()));
  assert.deepEqual(await card.locator(".ts-n").allTextContents(),["Prizren","New York","San Francisco","Your time"]);
  const fit = await card.evaluate(el => {
    const outer = el.getBoundingClientRect();
    return [...el.querySelectorAll(".ts-row")].every(row=>{
      const [name,bar,time] = [...row.children].map(x=>x.getBoundingClientRect());
      return name.left >= outer.left && name.right <= bar.left + 1 && bar.right <= time.left + 1 && time.right <= outer.right + 1;
    });
  });
  assert(fit,"Timezone card rows must fit without overlapping");
}
// Check every interactive state, including intentional absolute chart annotations
// which the general adjacent-text audit cannot see.
async function checkFixesGeometry(page, name, width) {
  const frame = page.locator(".fx-frame");
  const tabs = frame.getByRole("tab");
  await frame.scrollIntoViewIfNeeded();
  const states = [];
  for (let i=0;i<await tabs.count();i++) {
    await tabs.nth(i).click();
    await page.waitForFunction(k=>document.querySelector("#fx-tab-"+k)?.getAttribute("aria-selected")==="true",i);
    const result=await frame.evaluate(el=>{
      const panel=el.querySelector(".fx-out"), chart=panel.querySelector(".fx-chart");
      const tags=[...panel.querySelectorAll(".fx-methods .fx-how:not(.fx-ghost) button")];
      const box=e=>{const r=e.getBoundingClientRect();return {top:r.top,bottom:r.bottom,left:r.left,right:r.right,height:r.height,width:r.width};};
      const inside=(a,b)=>a.left>=b.left-1 && a.right<=b.right+1 && a.top>=b.top-1 && a.bottom<=b.bottom+1;
      const overlap=(a,b)=>Math.min(a.right,b.right)-Math.max(a.left,b.left)>1 && Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1;
      const p=box(panel), g=box(chart), copy=box(panel.querySelector(".fx-ocopy")), methods=box(panel.querySelector(".fx-methods"));
      const t=tags.map(box), marks=[...chart.querySelectorAll(".fx-mark,.fx-pt,.fx-sc-m,.fx-sc-l")].map(box);
      return {panel:p,chart:g,copy,methods,tags:t,marks,
        gap:g.top-methods.bottom,
        fits:inside(g,p)&&inside(copy,p)&&inside(methods,p)&&t.every(r=>inside(r,p))&&marks.every(r=>inside(r,g)),
        collisions:t.some((r,k)=>overlap(r,g)||overlap(r,copy)||t.slice(k+1).some(q=>overlap(r,q)))||marks.some((r,k)=>marks.slice(k+1).some(q=>overlap(r,q))),
        overflow:document.documentElement.scrollWidth-document.documentElement.clientWidth,
        frameHeight:el.getBoundingClientRect().height};
    });
    assert(result.fits && !result.collisions && result.gap>=15 && result.overflow<=2,"Outcome layout collision at "+width+"px, tab "+i+": "+JSON.stringify(result));
    states.push(result.frameHeight);
    if(i===1) await frame.screenshot({path:path.join(out,name+"-"+width+"-retention.png"),animations:"disabled"});
  }
  assert(Math.max(...states)-Math.min(...states)<=2,"Outcome panel changes height when switching tabs: "+JSON.stringify(states));
  await tabs.first().focus();
  await page.keyboard.press("End");
  assert.equal(await tabs.last().getAttribute("aria-selected"),"true","Problem tabs must support End");
  await page.keyboard.press("Home");
  assert.equal(await tabs.first().getAttribute("aria-selected"),"true","Problem tabs must support Home");
}
// Measure shared spacing tokens and the actual four edges, not just source declarations.
async function checkSharedSpacing(page, width) {
  const info = await page.evaluate(() => {
    const root = getComputedStyle(document.documentElement);
    const home = getComputedStyle(document.querySelector(".home-rhythm"));
    const bento = document.querySelector(".bx2");
    const card = bento.querySelector(".bx2-a");
    const padding = el => {
      const s = getComputedStyle(el);
      return ["paddingTop","paddingRight","paddingBottom","paddingLeft"].map(k => parseFloat(s[k]));
    };
    const token = (s, k) => parseFloat(s.getPropertyValue(k));
    return {
      intro: token(root, "--gap-intro"), grid: token(root, "--gap-grid"),
      cardPad: token(root, "--card-pad"), action: token(root, "--gap-action"),
      homePad: token(home, "--home-card-pad"), bentoPad: token(getComputedStyle(bento), "--bento-pad"),
      promise: padding(card),
      instrument: [...bento.querySelectorAll(".bx2-half")].map(padding)
    };
  });
  const expected = width <= 767 ? 16 : 24;
  assert(info.intro === 8 && info.grid === 16 && info.action === 24, "Shared spacing tokens drifted: " + JSON.stringify(info));
  assert(info.cardPad === expected && info.homePad === expected && info.bentoPad === expected, "Card padding tokens disagree at " + width + ": " + JSON.stringify(info));
  if(width <= 1099) {
    assert(info.promise.every(p => Math.abs(p-expected)<.1), "Unequal promise card padding at " + width + ": " + JSON.stringify(info));
    assert(info.instrument.every(p => p.every(v => Math.abs(v-expected)<.1)), "Unequal instrument card padding at " + width + ": " + JSON.stringify(info));
  }
}
async function checkMobileBento(page, width) {
  if (width > 1099) {
    const optical = await page.locator(".bx2-grid").evaluate(grid => {
      const rect = selector => grid.querySelector(selector).getBoundingClientRect();
      const design = rect(".dp2-card"), comparison = rect(".bx2-compare .cmp");
      const designCell = rect(".bx2-x"), compareCell = rect(".bx2-y");
      const socket = rect(".bs-socket");
      const center = r => r.top + r.height / 2;
      const middle = r => r.left + r.width / 2;
      return {
        visualHeightDelta: Math.abs(design.height - comparison.height),
        visualCenterDelta: Math.abs(center(design) - center(comparison)),
        designCenterDelta: Math.abs(middle(design) - middle(designCell)),
        comparisonCenterDelta: Math.abs(middle(comparison) - middle(compareCell)),
        rowHeightDelta: Math.abs(designCell.height - compareCell.height),
        socketClearance: Math.min(design.top, comparison.top) - socket.bottom
      };
    });
    assert(optical.visualHeightDelta <= 56 && optical.visualCenterDelta <= 32 &&
      optical.designCenterDelta <= 2 && optical.comparisonCenterDelta <= 2 &&
      optical.rowHeightDelta <= 1 && optical.socketClearance >= 0,
      "Desktop bento optical alignment at " + width + ": " + JSON.stringify(optical));
    return;
  }
  const info = await page.locator(".bx2-grid").evaluate(grid => {
    const b = e => e.getBoundingClientRect();
    const inside = (a,z) => a.left >= z.left-1 && a.right <= z.right+1 && a.top >= z.top-1 && a.bottom <= z.bottom+1;
    const promise = grid.querySelector(".bx2-a"), socket = promise.querySelector(".bs-socket");
    const cells = [...grid.querySelectorAll(":scope > .bx2-c")];
    const compare=grid.querySelector(".bx2-compare"), preview=compare?.querySelector(".cmp");
    return {count:cells.length,compareFits:!!preview && inside(b(preview),b(compare)),socketInside:inside(b(socket),b(promise)),
      cardsFit:cells.every(cell => inside(b(cell),b(grid))),
      previewsFit:cells.filter(cell=>cell.matches(".bx2-half")).every(cell=>inside(b(cell.querySelector(".bx2-hd")),b(cell))&&inside(b(cell.querySelector(".dp2-card,.cmp")),b(cell))&&inside(b(cell.querySelector(".bx2-cap")),b(cell))),
      columns:getComputedStyle(grid).gridTemplateColumns.split(" ").length};
  });
  assert(info.count===7 && info.compareFits && info.socketInside && info.cardsFit && info.previewsFit && info.columns===(width<=719?1:2),"Mobile bento geometry "+width+": "+JSON.stringify(info));
}
async function checkMobileChat(page, name, width) {
  const sphere=page.getByRole("button",{name:"Ask Sam’s AI",exact:true});
  await sphere.scrollIntoViewIfNeeded();
  await page.locator(".ask-pill").waitFor({state:"visible"});
  await page.waitForFunction(()=>document.querySelector(".bx2.is-in"));
  await sphere.tap();
  const modal=page.locator("#ask-panel"), input=modal.locator("#ask-in"), close=modal.locator(".ask-x");
  await modal.waitFor({state:"visible"});
  await page.waitForFunction(()=>document.activeElement?.classList.contains("ask-x"));
  assert.equal(await modal.getAttribute("aria-modal"),"true");
  assert.equal(await input.evaluate(el=>el===document.activeElement),false,"Mobile chat opened keyboard");
  const full=await modal.evaluate(el=>{const r=el.getBoundingClientRect(),vv=window.visualViewport;return Math.abs(r.left)<2 && Math.abs(r.top-(vv?.offsetTop||0))<2 && Math.abs(r.width-innerWidth)<2 && Math.abs(r.height-(vv?.height||innerHeight))<2;});
  assert(full,"Chat must cover the full mobile visual viewport");
  assert.equal(await page.locator("main").evaluate(el=>el.inert),true,"Background must be inert");
  await capture(page,name+"-"+width+"-mobile-ai.png");
  await input.tap();
  assert.equal(await input.evaluate(el=>el===document.activeElement),true,"Tap must focus composer");
  await input.fill("Test draft");
  await close.tap();
  await modal.waitFor({state:"detached"});
  assert.equal(await page.locator("main").evaluate(el=>el.inert),false,"Closing must unlock background");
  await sphere.scrollIntoViewIfNeeded();
  await sphere.tap();
  await modal.waitFor({state:"visible"});
  assert.equal(await input.inputValue(),"Test draft","Closing chat should preserve draft");
  await close.tap();
  await modal.waitFor({state:"detached"});
}
async function geometry(page) {
  return await page.evaluate(() => {
    const viewport = document.documentElement.clientWidth;
    const controls = [...document.querySelectorAll(".head-row :is(.brand-me,.head-cta,.mm-btn)")].filter(el => el.getBoundingClientRect().width > 1 && getComputedStyle(el).visibility === "visible").map(el => {
      const r = el.getBoundingClientRect(); return {name:el.className,left:r.left,right:r.right,width:r.width,height:r.height};
    });
    const edge = [...document.querySelectorAll(".edge-blur")].map(el => ({name:el.className,pointerEvents:getComputedStyle(el).pointerEvents,opacity:getComputedStyle(el).opacity,zIndex:getComputedStyle(el).zIndex}));
    return {viewport,scrollWidth:document.documentElement.scrollWidth,controls,edge};
  });
}
(async () => {
  await fs.mkdir(out,{recursive:true});
  for (const [name,engine] of [["chromium",chromium],["webkit",webkit]]) {
    let browser;
    try {
      browser = await engine.launch({headless:true});
      for (const width of widths) {
        let context;
        try {
          const setup = await prepare(browser,width,"reduce"); context=setup.context; const {page}=setup;
          const before = await geometry(page);
          assert(before.scrollWidth <= before.viewport + 2,"Page horizontal overflow");
          assert(before.controls.every(c => c.left >= -1 && c.right <= before.viewport + 1),"Clipped header control: " + JSON.stringify(before.controls));
          assert(before.edge.every(e => e.pointerEvents === "none"),"Decorative edge intercepts pointer");
          await capture(page,name+"-"+width+"-top.png");
          await page.evaluate(() => window.scrollTo(0,400));
          await page.waitForTimeout(450);
          await capture(page,name+"-"+width+"-scrolled.png");
          const after=await geometry(page);
          assert(after.controls.every(c => c.left >= -1 && c.right <= after.viewport + 1),"Clipped scrolled header");
          if(width >= 1261) assert(after.edge.some(e => e.name.includes("edge-top") && Number(e.opacity)>0.95),"Top blur not visible after scrolling");
          await checkFixesGeometry(page,name,width);
          await checkMobileBento(page,width);
          await checkSharedSpacing(page,width);
          if (width <= 390) await checkMobileChat(page,name,width);
          if (width === 390 || width === 1440) {
            await checkTimezone(page);
            await capture(page,name+"-"+width+"-timezone-home.png");
          }
          if (width === 1440) {
            const reviews = page.locator(".review-carousel");
            await reviews.scrollIntoViewIfNeeded();
            const initial = await reviews.getAttribute("data-active");
            assert.equal(await reviews.getAttribute("data-running"),null,"Reduced motion must not rotate reviews");
            await reviews.getByRole("button",{name:"Next review"}).click();
            await page.waitForFunction(old=>document.querySelector(".review-carousel")?.getAttribute("data-active")!==old,initial);
            assert.equal(await reviews.locator(".review-slide[aria-hidden='false']").count(),1,"Exactly one review must be exposed");
            await reviews.getByRole("button",{name:"Previous review"}).click();
            await page.waitForFunction(old=>document.querySelector(".review-carousel")?.getAttribute("data-active")===old,initial);
            const gauge = page.getByRole("slider",{name:"Years in design"});
            await gauge.scrollIntoViewIfNeeded();
            await page.locator(".bg-gauge[data-gauge-ready]").waitFor({state:"visible"});
            await gauge.focus();
            await page.keyboard.press("Home");
            await page.waitForFunction(()=>{const el=document.querySelector(".bg-gauge");return el?.getAttribute("aria-valuenow")===el?.getAttribute("aria-valuemin");});
            assert.equal(await gauge.locator(".bg-year").textContent(),await gauge.getAttribute("aria-valuemin"),"Visible gauge year must follow keyboard input");
            await page.keyboard.press("End");
            await page.waitForFunction(()=>{const el=document.querySelector(".bg-gauge");return el?.getAttribute("aria-valuenow")===el?.getAttribute("aria-valuemax");});
            const sphere = page.getByRole("button",{name:"Ask Sam’s AI",exact:true});
            await sphere.scrollIntoViewIfNeeded();
            await page.waitForFunction(()=>document.querySelector(".bx2.is-in"));
            await page.evaluate(()=>window.addEventListener("ask:open",()=>{document.documentElement.dataset.qaBentoOpened="true";},{once:true}));
            await sphere.focus();
            await page.keyboard.press("Enter");
            await page.waitForFunction(()=>document.documentElement.dataset.qaBentoOpened==="true");
            const bentoCompare=page.locator(".bx2-compare").getByRole("slider",{name:"Compare before and after",exact:true});
            await bentoCompare.scrollIntoViewIfNeeded();
            await bentoCompare.focus();
            const focusedValue = await bentoCompare.getAttribute("aria-valuenow");
            await page.waitForTimeout(2100);
            assert.equal(await bentoCompare.getAttribute("aria-valuenow"),focusedValue,"Comparison hint moved a focused control");
            await page.keyboard.press("Home");
            await page.waitForFunction(()=>document.querySelector(".bx2-compare .cmp-knob")?.getAttribute("aria-valuenow")==="0");
            await page.keyboard.press("End");
            await page.waitForFunction(()=>document.querySelector(".bx2-compare .cmp-knob")?.getAttribute("aria-valuenow")==="100");
            assert.equal(await page.locator(".bx2-compare .cmp-img").count(),2,"Bento comparison must reuse both images");
            const endpoint=await bentoCompare.evaluate(async el=>{
              await new Promise(requestAnimationFrame);
              await Promise.all(el.getAnimations().map(a=>a.finished.catch(()=>{})));
              const r=el.getBoundingClientRect(), parent=el.closest(".cmp").getBoundingClientRect(), style=getComputedStyle(el);
              return {fits:r.left>=parent.left-1&&r.right<=parent.right+1,outline:parseFloat(style.outlineOffset)};
            });
            assert(endpoint.fits && endpoint.outline<0,"Slider endpoint focus ring must stay inside the image: "+JSON.stringify(endpoint));
            await page.goto(origin+"/work/room-editor/",{waitUntil:"domcontentloaded"});
            const comparison=page.getByRole("slider",{name:"Compare before and after",exact:true});
            await comparison.scrollIntoViewIfNeeded();
            await comparison.focus();
            await page.keyboard.press("ArrowRight");
            await page.waitForFunction(()=>document.querySelector(".cmp-knob")?.getAttribute("aria-valuenow")==="55");
            assert(new URL(page.url()).pathname==="/work/room-editor/","Comparison arrow key navigated away from case study");
            await page.keyboard.press("Home");
            await page.waitForFunction(()=>document.querySelector(".cmp-knob")?.getAttribute("aria-valuenow")==="0");
            await page.keyboard.press("End");
            await page.waitForFunction(()=>document.querySelector(".cmp-knob")?.getAttribute("aria-valuenow")==="100");
            assert.equal(await page.locator(".case-head .case-emblem").count(),0,"Removed decorative emblem returned");
            await capture(page,name+"-case-comparison.png");
          }
          if (width === 390 || width === 1440) {
            await page.goto(origin+"/about/",{waitUntil:"domcontentloaded"});
            await checkTimezone(page);
            await capture(page,name+"-"+width+"-timezone-about.png");
          }
          report.push({engine:name,width,before,after,passed:true});
        } catch (e) { problems.push({engine:name,width,check:"visual",error:e.message}); }
        finally { if(context) await context.close(); }
      }
      // Test both sides of the actual component breakpoints, not just device presets.
      let breakpointContext;
      try {
        const setup=await prepare(browser,560,"reduce"); breakpointContext=setup.context;
        for (const width of [360,414,560,561,719,720,767,768,1099,1100,1101,1280]) {
          await setup.page.setViewportSize({width,height:900});
          await checkFixesGeometry(setup.page,name,width);
          await checkMobileBento(setup.page,width);
          await checkSharedSpacing(setup.page,width);
        }
      } catch(e) { problems.push({engine:name,check:"responsive-breakpoint-overlap",error:e.message}); }
      finally { if(breakpointContext) await breakpointContext.close(); }
      // The work footer must cover the project wall during reveal and settle at the bottom.
      let footerContext;
      try {
        const setup=await prepare(browser,1440,"no-preference"); footerContext=setup.context; const page=setup.page;
        await page.goto(origin+"/work/",{waitUntil:"domcontentloaded"});
        const footer=page.locator(".site-footer > .wrap");
        await footer.waitFor();
        await page.evaluate(()=>{const el=document.querySelector(".site-footer > .wrap"); window.scrollTo(0,el.getBoundingClientRect().top+scrollY-innerHeight+120);});
        await page.waitForTimeout(600);
        const reveal=await footer.evaluate(el=>({display:getComputedStyle(el,"::after").display,background:getComputedStyle(el,"::after").backgroundColor,panel:getComputedStyle(el).backgroundColor}));
        assert.equal(reveal.panel,reveal.background,"Footer panel and full-bleed backing must use the same solid color");
        assert.equal(reveal.display,"block","Footer reveal background was disabled");
        assert(!["transparent","rgba(0, 0, 0, 0)"].includes(reveal.background),"Footer reveal must be opaque");
        await page.evaluate(()=>window.scrollTo(0,document.documentElement.scrollHeight));
        await page.waitForFunction(()=>document.querySelector(".to-top")?.classList.contains("is-on"));
        await page.waitForFunction(()=>!document.querySelector(".site-footer")?.classList.contains("fp-on"));
        // Measure the final resting position, not the first frame of the 250ms entrance.
        await page.locator(".to-top").evaluate(async el=>{await new Promise(requestAnimationFrame); await Promise.all(el.getAnimations().map(a=>a.finished.catch(()=>{})));});
        const inset=await page.locator(".to-top").evaluate(el=>{const r=el.getBoundingClientRect(); return {right:innerWidth-r.right,bottom:innerHeight-r.bottom};});
        assert(inset.right>=15 && inset.bottom>=15,"Back-to-top control clipped: "+JSON.stringify(inset));
        await capture(page,name+"-work-footer.png");
        await page.goto(origin+"/about/",{waitUntil:"domcontentloaded"});
        const chrome=await page.evaluate(()=>({markers:[...document.querySelectorAll(".ab .mk-o linearGradient")].length,story:document.querySelector(".ab-text")!==null}));
        assert(chrome.story,"About story missing");
        await page.waitForFunction(()=>document.querySelector(".ab .mk-o linearGradient"));
        await capture(page,name+"-about-chrome.png");
        report.push({engine:name,check:"footer-about-chrome",passed:true});
      } catch(e) { problems.push({engine:name,check:"footer-about-chrome",error:e.message}); }
      finally { if(footerContext) await footerContext.close(); }
      // Idle/hover/focus behavior of the chrome, without submitting any messages.
      let aiChromeContext;
      try {
        aiChromeContext=await browser.newContext({viewport:{width:1440,height:960},reducedMotion:"no-preference"});
        const page=await aiChromeContext.newPage();
        await page.route("**/api/ask/status",r=>r.fulfill({json:{ready:true,siteKey:null}}));
        await page.addInitScript(()=>{try{sessionStorage.setItem("sv:intro","1");sessionStorage.setItem("ask:peek","1");}catch{}});
        await page.goto(origin+"/about/",{waitUntil:"domcontentloaded"});
        // The production widget intentionally checks readiness only after scrolling 200px.
        await page.evaluate(()=>window.scrollTo(0,400));
        await page.waitForFunction(()=>scrollY>=200);
        const pill=page.locator(".ask-pill");
        await pill.waitFor({state:"visible"});
        await pill.click();
        const panel=page.locator("#ask-panel");
        await panel.waitFor({state:"visible"});
        await panel.locator(".ask-x").focus();
        await page.mouse.move(0,0);
        const states=()=>panel.evaluate(el=>({outer:getComputedStyle(el,"::before").animationPlayState,field:getComputedStyle(el.querySelector(".ask-form"),"::before").animationPlayState}));
        assert.deepEqual(await states(),{outer:"paused",field:"paused"});
        await panel.locator(".ask-head").hover();
        assert.deepEqual(await states(),{outer:"running",field:"paused"});
        await panel.locator("#ask-in").focus();
        await page.mouse.move(0,0);
        assert.deepEqual(await states(),{outer:"paused",field:"running"});
        await capture(page,name+"-ai-focused-chrome.png");
        await panel.locator(".ask-x").focus();
        assert.deepEqual(await states(),{outer:"paused",field:"paused"});
        await page.emulateMedia({reducedMotion:"reduce"});
        const reduced=await panel.evaluate(el=>[getComputedStyle(el,"::before").animationName,getComputedStyle(el.querySelector(".ask-form"),"::before").animationName]);
        assert.deepEqual(reduced,["none","none"]);
        report.push({engine:name,check:"ai-chrome-states",passed:true});
      } catch(e) { problems.push({engine:name,check:"ai-chrome-states",error:e.message}); }
      finally { if(aiChromeContext) await aiChromeContext.close(); }
      // First-visit intro: exercise the real loader, not the usual sessionStorage bypass.
      let introContext;
      try {
        introContext=await browser.newContext({viewport:{width:1440,height:960},reducedMotion:"no-preference"});
        const page=await introContext.newPage();
        await page.goto(origin+"/",{waitUntil:"domcontentloaded"});
        const info=await page.evaluate(()=>({
          started:document.documentElement.classList.contains("intro-brand"),
          columns:document.querySelectorAll(".intro-col").length,
          logo:document.querySelector(".intro-logo")?.textContent,
          old:document.querySelectorAll(".intro-photo,.intro-frame,.intro-pct").length,
          animation:getComputedStyle(document.querySelector(".intro-logo")).animationName
        }));
        assert(info.started && info.columns===10 && info.logo==="Sam" && info.old===0,"Wrong first-visit loader: "+JSON.stringify(info));
        assert.equal(info.animation,"brand-chrome-load","Loader must use the header logo keyframes");
        await page.waitForFunction(()=>document.documentElement.classList.contains("no-intro"),null,{timeout:5000});
        assert.equal(await page.locator(".intro").isVisible(),false,"Intro overlay must clear");
        await page.reload({waitUntil:"domcontentloaded"});
        assert.equal(await page.locator(".intro").isVisible(),false,"Intro must not replay in the same session");
      } catch(e) { problems.push({engine:name,check:"logo-intro",error:e.message}); }
      finally { if(introContext) await introContext.close(); }
      let context;
      try {
        const setup=await prepare(browser,1440,"no-preference"); context=setup.context; const {page}=setup;
        await page.mouse.move(1,1);
        const hero=page.locator(".hero-show");
        await hero.scrollIntoViewIfNeeded();
        await page.evaluate(() => document.documentElement.classList.add("is-live"));
        await page.waitForFunction(() => document.querySelector(".hero-show[data-live]:not([data-paused])"));
        const project=()=>page.locator(".hs-link").getAttribute("href");
        const count=await page.locator(".hs-meta-ghost").count();
        assert(count>1,"Portfolio needs multiple projects");
        const first=await project();
        // One complete cycle at the real speed. Accelerate only subsequent CSS cycles
        // to exercise every project and the wrap without making CI take minutes.
        await page.waitForFunction(old => document.querySelector(".hs-link")?.getAttribute("href")!==old,first,{timeout:12000});
        const observed=new Set([first,await project()]);
        for(let i=1;i<count;i++) {
          const previous=await project();
          await page.waitForFunction(() => document.querySelector(".hs-prog")?.getAnimations().some(a=>a.playState==="running"));
          await page.evaluate(() => { const a=document.querySelector(".hs-prog").getAnimations()[0]; if(a) a.playbackRate=24; });
          await page.waitForFunction(old => document.querySelector(".hs-link")?.getAttribute("href")!==old,previous,{timeout:8000});
          observed.add(await project());
        }
        assert.equal(await project(),first,"Showcase did not wrap to its start");
        assert.equal(observed.size,count,"Showcase omitted projects");
        await page.locator(".hs-canvas").hover();
        await page.waitForFunction(() => document.querySelector(".hero-show")?.hasAttribute("data-paused"));
        const held=await project();
        await page.waitForTimeout(700);
        assert.equal(await project(),held,"Hovered showcase advanced");
        await page.mouse.move(1,1);
        await page.waitForFunction(() => !document.querySelector(".hero-show")?.hasAttribute("data-paused"));
        await capture(page,name+"-hero-cycle.png");
        const reel=page.locator(".contact-showreel").first();
        if(await reel.count()) {
          await reel.scrollIntoViewIfNeeded();
          await page.mouse.move(1,1);
          await page.waitForFunction(() => document.querySelector(".contact-showreel[data-running]"));
          const initial=await reel.getAttribute("data-index");
          await page.waitForFunction(old => document.querySelector(".contact-showreel")?.getAttribute("data-index")!==old,initial,{timeout:8000});
          const pause=reel.getByRole("button",{name:"Pause project preview"});
          await pause.click();
          await page.waitForFunction(() => !document.querySelector(".contact-showreel")?.hasAttribute("data-running"));
          const current=await reel.getAttribute("data-index");
          await page.waitForTimeout(3100);
          assert.equal(await reel.getAttribute("data-index"),current,"Paused contact reel advanced");
          await capture(page,name+"-contact-paused.png");
        }
        const outcomes = page.locator(".fixes");
        await outcomes.scrollIntoViewIfNeeded();
        await outcomes.getByRole("tab").nth(1).click();
        await page.waitForFunction(()=>!document.querySelector(".fixes")?.hasAttribute("data-live"));
        await page.mouse.move(1,1);
        await page.waitForTimeout(7200);
        assert.equal(await outcomes.getByRole("tab").nth(1).getAttribute("aria-selected"),"true","Manual outcome selection must stay selected");
        await outcomes.getByRole("button",{name:"Resume rotation"}).click();
        await page.mouse.move(1,1);
        await page.waitForFunction(()=>document.querySelector(".fixes[data-live]"));
        await outcomes.getByRole("button",{name:"Pause rotation"}).click();
        await page.waitForFunction(()=>!document.querySelector(".fixes")?.hasAttribute("data-live"));
        const review = page.locator(".review-slide").filter({has:page.locator('[data-fill="90"]')});
        assert.equal(await review.count(),1,"The 4.9 review must render a 90% final star");
        report.push({engine:name,check:"motion",projects:count,visited:observed.size,passed:true});
      } catch(e) { problems.push({engine:name,check:"motion",error:e.message}); }
      finally {if(context) await context.close();}
    } catch(e) { problems.push({engine:name,error:e.message}); }
    finally {if(browser) await browser.close();}
  }
  await fs.writeFile(path.join(out,"report.json"),JSON.stringify({report,problems},null,2));
  console.log(JSON.stringify({report,problems},null,2));
  if(problems.length) process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1;});
