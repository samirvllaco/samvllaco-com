"use client";
import { useEffect, useRef, useState } from "react";

/* A screen with its build-in animation. 2 Dec 2026 (owner: "when you scroll the animation starts from zero and hurts
   eyes ... remove"; replaces "plays once on scroll" of 29 Nov): scrolling never starts it, so the finished screen stays
   put. With a mouse, hovering plays the build-in from the start, softly cross-faded in, and it rests on its last frame,
   which matches the still. The video loads only when first hovered. Reduced motion keeps the still. */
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
    return () => { v.removeEventListener("playing", shown); if (fine) box.removeEventListener("mouseenter", play); };
  }, []);
  return (
    <span className="hv">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={poster} width={width} height={height} alt={label} loading="lazy" />
      <video ref={ref} src={src} width={width} height={height} muted playsInline preload="none" aria-hidden="true" className={on ? "is-on" : undefined} />
    </span>
  );
}
