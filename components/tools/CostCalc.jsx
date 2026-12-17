"use client";
import { useState } from "react";

// Rough estimate (owner, 11 Dec 2026: projects start at $3,500, lib/plans.js; $5,000 before). Project weeks, not
// sprint weeks, with the project floor underneath. Both rates live in lib/plans.js, with the reason they differ.
import { PROJECT_FROM, PROJECT_WEEK, usd } from "../../lib/plans";
const TYPES = { site: ["Marketing website", 5], app: ["Web or mobile app", 3], landing: ["Landing page", 0] };
// What you get (owner, Loom 1 Dec 2026: "we need to show our mock-ups ... so they can calculate and see what they are
// getting"): a real project of the kind picked, shown whole as its presentation slide, swapping with the choice.
const SHOTS = {
  site: ["mining-news-portal", "Mining news portal", "A news site redesign, homepage to video hub"],
  app: ["mobile-banking", "Mobile banking", "A banking app for balances, spending and sending money"],
  landing: ["revenue-attribution", "Revenue attribution site", "A marketing site that turns ad clicks into revenue"],
};
export default function CostCalc() {
  const [type, setType] = useState("site");
  const [pages, setPages] = useState(5);
  const [brand, setBrand] = useState(false);
  const [build, setBuild] = useState(false);
  const label = type === "app" ? "Screens" : "Pages";
  const count = type === "landing" ? 1 : pages;
  const days = type === "landing" ? 3 : type === "app" ? count * 0.6 + 2 : count * 0.8 + 1;
  const total = days + (brand ? 4 : 0) + (build ? days * 0.8 : 0);
  const weeks = Math.max(1, Math.ceil(total / 5));
  const low = Math.max(PROJECT_FROM, weeks * PROJECT_WEEK), high = Math.max(Math.round(low * 1.4 / 500) * 500, low + 2500);
  const f = (n) => "$" + n.toLocaleString("en-US");
  return (
    <div className="tl-box cc2">
      <div className="cc2-in">
        <fieldset><legend>What are you building?</legend>
          <div className="cc2-seg">{Object.entries(TYPES).map(([k, [l]]) => <button type="button" key={k} aria-pressed={type === k} onClick={() => setType(k)}>{l}</button>)}</div>
        </fieldset>
        {/* Always in place: a landing page hides the slider but keeps its row, so the checkboxes and the picture never jump
            (layout shift audit, 2 Dec 2026). */}
        <label className={`cc2-range${type === "landing" ? " is-off" : ""}`} aria-hidden={type === "landing" || undefined}><span>{label}: <b>{pages}</b></span><input type="range" min="1" max={type === "app" ? 40 : 20} value={pages} disabled={type === "landing"} onChange={(e) => setPages(+e.target.value)} /></label>
        <label className="cc2-chk"><input type="checkbox" checked={brand} onChange={(e) => setBrand(e.target.checked)} /> Logo and brand identity</label>
        <label className="cc2-chk"><input type="checkbox" checked={build} onChange={(e) => setBuild(e.target.checked)} /> Build it too (front end)</label>
      </div>
      <figure className="cc2-shot">
        <a href={`/work/${SHOTS[type][0]}/`} className="cc2-shot-pic">
          {Object.entries(SHOTS).map(([k, [slug, title]]) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={k} className={k === type ? "is-on" : undefined} src={`/work/${slug}-device-1080.webp?v=1`} width="1080" height="810" alt={k === type ? `${title}, a project like this` : ""} loading="lazy" decoding="async" />
          ))}
        </a>
        <figcaption><b>What you get, for example</b><span>{SHOTS[type][1]}: {SHOTS[type][2]}. <a href={`/work/${SHOTS[type][0]}/`}>See the case study</a></span></figcaption>
      </figure>
      <div className="cc2-out" aria-live="polite">
        <p className="cc2-k">Estimated cost</p>
        <p className="cc2-price">{f(low)}<span> to {f(high)}</span></p>
        <p className="cc2-w">About {weeks} {weeks === 1 ? "week" : "weeks"} of design work</p>
        <p className="cc2-n">A rough guide, not a quote. Projects start at {usd(PROJECT_FROM)} and you get a fixed price in writing first.</p>
      </div>
    </div>
  );
}
