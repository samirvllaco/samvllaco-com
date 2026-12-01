"use client";
import { useEffect, useRef, useState } from "react";
import { reduced } from "../lib/motion";

// Free audit, right side (owner, 1 Dec 2026: "make it left and right, right should be an image, something like this",
// after grafit.agency's proof panel): a dark panel with a dot texture, one real client review at a time (word for word
// from lib/testimonials.js, no client names), a stat card with a real number, three tabs whose lines fill as a timer and
// move to the next review, and the "Trusted by" logos. A click on a tab opens it and restarts its timer; hover pauses;
// reduced motion never rotates.
const MS = 7000;

export default function FaProof({ items, logos, work = [] }) {
  const [i, setI] = useState(0);
  const [run, setRun] = useState(0);
  const [hold, setHold] = useState(false);
  const still = useRef(false);
  useEffect(() => { still.current = reduced(); }, []);
  useEffect(() => {
    if (hold || still.current) return undefined;
    const t = setTimeout(() => setI((k) => (k + 1) % items.length), MS);
    return () => clearTimeout(t);
  }, [i, run, hold, items.length]);
  const it = items[i];
  return (
    <aside className="fap" aria-label="What clients say" onPointerEnter={() => setHold(true)} onPointerLeave={() => setHold(false)}>
      <div className="fap-dots" aria-hidden="true" />
      <p className="fap-k">What clients say</p>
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
        <a className="fap-work" href={`/work/${work[i % work.length].slug}/`}>
          {work.map((w, k) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={w.slug} className={k === i % work.length ? "is-on" : undefined} src={w.src} width={w.w} height={w.h} alt={k === i % work.length ? w.alt : ""} loading="lazy" decoding="async" />
          ))}
          <span className="fap-work-cap"><b>{work[i % work.length].title}</b>See the case study</span>
        </a>
      ) : null}
      <div className="fap-stat">
        <b>5.0</b>
        <span>Average rating from 200+ client reviews</span>
      </div>
      <div className="fap-tabs" role="tablist" aria-label="Reviews">
        {items.map((t, k) => (
          <button key={t.project} type="button" role="tab" aria-selected={k === i} className={k === i ? "is-on" : undefined} style={{ "--ms": `${MS}ms` }} onClick={() => { setI(k); setRun((n) => n + 1); }}>
            <i aria-hidden="true"><s key={`${k}-${i}-${run}`} className={k === i && !hold ? "is-run" : k === i ? "is-full" : undefined} /></i>
            {t.project}
          </button>
        ))}
      </div>
      <p className="fap-trust">Trusted by designers and engineers working at</p>
      <ul className="fap-logos">
        {logos.map(([id, name, svg]) => <li key={id} aria-label={name}><span dangerouslySetInnerHTML={{ __html: svg }} /></li>)}
      </ul>
    </aside>
  );
}
