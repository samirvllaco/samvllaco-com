"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";

// Reveal the actual footer behind the project wall, not the wall itself.
// Keep its normal flow dimensions, and reset on focus, reduced motion and navigation.
export default function FootParallax() {
  const path = usePathname();
  useEffect(() => {
    const f = document.querySelector(".site-footer");
    const panel = f?.querySelector(":scope > .wrap");
    if (!panel) return;
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let offset = 0;
    const reset = () => { offset = 0; f.classList.remove("fp-on"); f.style.removeProperty("--fp"); };
    const paint = () => {
      frame = 0;
      const wall = f.querySelector(".wall");
      if (mq.matches || !wall || !wall.getClientRects().length || panel.contains(document.activeElement)) { reset(); return; }
      // Measure the untransformed panel in viewport coordinates; offsetTop can be
      // relative to body rather than the footer, which double-counts page position.
      const top = panel.getBoundingClientRect().top - offset;
      const span = Math.max(1, Math.min(panel.offsetHeight, innerHeight));
      const progress = Math.min(1, Math.max(0, (innerHeight - top) / span));
      offset = -Math.round(Math.min(160, span * .3) * (1 - progress));
      f.style.setProperty("--fp", offset + "px");
      f.classList.toggle("fp-on", offset < 0);
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(paint); };
    const resize = new ResizeObserver(schedule);
    resize.observe(f); resize.observe(panel);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    mq.addEventListener("change", schedule);
    panel.addEventListener("focusin", reset);
    panel.addEventListener("focusout", schedule);
    schedule();
    return () => {
      cancelAnimationFrame(frame); resize.disconnect();
      window.removeEventListener("scroll", schedule); window.removeEventListener("resize", schedule);
      mq.removeEventListener("change", schedule);
      panel.removeEventListener("focusin", reset); panel.removeEventListener("focusout", schedule);
      reset();
    };
  }, [path]);
  return null;
}
