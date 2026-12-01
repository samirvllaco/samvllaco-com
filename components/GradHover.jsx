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
    // Every hover transition is 150ms (owner, 1 Dec 2026: "animations should be quick 150ms max").
    // Sparkles (owner, 1 Dec 2026: "make some shine like sparkle, use gsap"): six small four-point stars per card,
    // added on first hover. While the card is lit they twinkle one by one at random spots in the top band, where the squares are
    // (grow and turn in, shrink out), each on its own loop, so the light never pulses in step.
    const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 0c.6 6.2 5.8 11.4 12 12-6.2.6-11.4 5.8-12 12-.6-6.2-5.8-11.4-12-12C6.2 11.4 11.4 6.2 12 0Z" fill="currentColor"/></svg>';
    const stars = (card) => {
      let box = card.querySelector(":scope > .gh-sp");
      if (!box) { box = document.createElement("span"); box.className = "gh-sp"; box.setAttribute("aria-hidden", "true"); box.innerHTML = `<i>${STAR}</i>`.repeat(6); card.appendChild(box); }
      return [...box.children];
    };
    const twinkle = (x, card, el, first) => {
      if (!lit.has(card)) return;
      x.set(el, { left: `${4 + Math.random() * 92}%`, top: `${3 + Math.random() * 36}%`, rotate: -45 });
      x.timeline({ delay: first ? Math.random() * 0.5 : 0.3 + Math.random() * 1.4, onComplete: () => twinkle(x, card, el) })
        .to(el, { opacity: 1, scale: 0.6 + Math.random() * 0.5, rotate: 0, duration: 0.15, ease: "back.out(2)" })
        .to(el, { opacity: 0, scale: 0, rotate: 45, duration: 0.15, ease: "power2.in" }, "+=0.15");
    };
    const stage = (card) => card.querySelector(".wd-stage");
    // Leave (a different motion from the enter): the field sinks 16px as it fades, the stars blink out at once and the
    // drawing settles back to centre.
    const off = (card) => {
      if (!lit.delete(card)) return;
      if (g) {
        g.killTweensOf(card);
        g.to(card, { "--gh-o": 0, "--gh-ly": "16px", "--gh-x": 0, "--gh-y": 0, duration: 0.15, ease: "power2.in", onComplete: () => { if (!lit.has(card)) card.style.setProperty("--gh-ly", "0px"); } });
        const sp = card.querySelectorAll(":scope > .gh-sp i");
        g.killTweensOf(sp); g.to(sp, { opacity: 0, scale: 0, duration: 0.1, ease: "power2.in", overwrite: true });
        const st = stage(card); if (st) g.to(st, { "--px": "0px", "--py": "0px", duration: 0.15, ease: "power3.out", overwrite: "auto" });
      } else card.style.setProperty("--gh-o", "0");
    };
    const over = (e) => {
      const card = e.target.closest && e.target.closest(SEL);
      if (!card || lit.has(card)) return;
      lit.add(card);
      card.addEventListener("pointerleave", () => off(card), { once: true });
      ready.then((x) => {
        if (!x || !lit.has(card)) return; // left before GSAP was ready: never light it late
        x.killTweensOf(card);
        // Enter: the blue fades up while the square field wipes in from the top edge down, then the stars start.
        x.set(card, { "--gh-ly": "0px" });
        x.to(card, { "--gh-o": 1, duration: 0.15, ease: "power2.out" });
        if (still) return;
        x.fromTo(card, { "--gh-w": 0 }, { "--gh-w": 1, duration: 0.15, ease: "power2.out" });
        x.fromTo(card, { "--gh-s": 1.16, "--gh-r": -6 }, { "--gh-s": 1, "--gh-r": 0, duration: 0.15, ease: "power2.out" });
        stars(card).forEach((el) => twinkle(x, card, el, true));
      });
    };
    const sweep = () => { lit.forEach((card) => { if (!card.matches(":hover")) off(card); }); };
    const move = (e) => {
      sweep();
      if (!g || still) return;
      const card = e.target.closest && e.target.closest(SEL);
      if (!card || !lit.has(card)) return;
      const r = card.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5, ny = (e.clientY - r.top) / r.height - 0.5;
      g.to(card, { "--gh-x": nx * 12, "--gh-y": ny * 10, duration: 0.15, ease: "power3.out", overwrite: "auto" });
      // Depth: the drawing leans toward the pointer (up to 8px) while the field drifts the other way.
      const st = stage(card); if (st) g.to(st, { "--px": `${nx * 16}px`, "--py": `${ny * 12}px`, duration: 0.15, ease: "power3.out", overwrite: "auto" });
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
