"use client";
import { useEffect, useRef } from "react";

// Footer corner: a slow loop of black chrome ribbons (owner, 3 Dec 2026, "slight blue"; made with Higgsfield and
// recoloured to the brand blues). The video loads only when the footer comes near and plays only while on screen;
// reduced motion keeps the still.
export default function FootRibbon() {
  const ref = useRef(null);
  useEffect(() => {
    const v = ref.current;
    if (!v || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let loaded = false;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        if (!loaded) { loaded = true; v.querySelectorAll("source").forEach((s) => { s.src = s.dataset.src; }); v.load(); }
        v.play().catch(() => {});
      } else v.pause();
    }, { rootMargin: "200px 0px" });
    io.observe(v);
    return () => io.disconnect();
  }, []);
  return (
    <div className="foot-rib" aria-hidden="true">
      <video ref={ref} muted loop playsInline preload="none" poster="/foot/ribbons.webp" width="960" height="540">
        <source data-src="/foot/ribbons.webm" type="video/webm" />
        <source data-src="/foot/ribbons.mp4" type="video/mp4" />
      </video>
    </div>
  );
}
