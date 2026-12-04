"use client";
import { useEffect, useRef } from "react";
import { onLive, reduced, watch } from "../lib/motion";

// The AI sphere (owner, 4 Dec 2026: "first video was better from Higgsfield so we use theirs"): Sam's glass sphere as a
// 5 s loop, the one face of AI on the site (the bento ball and the empty Ask Sam's AI chat). The still shows first; the
// clip loads after the first interaction, plays only while on screen, and never with reduced motion.
export default function AiSphere({ className = "" }) {
  const v = useRef(null);
  useEffect(() => {
    const el = v.current;
    if (!el || reduced()) return;
    let seen = false, live = false;
    const sync = () => {
      if (!live) return;
      if (seen) { if (!el.getAttribute("src")) el.setAttribute("src", "/media/ai-sphere.mp4?v=1"); el.play().catch(() => {}); }
      else el.pause();
    };
    const offSeen = watch(el, (on) => { seen = on; sync(); }, { rootMargin: "200px" });
    const offLive = onLive(() => { live = true; sync(); });
    return () => { offSeen(); offLive?.(); };
  }, []);
  return (
    <span className={`ai-sphere ${className}`.trim()} aria-hidden="true">
      <video ref={v} muted loop playsInline preload="none" poster="/media/ai-sphere.webp?v=1" width="400" height="400" />
    </span>
  );
}
