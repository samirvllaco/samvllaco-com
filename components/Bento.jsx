import Link from "next/link";
import Toolbox from "./Toolbox";
import DesignDev from "./DesignDev";
import GkYears from "./GkYears";
import { WORK } from "../lib/work";
import BentoLazy from "./BentoLazy";
import fs from "node:fs";
import path from "node:path";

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


// Home bento (owner, 28 Nov 2026: "bento grid like this with our context", after grafit.agency): one hairline grid with
// crosses at the corners. The big cell is the whole-product promise, a dithered sphere with the parts of the work
// orbiting it. Then the stat cells, each a real number with a picture of it: years on a gauge, one dot per client and
// the usual turnaround on a timeline, with the work deck as one small cell beside them. Then the work deck and the toolbox. Canvas and loops come from BentoRun (loaded near the viewport); the gauge and the line draw in CSS once
// the section is in view (.is-in).
export default function Bento() {
  return (
    <section className="bx-sec bx-soft bx2" aria-labelledby="bx-h" data-bg="#0e0e10">
      <h2 id="bx-h" className="bx-title">One designer <span className="t2">for the whole product</span></h2>
      <div className="bx2-grid">
        {/* The big cell is Design, code, SEO and audit (owner, 2 Dec 2026); the sphere with the orbiting chips is gone. */}
        <DesignDev />
        {/* Stat cells after grok.com/product/grok (owner, 2 Dec 2026: "bentos should have illustrations like this"): title,
            label and one line, then a real-looking card that carries the number. Facts only: since 2013, 573 clients,
            200+ reviews at 5.0, about 48h back, 46h on the request shown. */}
        <div className="bx2-c bx2-s bx2-b gk">
          <header className="gk-h"><h3>Experience</h3><span className="gk-k">Since 2013</span></header>
          <p className="gk-d">Logos for friends in Prizren first, product teams worldwide now.</p>
          <GkYears />
        </div>
        <div className="bx2-c bx2-s bx2-cl gk">
          <header className="gk-h"><h3>Clients</h3><span className="gk-k">573 so far</span></header>
          <p className="gk-d">Teams in Europe, the US, Canada, Australia and the UAE.</p>
          <div className="gk-vis gk-next">
            <div className="gk-card gk-ok">
              <p className="gk-sm">Next client</p>
              <p className="gk-big">Client 574</p>
              <p className="gk-sub">Could be you. A 30-min call first.</p>
              <p className="gk-acts"><a className="gk-btn" href="/book/">Book a call</a><a className="gk-link" href="/work/">See work</a></p>
            </div>
            <p className="gk-rate"><span className="gk-stars" aria-hidden="true">★★★★★</span><b>5.0</b><span>from 200+ reviews</span></p>
            {/* three.js clay characters (owner, 2 Dec 2026, after grok.com/enterprise); drawn by BentoRun. */}
            <div className="b3d b3d-blobs" data-3d="blobs" aria-hidden="true" />
          </div>
        </div>
        <div className="bx2-c bx2-s bx2-e gk">
          <header className="gk-h"><h3>Turnaround</h3><span className="gk-k">About 48h</span></header>
          <p className="gk-d">Send a request today, get screens back in about two days, in your own Figma.</p>
          <div className="gk-vis gk-turn">
            <div className="gk-card gk-req">
              <p className="gk-sm">Request · Mon 10:12</p>
              <p className="gk-q">“Can you redo the pricing hero?”</p>
              <p className="gk-sub">From the shared board, with a Loom.</p>
            </div>
            <div className="gk-run" aria-hidden="true"><i /><b>46h</b></div>
            <div className="gk-card gk-done">
              <p className="gk-sm">Delivered · Wed 08:40</p>
              <p className="gk-q">3 screens in your Figma</p>
              <p className="gk-sub">With a Loom walkthrough.</p>
            </div>
          </div>
        </div>
        {/* The work deck cell is gone (owner, 29 Nov 2026: "some bentos can be combined, we have too many"): the work has
            its own carousel and page; Turnaround takes its place across both columns. */}
        <Toolbox />
      </div>
      <BentoLazy />
    </section>
  );
}
