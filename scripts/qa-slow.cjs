// Cold-load mobile pages under a real Chromium network/CPU throttle.
// No live booking, form submission or payment. Third-party network failures
// are reported separately from site-owned errors.
const { chromium } = require("playwright");
const fs = require("node:fs/promises");
const path = require("node:path");
const origin = process.env.UX_ORIGIN || "http://localhost:4173";
const out = path.join("artifacts","technical","slow");
const routes = ["/","/services/","/work/","/work/marketing-dashboard/","/book/"];
(async()=>{
  await fs.mkdir(out,{recursive:true});
  const browser=await chromium.launch({headless:true});
  const report=[];
  try {
    for(const route of routes){
      const context=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true,reducedMotion:"reduce",serviceWorkers:"block"});
      const page=await context.newPage();
      const cdp=await context.newCDPSession(page);
      await cdp.send("Network.enable");
      await cdp.send("Network.setCacheDisabled",{cacheDisabled:true});
      await cdp.send("Network.emulateNetworkConditions",{offline:false,latency:400,downloadThroughput:50*1024,uploadThroughput:50*1024,connectionType:"cellular3g"});
      await cdp.send("Emulation.setCPUThrottlingRate",{rate:4});
      await page.addInitScript(()=>{
        window.__qa={cls:0,lcp:null,longTasks:0};
        try{new PerformanceObserver(list=>{for(const e of list.getEntries())if(!e.hadRecentInput)window.__qa.cls+=e.value;}).observe({type:"layout-shift",buffered:true});}catch{}
        try{new PerformanceObserver(list=>{for(const e of list.getEntries())window.__qa.lcp=e.startTime;}).observe({type:"largest-contentful-paint",buffered:true});}catch{}
        try{new PerformanceObserver(list=>{for(const e of list.getEntries())window.__qa.longTasks+=Math.max(0,e.duration-50);}).observe({type:"longtask",buffered:true});}catch{}
      });
      const failures=[], thirdParty=[], errors=[], videoRequests=[];
      const own=u=>new URL(u).origin===new URL(origin).origin;
      page.on("pageerror",e=>errors.push(e.message));
      page.on("request",r=>{if(own(r.url())&&/\.(?:mp4|webm)(?:\?|$)/i.test(r.url()))videoRequests.push(r.url());});
      page.on("response",r=>{if(r.status()>=400){const x={url:r.url(),status:r.status()};(own(r.url())&&!new URL(r.url()).pathname.startsWith("/api/")?failures:thirdParty).push(x);}});
      page.on("requestfailed",r=>{const reason=r.failure()?.errorText;if(reason==="net::ERR_ABORTED")return;const x={url:r.url(),reason};(own(r.url())&&!new URL(r.url()).pathname.startsWith("/api/")?failures:thirdParty).push(x);});
      const item={route,failures,thirdParty,errors};
      const name=route.replace(/[^a-z0-9]+/gi,"-").replace(/^-|-$/g,"")||"home";
      try{
        const res=await page.goto(origin+route,{waitUntil:"domcontentloaded",timeout:120000});
        item.status=res?.status();
        await page.locator("main h1").first().waitFor({state:"visible",timeout:30000});
        await page.waitForTimeout(3500);
        item.metrics=await page.evaluate(()=>{
          const nav=performance.getEntriesByType("navigation")[0];
          const h=document.querySelector("main h1"),b=h?.getBoundingClientRect(),cs=h?getComputedStyle(h):null;
          return {...window.__qa,fcp:performance.getEntriesByName("first-contentful-paint")[0]?.startTime??null,domContentLoaded:nav?.domContentLoadedEventEnd,transferBytes:performance.getEntriesByType("resource").reduce((n,r)=>n+(r.transferSize||0),nav?.transferSize||0),viewport:document.documentElement.clientWidth,scrollWidth:document.documentElement.scrollWidth,heading:h?.textContent.trim(),headingVisible:!!b&&b.width>0&&b.height>0&&cs.visibility==="visible",connection:navigator.connection?.effectiveType??null};
        });
        item.videoRequests=videoRequests;
        await page.screenshot({path:path.join(out,name+".png"),timeout:30000});
        item.passed=item.status===200&&item.metrics.headingVisible&&item.metrics.scrollWidth<=item.metrics.viewport+2&&item.metrics.cls<=0.1&&!errors.length&&!failures.length&&(!route.startsWith("/work/marketing-dashboard/")||videoRequests.length===0);
      }catch(e){item.passed=false;item.error=e.message;}
      finally{report.push(item);await context.close();}
    }
  }finally{await browser.close();}
  await fs.writeFile(path.join(out,"report.json"),JSON.stringify(report,null,2));
  console.log(JSON.stringify(report,null,2));
  if(report.some(r=>!r.passed))process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1;});
