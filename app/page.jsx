import CopyEmailInline from "../components/HirePanelCopy";
import HomeChoreo from "../components/HomeChoreo";
import { WORK } from "../lib/work";
import SkyPhoto from "../components/SkyPhoto";
import fs from "fs";
import path from "path";
import Bento from "../components/Bento";
import Testimonials from "../components/Testimonials";
import { LIVE as SHOW_TESTIMONIALS } from "../lib/testimonials";
import Faq from "../components/Faq";
import { FAQ } from "../lib/faq";
import { SITE, ARTICLES } from "../lib/site";
import CallIcon from "../components/CallIcon";
import { STATS } from "../lib/stats";
import SectionColors from "../components/SectionColors";
import { MEDIUM_PATH } from "../lib/medium-logo";
import ArticleMark from "../components/ArticleMark";
import HowIWork from "../components/HowIWork";
import WhatIDo from "../components/WhatIDo";
import HomeResources from "../components/HomeResources";
import Fixes from "../components/Fixes";
import Engagements from "../components/Engagements";
import Solutions from "../components/Solutions";
import HeroReviews from "../components/HeroReviews";
import HeroShow from "../components/HeroShow";
import { preload } from "react-dom";
import { LocalTime, CountUp } from "../components/Greeting";

export const metadata = {
  title: { absolute: "Senior UI/UX Designer for SaaS, CRO and Usability | Sam Vllaco" },
  description: "Senior UI/UX designer for SaaS and AI teams. UX research, usability fixes, CRO and design systems, from the first screen to developer-ready code.",
  alternates: { canonical: "/" },
};

// Inline icon slot inside the hero headline. Each slot shows the tiles that match the word before it.
// A tile is a name, or [name, seconds] to keep it on screen longer or shorter than the 6s default.
function Ico({ id, tiles: wanted, delay = 0, at = 0, gap = "" }) {
  // Only show tiles that have an image in public/hero, so new tools appear as soon as their file is added.
  const tiles = wanted.map((t) => (Array.isArray(t) ? t : [t, 6])).filter(([n]) => fs.existsSync(path.join(process.cwd(), "public", "hero", `${n}.webp`)));
  if (!tiles.length) return null;
  const total = tiles.reduce((a, [, d]) => a + d, 0);
  const pc = (sec) => `${((sec / total) * 100).toFixed(2)}%`;
  const off = "opacity: 0; filter: blur(7px);";
  let start = 0;
  const css = [];
  const imgs = tiles.map(([t, d], i) => {
    const name = `h3-w-${id}-${i}`;
    css.push(`@keyframes ${name} { 0% { ${off} transform: translateY(55%) scale(.82, 1.12); } ${pc(0.35)} { opacity: 1; transform: none; filter: blur(0); } ${pc(d)} { opacity: 1; transform: none; filter: blur(0); } ${pc(d + 0.35)} { ${off} transform: translateY(-55%) scale(.82, 1.12); } 100% { ${off} transform: translateY(-55%) scale(.82, 1.12); } }`);
    const el = (
      // eslint-disable-next-line @next/next/no-img-element
      <img key={t} src={`/hero/${t}.webp?v=4`} width="256" height="256" alt=""
        style={tiles.length === 1 ? { opacity: 1, animation: "none" } : { animationName: name, animationDuration: `${total}s`, animationDelay: `${start + delay - total}s` }} />
    );
    start += d;
    return el;
  });
  return (
    <span className={`h3-slot h3-seq${gap ? ` h3-g${gap}` : ""}`} aria-hidden="true" style={{ "--pop": `${0.25 + at * 0.15}s` }}>
      {tiles.length > 1 ? <style dangerouslySetInnerHTML={{ __html: css.join("\n") }} /> : null}
      {imgs}
    </span>
  );
}

// Words of the hero headline, one span each, so they can glide aside when the icons arrive.
function W({ t }) {
  const parts = t.split(" ");
  return parts.map((w, i) => <span key={i}><span className="h3-wd">{w}</span>{i < parts.length - 1 ? " " : null}</span>);
}

// Headline intro (owner, 14 Nov 2026): for the first 2 seconds it reads as plain text, then the icons pop in
// and the words glide apart to make room. The words move with transform only, measured against the final
// layout, so nothing shifts in layout (no CLS). Reduced motion shows the final headline at once.
// Hero work window: the 2026 showreel (owner, 10 Dec 2026: "use sound version on hero"). One 30 s film of four made-up
// products; the items are its chapters in the order the film shows them. The first is the film itself (closing grid,
// wordmark, opening; the still is that grid) and links to all work. `chapters` holds each item's start in seconds.
const REEL = { src: "/work/showreel-2026-720.mp4?v=3", poster: "/work/showreel-2026-poster.webp?v=3", posterSet: "/work/showreel-2026-poster-800.webp?v=3 800w, /work/showreel-2026-poster.webp?v=3 1280w", sizes: "(max-width: 600px) calc(100vw - 48px), 592px", w: 1280, h: 720, dur: 30, start: 28.6, chapters: [27.4, 1.42, 8.9, 16.2, 22.9] };
const HERO_SHOW = [{ slug: "", title: "Showreel 2026", tags: ["Four products", "30 seconds"] },
  ...["marketing-dashboard", "mobile-banking", "freelance-marketplace", "room-editor"].map(slug => { const w = WORK.find(x => x.slug === slug); return { slug: w.slug, title: w.title, tags: w.tags }; })];
const H1_FLIP = `(function(){var s=document.currentScript,h=s&&s.previousElementSibling;if(!h)return;
if(matchMedia("(prefers-reduced-motion: reduce)").matches||innerWidth<=360){h.classList.add("h3-in");return}
var go=false,ws=[].slice.call(h.querySelectorAll(".h3-wd"));
function place(){if(go)return;ws.forEach(function(w){w.style.transform=""});var f=ws.map(function(w){return w.getBoundingClientRect()}),hf=h.offsetHeight;
h.classList.add("h3-c");var c=ws.map(function(w){return w.getBoundingClientRect()}),dy=(hf-h.offsetHeight)/2;h.classList.remove("h3-c");
ws.forEach(function(w,i){var x=c[i].left-f[i].left,y=c[i].top-f[i].top+dy;w.style.transform=x||y?"translate("+x+"px,"+y+"px)":""})}
place();h.classList.add("h3-pre");
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(place);
addEventListener("resize",place);
setTimeout(function(){go=true;removeEventListener("resize",place);h.classList.add("h3-in");ws.forEach(function(w){w.style.transform=""})},2000)})();`;

export default function Home() {
  // The hero shot is the LCP image; it sits last in the hero markup, so ask for it early.
  preload(REEL.poster, { as: "image", fetchPriority: "high", imageSrcSet: REEL.posterSet, imageSizes: REEL.sizes });
  return (
    <div className="wrap page stack-lg home-rhythm" data-choreo="">
        <HomeChoreo />
      <SectionColors />
      <section className="hero2" data-bg="#0e0e10">
        <div className="hero3 hero-split">
          {/* Right side: Sam's work in a design file window (owner, 27 Nov 2026: "add my designs / animations", then "our own better version"). */}
          <HeroShow items={HERO_SHOW} reel={REEL} />
          {/* The "Available for" badge is off (owner, 27 Nov 2026: "remove it looks weird"); HeroRole.jsx stays for later. */}
          {/* Plain headline (owner, 1 Dec 2026: "use normal title, remove logos and animations here"): no icon tiles, no word
              flip. Ico, W and H1_FLIP stay unused below. */}
          {/* The words sit in one column block, so they centre on the work window as one group (owner, 4 Dec 2026: "these
              don't look horizontally and vertically aligned"). */}
          <div className="hero-l">
          <h1 className="h3-plain">Senior UI/UX design<br /> <span className="t2">built for conversions.</span></h1>
          <p className="hero2-sub">Research, usability fixes and CRO on the flows where users drop off. SaaS dashboards, web apps and mobile products, from the first screen to responsive code.</p>
          <div className="hero2-cta btn-row">
            <a className="hero2-btn hero2-btn-primary" href="/book/">Discuss your project<CallIcon /></a>
            <a className="hero2-btn hero2-btn-light" href="/work/">Explore case studies</a>
          </div>
          {/* Start terms as a facts strip (owner, 3 Dec 2026: "apply all", hero variation B, after Cloudstudio, Humble and
              Mintlify on Mobbin): replaces the two quiet lines (28 Nov next step, 30 Nov low-risk start), same words. */}
          {/* Facts with icons and one clear order (Loom feedback, 4 Dec 2026: "better icons and better hierarchy"): a filled
              icon tile, the fact in full ink, its label quiet under it. */}
          {/* The facts strip under the buttons is gone (owner, 4 Dec 2026: "remove this, it's too cluttered"). */}
          <div className="hero-proof">
            <p className="hero-award"><span>Independent</span><span>Design and development</span></p>
            <i className="hp-div" aria-hidden="true" />
            <HeroReviews />
            {/* Client avatars and "Trusted by" row hidden until real client photos are added. */}
          </div>
          {/* The quote of the day moved to About (owner, 9 Dec 2026: "add quotes on about page or services page remove from home"). */}
          </div>
          {/* The hero is complete: phones may now show the work window under the words (see the hero-show rule in globals.css). */}
          <script dangerouslySetInnerHTML={{ __html: "document.currentScript.parentNode.classList.add('hero-done')" }} />
        </div>
        <div className="trust trust-on" aria-labelledby="trust-h">
          <p id="trust-h">Work directly with the designer</p>
          <p className="trust-facts">UX research · Usability testing · CRO · Shared Figma files · Developer handover</p>
        </div>
      </section>

      {/* The wall of screens moved to the top of the footer, behind the closing call (owner, 27 Nov 2026). */}

      {/* GrowthSystem ("One designer, end to end") is off (owner, 27 Nov 2026: "hide"); the component stays in components/. */}
      <Solutions light art={{ "ux-audit": "/media/glass-lens-spectral.svg?v=1" }} />

      <WhatIDo />


      {/* "Work that shipped" (the WorkCarousel) is gone from home (owner, 2 Dec 2026: "do all", it repeated the endless row under the verb title, which now carries #work). */}

      <Fixes />




      {/* Globe section hidden for now: <Globe bg="#0e0e10" /> */}






      {SHOW_TESTIMONIALS ? <Testimonials /> : null}

      <Engagements />

      <HowIWork />

      <Bento />

      <HomeResources />

      <Faq items={FAQ} light firstOpen>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <SkyPhoto className="faq-photo" />
        <p className="faq-go"><a className="hero2-btn hero2-btn-primary" href="/book/">Discuss your project<CallIcon /></a></p>
        <div className="faq-mail"><CopyEmailInline icon /></div>
      </Faq>
    </div>
  );
}
