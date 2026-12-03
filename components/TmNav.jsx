"use client";
import { useRef } from "react";
import { reduced } from "../lib/motion";

// Arrows for the review rows (owner, 3 Dec 2026: "apply all", after Klarna and Front on Mobbin): the rows slide with the
// scroll on wide screens, which makes a long quote hard to finish. The first arrow press takes the rows off the scroll
// timeline right where they are (their current offset becomes the scroll position, so nothing jumps) and from then on
// both rows move one card per press.
const Arrow = ({ d }) => <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>;

export default function TmNav() {
  const el = useRef(null);
  const go = (d) => {
    const sec = el.current?.closest(".bx-sec");
    if (!sec) return;
    const rows = [...sec.querySelectorAll(".tm-row")];
    if (!sec.classList.contains("tm-manual")) {
      const at = rows.map((r) => { const t = r.firstElementChild; const m = getComputedStyle(t).transform; return m && m !== "none" ? -new DOMMatrix(m).m41 : r.scrollLeft; });
      sec.classList.add("tm-manual");
      rows.forEach((r, k) => { r.scrollLeft = at[k]; });
    }
    rows.forEach((r) => { const c = r.querySelector(".tm-card"); const step = c ? c.getBoundingClientRect().width + 20 : 420; r.scrollBy({ left: d * step, behavior: reduced() ? "auto" : "smooth" }); });
  };
  return (
    <div className="tm-nav" ref={el}>
      <button type="button" className="sd-btn" aria-label="Previous reviews" onClick={() => go(-1)}><Arrow d="M19 12H5M11 6l-6 6 6 6" /></button>
      <button type="button" className="sd-btn" aria-label="Next reviews" onClick={() => go(1)}><Arrow d="M5 12h14M13 6l6 6-6 6" /></button>
    </div>
  );
}
