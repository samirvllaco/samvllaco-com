import { LAST_YEAR, FIRST_YEAR, factOf } from "../lib/years";
import Link from "next/link";
import Toolbox from "./Toolbox";
import CountUp from "./CountUp";
import { WORK } from "../lib/work";
import BentoLazy from "./BentoLazy";
import { DesignPlay, BuildPlay } from "./BentoPlay";
import AiSphere from "./AiSphere";
import CompareSlider from "./CompareSlider";

const ROOM_COMPARE = WORK.find(w => w.slug === "room-editor")?.compare;
import fs from "node:fs";
import path from "node:path";
import { ORBIT_CHIPS } from "../lib/orbit";

// Work deck cut-outs live in public/work/cut/ under the screen's base name. When the work list moves to new shots
// ("-cs-800"), use the cut-out with the base name if there is one, otherwise the shot itself, so a deck card never shows
// a broken image (owner, 28 Nov 2026: "screens don't load here").
const CUT_DIR = path.join(process.cwd(), "public", "work", "cut");
function cutOf(small) {
  const file = small.split("?")[0].split("/").pop();
  const base = file.replace(/-cs(?=-\d+\.webp$)/, "").replace(/-\d+\.webp$/, "");
  for (const f of [file, `${base}-800.webp`, `${base}-700.webp`]) if (fs.existsSync(path.join(CUT_DIR, f))) return `/work/cut/${f}?v=6`;
  return small;
}

// Home: a short bento about Sam. Glossy widget cards with words and numbers only (owner, 27 Nov 2026:
// "hide all bento illustrations keep only boxes"). Each fact shows once: the stats row, then work and the
// worldwide list (base, live time, the US overlap, where clients are). Motion is in code (owner, 27 Nov 2026): the
// numbers count up once, and the Worldwide facts rise in one by one.
const Go = ({ children }) => <span className="bx-go">{children} <span aria-hidden="true">→</span></span>;
const TOOLS = ["Figma", "FigJam", "Photoshop", "Illustrator", "After Effects", "Claude", "ChatGPT"];

export function MainServices() {
  return (
    <section className="bx-sec" aria-labelledby="ms-h" data-bg="#0e0e10">
      <h2 id="ms-h">What I do</h2>
      <p className="bx-lede">Four areas, one goal: a product people understand, remember and can find.</p>
      <div className="ms-grid">
        <Link prefetch={false} href="/services/#design" className="bx-card ms-card">
          <div className="ms-art ms-design" aria-hidden="true">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={WORK[0].small} width="800" height="600" alt="" loading="lazy" />
          </div>
          <h3>Product design</h3>
        </Link>
        <Link prefetch={false} href="/services/brand/" className="bx-card ms-card">
          <div className="ms-art ms-brand" aria-hidden="true"><span className="ms-dots"><i /><i /><i /><i /><i /><i /></span><span className="ms-aa">Aa</span></div>
          <h3>Branding</h3>
        </Link>
        <Link prefetch={false} href="/services/#marketing" className="bx-card ms-card">
          <div className="ms-art ms-mkt" aria-hidden="true"><i /><i /><i /><i /><i /></div>
          <h3>Marketing design</h3>
        </Link>
        <Link prefetch={false} href="/services/seo/" className="bx-card ms-card">
          <div className="ms-art ms-seo" aria-hidden="true"><span className="ms-bar" /><span className="ms-res"><i /><i /><i /></span></div>
          <h3>SEO</h3>
        </Link>
      </div>
    </section>
  );
}

// Experience gauge: 27 ticks over half a circle, 2013 on the left and today on the right.
const TICKS = Array.from({ length: 27 }, (_, k) => {
  const a = Math.PI + (k / 26) * Math.PI, long = k % 13 === 0;
  const r1 = long ? 80 : 86, r2 = 100;
  return { k, x1: 110 + r1 * Math.cos(a), y1: 108 + r1 * Math.sin(a), x2: 110 + r2 * Math.cos(a), y2: 108 + r2 * Math.sin(a) };
});

// Home bento (owner, 28 Nov 2026: "bento grid like this with our context", after grafit.agency): one hairline grid with
// crosses at the corners. The big cell is the whole-product promise, a dithered sphere with the parts of the work
// orbiting it. Then the stat cells, each a real number with a picture of it: years on a gauge, one dot per client and
// the usual turnaround on a timeline, with the work deck as one small cell beside them. Then the work deck and the toolbox. Canvas and loops come from BentoRun (loaded near the viewport); the gauge and the line draw in CSS once
// the section is in view (.is-in).
export default function Bento() {
  return (
    <section className="bx-sec bx-soft bx2" aria-labelledby="bx-h" data-bg="#0e0e10">
      <h2 id="bx-h" className="bx-title">One designer <span className="t2">for the whole product</span></h2>
      {/* Layout after the owner's bento template (3 Dec 2026: "for bento follow this layout but keep our lines and style so
          material in middle"): the promise sits in the middle column with the liquid-metal ball seated on its foot, in a
          socket cut into it and into the two cells under it (Design and Build); the stat cells stand at the sides, the
          toolbox and the next step at the bottom corners. The grid keeps its hairlines and corner crosses. */}
      <div className="bx2-grid" data-3d-zone="">
        <div className="bx2-c bx2-a">
          <div className="bx2-txt">
            <p className="bx2-k">End to end</p>
            <h3>Design and development</h3>
            <p>One partner from Figma to production. Clear interfaces, reusable systems and a front end built to match.</p>
          </div>
          {/* The ball is the AI sphere (owner, 4 Dec 2026: Sam's glass sphere loop from Higgsfield replaces the three.js
              liquid metal); a click opens Ask Sam's AI. The ring in its well names every part of the work and turns slowly. */}
          <div className="bs-socket">
            <svg className="bs-ring" viewBox="0 0 200 200" aria-hidden="true">
              <defs><path id="bs-ring-p" d="M100 100 m-86 0 a86 86 0 1 1 172 0 a86 86 0 1 1 -172 0" /></defs>
              <text><textPath href="#bs-ring-p" textLength="536" lengthAdjust="spacing">{ORBIT_CHIPS.map((t) => t.toUpperCase()).join("  ·  ")}  ·  </textPath></text>
            </svg>
            <AiSphere className="bs-ball" liquid interactive />
            <span className="bs-tip" aria-hidden="true">Ask my AI</span>
          </div>
          <ul className="sr-only" aria-label="What I cover">{ORBIT_CHIPS.map((t) => <li key={t}>{t}</li>)}</ul>
        </div>
        {/* Design and Build (owner /polish, 4 Dec 2026: "simplify, remove clutter", graphics like the gauge and the dots): a
            wireframe card whose blue selection glides between layers, and a button sized on a tick ruler. BentoPlay.jsx. */}
        {/* Same frame as the stat cells (owner /polish, 4 Dec 2026: "simplify, remove what's not needed, keep consistent with
            other titles"): the small label on top, the picture, one quiet line at the foot. Icon tiles and the lit traces
            into the ball are back (owner, 4 Dec 2026: "had good icons bring them back ... light animation stroke going into ai"). */}
        <div className="bx2-c bx2-half bx2-x">
          <div className="bx2-hd"><span className="bx2-ic" aria-hidden="true"><svg viewBox="0 0 24 24" width="20" height="20"><path d="M14.06 4.94a2 2 0 0 1 2.83 0l2.17 2.17a2 2 0 0 1 0 2.83L9.5 19.5 4 20l.5-5.5 9.56-9.56Z" /></svg></span><div className="bx2-txt"><p className="bx2-k">Design</p></div><i className="bx2-tr" aria-hidden="true" /></div>
          <DesignPlay />
          <p className="bx2-cap">Reusable Figma components and a design system you own.</p>
        </div>
        <div className="bx2-c bx2-half bx2-y">
          <div className="bx2-hd"><span className="bx2-ic" aria-hidden="true"><svg viewBox="0 0 24 24" width="20" height="20"><path d="M8.7 6.3a1 1 0 0 1 0 1.4L4.4 12l4.3 4.3a1 1 0 1 1-1.4 1.4l-5-5a1 1 0 0 1 0-1.4l5-5a1 1 0 0 1 1.4 0Zm6.6 0a1 1 0 0 1 1.4 0l5 5a1 1 0 0 1 0 1.4l-5 5a1 1 0 1 1-1.4-1.4l4.3-4.3-4.3-4.3a1 1 0 0 1 0-1.4Z" /></svg></span><div className="bx2-txt"><p className="bx2-k">Build</p></div><i className="bx2-tr" aria-hidden="true" /></div>
          <BuildPlay />
          <p className="bx2-cap">The same design, translated into working code.</p>
        </div>
        {ROOM_COMPARE ? (
          <div className="bx2-c bx2-compare">
            <div className="bx2-compare-copy">
              <img className="bx2-compare-art" src="/media/glass-panes-spectral.svg?v=1" width="800" height="500" alt="" loading="lazy" decoding="async" />
              <p className="bx2-k">Before &amp; after</p>
              <h3>See the difference.</h3>
              <p className="bx2-cap">One product card, redesigned. Drag the handle to compare the original and refined interface.</p>
              <Link prefetch={false} className="bx2-compare-link" href="/work/room-editor/">Explore the 3D room editor <span aria-hidden="true">→</span></Link>
            </div>
            <CompareSlider before={ROOM_COMPARE.before} after={ROOM_COMPARE.after} width={ROOM_COMPARE.w} height={ROOM_COMPARE.h} beforeAlt={ROOM_COMPARE.beforeAlt} afterAlt={ROOM_COMPARE.afterAlt} className="bx2-comparison" />
          </div>
        ) : null}
        <div className="bx2-c bx2-s bx2-b">
          <p className="bx2-k">Experience</p>
          {/* Each stat links to its proof (owner, 3 Dec 2026: "apply all", after Threads and Linear on Mobbin). */}
          <Link prefetch={false} className="bx2-more" href="/about/">My story<span aria-hidden="true"> →</span></Link>
          <div className="bx2-vis">
            {/* A year slider (owner, 28 Nov 2026: "make this interactive, show years like in About"): move over the gauge,
                drag it or use the arrow keys; the needle snaps to the year and the line under it says what changed. */}
            <div className="bg-gauge" role="slider" tabIndex={0} aria-label="Years in design" aria-valuemin={FIRST_YEAR} aria-valuemax={LAST_YEAR} aria-valuenow={LAST_YEAR} aria-valuetext={`${LAST_YEAR}: ${factOf(LAST_YEAR)}`}>
              <div className="bg-arc">
              <svg viewBox="0 0 220 112" width="220" height="112" aria-hidden="true">
                <defs>
                  <radialGradient id="bg-glow" cx="50%" cy="100%" r="70%"><stop offset="0" style={{ stopColor: "var(--bx-blue)" }} stopOpacity=".22" /><stop offset="1" style={{ stopColor: "var(--bx-blue)" }} stopOpacity="0" /></radialGradient>
                  <filter id="bg-blur" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="3" /></filter>
                </defs>
                <path className="bg-halo" d="M10 108a100 100 0 0 1 200 0Z" fill="url(#bg-glow)" />
                <g className="bg-ticks-glow" filter="url(#bg-blur)">{TICKS.map((t) => <line key={t.k} x1={t.x1.toFixed(2)} y1={t.y1.toFixed(2)} x2={t.x2.toFixed(2)} y2={t.y2.toFixed(2)} />)}</g>
                <g className="bg-ticks">{TICKS.map((t) => <line key={t.k} x1={t.x1.toFixed(2)} y1={t.y1.toFixed(2)} x2={t.x2.toFixed(2)} y2={t.y2.toFixed(2)} style={{ "--i": t.k }} />)}</g>
                <g className="bg-needle" transform="rotate(90 110 108)"><line x1="110" y1="108" x2="110" y2="40" /><circle cx="110" cy="40" r="3.5" /></g>
                <circle className="bg-hub" cx="110" cy="108" r="6" />
              </svg>
              <span className="bg-end bg-l" aria-hidden="true">{FIRST_YEAR}</span><span className="bg-end bg-r" aria-hidden="true">Today</span>
              </div>
              <p className="bg-cap" aria-hidden="true"><b className="bg-year">{LAST_YEAR}</b><span className="bg-fact">{factOf(LAST_YEAR)}</span></p>
            </div>
          </div>
          <p className="bx2-n"><CountUp to={10} ms={900} /><span>Years of experience</span></p>
        </div>
        <div className="bx2-c bx2-s bx2-cl">
          <p className="bx2-k">Clients</p>
          <a className="bx2-more" href="#reviews">Reviews<span aria-hidden="true"> →</span></a>
          <div className="bx2-vis">
            {/* The next dot is you (owner, 28 Nov 2026: "next can be you, add a dot for them, interactive to book a call"). */}
            <div className="bd-wrap">
              <canvas className="bd-dots" aria-hidden="true" />
              <a className="bd-you" href="/book/" style={{ left: `${((573 % 48) + 0.5) / 48 * 100}%`, top: `${(Math.floor(573 / 48) + 0.5) / 12 * 100}%` }}><i aria-hidden="true" /><span>Client 574 could be you. Book a call</span></a>
            </div>
          </div>
          <p className="bx2-n"><CountUp to={573} ms={2200} curve="inout" /><span>Clients served, one dot each</span></p>
        </div>
        {/* The toolbox takes the Turnaround cell (owner, 2 Dec 2026: "instead of 48h add toolstack here"), one row less. */}
        <Toolbox cell />
        {/* Next step is about them (Loom feedback, 4 Dec 2026: "show some of my design screens here, swipable ... get your
            design or get your audit ... I have two free spots"): a row of real screens to swipe, then the two ways in. */}
        <div className="bx2-c bx2-nx">
          <div className="bx2-txt">
            <p className="bx2-k">Next step</p>
            <h3>Let’s build your product</h3>
            <p className="bx2-next-note">A clear scope, timeline and fixed quote.</p>
          </div>
          <ul className="bx2-shots" data-drag="" aria-label="Recent project previews, scroll to explore">
            {WORK.slice(0, 6).map((w) => (
              <li key={w.slug}><Link prefetch={false} href={`/work/${w.slug}/`} aria-label={`View ${w.title} case study`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={w.small} width={w.smallW} height={Math.round(w.smallW * w.h / w.w)} alt={w.title} loading="lazy" decoding="async" draggable="false" />
              </Link></li>
            ))}
          </ul>
          <p className="bx2-spots"><i aria-hidden="true" />2 project spots open</p>
          <div className="bx2-go">
            <Link prefetch={false} className="hero2-btn hero2-btn-primary bx2-book" href="/book/">Discuss your project<span aria-hidden="true"> →</span></Link>
            <Link prefetch={false} className="bx2-alt" href="/free-audit/">Free UX audit<span aria-hidden="true"> →</span></Link>
          </div>
        </div>
      </div>
      <BentoLazy />
    </section>
  );
}
