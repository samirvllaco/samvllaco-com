"use client";
import { useEffect, useRef, useState } from "react";
import { onLive, reduced, watch } from "../lib/motion";

/* Before and after slider (6 Dec 2026): two real images of the same product card, one drag handle. Pointer, touch and
   keyboard (arrows, Home, End) all move it. Once, when it first scrolls into view, the line sweeps across to show it
   can be dragged; touching it ends the hint. Reduced motion gets no sweep. */
export default function CompareSlider({ before, after, width, height, beforeAlt, afterAlt, className = "" }) {
  const box = useRef(null);
  const [p, setP] = useState(50);
  const [drag, setDrag] = useState(false);
  const touched = useRef(false);
  useEffect(() => {
    const el = box.current;
    if (!el || reduced()) return undefined;
    const timers = [];
    let seen = false, live = false, done = false;
    const play = () => {
      if (done || !seen || !live) return;
      done = true;
      [[24, 300], [76, 1100], [50, 1900]].forEach(([v, ms]) => timers.push(setTimeout(() => { if (!touched.current && !document.hidden) setP(v); }, ms)));
    };
    const off1 = watch(el, (on) => { seen = on; play(); }, { threshold: 0.6 });
    const off2 = onLive(() => { live = true; play(); });
    return () => { off1(); off2 && off2(); timers.forEach(clearTimeout); };
  }, []);
  const at = (x) => {
    const r = box.current.getBoundingClientRect();
    setP(Math.round(Math.min(100, Math.max(0, ((x - r.left) / r.width) * 100))));
  };
  const down = (e) => { touched.current = true; setDrag(true); e.currentTarget.setPointerCapture(e.pointerId); at(e.clientX); };
  const move = (e) => { if (drag) at(e.clientX); };
  const up = (e) => { setDrag(false); if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId); };
  const key = (e) => {
    const k = { ArrowLeft: -5, ArrowDown: -5, ArrowRight: 5, ArrowUp: 5 }[e.key];
    if (k === undefined && e.key !== "Home" && e.key !== "End") return;
    e.preventDefault(); touched.current = true;
    setP((v) => (e.key === "Home" ? 0 : e.key === "End" ? 100 : Math.min(100, Math.max(0, v + k))));
  };
  return (
    <div className={`cmp ${drag ? "is-drag" : ""} ${className}`} ref={box} style={{ aspectRatio: `${width} / ${height}`, "--p": `${p}%` }} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="cmp-img" src={after} width={width} height={height} alt={afterAlt} loading="lazy" decoding="async" draggable="false" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="cmp-img cmp-before" src={before} width={width} height={height} alt={beforeAlt} loading="lazy" decoding="async" draggable="false" />
      <span className="cmp-tag cmp-l" aria-hidden="true">Before</span>
      <span className="cmp-tag cmp-r" aria-hidden="true">After</span>
      <span className="cmp-bar" aria-hidden="true" />
      <button type="button" className="cmp-knob" role="slider" aria-label="Compare before and after" aria-orientation="horizontal" aria-valuemin={0} aria-valuemax={100} aria-valuenow={p} aria-valuetext={p > 50 ? `${p}% before` : p < 50 ? `${100 - p}% after` : "Half before, half after"} onKeyDown={key}>
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M9 6 3 12l6 6M15 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </button>
    </div>
  );
}
