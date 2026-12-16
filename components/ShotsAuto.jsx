"use client";
import { useEffect, useRef } from "react";

// The project row moves by itself (owner Loom, 15 Dec 2026: "this one always stays fixed, which doesn't make sense, so
// we need to animate this smoothly, slowly, and kind of have a slider with timer without like a line, but without
// taking too much attention because people should focus here"). One screen every few seconds, easing there and back
// again rather than snapping home, and no progress line anywhere. It holds still the moment anyone touches it, when
// the tab is hidden, when it is off screen, and for anyone who asked for less motion.
export default function ShotsAuto({ children, ms = 4200, ...rest }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    let held = false, on = false, dir = 1, resume = 0, timer = 0;
    const step = () => {
      const max = el.scrollWidth - el.clientWidth;
      if (max < 24) return;
      if (held || !on || document.hidden || performance.now() < resume) return;
      const item = el.querySelector("li");
      const by = item ? item.getBoundingClientRect().width + 12 : 160;
      if (dir > 0 && el.scrollLeft >= max - 4) dir = -1;
      else if (dir < 0 && el.scrollLeft <= 4) dir = 1;
      el.scrollBy({ left: dir * by, behavior: "smooth" });
    };
    const hold = () => { held = true; };
    const free = () => { held = false; resume = performance.now() + 2600; };
    el.addEventListener("pointerenter", hold); el.addEventListener("pointerleave", free);
    el.addEventListener("pointerdown", hold); el.addEventListener("focusin", hold); el.addEventListener("focusout", free);
    window.addEventListener("pointerup", free);
    el.addEventListener("wheel", free, { passive: true });
    const io = new IntersectionObserver(([e]) => { on = e.isIntersecting; }, { threshold: 0.3 });
    io.observe(el);
    timer = setInterval(step, ms);
    return () => {
      clearInterval(timer); io.disconnect();
      el.removeEventListener("pointerenter", hold); el.removeEventListener("pointerleave", free);
      el.removeEventListener("pointerdown", hold); el.removeEventListener("focusin", hold); el.removeEventListener("focusout", free);
      window.removeEventListener("pointerup", free); el.removeEventListener("wheel", free);
    };
  }, [ms]);
  return <ul ref={ref} {...rest}>{children}</ul>;
}
