"use client";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

// The bento's canvas work (the dithered sphere, the client dots) loads only when the bento is about to scroll in.
const BentoRun = dynamic(() => import("./BentoRun"), { ssr: false });

export default function BentoLazy() {
  const ref = useRef(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current?.closest(".bx2");
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); io.disconnect(); } }, { rootMargin: "600px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  // Pointing at the pipeline cell replays the design to code story from the start (owner Loom, 15 Dec 2026: "on hover we
  // can re-animate it, I mean restart animation"). The story is CSS animations, so one frame of animation: none rewinds
  // them all together and they start again in step. Mouse only, and never with reduced motion.
  useEffect(() => {
    const sec = ref.current?.closest(".bx2");
    const cell = sec?.querySelector(".bx2-a");
    if (!sec || !cell || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const replay = (e) => {
      if (e.pointerType && e.pointerType !== "mouse") return;
      cancelAnimationFrame(frame);
      sec.classList.add("bx3-replay");
      frame = requestAnimationFrame(() => { frame = requestAnimationFrame(() => sec.classList.remove("bx3-replay")); });
    };
    cell.addEventListener("pointerenter", replay);
    return () => { cancelAnimationFrame(frame); cell.removeEventListener("pointerenter", replay); };
  }, []);
  return <span ref={ref} hidden>{on ? <BentoRun at={ref} /> : null}</span>;
}
