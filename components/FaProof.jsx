"use client";
import { useEffect, useRef, useState } from "react";
import { reduced } from "../lib/motion";
import RatingStars from "./RatingStars";

// Free audit, right side (owner, 1 Dec 2026: "make it left and right, right should be an image, something like this",
// after grafit.agency's proof panel): a dark panel with a dot texture, one real client review at a time (word for word
// from lib/testimonials.js, no client names), a stat card with a real number, three tabs whose lines fill as a timer and
// move to the next review, and the "Trusted by" logos. It moves by itself, hover included (owner, Loom 1 Dec 2026: "this
// should auto-move by itself"); a click on a tab opens it and restarts its timer; reduced motion never rotates.
const MS = 7000;

export default function FaProof({ items, logos, work = [], wall = [] }) {
  // wall: the panel sits left of the form (owner, 4 Dec 2026). The screen wall behind it is gone ("don't use this image
  // in bg"); the panel keeps its own review, work shot, tabs and logos.
  const [i, setI] = useState(0);
  const [run, setRun] = useState(0);
  const [hold, setHold] = useState(true);
  const still = useRef(false);
  useEffect(() => { still.current = reduced(); }, []);
  useEffect(() => {
    if (hold || still.current) return undefined;
    const t = setTimeout(() => setI((k) => (k + 1) % items.length), MS);
    return () => clearTimeout(t);
  }, [i, run, hold, items.length]);
  const it = items[i];
  // Keep this portfolio example independent of testimonial selection: no implied client match.
  const featured = work[0];
  return (
    <aside className={`fap${wall.length ? " has-wall" : ""}`} aria-label="What clients say">
      <p className="fap-k"><span>What clients say</span><span className="fap-k-r">Selected client reviews</span></p>
      <div className="fap-qs">
        {items.map((t) => (
          <div key={`g-${t.project}`} className="fap-q fap-ghost" aria-hidden="true">
            <blockquote>&ldquo;{t.quote}&rdquo;</blockquote>
            <p className="fap-cap"><RatingStars rating={t.rating} className="fap-stars" />{t.project}, {t.when}</p>
          </div>
        ))}
        <figure className={`fap-q${run || i ? " is-swap" : ""}`} key={i}>
          <blockquote>&ldquo;{it.quote}&rdquo;</blockquote>
          <figcaption>{it.rating ? <RatingStars rating={it.rating} className="fap-stars" /> : null}{it.project}, {it.when}</figcaption>
        </figure>
      </div>
      {/* Independent portfolio example, not attributed to the reviewer. */}
      {featured ? (
        <a className="fap-work" href={`/work/${featured.slug}/`} style={{ background: featured.bg }}>
          {[featured].map((w) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={w.slug} className="is-on" src={w.src} width={w.w} height={w.h} alt={w.alt} loading="lazy" decoding="async" />
          ))}
          <span className="fap-work-cap"><b>{featured.title}</b>Portfolio example</span>
        </a>
      ) : null}
      <div className="fap-tabs" role="group" aria-label="Choose a client review">
        {items.map((t, k) => (
          <button key={t.project} type="button" aria-pressed={k === i} className={k === i ? "is-on" : undefined} style={{ "--ms": `${MS}ms` }} onClick={() => { setHold(true); setI(k); setRun((n) => n + 1); }}>
            <i aria-hidden="true"><s key={`${k}-${i}-${run}`} className={k === i && !hold ? "is-run" : k === i ? "is-full" : undefined} /></i>
            {t.project}
          </button>
        ))}
      </div>
      <a className="fap-trust" href="/#reviews">Read more client reviews</a>
    </aside>
  );
}
