"use client";
import { useEffect } from "react";
import { finePointer, loadPlugins, onLive, reduced } from "../lib/motion";

// Case study hero motion (owner, 3 Dec 2026: "first thing on single work shouldn't be CTA, it should be a creatively
// animated GSAP hero image"). The entrance is CSS so the first frame is already the hero (no wait for GSAP, no blank):
// the frame settles from a slight 3D tilt while the picture eases out of a soft zoom and one light sweeps across it,
// transforms only, nothing fades. GSAP then takes over: scrolling past, the picture drifts up inside its frame and the
// frame eases back a touch (ScrollTrigger scrub); with a mouse, the frame leans toward the pointer (4 degrees at most)
// and the light follows it. Reduced motion: a still picture.
export default function CaseHero() {
  useEffect(() => {
    const hero = document.querySelector(".case .case-hero");
    if (!hero || reduced()) return undefined;
    const inner = hero.querySelector(".case-hero-in");
    let gone = false, st = null, off = () => {}, t = 0, cancelSettle = () => {};
    // GSAP takes the transforms only once the CSS entrance has finished (it waits for the intro to lift first).
    const settled = new Promise((res) => {
      const done = () => { clearTimeout(t); hero.removeEventListener("animationend", end); res(); };
      cancelSettle = done;
      const end = (e) => { if (e.target === hero && e.animationName === "ch-tilt") done(); };
      hero.addEventListener("animationend", end);
      const tick = () => { if (document.documentElement.classList.contains("no-intro")) t = setTimeout(done, 1800); else t = setTimeout(tick, 200); };
      tick();
    });
    const stopLive = onLive(() => Promise.all([loadPlugins("ScrollTrigger"), settled]).then(([g]) => {
      if (!g || gone) return;
      hero.classList.add("ch-done");
      st = g.timeline({ scrollTrigger: { trigger: hero, start: "top 30%", end: "bottom top", scrub: 0.6 } })
        .to(inner, { yPercent: -6, scale: 1.06, ease: "none" }, 0)
        .to(hero, { scale: 0.97, ease: "none" }, 0);
      if (!finePointer()) return;
      const rx = g.quickTo(hero, "rotationX", { duration: 0.6, ease: "power3.out" });
      const ry = g.quickTo(hero, "rotationY", { duration: 0.6, ease: "power3.out" });
      g.set(hero, { transformPerspective: 1400 });
      const move = (e) => {
        const r = hero.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        rx(-y * 4); ry(x * 4);
        hero.style.setProperty("--hx", `${(x + 0.5) * 100}%`);
      };
      const leave = () => { rx(0); ry(0); };
      hero.addEventListener("pointermove", move);
      hero.addEventListener("pointerleave", leave);
      off = () => { hero.removeEventListener("pointermove", move); hero.removeEventListener("pointerleave", leave); };
    }));
    return () => { gone = true; stopLive(); cancelSettle(); off(); if (st) { st.scrollTrigger && st.scrollTrigger.kill(); st.kill(); } };
  }, []);
  return null;
}
