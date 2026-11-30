"use client";
import { useEffect } from "react";
import { loadGsap } from "../lib/gsapLoad";
import { finePointer, reduced } from "../lib/motion";

// Gradient hover (owner, 29 Nov 2026: "use gradient on some hovers, faded, with a GSAP smooth appear"; then "make it
// rich blue gradient with my branding, add it to more places"). On the tool cards (home, /tools/, the Resources menu),
// the What I do cards, the service cards and the resources page cards a blurred streak of the brand blues (the card's ::before, see globals.css) fades in behind the card's content, settles from a slight zoom and
// tilt and leans toward the pointer; it fades out on leave. GSAP eases the card's --gh-* values; nothing is added to
// the card's markup. The bright part sits behind the thumbnail, so every word keeps 4.5:1. Mouse only; reduced motion
// gets the fade without the movement.
const SEL = ".hres-card, .tl-list a, .mx-tools-row a, .wd-card, .svc-card, .rs-grid a, .dir-card, .ig-news";

export default function GradHover() {
  useEffect(() => {
    if (!finePointer()) return undefined;
    const still = reduced();
    let g = null;
    const ready = loadGsap().then((x) => { g = x; return x; });
    // Each lit card is tracked, and fades on its own pointerleave (reliable, unlike a delegated pointerout), when the
    // page scrolls it out from under a still pointer, or when the window loses the pointer (owner, 29 Nov 2026: "the
    // blue hover sometimes stays when the mouse leaves").
    const lit = new Set();
    const off = (card) => {
      if (!lit.delete(card)) return;
      if (g) { g.killTweensOf(card); g.to(card, { "--gh-o": 0, duration: 0.35, ease: "power2.out" }); }
      else card.style.setProperty("--gh-o", "0");
    };
    const over = (e) => {
      const card = e.target.closest && e.target.closest(SEL);
      if (!card || lit.has(card)) return;
      lit.add(card);
      card.addEventListener("pointerleave", () => off(card), { once: true });
      ready.then((x) => {
        if (!x || !lit.has(card)) return; // left before GSAP was ready: never light it late
        x.to(card, { "--gh-o": 1, duration: 0.5, ease: "power2.out", overwrite: "auto" });
        if (!still) x.fromTo(card, { "--gh-s": 1.16, "--gh-r": -6 }, { "--gh-s": 1, "--gh-r": 0, duration: 0.8, ease: "power3.out", overwrite: "auto" });
      });
    };
    const sweep = () => { lit.forEach((card) => { if (!card.matches(":hover")) off(card); }); };
    const move = (e) => {
      sweep();
      if (!g || still) return;
      const card = e.target.closest && e.target.closest(SEL);
      if (!card || !lit.has(card)) return;
      const r = card.getBoundingClientRect();
      g.to(card, { "--gh-x": ((e.clientX - r.left) / r.width - 0.5) * 12, "--gh-y": ((e.clientY - r.top) / r.height - 0.5) * 10, duration: 0.8, ease: "power3.out", overwrite: "auto" });
    };
    const all = () => lit.forEach(off);
    addEventListener("scroll", sweep, { passive: true });
    document.documentElement.addEventListener("pointerleave", all);
    addEventListener("blur", all);
    document.addEventListener("pointerover", over);
    document.addEventListener("pointermove", move, { passive: true });
    return () => {
      document.removeEventListener("pointerover", over);
      removeEventListener("scroll", sweep); document.documentElement.removeEventListener("pointerleave", all); removeEventListener("blur", all);
      document.removeEventListener("pointermove", move);
    };
  }, []);
  return null;
}
