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
    // Two guards, so the curve looks the same and the page stops paying for it (audit, 17 Dec 2026: --bend was the
    // biggest style writer on the page, 981 writes in a 4 second scroll). The depth is a rounded integer and k is
    // clamped, so outside the window where a band's foot crosses the screen the same value was re-targeted frame
    // after frame, restarting the tween and writing the property anyway. Now the tween is only re-aimed when the
    // target moves, and the property is only written when the rounded string changes, which covers the tail of the
    // ease where power3.out holds the same tenth of a pixel for many frames.
    const setBend = (b, px) => {
      let o = bend.get(b);
      if (!o) { o = { v: px, to: null, target: px, last: `${px}px` }; bend.set(b, o); b.style.setProperty("--bend", `${px}px`); }
      const g = window.gsap;
      if (g && !o.to) o.to = g.quickTo(o, "v", { duration: 0.6, ease: "power3.out", onUpdate: () => { const s = `${o.v.toFixed(1)}px`; if (s === o.last) return; o.last = s; b.style.setProperty("--bend", s); } });
      if (o.target === px) return;
      o.target = px;
      if (o.to) o.to(px);
      else { o.v = px; o.last = `${px}px`; b.style.setProperty("--bend", `${px}px`); }
    };
    const askGsap = () => {
      if (gsapAsked || window.gsap) return;
      gsapAsked = true;
      loadGsap();
    };

    // Section tops in page coordinates, measured once and kept until the page changes shape.
    let geo = null;
    const geometry = () => {
      if (!geo) {
        const sy = window.scrollY;
        geo = new Map(els.map((el) => { const r = el.getBoundingClientRect(); return [el, { top: r.top + sy, bottom: r.bottom + sy }]; }));
      }
      return geo;
    };
    const stale = () => { geo = null; };
    const ro = typeof ResizeObserver === "function" ? new ResizeObserver(stale) : null;
    if (ro) { for (const el of els) ro.observe(el); ro.observe(document.documentElement); }

    let first = true, boot = true;
    const update = (defer) => {
      raf = 0;
      const line = window.innerHeight * 0.6;
      const y = window.scrollY, vh = window.innerHeight;
      // Measure all section boundaries before changing classes or inline styles. The measurement is kept in page
      // coordinates and reused until something changes shape, because the sections do not move relative to the page
      // while you scroll: only the viewport does (17 Dec 2026). A ResizeObserver on every section and on the document
      // clears it, so a lazy image, an opened accordion or a resize re-measures on the next frame.
      const rects = geometry();
      const atEnd = vh + y >= document.documentElement.scrollHeight - 4;
      const depth = deep();
      const base = first ? getComputedStyle(document.documentElement).getPropertyValue("--sec-bg").trim().toLowerCase() : "";
      const apply = () => {
      let pick = els[0];
      if (y > 8) {
        for (const el of els) {
          if (rects.get(el).top - y <= line) pick = el;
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
      for (const b of bands) b.classList.toggle("is-dim", y <= 8 || rects.get(b).top - y > line);
      if (!reduce) {
        for (const b of bands) {
          const foot = rects.get(b).bottom - y;
          if (foot < vh * 2.5) askGsap();
          // Full depth until the foot enters the screen, straight by the time it reaches the 40% line.
          const k = Math.min(1, Math.max(0, (vh - foot) / (vh * 0.6)));
          setBend(b, Math.round(depth * (1 - k)));
        }
      }
      // Floating bits (Ask pill, book bubble, back to top, the bottom blur) turn light while a lit band covers the screen's foot.
      const lit = bands.includes(pick) && rects.get(pick).bottom - y > vh * 0.7;
      document.documentElement.classList.toggle("on-light", lit);
      // The glass header turns solid black while it floats over a white band (owner, 28 Nov 2026: "can be fully black on
      // a white background"): a band that is lit and under the header's line (about 40px from the top).
      const under = bands.some((b) => { if (b.classList.contains("is-dim")) return false; const r = rects.get(b); return r.top - y <= 40 && r.bottom - y + (parseFloat(b.style.getPropertyValue("--bend")) || 0) >= 40; });
      document.documentElement.classList.toggle("head-on-light", under);
      if (c !== current) {
        current = c;
        body.style.backgroundColor = c;
        // The first colour is the CSS default (:root --sec-bg), so load does not restyle the whole page for it.
        if (first && c.toLowerCase() === base) first = false; else { first = false; document.documentElement.style.setProperty("--sec-bg", c); }
      }
      };
      if (defer === true) mutate(apply); else apply();
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    measure(() => update(true)); // first pass: read with the other load-time measures, write after them (lib/frame.js)
    requestAnimationFrame(() => { body.style.transition = reduce ? "none" : "background-color 900ms ease"; });
    const onResize = () => { stale(); onScroll(); };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    window.addEventListener("sv:theme", update);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      ro?.disconnect();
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
