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
  const pointer = useRef(null);
  const touched = useRef(false);
  const cancelHint = useRef(() => {});
  useEffect(() => {
    const el = box.current;
    if (!el || reduced()) return undefined;
    const timers = [];
    let seen = false, live = false, done = false;
    const stop = () => { timers.splice(0).forEach(clearTimeout); };
    cancelHint.current = stop;
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    const play = () => {
      if (done || touched.current || !seen || !live || document.hidden || mq.matches) return;
      done = true;
      [[24, 300], [76, 1100], [50, 1900]].forEach(([v, ms]) => timers.push(setTimeout(() => {
        if (!touched.current && seen && !document.hidden && !mq.matches) setP(v);
      }, ms)));
    };
    const quiet = () => {
      if (document.hidden || mq.matches) { stop(); if (!touched.current) setP(50); }
      else play();
    };
    const off1 = watch(el, (on, entry) => {
      seen = on && entry.intersectionRatio >= 0.6;
      if (!seen) { stop(); if (!touched.current) setP(50); }
      else play();
    }, { threshold: 0.6 });
    const off2 = onLive(() => { live = true; play(); });
    document.addEventListener("visibilitychange", quiet);
    mq.addEventListener("change", quiet);
    return () => { off1(); off2 && off2(); stop(); cancelHint.current = () => {}; document.removeEventListener("visibilitychange", quiet); mq.removeEventListener("change", quiet); };
  }, []);
  const at = (x) => {
    const r = box.current.getBoundingClientRect();
    setP(Math.round(Math.min(100, Math.max(0, ((x - r.left) / r.width) * 100))));
  };
  const interact = () => { touched.current = true; cancelHint.current(); };
  const down = (e) => {
    if (!e.isPrimary || e.button !== 0) return;
    interact(); pointer.current = e.pointerId; setDrag(true);
    e.currentTarget.setPointerCapture(e.pointerId); at(e.clientX);
  };
  const move = (e) => { if (pointer.current === e.pointerId) at(e.clientX); };
  const up = (e) => {
    if (pointer.current !== e.pointerId) return;
    pointer.current = null; setDrag(false);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
  };
  const key = (e) => {
    const k = { ArrowLeft: -5, ArrowDown: -5, ArrowRight: 5, ArrowUp: 5 }[e.key];
    if (k === undefined && e.key !== "Home" && e.key !== "End") return;
    e.preventDefault(); interact();
    setP((v) => (e.key === "Home" ? 0 : e.key === "End" ? 100 : Math.min(100, Math.max(0, v + k))));
  };
  return (
    <div className={`cmp-wrap ${className}`}>
    <div className={`cmp ${drag ? "is-drag" : ""}`} ref={box} style={{ aspectRatio: `${width} / ${height}`, "--p": `${p}%` }} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onLostPointerCapture={up}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="cmp-img" src={after} width={width} height={height} alt={afterAlt} loading="lazy" decoding="async" draggable="false" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="cmp-img cmp-before" src={before} width={width} height={height} alt={beforeAlt} loading="lazy" decoding="async" draggable="false" />
      <span className="cmp-bar" aria-hidden="true" />
      <button type="button" className="sd-btn cmp-knob" role="slider" aria-label="Compare before and after" aria-orientation="horizontal" aria-valuemin={0} aria-valuemax={100} aria-valuenow={p} aria-valuetext={p > 50 ? `${p}% before` : p < 50 ? `${100 - p}% after` : "Half before, half after"} onKeyDown={key} onFocus={interact}>
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M9 6 3 12l6 6M15 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </button>
    </div>
    <p className="cmp-cap" aria-hidden="true"><span>Before</span><span>After</span></p>
    </div>
  );
}
