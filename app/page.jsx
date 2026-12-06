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
import Engagements from "../components/Engagements";
import Solutions from "../components/Solutions";
import { PROJECT_FROM, usd } from "../lib/plans";
import HeroReviews from "../components/HeroReviews";
import HeroShow from "../components/HeroShow";
import { preload } from "react-dom";
import { LocalTime, CountUp } from "../components/Greeting";

export const metadata = {
  title: { absolute: "Senior Product & UI/UX Designer for SaaS | Sam Vllaco" },
  description: "Independent senior product designer for SaaS and AI teams. Product redesign, conversion-focused UX, design systems and developer-ready interfaces.",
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
// Hero work window: all public case studies in portfolio order. Hidden and link-only
// samples remain excluded. Pass only the fields needed by the preview.
const HERO_SHOW = WORK.map(w => ({
  slug: w.slug, title: w.title, tags: w.tags, small: w.small,
  smallW: w.smallW, w: w.w, h: w.h, video: w.video,
}));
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
    <div className="wrap page stack-lg home-rhythm" data-choreo="">
        <HomeChoreo />
      <SectionColors />
      <section className="hero2" data-bg="#0e0e10">
        <div className="hero3 hero-split">
          {/* Right side: Sam's work in a design file window (owner, 27 Nov 2026: "add my designs / animations", then "our own better version"). */}
          <HeroShow items={HERO_SHOW} />
          {/* The "Available for" badge is off (owner, 27 Nov 2026: "remove it looks weird"); HeroRole.jsx stays for later. */}
          {/* Plain headline (owner, 1 Dec 2026: "use normal title, remove logos and animations here"): no icon tiles, no word
              flip. Ico, W and H1_FLIP stay unused below. */}
          {/* The words sit in one column block, so they centre on the work window as one group (owner, 4 Dec 2026: "these
              don't look horizontally and vertically aligned"). */}
          <div className="hero-l">
          <h1 className="h3-plain">Your senior product<br /> <span className="t2">design partner.</span></h1>
          <p className="hero2-sub">I design SaaS dashboards, web apps and mobile products that make complex tasks easier. Need it built, too? I can take the approved design into responsive code.</p>
          <div className="hero2-cta btn-row">
            <a className="hero2-btn hero2-btn-primary" href="/book/">Discuss your project<CallIcon /></a>
            <a className="hero2-btn hero2-btn-light" href="/work/">Explore case studies</a>
          </div>
          {/* Start terms as a facts strip (owner, 3 Dec 2026: "apply all", hero variation B, after Cloudstudio, Humble and
              Mintlify on Mobbin): replaces the two quiet lines (28 Nov next step, 30 Nov low-risk start), same words. */}
          {/* Facts with icons and one clear order (Loom feedback, 4 Dec 2026: "better icons and better hierarchy"): a filled
              icon tile, the fact in full ink, its label quiet under it. */}
          {/* The facts strip under the buttons is gone (owner, 4 Dec 2026: "remove this, it's too cluttered"). */}
          <p className="hero-price-note">Projects from {usd(PROJECT_FROM)} · <Link href="/pricing/" prefetch={false}>View pricing</Link></p>
          <div className="hero-proof">
            <p className="hero-award"><span>Independent</span><span>Design and development</span></p>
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
          </div>
          {/* The hero is complete: phones may now show the work window under the words (see the hero-show rule in globals.css). */}
          <script dangerouslySetInnerHTML={{ __html: "document.currentScript.parentNode.classList.add('hero-done')" }} />
        </div>
        <div className="trust trust-on" aria-labelledby="trust-h">
          <p id="trust-h">Work directly with the designer</p>
          <p className="trust-facts">Fixed scope in writing · Shared Figma files · Direct communication · Developer handover</p>
          <Link prefetch={false} href="/#reviews">Read selected client reviews</Link>
        </div>
      </section>

      {/* The wall of screens moved to the top of the footer, behind the closing call (owner, 27 Nov 2026). */}

      {/* GrowthSystem ("One designer, end to end") is off (owner, 27 Nov 2026: "hide"); the component stays in components/. */}
      <Solutions />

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
      <section className="home-close" aria-labelledby="home-close-h" data-bg="var(--gray-950)">
        <div className="home-close-card">
          <div className="home-close-gallery" aria-hidden="true">
            {[WORK.slice(0, 5), WORK.slice(5, 10)].map((row, i) => (
              <div className="home-close-row" key={i}>
                {row.map(w => <img key={w.slug} src={w.small} width={w.smallW} height={Math.round(w.smallW * w.h / w.w)} alt="" loading="lazy" decoding="async" />)}
              </div>
            ))}
          </div>
          <div className="home-close-content">
            <div className="home-close-person">
              <img src="/sam-face-144.webp?v=1" width="40" height="40" alt="" loading="lazy" />
              <span>Sam Vllaco <small>Independent product designer</small></span>
            </div>
            <h2 id="home-close-h">Your next product <span className="t2">starts with a conversation.</span></h2>
            <p>Tell me what you’re building, where users get stuck and what you want to achieve. We’ll identify the right scope and next step.</p>
            <a className="hero2-btn hero2-btn-primary" href="/book/">Book a free intro call<CallIcon /></a>
            <span className="home-close-note">15 minutes · No commitment</span>
          </div>
        </div>
      </section>
    </div>
  );
}
