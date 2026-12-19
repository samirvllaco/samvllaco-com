import ConversionEvents from "../components/ConversionEvents";
import LazyExtras from "../components/LazyExtras";
import "./globals.css";
import "./bento-chrome.css";
import Header from "../components/Header";
import Footer from "../components/Footer";
import BookBand from "../components/BookBand";
import LiquidMark from "../components/LiquidMark";
import { SITE } from "../lib/site";
import { share } from "../lib/seo";

export const metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: "Sam Vllaco: Product Designer for SaaS and AI Products",
    template: `%s | ${SITE.name}`,
  },
  description: SITE.description,
  alternates: { canonical: "/" },
  ...share({ title: "Sam Vllaco: App UI/UX Designer for SaaS and AI Products", description: SITE.description, url: SITE.url }),
  robots: { index: true, follow: true },
  verification: { google: "cTF2I8D5vrDc_uRlNMciCbaRGVuMYVJehzlbn4wBAqA", other: { "msvalidate.01": "248C11196A3C1BE249DB82263A6FCF0D" } },
  other: { "color-scheme": "dark light", "deployment-revision": process.env.CF_PAGES_COMMIT_SHA || process.env.GITHUB_SHA || "local" },
};

const personSchema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": `${SITE.url}/#person`,
      name: SITE.fullName,
      alternateName: [SITE.name, "Samir Vllaço"],
      url: SITE.url,
      givenName: "Samir",
      familyName: "Vllaco",
      jobTitle: "UI/UX and product designer",
      image: `${SITE.url}/og/default.jpg`,
      email: "mailto:sam@samvllaco.com",
      homeLocation: { "@type": "Place", name: "Tirana, Albania" },
      address: { "@type": "PostalAddress", addressLocality: "Tirana", addressCountry: "AL" },
      description: SITE.description,
      knowsAbout: ["Product design", "UI design", "UX design", "SaaS product design", "Dashboard design", "Mobile app design", "Design systems", "AI product UX", "Website design", "Figma", "AI-built app design", "Vibe-coded app design", "AI slop UI", "App UI/UX design", "Landing page design", "Accessibility", "HIPAA product design", "Payments UX", "Fintech UX design", "PCI card flows", "User testing", "Focus groups", "Design tokens", "UX writing", "Y Combinator startups"],
      sameAs: ["https://www.linkedin.com/in/samirvllaco/", SITE.links.x, SITE.links.medium, SITE.links.dribbble, "https://github.com/samirvllaco"],
    },
    {
      "@type": "ProfessionalService",
      "@id": `${SITE.url}/#service`,
      name: "Sam Vllaco, product design",
      url: SITE.url,
      image: `${SITE.url}/og/default.jpg`,
      description: "Product design for SaaS and AI teams: UI and UX for web and mobile apps, dashboards, design systems, websites and landing pages.",
      founder: { "@id": `${SITE.url}/#person` },
      email: "sam@samvllaco.com",
      address: { "@type": "PostalAddress", addressLocality: "Tirana", addressCountry: "AL" },
      areaServed: ["United States", "Europe", "Canada", "Australia", "United Arab Emirates"],
      sameAs: ["https://www.linkedin.com/in/samirvllaco/", SITE.links.x, SITE.links.medium, SITE.links.dribbble],
    },
    {
      "@type": "WebSite",
      "@id": `${SITE.url}/#website`,
      url: SITE.url,
      name: SITE.name,
      alternateName: "samvllaco.com",
      inLanguage: "en",
      publisher: { "@id": `${SITE.url}/#person` },
    },
  ],
};

// One theme only (owner, 22 Nov 2026): clears any theme saved by the old switch.
const THEME_BOOT = `document.documentElement.classList.add("js");try{localStorage.removeItem("sv:theme");sessionStorage.removeItem("sv:theme")}catch(e){}`;
// Stop motion (owner pick of the CX audit, 9 Dec 2026): a visitor who chose it gets `data-motion="off"` (CSS motion stops) and every
// reduced-motion check in the page's scripts answers "reduce", before anything else runs.
const MOTION_BOOT = `(function(){try{if(localStorage.getItem("sv:motion")==="off"){document.documentElement.setAttribute("data-motion","off");var m=window.matchMedia;window.matchMedia=function(q){var r=m.call(window,q),s=String(q);if(/prefers-reduced-motion/.test(s)){var on=/motion: ?reduce/.test(s);return{matches:on,media:s,onchange:null,addListener:function(){},removeListener:function(){},addEventListener:function(){},removeEventListener:function(){},dispatchEvent:function(){return false}}}return r}}}catch(e){}})();`;
// First homepage visit: reuse the header's Sam. chrome signature, then the existing
// ten-column upward reveal. CSS starts immediately; GSAP owns the exit when available.
const INTRO_BOOT = `(function(){
var h=document.documentElement;
try{var n=navigator.connection;if(location.pathname!=="/"||location.hash||n&&(n.saveData||/^(slow-2g|2g|3g)$/.test(n.effectiveType))||sessionStorage.getItem("sv:intro")||matchMedia("(prefers-reduced-motion: reduce)").matches){h.classList.add("no-intro");return}sessionStorage.setItem("sv:intro","1")}catch(e){h.classList.add("no-intro");return}
try{var lm=document.createElement("link");lm.rel="modulepreload";lm.href="/vendor/liquidmetal-4.js";document.head.appendChild(lm);
if(matchMedia("(prefers-reduced-motion: no-preference)").matches){import("/vendor/liquidmetal-4.js").then(function(m){m.mountIntro({repetition:1.6,softness:.5,shiftRed:.28,shiftBlue:-.28,distortion:.08,contour:.4,angle:0})}).catch(function(){})}}catch(e){}
h.classList.add("intro-brand");
var done=false,tl=null,timer=0,hard=0;
function off(){if(done)return;done=true;clearTimeout(timer);clearTimeout(hard);window.removeEventListener("keydown",skip);window.removeEventListener("pointerdown",skip);h.classList.add("no-intro")}
function skip(){if(tl)tl.kill();off()}
window.addEventListener("keydown",skip,{once:true});window.addEventListener("pointerdown",skip,{once:true});
function exit(){if(done)return;var g=window.gsap,cols=document.querySelectorAll(".intro-col");if(g&&cols.length){h.classList.add("intro-gs");tl=g.timeline({onComplete:off});tl.to(".intro-lqm",{opacity:0,duration:.2,ease:"power1.out"},0).to(cols,{yPercent:-100,duration:.6,ease:"expo.inOut",stagger:.035},.06)}else{h.classList.add("intro-css","intro-out");timer=setTimeout(off,1000)}}
if(matchMedia("(min-width: 768px) and (pointer: fine)").matches&&!window.gsap&&!window.__svGsapLoad){window.__svGsapLoad=new Promise(function(resolve){var s=document.createElement("script");s.src="/vendor/gsap-3.15.1.min.js";s.async=true;s.onload=function(){resolve(window.gsap||null)};s.onerror=function(){resolve(null)};document.head.appendChild(s)})}
timer=setTimeout(exit,1400);hard=setTimeout(skip,2600)
})();`;

// Opt-in owner review mode: normal visits never poll or reload. The public
// HTML revision, not a GitHub commit or a preview deployment, is the source of truth.
const LIVE_REVIEW_BOOT = `(function(){
  if(window.__svReviewBoot)return;
  window.__svReviewBoot=true;
  var mode=new URLSearchParams(location.search).get("live");
  var enabled=mode==="1";
  try{
    if(mode==="0"){sessionStorage.removeItem("sv:live-review");return}
    if(enabled)sessionStorage.setItem("sv:live-review","1");
    else enabled=sessionStorage.getItem("sv:live-review")==="1";
  }catch(e){}
  if(!enabled)return;
  var busy=false,lastAttempt=0;
  function revision(doc){return doc.querySelector('meta[name="deployment-revision"]')?.content||""}
  function editing(){
    var active=document.activeElement;
    return !!(active&&active.matches('input,textarea,select,[contenteditable]:not([contenteditable="false"])'))||
      Array.from(document.querySelectorAll('[aria-modal="true"]')).some(function(el){return el.getClientRects().length>0});
  }
  async function check(){
    if(busy||document.hidden||editing()||Date.now()-lastAttempt<30000)return;
    var current=revision(document);
    if(!/^[a-f0-9]{40}$/.test(current))return;
    busy=true;
    try{
      var res=await fetch(location.pathname,{cache:"no-store",credentials:"same-origin",signal:AbortSignal.timeout(10000)});
      if(!res.ok)return;
      var next=revision(new DOMParser().parseFromString(await res.text(),"text/html"));
      if(!/^[a-f0-9]{40}$/.test(next)||next===current||document.hidden||editing())return;
      var key="sv:live-review-attempt:"+next;
      try{if(Date.now()-Number(sessionStorage.getItem(key)||0)<30000)return;sessionStorage.setItem(key,String(Date.now()))}catch(e){}
      lastAttempt=Date.now();
      location.reload();
    }catch(e){}finally{busy=false}
  }
  function start(){check();setInterval(check,12000);document.addEventListener("visibilitychange",check);window.addEventListener("focus",check)}
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start,{once:true});else start();
})();`;

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOT + MOTION_BOOT + INTRO_BOOT + LIVE_REVIEW_BOOT }} />
        <div className="intro" aria-hidden="true">
          {Array.from({ length: 10 }, (_, i) => <i key={i} className="intro-col" style={{ "--c": i }} />)}
          {/* Liquid metal on the first-visit mark (owner, 18 Dec 2026). The inner markup is handed over as raw HTML
              so React never reconciles it: the boot script adds a canvas and hides the text about a second before
              hydration, and React 19 treats pre-hydration changes to its own DOM as a mismatch and throws away the
              subtree (error #418), which deleted the canvas on production. Everything the boot touches lives inside
              .lqm-in, and the live text stays here for anyone without WebGL. */}
          <span
            className="lqm intro-lqm"
            dangerouslySetInnerHTML={{
              __html: '<span class="lqm-in"><span class="lqm-t"><span class="intro-logo">Sam</span></span></span>',
            }}
          />
        </div>
        <a className="skip" href="#main">Skip to content</a>
        <Header />
        <main id="main">{children}</main>
        <BookBand />
        <Footer />
        {/* Decorative viewport edges, below floating and sticky controls. */}
        <div className="edge-blur" aria-hidden="true"><i /><i /></div>
        <div className="edge-blur edge-top" aria-hidden="true"><i /><i /></div>
        <LazyExtras />
        <ConversionEvents />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema) }} />
      </body>
    </html>
  );
}
