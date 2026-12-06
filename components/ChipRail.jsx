"use client";
import { useEffect, useId, useRef, useState } from "react";
import { reduced, revealHorizontal } from "../lib/motion";

export default function ChipRail({ children, label }) {
  const rail = useRef(null);
  const id = useId();
  const [edges, setEdges] = useState({ left: false, right: false });
  useEffect(() => {
    const el = rail.current;
    if (!el) return;
    const sync = () => {
      const left = el.scrollLeft > 2;
      const right = el.scrollLeft + el.clientWidth < el.scrollWidth - 2;
      setEdges(old => old.left === left && old.right === right ? old : { left, right });
    };
    sync();
    el.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(sync) : null;
    ro?.observe(el);
    Array.from(el.children).forEach(child => ro?.observe(child));
    document.fonts?.ready.then(sync);
    return () => { el.removeEventListener("scroll", sync); window.removeEventListener("resize", sync); ro?.disconnect(); };
  }, []);
  const move = direction => rail.current?.scrollBy({ left: direction * Math.max(88, rail.current.clientWidth * .75), behavior: reduced() ? "instant" : "smooth" });
  const reveal = (e, smooth) => {
    const item = e.target.closest("button");
    if (!item || item.disabled) return;
    if (smooth) requestAnimationFrame(() => { if (item.isConnected) revealHorizontal(rail.current, item); });
    else if (item.matches(":focus-visible")) revealHorizontal(rail.current, item, false);
  };
  const arrow = (direction, disabled) => <button type="button" className="sd-btn wf2-arrow" aria-label={direction < 0 ? "Scroll categories left" : "Scroll categories right"} aria-controls={id} disabled={disabled} onClick={() => move(direction)}><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={direction < 0 ? "m15 6-6 6 6 6" : "m9 6 6 6-6 6"}/></svg></button>;
  return <div className="wf2-rail" data-overflow={edges.left || edges.right ? "yes" : "no"}>
    {arrow(-1,!edges.left)}
    <div id={id} ref={rail} className="dir-chips ig2-chips" role="group" aria-label={label} data-drag="" data-reveal-own="" onClick={e => reveal(e, true)} onFocus={e => reveal(e, false)}>{children}</div>
    {arrow(1,!edges.right)}
  </div>;
}
