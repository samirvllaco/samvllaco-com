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
      <WorkLoop items={ITEMS} />
      <div className="wc-all wd-all"><Link prefetch={false} className="hero2-btn hero2-btn-light" href="/work/">View all work</Link></div>
    </section>
  );
}
