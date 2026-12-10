"use client";
import { useEffect, useRef } from "react";
import { measure, mutate } from "../lib/frame";
import { loop } from "../lib/motion";

// Keeps the tools row drifting left to right, and lets you swipe, drag or scroll it by hand.
export default function ToolTrack({ children, reverse = false, label = "Design and development tools" }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let stop = null, held = false, focused = false, resume = 0, last = performance.now(), pos = 0, drag = null, on = true;
    const half = () => el.scrollWidth / 2;
    const wrap = () => { const h = half(); if (el.scrollLeft <= 1) el.scrollLeft += h; else if (el.scrollLeft >= h + 1) el.scrollLeft -= h; };
    measure(() => { const h = half(); mutate(() => { el.scrollLeft = h; pos = h; }); }); // read with every other load-time measure, written after them (lib/frame.js)
    const live = () => document.documentElement.classList.contains("is-live");
    // pos keeps the sub-pixel position itself: the browser rounds scrollLeft, so reading it back each frame stalls the drift.
    const step = (now) => {
      const dt = Math.min(50, now - last); last = now;
      if (!held && !focused && now > resume && on && !reduce && live()) {
        if (Math.abs(el.scrollLeft - pos) > 2) pos = el.scrollLeft;
        pos += (reverse ? 1 : -1) * dt * 0.04;
        const h = half();
        if (pos <= 1) pos += h; else if (pos >= h + 1) pos -= h;
        el.scrollLeft = pos;
      } else { pos = el.scrollLeft; }
    };
    // On the shared GSAP clock (lib/motion.js loop), and only while the row is on screen (owner, 28 Nov 2026, "do all").
    const run = (go) => { if (go && !stop) { last = performance.now(); stop = loop(step); } if (!go && stop) { stop(); stop = null; } };
    const hold = () => { held = true; };
    const free = () => { held = false; resume = performance.now() + 1400; drag = null; el.classList.remove("is-drag"); };
    const down = (e) => { if (e.pointerType === "mouse") { drag = { x: e.clientX, s: el.scrollLeft }; el.classList.add("is-drag"); } hold(); };
    const move = (e) => { if (drag) { el.scrollLeft = drag.s - (e.clientX - drag.x); wrap(); } };
    const wheel = () => { resume = performance.now() + 1400; };
    const focus = () => { focused = true; };
    const blur = () => { focused = false; resume = performance.now() + 1400; };
    const key = (e) => { if (!["ArrowLeft","ArrowRight","Home","End"].includes(e.key)) return; e.preventDefault(); if (e.key === "Home") el.scrollLeft = 0; else if (e.key === "End") el.scrollLeft = el.scrollWidth - el.clientWidth; else el.scrollLeft += (e.key === "ArrowRight" ? 1 : -1) * 96; };
    el.addEventListener("focus", focus); el.addEventListener("blur", blur); el.addEventListener("keydown", key);
    el.addEventListener("pointerdown", down); window.addEventListener("pointermove", move); window.addEventListener("pointerup", free); window.addEventListener("pointercancel", free);
    el.addEventListener("touchstart", hold, { passive: true }); el.addEventListener("touchend", free); el.addEventListener("wheel", wheel, { passive: true });
    const io = new IntersectionObserver(([en]) => { on = en.isIntersecting; run(on); });
    io.observe(el);
    return () => { el.removeEventListener("focus", focus); el.removeEventListener("blur", blur); el.removeEventListener("keydown", key); run(false); io.disconnect(); el.removeEventListener("pointerdown", down); window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", free); window.removeEventListener("pointercancel", free); el.removeEventListener("touchstart", hold); el.removeEventListener("touchend", free); el.removeEventListener("wheel", wheel); };
  }, [reverse]);
  return <div className="tb-view tb-swipe" data-drag-own="" ref={ref} tabIndex={0} role="region" aria-label={label}>{children}</div>;
}
