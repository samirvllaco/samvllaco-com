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
// Cards only (owner, 1 Dec 2026: "only cards should have this hover effect, not all sections, CTA etc."): the Insights
// newsletter band and the proof panel on /free-audit/ and /book/ no longer light up.
const SEL = ".hres-card, .tl-list a, .mx-tools-row a, .wd-card, .svc-card, .rs-grid a, .dir-card, .wc-link, .work-card";

export default function GradHover() {
  useEffect(() => {
    // Separate decorative rim: never replaces the existing hover layers or keyboard focus ring.
    const addRim = (event) => {
      const card = event.target.closest?.(SEL);
      if (!card || (event.type === "pointerover" && event.pointerType !== "mouse") || card.querySelector(":scope > .spectral-card-rim")) return;
      // All supported cards are positioned by the shared GradHover CSS; do not change layout here.
      if (getComputedStyle(card).position === "static") return;
      const rim = document.createElement("span");
      rim.className = "spectral-card-rim";
      rim.setAttribute("aria-hidden", "true");
      card.appendChild(rim);
    };
    document.addEventListener("focusin", addRim);
    document.addEventListener("pointerover", addRim);
    const clearRims = () => {
      document.removeEventListener("focusin", addRim);
      document.removeEventListener("pointerover", addRim);
      document.querySelectorAll('.spectral-card-rim').forEach((rim) => rim.remove());
    };
    if (!finePointer()) return clearRims;
    const still = reduced();
    let g = null;
    const ready = loadGsap().then((x) => { g = x; return x; });
    // Each lit card is tracked, and fades on its own pointerleave (reliable, unlike a delegated pointerout), when the
    // page scrolls it out from under a still pointer, or when the window loses the pointer (owner, 29 Nov 2026: "the
    // blue hover sometimes stays when the mouse leaves").
    const lit = new Set();
    // Every hover transition is 150ms (owner, 1 Dec 2026: "animations should be quick 150ms max").
    // Shines (owner, 1 Dec 2026: "make some shine like sparkle, use gsap", then "subtle ... already existing boxes"):
    // ten per card, added on first hover, each one a lit square of the field. While the card is lit they twinkle one by one at random spots in the top band, where the squares are
    // (grow and turn in, shrink out), each on its own loop, so the light never pulses in step.
    const stars = (card) => {
      let box = card.querySelector(":scope > .gh-sp");
      if (!box) { box = document.createElement("span"); box.className = "gh-sp"; box.setAttribute("aria-hidden", "true"); box.innerHTML = "<i></i>".repeat(10); card.appendChild(box); }
      return [...box.children];
    };
    // Each shine lights one of the field's own squares (owner, 1 Dec 2026: "the shines should be subtle and they
    // should be already existing boxes, more smooth"): it lands on the 4px grid where a square is at that moment (the
    // field rises 16px a second, read from its gh-rise animation), rides up with it, and fades in and out slowly.
    const twinkle = (x, card, el, first) => {
      if (!lit.has(card)) return;
      const rise = card.getAnimations({ subtree: true }).find((a) => a.animationName === "gh-rise");
      const t = rise && rise.currentTime != null ? rise.currentTime % 1000 : 0;
      const shift = (((-(t / 1000) * 16) % 4) + 4) % 4;
      // Only where the field shows: on a card with a thumbnail that is the 12px frame at its sides (the three square
      // columns each side); elsewhere anywhere in the top band. Rows start low enough to rise 26px and stay inside.
      const th = card.querySelector(".wc-media, .work-media, .wd-vis, .hres-thumb, .tl-thumb, .blog-media");
      const cols = Math.floor(card.clientWidth / 4), rows = Math.max(1, Math.floor((card.clientHeight * 0.1) / 4)); // the top 10% band
      const side = Math.floor(Math.random() * 3);
      const col = th ? (Math.random() < 0.5 ? side : cols - 1 - side) : Math.floor(Math.random() * cols);
      const row = Math.floor(Math.random() * rows);
      const life = 0.9; // short, so a light stays inside the 10% band while it rides up with its square
      x.set(el, { left: 1 + col * 4, top: 1 + row * 4 + shift, y: 0, opacity: 0 });
      x.timeline({ delay: first ? Math.random() * 0.6 : 0.4 + Math.random() * 1.6, onComplete: () => twinkle(x, card, el) })
        .to(el, { y: -16 * life, duration: life, ease: "none" }, 0)
        .to(el, { opacity: 0.3 + Math.random() * 0.3, duration: life * 0.45, ease: "sine.inOut" }, 0)
        .to(el, { opacity: 0, duration: life * 0.55, ease: "sine.inOut" }, life * 0.45);
    };
    const stage = (card) => card.querySelector(".wd-stage");
    // Leave (a different motion from the enter): the field sinks 16px as it fades, the stars blink out at once and the
    // drawing settles back to centre.
    const off = (card) => {
      if (!lit.delete(card)) return;
      if (g) {
        g.killTweensOf(card);
        const bl = card.querySelector(".glass-bloom");
        if (bl) g.to(bl, { opacity: 0, duration: 0.15, ease: "power2.in", overwrite: true });
        g.to(card, { "--gh-o": 0, "--gh-ly": "16px", "--gh-x": 0, "--gh-y": 0, duration: 0.15, ease: "power2.in", onComplete: () => { if (!lit.has(card)) card.style.setProperty("--gh-ly", "0px"); } });
        const sp = card.querySelectorAll(":scope > .gh-sp i");
        g.killTweensOf(sp); g.to(sp, { opacity: 0, duration: 0.15, ease: "power2.in", overwrite: true });
        const st = stage(card); if (st) g.to(st, { "--px": "0px", "--py": "0px", duration: 0.15, ease: "power3.out", overwrite: "auto" });
      } else card.style.setProperty("--gh-o", "0");
    };
    // The 3D glass picture's own blurred copy (see the 3D glass hover block in globals.css), made on first hover.
    const bloomOf = (card) => {
      const th = card.querySelector(".hres-thumb, .mx-thumb, .tl-thumb, .solution-art");
      if (!th) return null;
      let bl = th.querySelector(":scope > .glass-bloom");
      if (!bl) {
        const im = th.querySelector(":scope > img");
        if (!im) return null;
        bl = im.cloneNode(); bl.className = "glass-bloom"; bl.alt = ""; bl.loading = "eager"; bl.setAttribute("aria-hidden", "true");
        th.appendChild(bl);
      }
      return bl;
    };
    const bloomIn = (x, bl) => {
      if (!bl) return;
      x.killTweensOf(bl);
      x.to(bl, { opacity: 0.75, duration: 0.15, ease: "power2.out" });
      if (!still) x.fromTo(bl, { x: -6, y: 4, rotation: -1.5, scale: 1.04 }, { x: 6, y: -4, rotation: 1.5, scale: 1.1, duration: 2.6, ease: "sine.inOut", repeat: -1, yoyo: true });
    };
    // Cards outside the gradient-hover list that carry a 3D glass picture (the "What do you need to solve?" cards): the same
    // push and bloom, driven by their own --gh-o.
    const glassOver = (e) => {
      const card = e.target.closest && e.target.closest(".engagement-card");
      if (!card || card.dataset.gl || !card.querySelector(".solution-art")) return;
      card.dataset.gl = "1";
      card.addEventListener("pointerleave", () => {
        delete card.dataset.gl;
        const bl = card.querySelector(".glass-bloom");
        if (g) { g.killTweensOf(card); g.to(card, { "--gh-o": 0, duration: 0.15, ease: "power2.out" }); if (bl) g.to(bl, { opacity: 0, duration: 0.15, ease: "power2.in", overwrite: true }); } else card.style.setProperty("--gh-o", "0");
      }, { once: true });
      ready.then((x) => { if (!x || !card.dataset.gl) return; x.to(card, { "--gh-o": 1, duration: 0.15, ease: "power2.out" }); bloomIn(x, bloomOf(card)); });
    };
    document.addEventListener("pointerover", glassOver);
    // The emblem beside a case study title floats slowly while the pointer is on the title row.
    const emblemOver = (e) => {
      const row = e.target.closest && e.target.closest(".case-title");
      const em = row && row.querySelector(".case-emblem");
      if (!em || em.dataset.fl) return;
      em.dataset.fl = "1";
      row.addEventListener("pointerleave", () => { delete em.dataset.fl; if (g) { g.killTweensOf(em); g.to(em, { y: 0, rotation: 0, duration: 0.15, ease: "power2.out" }); } }, { once: true });
      ready.then((x) => { if (x && em.dataset.fl && !still) x.fromTo(em, { y: 2, rotation: -3 }, { y: -4, rotation: 3, duration: 2, ease: "sine.inOut", repeat: -1, yoyo: true }); });
    };
    document.addEventListener("pointerover", emblemOver);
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
        // 3D glass (owner, 6 Dec 2026: "same colors as default, just exaggerate them, slightly animated with GSAP"): a blurred
        // copy of the card's own picture glows on top of it and drifts slowly. No colour is added.
        bloomIn(x, bloomOf(card));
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
      clearRims();
      document.removeEventListener("pointerover", over);
      document.removeEventListener("pointerover", emblemOver);
      document.removeEventListener("pointerover", glassOver);
      removeEventListener("scroll", sweep); document.documentElement.removeEventListener("pointerleave", all); removeEventListener("blur", all);
      document.removeEventListener("pointermove", move);
    };
  }, []);
  return null;
}
