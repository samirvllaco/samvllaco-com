"use client";
import { useEffect } from "react";
import { loadGsap } from "../lib/gsapLoad";
import { reduced } from "../lib/motion";

// Ebook page motion (owner, 30 Nov 2026: "our book page can look like this, just inspiration and animations and structure
// [uxpeak.com/pages/playbook] + gsap animations"). Groups rise in once as they reach the screen: each item lifts 24px and
// fades in, 0.6s power3.out, 80ms apart (stats, the 30-minute road, the four phases, the pricing cards). The hero book
// tilts a few degrees with scroll, tied to the scroll position, never on its own. Reduced motion: everything static.
const GROUPS = [".eb-stats li", ".eb-road-l > li", ".eb-phases > *", ".eb-pk-grid > *", ".eo-list > li", ".eb-eyebrow", ".eb-risk-card", ".eb-grp", ".eb-why-grid > *", ".eb-sys-l > li"];
// Items are grouped by their parent, so each section's items rise together when that section arrives.

export default function EbookMotion() {
  useEffect(() => {
    if (reduced()) return undefined;
    let alive = true, io = null, onScroll = null;
    const obs = [];
    const byParent = new Map();
    for (const sel of GROUPS) for (const el of document.querySelectorAll(sel)) { const k = el.parentElement; if (!byParent.has(k)) byParent.set(k, []); if (!byParent.get(k).includes(el)) byParent.get(k).push(el); }
    const sets = [...byParent.values()];
    sets.flat().forEach((el) => { el.style.opacity = "0"; el.style.transform = "translateY(24px)"; });
    loadGsap().then((g) => {
      if (!alive) return;
      const show = (els) => (g ? g.to(els, { opacity: 1, y: 0, duration: 0.6, ease: "power3.out", stagger: 0.08, clearProps: "transform,opacity" }) : els.forEach((el) => { el.style.opacity = ""; el.style.transform = ""; }));
      if (g) sets.flat().forEach((el) => g.set(el, { y: 24 }));
      io = new IntersectionObserver((ents) => {
        for (const e of ents) if (e.isIntersecting) { const set = sets.find((s) => s[0].parentElement === e.target); if (set) show(set); io.unobserve(e.target); }
      }, { rootMargin: "0px 0px -12% 0px" });
      sets.forEach((s) => io.observe(s[0].parentElement));
      const book = document.querySelector(".eb-stage .eb-b3");
      if (g && book) {
        const to = g.quickTo(book, "rotationY", { duration: 0.8, ease: "power3.out" });
        const top = g.quickTo(book, "y", { duration: 0.8, ease: "power3.out" });
        onScroll = () => { const k = Math.min(1, window.scrollY / Math.max(1, window.innerHeight)); to(-8 * k); top(24 * k); };
        g.set(book, { transformPerspective: 1200 });
        window.addEventListener("scroll", onScroll, { passive: true });
      }
      if (!g || !alive) return;
      // Senior designer's Loom (1 Dec 2026: "too many things here that can be simplified and animated with GSAP and made
      // better"). Three moments that explain the book, each once, never on a loop:
      // 1) The before and after slider shows what it does: when it first comes into view, untouched, the divider glides to
      //    the after side, back across to the before side and home to the middle (2.4s). Any touch on it stops the glide.
      const ba = document.querySelector(".ba-sl");
      if (ba) {
        let tl = null;
        const stop = () => { if (tl) { tl.kill(); tl = null; ba.style.setProperty("--p", "50%"); } };
        ba.addEventListener("pointerdown", stop, { once: true }); ba.addEventListener("keydown", stop, { once: true });
        const o = new IntersectionObserver(([e]) => {
          if (!e.isIntersecting) return; o.disconnect();
          tl = g.timeline({ delay: 0.3, onComplete: () => { tl = null; } })
            .to(ba, { "--p": "28%", duration: 0.8, ease: "power2.inOut" })
            .to(ba, { "--p": "72%", duration: 1, ease: "power2.inOut" })
            .to(ba, { "--p": "50%", duration: 0.6, ease: "power3.out" });
        }, { threshold: 0.6 });
        o.observe(ba); obs.push(o);
      }
      // 2) Your first 30 minutes: each step lights as it reaches the middle of the screen, a blue bar drawing down its
      //    left edge, so the page reads like a timer you move through. Scrolling back unlights it.
      const road = [...document.querySelectorAll(".eb-road-l > li")];
      if (road.length) {
        const o = new IntersectionObserver((ents) => { for (const e of ents) e.target.classList.toggle("is-on", e.isIntersecting || e.boundingClientRect.top < 0); }, { rootMargin: "0px 0px -45% 0px" });
        road.forEach((li) => o.observe(li)); obs.push(o);
      }
      // 3) The system is a loop: once in view, a light runs Rules, Fix, Rate, Re-run, then back to Rules, 450ms a step.
      const sys = [...document.querySelectorAll(".eb-sys-l > li")];
      if (sys.length) {
        const o = new IntersectionObserver(([e]) => {
          if (!e.isIntersecting) return; o.disconnect();
          const t = g.timeline({ delay: 0.2 });
          [...sys, sys[0]].forEach((li, k) => { t.call(() => { sys.forEach((x) => x.classList.toggle("is-hot", x === li)); }, null, k * 0.45); });
          t.call(() => sys.forEach((x) => x.classList.remove("is-hot")), null, (sys.length + 1) * 0.45 + 0.4);
        }, { threshold: 0.6 });
        o.observe(sys[0].parentElement); obs.push(o);
      }
    });
    return () => { alive = false; if (io) io.disconnect(); obs.forEach((o) => o.disconnect()); if (onScroll) window.removeEventListener("scroll", onScroll); sets.flat().forEach((el) => { el.style.opacity = ""; el.style.transform = ""; }); };
  }, []);
  return null;
}
