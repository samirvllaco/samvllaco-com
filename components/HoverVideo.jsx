"use client";
import { useEffect, useRef, useState } from "react";

/* A screen with its build-in animation (owner, 29 Nov 2026: "animations should play once on scroll, only if they hover
   we can replay"): it plays once, from the start, the first time it is well in view, and rests on its last frame; with a
   mouse, hovering plays it again from the start. The still is a lazy <img>, so screens below the fold cost nothing on
   first load; the video loads only when it first plays and shows once frames are ready. Reduced motion keeps the still. */
export default function HoverVideo({ src, poster, width, height, label }) {
  const ref = useRef(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const v = ref.current;
    if (!v) return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const play = () => { try { v.currentTime = 0; } catch {} const p = v.play(); if (p && p.catch) p.catch(() => {}); };
    const shown = () => setOn(true);
    v.addEventListener("playing", shown);
    const box = v.parentElement;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (fine) box.addEventListener("mouseenter", play);
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { play(); io.disconnect(); } }, { threshold: 0.6 });
    io.observe(v);
    return () => { v.removeEventListener("playing", shown); if (fine) box.removeEventListener("mouseenter", play); io.disconnect(); };
  }, []);
  return (
    <span className="hv">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={poster} width={width} height={height} alt={label} loading="lazy" />
      <video ref={ref} src={src} width={width} height={height} muted playsInline preload="none" aria-hidden="true" className={on ? "is-on" : undefined} />
    </span>
  );
}
