"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { loadPlugins, onLive, reduced } from "../lib/motion";

// Section titles write themselves in with the scroll (owner, 1 Dec 2026: "animate titles like this, orbix.studio, on
// scroll hide and show"; "make it blue, our branding colour"; replaces the 28 Nov line lift). SplitText cuts each h2
// into letters (words kept whole); ScrollTrigger scrubs a front across them from left to right: each letter comes in
// with a silver chrome reflection and tiny spectral highlights, then settles to its own colour (white, or the second tone). Scrolling back up
// runs it backwards, so the title hides again. Letters re-split on resize and once the fonts are in. Off for reduced
// motion and on titles marked data-no-reveal.
const SKIP = ".site-footer, .ask-panel, dialog, [data-no-reveal], .sx-bar-pay";

export default function HeadReveal() {
  const path = usePathname();
  useEffect(() => {
    if (reduced()) return;
    let gone = false;
    const made = [];
    const off = onLive(() => {
      // A title already on screen when the page opens stays as it is: there is no scroll left to write it in
      // (owner, 1 Dec 2026: "text not readable" on the services page head).
      const fold = window.innerHeight * 0.92;
      const hs = [...document.querySelectorAll("main h2")].filter((h) => !h.closest(SKIP) && h.getBoundingClientRect().top + window.scrollY > fold);
      if (!hs.length) return;
      loadPlugins("ScrollTrigger", "SplitText").then((g) => {
        if (!g || gone) return;
        const ST = window.SplitText;
        hs.forEach((h) => {
          made.push(ST.create(h, {
            type: "words,chars", autoSplit: true,
            charsClass: "hr-c",
            onSplit: (self) => {
              const chars = self.chars;
              const step = 1 / Math.max(chars.length, 1);
              const lit = new Set();
              // The same scroll position reveals the same letters, but their metallic highlights
              // continue to sweep while the reader pauses. Animate only the few letters at the front.
              const tl = g.timeline({
                scrollTrigger: { trigger: h, start: "top 92%", end: "clamp(top 52%)", scrub: 0.6 },
                onUpdate: function () {
                  const pos = this.time() / step;
                  const first = Math.max(0, Math.floor(pos - 7) + 1);
                  const last = Math.min(chars.length - 1, Math.floor(pos - 0.45));
                  for (const i of lit) {
                    if (i < first || i > last) {
                      chars[i].classList.remove("hr-chrome-live");
                      lit.delete(i);
                    }
                  }
                  for (let i = first; i <= last; i++) {
                    if (!lit.has(i)) {
                      chars[i].classList.add("hr-chrome-live");
                      lit.add(i);
                    }
                  }
                },
              });
              // Each letter fades in (--hr-a), then its spectral chrome reflection drains into the letter's own colour (--hr-b).
              // The own colour is never read or written here: CSS mixes with currentColor, so a band that turns from
              // dark to light on the way in still ends with readable letters (owner, 1 Dec 2026: "text not readable").
              // Tween a plain object and write the property only when the rounded value actually moved. GSAP re-renders
              // a scrubbed timeline's tweens past their own end, so writing straight to the element wrote every letter
              // on every frame, not the few under the front: 1,346 writes in a 40-step scroll where about 280 of them
              // changed anything. Two decimals is below what the eye can see in a colour mix, and the same guard on
              // --bend took 987 writes to 33 (17 Dec 2026). The timing, the easing and the result are unchanged.
              // One tween per letter, not two (19 Dec 2026). The fade and the drain never overlapped: the fade ran
              // over the first 3/7 of a letter's span and the drain over the last 4/7, so a single progress number
              // across the whole span carries both. `.hr-c` in globals.css derives --hr-a and --hr-b from it, which
              // means GSAP holds half the tweens and the rendered colour is unchanged. --hr-p is quantised to 250
              // steps because that is what the old pair resolved to (100 steps over 3/7, 100 over 4/7), so this
              // writes about as often as before while costing half the tween bookkeeping per frame.
              chars.forEach((c, i) => {
                const v = { p: 0, last: "0" };
                c.style.setProperty("--hr-p", "0");
                tl.to(v, {
                  p: 1,
                  duration: step * 7,
                  ease: "none",
                  onUpdate: () => {
                    const n = (Math.round(v.p * 250) / 250).toFixed(3);
                    if (n === v.last) return;
                    v.last = n;
                    c.style.setProperty("--hr-p", n);
                  },
                }, i * step);
              });
              return tl;
            },
          }));
        });
      });
    });
    return () => { gone = true; off(); made.forEach((s) => s.revert()); };
  }, [path]);
  return null;
}
