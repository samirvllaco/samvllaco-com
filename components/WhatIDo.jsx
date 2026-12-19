import Link from "next/link";
import WorkLoop from "./WorkLoop";
import { WORK } from "../lib/work";

// Home page, after the hero: the verb line, then my work (owner, 2 Dec 2026: "here just put my work instead, so don't
// show services but keep the title"; replaces the three service cards of 28 Nov). The cards are the same work cards as
// a case study's More work, so they share its hover, follow tag and dimming. Since 2 Dec 2026 (owner: "make unlimited
// scroll and view all button") every project runs in an endless row (WorkLoop), then View all work.
const ITEMS = WORK.map(({ slug, title, sub, alt, small, smallW, w, h }) => ({ slug, title, sub, alt, small, smallW, w, h }));

export default function WhatIDo() {
  return (
    <section id="work" className="wd" aria-labelledby="wd-h" data-bg="#0e0e10">
      <header className="wd-head">
        <h2 id="wd-h" className="wd-t">From first click to <span className="t2">sign-up</span></h2>
        <p>Research, design and front-end development, with one designer from the first flow to launch.</p>
      </header>
      {/* The written version of what the work above is (owner, 18 Dec 2026: "use more content on sections in homepage
          ... full keywords"). The home page carried 1,625 words and only four paragraphs over 25 words, almost all of
          it labels and card titles, so Google and the answer engines had little to read on the page that is supposed
          to rank for what I do. The home page carries the cluster (UI/UX, research, usability, conversions, CRO) and
          each service page keeps its own one keyword, per .claude/rules/seo.md. */}
      <WorkLoop items={ITEMS} />
      <div className="wc-all wd-all"><Link prefetch={false} className="hero2-btn hero2-btn-light" href="/work/">View all work</Link></div>
      {/* The words sit UNDER the work, not above it (owner, 19 Dec 2026: "not fan of how everything is laid out"). They
          used to run between the section title and the first project, so a founder read three paragraphs before seeing a
          single screen. Moved rather than deleted: the owner added them on 18 Dec for exactly the reason below, and the
          home page still needs something for Google and the answer engines to read. Reading order now: the work, then
          why it is done that way. */}
      <div className="wd-say">
        <p>I am a senior UI/UX designer working on SaaS products, dashboards and web apps. Most of what I am asked for starts the same way: the product works, people sign up, and then the numbers stop. The design problem is rarely how the screens look. It is that the first session does not reach the thing the product is for, the dense screens answer no question in particular, and nobody has decided what to leave out.</p>
        <p>So the work runs in that order. UX research and usability testing to find where people actually stop, conversion work (CRO) on the flows that cost you the most, then the interface design itself: the flows, the screens, the states nobody drew, and a design system so the next twenty screens match the first twenty. I design in Figma with your engineers in the file, and I build the front end myself where that is faster than a handover.</p>
        <p>Everything above is work that shipped. If you want to know where your own product is losing people before you commit to anything, the free UX audit is the place to start.</p>
      </div>
    </section>
  );
}
