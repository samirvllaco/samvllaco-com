"use client";
import Link from "next/link";
import { useEffect, useState } from "react";

// Floating case study navigation, shown after some scrolling:
// one centred bar: previous, all work, top (its border fills as you read), next.
// Left and right arrow keys also move between case studies.
const Arrow = ({ d }) => (
  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d={d} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
);

export default function CaseFab({ prev, next, more = [] }) {
  const [on, setOn] = useState(false);
  const [read, setRead] = useState(0);
  useEffect(() => {
    // The Top ring fills to the end of the case study, not the page: it is full once the end card reaches the bottom of
    // the screen and stays full below it (owner, 28 Nov 2026: "should be full since we finished the project, we don't
    // include other sections"). Same end point as the reading line (ReadLine.jsx).
    let raf = 0;
    const measure = () => {
      raf = 0;
      // The bar steps aside once the booking calendar comes up from the bottom of the screen, and comes back when you
      // scroll above it again (owner, 29 Nov 2026: "hide when it goes to the calendar").
      const band = document.querySelector(".book-band");
      const atCal = band ? band.getBoundingClientRect().top < window.innerHeight - 96 : false;
      setOn(window.scrollY > 700 && !atCal);
      const end = document.querySelector(".end-mark");
      const max = end ? end.getBoundingClientRect().bottom + window.scrollY - window.innerHeight : document.documentElement.scrollHeight - window.innerHeight;
      setRead(max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 1);
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(measure); };
    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    const onKey = (e) => {
      // Let focused controls (comparison sliders, scroll areas, video controls and dialogs) own their arrow keys.
      if (e.defaultPrevented || e.isComposing || e.repeat || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey || document.querySelector("dialog[open]")) return;
      const target = e.target;
      if (!(target instanceof Element) || target.isContentEditable || target.closest("input, textarea, select, button, a, video, audio, [role=slider], [role=tablist], [role=listbox], [role=dialog], [tabindex], [contenteditable]")) return;
      if (target !== document.body && target !== document.documentElement) return;
      if (e.key === "ArrowLeft" && prev) window.location.href = prev.href;
      if (e.key === "ArrowRight" && next) window.location.href = next.href;
    };
    window.addEventListener("keydown", onKey);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("scroll", onScroll); window.removeEventListener("keydown", onKey); };
  }, [prev, next]);
  function top() {
    const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  }
  const t = on ? 0 : -1;
  return (
    <>
    {/* A dark fade under the bar so it reads over bright screens (owner, 28 Nov 2026: "improve contrast, add black fade
        below on single work"). */}
    <div className={`case-fade${on ? " is-on" : ""}`} aria-hidden="true" />
    <nav className={`case-fab${on ? " is-on" : ""}`} aria-label="Case study navigation" aria-hidden={!on}>
      {prev ? <Link prefetch={false} href={prev.href} tabIndex={t} aria-label={`Previous case study: ${prev.title}`} className="case-fab-ic"><Arrow d="M19 12H5M11 6l-6 6 6 6" /><span className="case-fab-tip">{prev.title}</span></Link> : null}
      <Link prefetch={false} href="/work/" tabIndex={t}><Arrow d="M4 6h7v7H4zM13 6h7v7h-7zM4 15h7v3H4zM13 15h7v3h-7z" /> All work</Link>
      <button type="button" onClick={top} tabIndex={t} className="case-fab-top" style={{ "--read": read }} aria-label={`Back to top, ${Math.round(read * 100)}% read`}><Arrow d="M12 19V5M6 11l6-6 6 6" /> Top</button>
      {next ? (
        <span className="cf-next-wrap">
          <Link prefetch={false} href={next.href} tabIndex={t} className="case-fab-next">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {next.img ? <img className="cf-thumb" src={next.img} width="800" height="600" alt="" loading="lazy" /> : null}
            <span><small>Next</small>{next.title}</span><Arrow d="M5 12h14M13 6l6 6-6 6" />
          </Link>
          {more.length ? (
            <span className="cf-more" role="group" aria-label="More case studies">
              <span className="cf-more-k">You might also like</span>
              {more.map((m, j) => (
                <Link prefetch={false} key={m.href} href={m.href} tabIndex={t} style={{ "--j": j }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={m.img} width="800" height="600" alt="" loading="lazy" />
                  <span><b>{m.title}</b><em>{m.sub}</em></span>
                </Link>
              ))}
            </span>
          ) : null}
        </span>
      ) : null}
    </nav>
    </>
  );
}
