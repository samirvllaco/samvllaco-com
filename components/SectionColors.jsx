"use client";
import { useEffect } from "react";
import { measure, mutate } from "../lib/frame";
import { loadGsap } from "../lib/gsapLoad";

// Fades the page background to the color of the section sitting at the 60% line of the screen.
// Works both ways: scrolling back up restores the earlier colors.
// The same sections in light mode.
const LIGHT = { "#111112": "#ffffff", "#000000": "#ffffff", "#1d1d1f": "#f5f5f7", "#1f1f22": "#f5f5f7" };

export default function SectionColors() {
  useEffect(() => {
    const els = [...document.querySelectorAll("[data-bg]")];
    if (!els.length) return;
    const body = document.body;
    const bands = els.filter((el) => el.classList.contains("band-light"));
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // First color applies instantly (no fade on load), later changes fade.
    body.style.transition = "none";
    let raf = 0;
    let current = "";

    // Bent edge under each white band (owner, 28 Nov 2026: "using gsap, bend the section, then make it straight while
    // the scroll goes away"). Depth comes from the scroll; GSAP (the same vendored file the intro uses, loaded once when
    // a band's foot gets near) eases each band toward it, so the curve settles like a scrub instead of snapping.
    const bend = new Map();
    let gsapAsked = false;
    const deep = () => Math.round(Math.min(96, Math.max(32, window.innerWidth * 0.06)));
    // Only write when the pixel on screen changes, and only retarget when the depth it is heading for changes.
    // Writing every frame for every band, settled or not, was the single biggest cost in a scroll (14 Dec 2026).
    const put = (b, o, px) => { const s = `${px}px`; if (s === o.last) return; o.last = s; b.style.setProperty("--bend", s); };
    const setBend = (b, px) => {
      let o = bend.get(b);
      if (!o) { o = { v: px, to: null, aim: px, last: "" }; bend.set(b, o); put(b, o, px); }
      const g = window.gsap;
      if (g && !o.to) o.to = g.quickTo(o, "v", { duration: 0.6, ease: "power3.out", onUpdate: () => put(b, o, Math.round(o.v)) });
      if (o.to) { if (px !== o.aim) { o.aim = px; o.to(px); } }
      else { o.v = px; o.aim = px; put(b, o, px); }
    };
    const askGsap = () => {
      if (gsapAsked || window.gsap) return;
      gsapAsked = true;
      loadGsap();
    };

    const bgHost = document.querySelector(".site-footer") || document.documentElement;
    let first = true, boot = true;
    let geo = new Map(), docH = 0;
    const remeasure = () => {
      const y = window.scrollY;
      geo = new Map(els.map((el) => { const r = el.getBoundingClientRect(); return [el, { top: r.top + y, h: r.height }]; }));
      docH = document.documentElement.scrollHeight;
    };
    // A section growing or shrinking (an image landing, a panel opening, a resize) is the only thing that moves them.
    const ro = new ResizeObserver(() => { remeasure(); onScroll(); });
    const update = (defer) => {
      raf = 0;
      const line = window.innerHeight * 0.6;
      const y = window.scrollY, vh = window.innerHeight;
      // Where each section sits in the page is measured once, not on every frame. Sections do not move while you
      // scroll, so the only thing that changes is the scroll itself. Reading ten boxes a frame, right after the
      // frame before had written classes and inline styles, made the browser restyle before it could answer: it was
      // the biggest single source of forced layout in a scroll (14 Dec 2026).
      if (!geo.size) remeasure();
      const rects = { get: (el) => { const g = geo.get(el); return { top: g.top - y, bottom: g.top + g.h - y }; } };
      const atEnd = vh + y >= docH - 4;
      const depth = deep();
      const base = first ? getComputedStyle(document.documentElement).getPropertyValue("--sec-bg").trim().toLowerCase() : "";
      const apply = () => {
      let pick = els[0];
      if (y > 8) {
        for (const el of els) {
          if (rects.get(el).top <= line) pick = el;
        }
      }
      if (atEnd) pick = els[els.length - 1];
      const light = document.documentElement.dataset.theme === "light";
      // Sections marked data-dark stay dark in light mode too.
      const c = light && !pick.hasAttribute("data-dark") ? (LIGHT[pick.dataset.bg.toLowerCase()] || "#ffffff") : pick.dataset.bg;
      // White bands are dark until they reach the line, then animate to white (owner, 27 Nov 2026), and stay white once
      // you have scrolled past them, so the bent foot reads (owner, 28 Nov 2026: "on scroll the top section should stay
      // white, not go black"). Scrolling back above a band turns it dark again.
      // First pass: the bands take their state with no transition. Their colour tokens are inherited, so the 0.9 s fade
      // restyled every element inside all bands on every frame of the load (measured, 11 Dec 2026: about 700 elements a frame).
      if (boot) { for (const b of bands) b.style.transition = "none"; requestAnimationFrame(() => requestAnimationFrame(() => { for (const b of bands) b.style.removeProperty("transition"); })); boot = false; }
      for (const b of bands) b.classList.toggle("is-dim", y <= 8 || rects.get(b).top > line);
      if (!reduce) {
        for (const b of bands) {
          const foot = rects.get(b).bottom;
          if (foot < vh * 2.5) askGsap();
          // Full depth until the foot enters the screen, straight by the time it reaches the 40% line.
          const k = Math.min(1, Math.max(0, (vh - foot) / (vh * 0.6)));
          setBend(b, Math.round(depth * (1 - k)));
        }
      }
      // Floating bits (Ask pill, book bubble, back to top, the bottom blur) turn light while a lit band covers the screen's foot.
      const lit = bands.includes(pick) && rects.get(pick).bottom > vh * 0.7;
      document.documentElement.classList.toggle("on-light", lit);
      // The glass header turns solid black while it floats over a white band (owner, 28 Nov 2026: "can be fully black on
      // a white background"): a band that is lit and under the header's line (about 40px from the top).
      const under = bands.some((b) => { if (b.classList.contains("is-dim")) return false; const r = rects.get(b); return r.top <= 40 && r.bottom + (parseFloat(b.style.getPropertyValue("--bend")) || 0) >= 40; });
      document.documentElement.classList.toggle("head-on-light", under);
      if (c !== current) {
        current = c;
        body.style.backgroundColor = c;
        // The first colour is the CSS default (:root --sec-bg), so load does not restyle the whole page for it.
        // --sec-bg is read only by the footer wall fade, so it is set on the footer, not on <html>. On the root it
        // inherits into every element and each change restyled the whole page: 78ms a change on the home page,
        // for a token nothing on that page even reads (14 Dec 2026).
        if (first && c.toLowerCase() === base) first = false; else { first = false; bgHost.style.setProperty("--sec-bg", c); }
      }
      };
      if (defer === true) mutate(apply); else apply();
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    measure(() => update(true)); // first pass: read with the other load-time measures, write after them (lib/frame.js)
    requestAnimationFrame(() => { body.style.transition = reduce ? "none" : "background-color 900ms ease"; });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", () => { remeasure(); onScroll(); });
    for (const el of els) ro.observe(el);
    window.addEventListener("sv:theme", update);
    return () => {
      ro.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("sv:theme", update);
      if (raf) cancelAnimationFrame(raf);
      body.style.backgroundColor = "";
      body.style.transition = "";
      document.documentElement.style.removeProperty("--sec-bg");
      for (const b of bands) { b.classList.remove("is-dim"); b.style.removeProperty("--bend"); }
      document.documentElement.classList.remove("on-light", "head-on-light");
    };
  }, []);
  return null;
}
