"use client";
import { useEffect, useRef } from "react";
import { finePointer, loop, reduced, watch } from "../lib/motion";

// The Sam wordmark in liquid metal (owner, 18 Dec 2026, reference framer.com/m/LiquidMetal-7nNZ.js). The shader is
// Apache-2.0 from Paper Design; see scripts/liquidmetal/NOTICE.md for the licence and why that reference file itself
// is not used. The vendor module is loaded on demand, never with the page: it is about 20 kB and the home page's own
// JS budget is near 10 kB (speed.md).
//
// The text is painted to a canvas at render time instead of shipping a picture, so the mark always matches the
// display font at whatever size and pixel ratio it lands at, and there is no second asset to keep in step.
//
// `hoverOnly` is how the header uses it: a 48px mark on every page cannot justify a WebGL context at load, so there
// it waits for a pointer and tears the context down afterwards. The intro uses the always-on form, because it is one
// moment on the first visit to the home page only and is already skipped for slow connections and reduced motion.
export default function LiquidMark({ text, className = "", hoverOnly = false, params = {}, fallback = null }) {
  const host = useRef(null);

  useEffect(() => {
    const el = host.current;
    if (!el || reduced()) return;
    if (hoverOnly && !finePointer()) return;

    let api = null, stop = null, off = null, dead = false, canvas = null, started = 0;

    const paint = (g, w, h) => {
      // The font comes from the element that actually renders the text, which is the caller's own styled span
      // (.intro-logo at 80px, .brand-word at 20px) nested inside .lqm-t. Reading .lqm-t or the host gives the
      // page's inherited 18px and paints the mark a fifth of its real size.
      const t = el.querySelector(".lqm-t");
      const styled = t?.firstElementChild || t || el;
      const cs = getComputedStyle(styled);
      g.clearRect(0, 0, w, h);
      // Not a design colour: this canvas is the shader's mask, where only the alpha channel is read (G = the shape).
      // The metal the visitor sees comes from the shader, so the fill just has to be fully opaque.
      g.fillStyle = "rgb(255 255 255)";
      g.textAlign = "center";
      g.textBaseline = "middle";
      // Sized from the box so the metal mark sits exactly where the live text did.
      // The canvas is already sized in device pixels, so the scale is its own width over the CSS box's.
      const dpr = w / Math.max(el.getBoundingClientRect().width, 1);
      g.font = `${cs.fontWeight} ${parseFloat(cs.fontSize) * dpr}px ${cs.fontFamily}`;
      g.letterSpacing = cs.letterSpacing;

      // Left-aligned at x=0, not centred: the box also holds the small square the styled span draws as ::after,
      // so centring the word over the whole box would shift it right of where the live text sat.
      g.textAlign = "left";
      g.fillText(text, 0, h / 2);
    };

    async function start() {
      if (api || dead) return;
      try {
        await (document.fonts ? document.fonts.ready : Promise.resolve());
        if (dead) return;
        const mod = await import(/* webpackIgnore: true */ "/vendor/liquidmetal-1.js");
        if (dead) return;
        canvas = document.createElement("canvas");
        canvas.className = "lqm-c";
        canvas.setAttribute("aria-hidden", "true");
        el.appendChild(canvas);
        api = mod.mount(canvas, { frag: mod.FRAG, draw: paint, ...params });
        if (!api) { canvas.remove(); canvas = null; return; }
        el.classList.add("is-metal");
        started = performance.now();
        stop = loop(() => { api.render((performance.now() - started) / 1000 + 2.4); });
      } catch { /* no WebGL2, a blocked module, a refused context: the live text stays as it is */ }
    }

    function end() {
      stop?.();
      stop = null;
      api?.destroy();
      api = null;
      canvas?.remove();
      canvas = null;
      el.classList.remove("is-metal");
    }

    if (hoverOnly) {
      const over = () => start();
      const out = () => end();
      el.addEventListener("pointerenter", over);
      el.addEventListener("pointerleave", out);
      el.addEventListener("focusin", over);
      el.addEventListener("focusout", out);
      off = () => {
        el.removeEventListener("pointerenter", over);
        el.removeEventListener("pointerleave", out);
        el.removeEventListener("focusin", over);
        el.removeEventListener("focusout", out);
      };
    } else {
      // Only while it is on screen, so a mark scrolled past stops costing frames.
      off = watch(el, (inView) => (inView ? start() : end()), { threshold: 0.01 });
    }

    const onResize = () => api?.resize();
    window.addEventListener("resize", onResize);

    return () => {
      dead = true;
      off?.();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("resize", onResize);
      end();
    };
  }, [text, hoverOnly, params]);

  return (
    <span ref={host} className={`lqm ${className}`.trim()}>
      <span className="lqm-t">{fallback ?? text}</span>
    </span>
  );
}
