"use client";
import { useEffect, useRef, useState } from "react";
import { reduced } from "../lib/motion";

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
  const hold = false;
  const still = useRef(false);
  useEffect(() => { still.current = reduced(); }, []);
  useEffect(() => {
    if (hold || still.current) return undefined;
    const t = setTimeout(() => setI((k) => (k + 1) % items.length), MS);
    return () => clearTimeout(t);
  }, [i, run, hold, items.length]);
  const it = items[i];
  return (
    <aside className={`fap${wall.length ? " has-wall" : ""}`} aria-label="What clients say">
      <p className="fap-k"><span>What clients say</span><span className="fap-k-r"><b>5.0</b> from 200+ reviews</span></p>
      <div className="fap-qs">
        {items.map((t) => (
          <div key={`g-${t.project}`} className="fap-q fap-ghost" aria-hidden="true">
            <blockquote>&ldquo;{t.quote}&rdquo;</blockquote>
            <p className="fap-cap"><span className="fap-stars">★★★★★</span>{t.project}, {t.when}</p>
          </div>
        ))}
        <figure className={`fap-q${run || i ? " is-swap" : ""}`} key={i}>
          <blockquote>&ldquo;{it.quote}&rdquo;</blockquote>
          <figcaption><span className="fap-stars" aria-label={`Rated ${it.rating || "5.0"} out of 5`}>★★★★★</span>{it.project}, {it.when}</figcaption>
        </figure>
      </div>
      {/* The work under the reviews: one project per tab, it changes with the review (owner, 1 Dec 2026). All three sit in
          one cell, so nothing moves when they swap. */}
      {work.length ? (
        <a className="fap-work" href={`/work/${work[i % work.length].slug}/`} style={{ background: work[i % work.length].bg }}>
          {work.map((w, k) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={w.slug} className={k === i % work.length ? "is-on" : undefined} src={w.src} width={w.w} height={w.h} alt={k === i % work.length ? w.alt : ""} loading="lazy" decoding="async" />
          ))}
          <span className="fap-work-cap"><b>{work[i % work.length].title}</b>See the case study</span>
        </a>
      ) : null}
      <div className="fap-tabs" role="tablist" aria-label="Reviews">
        {items.map((t, k) => (
          <button key={t.project} type="button" role="tab" aria-selected={k === i} className={k === i ? "is-on" : undefined} style={{ "--ms": `${MS}ms` }} onClick={() => { setI(k); setRun((n) => n + 1); }}>
            <i aria-hidden="true"><s key={`${k}-${i}-${run}`} className={k === i && !hold ? "is-run" : k === i ? "is-full" : undefined} /></i>
            {t.project}
          </button>
        ))}
      </div>
      <p className="fap-trust">Trusted by designers and engineers working at</p>
      {/* The logos drift sideways in an endless row, faded at both edges (owner, 2 Dec 2026: "fade left right and make
          it move"); two copies so it never ends. Waits for the first interaction, pauses on hover, still for reduced motion. */}
      <div className="fap-marq">
        <ul className="fap-logos">
          {logos.map(([id, name, svg]) => <li key={id} aria-label={name}><span dangerouslySetInnerHTML={{ __html: svg }} /></li>)}
        </ul>
        <ul className="fap-logos" aria-hidden="true">
          {logos.map(([id, name, svg]) => <li key={id}><span dangerouslySetInnerHTML={{ __html: svg }} /></li>)}
        </ul>
      </div>
    </aside>
  );
}
