"use client";
import { useEffect, useRef } from "react";
import { loop, onLive, reduced } from "../lib/motion";

// The nav's New badge in liquid metal (owner, 19 Dec 2026, reference metal-fx MetalBadge). The shader paints the
// pill and the word stays ordinary DOM text on top of it, so it is selectable, stays crisp at any zoom and is read
// aloud the same as before.
//
// Built on the Paper Design engine the Sam mark already vendors (pillDraw in scripts/liquidmetal/mount.js) rather
// than the metal-fx package: both run the same liquidMetal shader, this one is 8.8 kB gzipped against metal-fx's
// 40 kB, the home page's own JS budget is near 10 kB (speed.md), and one metal engine in the header keeps the badge
// and the mark beside it in step.
//
// It waits for the first interaction, the house rule for ambient motion in HeaderScroll ("cycling icons, rotating
// badges, marquees"), so the first screen stays still while it loads. It stops rendering while the header is
// collapsed, where the badge is scaled to nothing, and never starts at all for reduced motion or without WebGL2:
// in each case the plain badge is what shows.
export default function MetalBadge({ children, className = "" }) {
  const host = useRef(null);

  useEffect(() => {
    const el = host.current;
    if (!el || reduced()) return;

    let api = null, stop = null, canvas = null, dead = false, started = 0;

    async function start() {
      if (api || dead) return;
      try {
        const mod = await import(/* webpackIgnore: true */ "/vendor/liquidmetal-4.js");
        if (dead || !mod?.pillDraw) return;
        canvas = document.createElement("canvas");
        canvas.className = "lqm-c";
        canvas.setAttribute("aria-hidden", "true");
        el.appendChild(canvas);
        // Tuned for a filled shape, not for letters. The Sam mark's settings (repetition 1.4, softness .5,
        // contour .35) read as chrome on thin strokes, where the bright bands land on the letter and the dark
        // ones fall outside it. Across a whole pill those dark bands are the pill: measured, that tuning gave a
        // graphite slab at 1.29:1 against the dark word. Fewer, softer, shallower bands keep the iridescence and
        // leave the pill light (9.7:1 measured), which is also the chrome in the reference.
        api = mod.mount(canvas, {
          frag: mod.FRAG,
          draw: mod.pillDraw(el, { ring: 1.5 }),
          repetition: .6, softness: .9, shiftRed: .24, shiftBlue: -.24, distortion: .06, contour: .1, angle: 0,
        });
        if (!api) { canvas.remove(); canvas = null; return; }
        el.classList.add("is-metal");
        started = performance.now();
        const root = document.documentElement;
        stop = loop(() => {
          // The collapsed header scales the badge to nothing, so there is nothing to draw for.
          if (root.classList.contains("is-scrolled")) return;
          api.render((performance.now() - started) / 1000 + 2.4);
        });
      } catch { /* no WebGL2, a blocked module, a refused context: the plain badge stays as it is */ }
    }

    const off = onLive(start);

    return () => {
      dead = true;
      off?.();
      stop?.();
      api?.destroy();
      canvas?.remove();
      el.classList.remove("is-metal");
    };
  }, []);

  return <span ref={host} className={`top-badge lqm-badge${className ? ` ${className}` : ""}`}>{children}</span>;
}
