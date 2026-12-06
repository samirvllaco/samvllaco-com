"use client";
import { useEffect } from "react";
import { loadPlugins, onLive, reduced } from "../lib/motion";

// Case study motion (owner, 28 Nov 2026: "use GSAP animation on single work as well to reveal work and show them in
// creative layouts"). The screens sit in even rows (one full, then two pairs of equal height; owner, 29 Nov 2026: "no
// empty spaces or uneven cards"). Each screen opens from a soft inset clip and settles from a slight zoom as it scrolls in,
// its caption rises a few pixels (transform only, the words keep their contrast), and a long page scrolls through its
// frame. Only screens below the first screen start hidden, so the first frame never
// changes; reduced motion and no JS show everything still. ScrollTrigger runs it (owner, 28 Nov 2026: "do all"): one
// batch opens the screens that arrive together one after the other (a pair opens left then right).
export default function CaseMotion() {
  useEffect(() => {
    if (reduced()) return;
    const media = [...document.querySelectorAll(".case .case-shot > :first-child, .case .case-fig")];
    if (!media.length) return;
    let gone = false, mm = null, batch = [];
    const capOf = (m) => m.parentElement && m.parentElement.querySelector(":scope > figcaption");
    const off = onLive(() => loadPlugins("ScrollTrigger").then((g) => {
      if (!g || gone) return;
      const ST = window.ScrollTrigger;
      const wait = media.filter((m) => m.getBoundingClientRect().top > innerHeight * 0.92);
      wait.forEach((m) => {
        g.set(m, { clipPath: "inset(10% 7% 10% 7% round 6px)", scale: 1.06, y: 48, transformOrigin: "50% 60%" });
        const cap = capOf(m);
        if (cap) g.set(cap, { y: 16 });
      });
      batch = ST.batch(wait, {
        start: "top 88%",
        once: true,
        onEnter: (els) => {
          g.to(els, { clipPath: "inset(0% 0% 0% 0% round 6px)", scale: 1, y: 0, duration: 1.2, stagger: 0.12, ease: "expo.out", clearProps: "clipPath,scale,transformOrigin" });
          const caps = els.map(capOf).filter(Boolean);
          if (caps.length) g.to(caps, { y: 0, duration: 0.9, stagger: 0.12, delay: 0.15, ease: "power3.out" });
        },
      });
      // A long page scrolls through its 16:9 frame as the frame passes the middle of the screen (owner, 29 Nov 2026).
      mm = g.matchMedia();
      mm.add("(min-width: 0px)", () => {
        const frames = [...document.querySelectorAll(".case-tall")].filter((f) => f.querySelector("img"));
        frames.forEach((f) => {
          const img = f.querySelector("img");
          f.classList.add("is-gs");
          g.fromTo(img, { y: 0 }, { y: () => -Math.max(0, img.offsetHeight - f.clientHeight), ease: "none", scrollTrigger: { trigger: f, start: "top 70%", end: "bottom 30%", scrub: 0.6, invalidateOnRefresh: true } });
        });
        return () => frames.forEach((f) => f.classList.remove("is-gs"));
      });
    }));
    return () => { gone = true; off(); batch.forEach((t) => t.kill()); if (mm) mm.revert(); };
  }, []);
  return null;
}
