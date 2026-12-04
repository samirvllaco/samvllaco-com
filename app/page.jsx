import CopyEmailInline from "../components/HirePanelCopy";
import HomeChoreo from "../components/HomeChoreo";
import Link from "next/link";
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
import HeroQuote, { QUOTE_DAY } from "../components/HeroQuote";
import HowIWork from "../components/HowIWork";
import WhatIDo from "../components/WhatIDo";
import HomeResources from "../components/HomeResources";
import Fixes from "../components/Fixes";
import TrialWeek from "../components/TrialWeek";
import HeroReviews from "../components/HeroReviews";
import HeroShow from "../components/HeroShow";
import SilkLoop from "../components/SilkLoop";
import { TRIAL_WEEK, usd } from "../lib/plans";
import { preload } from "react-dom";
import { LocalTime, CountUp } from "../components/Greeting";

export const metadata = {
  title: { absolute: "Sam Vllaco: App UI/UX Designer for SaaS and AI Products" },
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
// Hero work window: four projects that match the people I design for (SaaS, fintech, health, e-commerce), each with a short tab name.
// Only the fields the window needs. Client work under NDA that shows a real brand stays out of the hero.
const HERO_TABS = [["marketing-dashboard", "Dashboard"], ["mobile-banking", "Banking"], ["freelance-marketplace", "Marketplace"], ["law-firm-website", "Law firm"]];
const HERO_SHOW = HERO_TABS
  .map(([s, tab]) => { const w = WORK.find((x) => x.slug === s); return w && { tab, slug: w.slug, title: w.title, tags: w.tags, small: w.small, smallW: w.smallW, w: w.w, h: w.h, video: w.video }; })
  .filter(Boolean);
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
  if (HERO_SHOW[0]?.small) preload(HERO_SHOW[0].small, { as: "image", fetchPriority: "high" });
  return (
    <div className="wrap page stack-lg" data-choreo="">
        <HomeChoreo />
      <SectionColors />
      <section className="hero2" data-bg="#0e0e10">
        <div className="hero3 hero-split">
          {/* Right side: Sam's work in a design file window (owner, 27 Nov 2026: "add my designs / animations", then "our own better version"). */}
          <HeroShow items={HERO_SHOW} />
          {/* Sam's chrome silk flows behind the work window (owner, 4 Dec 2026), drawn live so its loop has no seam. */}
          <SilkLoop />
          {/* The "Available for" badge is off (owner, 27 Nov 2026: "remove it looks weird"); HeroRole.jsx stays for later. */}
          {/* Plain headline (owner, 1 Dec 2026: "use normal title, remove logos and animations here"): no icon tiles, no word
              flip. Ico, W and H1_FLIP stay unused below. */}
          <h1 className="h3-plain">Your end-to-end<br /> <span className="t2">UI/UX designer</span></h1>
          <p className="hero2-sub">I find the gaps in your app and fix them, or design it from zero.</p>
          <div className="hero2-cta btn-row">
            <a className="hero2-btn hero2-btn-primary" href="/book/">Start a project<CallIcon /></a>
            <a className="hero2-btn hero2-btn-light" href="/work/">See my work</a>
          </div>
          {/* Start terms as a facts strip (owner, 3 Dec 2026: "apply all", hero variation B, after Cloudstudio, Humble and
              Mintlify on Mobbin): replaces the two quiet lines (28 Nov next step, 30 Nov low-risk start), same words. */}
          {/* Facts with icons and one clear order (Loom feedback, 4 Dec 2026: "better icons and better hierarchy"): a filled
              icon tile, the fact in full ink, its label quiet under it. */}
          <dl className="hero-facts hf-ico">
            <div><i aria-hidden="true"><svg viewBox="0 0 24 24" width="16" height="16"><path d="M0 0ZM1.5 4.5a3 3 0 0 1 3-3h1.372c.86 0 1.61.586 1.819 1.42l1.105 4.423a1.875 1.875 0 0 1-.694 1.955l-1.293.97c-.135.101-.164.249-.126.352a11.285 11.285 0 0 0 6.697 6.697c.103.038.25.009.352-.126l.97-1.293a1.875 1.875 0 0 1 1.955-.694l4.423 1.105c.834.209 1.42.959 1.42 1.82V19.5a3 3 0 0 1-3 3h-2.25C8.552 22.5 1.5 15.448 1.5 6.75V4.5Z" /></svg></i><dt>How it starts</dt><dd>30-min call, fixed price in writing</dd></div>
            <div><i aria-hidden="true"><svg viewBox="0 0 24 24" width="16" height="16"><path d="M0 0ZM12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25ZM12.75 6a.75.75 0 0 0-1.5 0v6c0 .414.336.75.75.75h4.5a.75.75 0 0 0 0-1.5h-3.75V6Z" /></svg></i><dt>Start</dt><dd>In 1 to 2 weeks</dd></div>
            <div><i aria-hidden="true"><svg viewBox="0 0 24 24" width="16" height="16"><path d="M0 0ZM9 4.5a.75.75 0 0 1 .721.544l.813 2.846a3.75 3.75 0 0 0 2.576 2.576l2.846.813a.75.75 0 0 1 0 1.442l-2.846.813a3.75 3.75 0 0 0-2.576 2.576l-.813 2.846a.75.75 0 0 1-1.442 0l-.813-2.846a3.75 3.75 0 0 0-2.576-2.576l-2.846-.813a.75.75 0 0 1 0-1.442l2.846-.813A3.75 3.75 0 0 0 7.466 7.89l.813-2.846A.75.75 0 0 1 9 4.5ZM18 1.5a.75.75 0 0 1 .728.568l.258 1.036c.236.94.97 1.674 1.91 1.91l1.036.258a.75.75 0 0 1 0 1.456l-1.036.258c-.94.236-1.674.97-1.91 1.91l-.258 1.036a.75.75 0 0 1-1.456 0l-.258-1.036a2.625 2.625 0 0 0-1.91-1.91l-1.036-.258a.75.75 0 0 1 0-1.456l1.036-.258a2.625 2.625 0 0 0 1.91-1.91l.258-1.036A.75.75 0 0 1 18 1.5Z" /></svg></i><dt>Or start small</dt><dd><a href="#trial">{usd(TRIAL_WEEK)} trial week</a> or <a href="/free-audit/">free UX audit</a></dd></div>
          </dl>
          <div className="hero-proof">
            <p className="hero-award"><i className="lr lr-l" aria-hidden="true" /><i className="lr lr-r" aria-hidden="true" /><span>Award-winning</span><span>UI/UX designer</span></p>
            <i className="hp-div" aria-hidden="true" />
            <HeroReviews />
            {/* Client avatars and "Trusted by" row hidden until real client photos are added. */}
          </div>
          <figure className="hero-quote" id="hq">
            <blockquote><p><span className="hq-t" suppressHydrationWarning>&ldquo;Good design is good business.&rdquo;</span></p></blockquote>
            <figcaption><span className="hq-by" suppressHydrationWarning>Thomas J. Watson Jr., IBM</span></figcaption>
          </figure>
          <script dangerouslySetInnerHTML={{ __html: QUOTE_DAY }} />
          <HeroQuote />
          {/* The hero is complete: phones may now show the work window under the words (see the hero-show rule in globals.css). */}
          <script dangerouslySetInnerHTML={{ __html: "document.currentScript.parentNode.classList.add('hero-done')" }} />
        </div>
        <div className="trust trust-on" aria-labelledby="trust-h">
          <p id="trust-h">Trusted by designers and engineers working at</p>
          <div className="trust-run">
            {[0, 1].map((k) => (
              <ul key={k} aria-hidden={k === 1 ? "true" : undefined}>
                {[["netflix", "Netflix"], ["uber", "Uber"], ["google", "Google"], ["youtube", "YouTube"], ["x", "X"], ["dribbble", "Dribbble"], ["behance", "Behance"], ["linkedin", "LinkedIn"]].map(([id, name]) => (
                  <li key={id} aria-label={name}>{id === "uber" ? null : <span dangerouslySetInnerHTML={{ __html: fs.readFileSync(path.join(process.cwd(), "public", "social", `${id}.svg`), "utf8") }} />}{id === "x" ? null : name}</li>
                ))}
              </ul>
            ))}
          </div>
        </div>
      </section>

      {/* The wall of screens moved to the top of the footer, behind the closing call (owner, 27 Nov 2026). */}

      {/* GrowthSystem ("One designer, end to end") is off (owner, 27 Nov 2026: "hide"); the component stays in components/. */}
      <WhatIDo />

      <HowIWork />


      {/* "Work that shipped" (the WorkCarousel) is gone from home (owner, 2 Dec 2026: "do all", it repeated the endless row under the verb title, which now carries #work). */}

      <Fixes />




      {/* Globe section hidden for now: <Globe bg="#0e0e10" /> */}






      {SHOW_TESTIMONIALS ? <Testimonials /> : null}

      <Bento />

      <HomeResources />

      <TrialWeek />

      <Faq items={FAQ} light firstOpen>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <SkyPhoto className="faq-photo" />
        <p className="faq-go"><a className="hero2-btn hero2-btn-primary" href="/book/">Start a project<CallIcon /></a></p>
        <div className="faq-mail"><CopyEmailInline icon /></div>
      </Faq>
    </div>
  );
}
