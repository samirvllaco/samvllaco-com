"use client";
import { useEffect, useRef, useState } from "react";

/* A screen that shows its still image and plays its build-in animation on hover.
   On touch screens, where there is no hover, it plays while it is on screen.
   The still is a lazy <img>, so screens below the fold cost nothing on first load;
   the video sits on top, loads only when it first plays, and fades in once frames are ready. */
export default function HoverVideo({ src, poster, width, height, label }) {
  const ref = useRef(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const canHover = window.matchMedia("(hover: hover)").matches;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    const play = () => { v.currentTime = 0; const p = v.play(); if (p && p.catch) p.catch(() => {}); };
    const stop = () => { v.pause(); setOn(false); };
    const shown = () => setOn(true);
    v.addEventListener("playing", shown);
    const box = v.parentElement;
    if (canHover) {
      box.addEventListener("mouseenter", play);
      box.addEventListener("mouseleave", stop);
      return () => { v.removeEventListener("playing", shown); box.removeEventListener("mouseenter", play); box.removeEventListener("mouseleave", stop); };
    }
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? play() : stop()), { threshold: 0.6 });
    io.observe(v);
    return () => { v.removeEventListener("playing", shown); io.disconnect(); };
  }, []);
  return (
    <span className="hv">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={poster} width={width} height={height} alt={label} loading="lazy" />
      <video ref={ref} src={src} width={width} height={height} muted loop playsInline preload="none" aria-hidden="true" className={on ? "is-on" : undefined} />
    </span>
  );
}
