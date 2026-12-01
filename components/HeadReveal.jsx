"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { loadPlugins, onLive, reduced } from "../lib/motion";

// Section titles write themselves in with the scroll (owner, 1 Dec 2026: "animate titles like this, orbix.studio, on
// scroll hide and show"; "make it blue, our branding colour"; replaces the 28 Nov line lift). SplitText cuts each h2
// into letters (words kept whole); ScrollTrigger scrubs a front across them from left to right: each letter comes in
// as a pale ice blue, turns brand blue, then settles to its own colour (white, or the second tone). Scrolling back up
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
      const hs = [...document.querySelectorAll("main h2")].filter((h) => !h.closest(SKIP));
      if (!hs.length) return;
      loadPlugins("ScrollTrigger", "SplitText").then((g) => {
        if (!g || gone) return;
        const ST = window.SplitText;
        const css = getComputedStyle(document.documentElement);
        const ice = css.getPropertyValue("--blue-300").trim() || "lightskyblue";
        const blue = css.getPropertyValue("--blue-500").trim() || "royalblue";
        hs.forEach((h) => {
          made.push(ST.create(h, {
            type: "words,chars", autoSplit: true,
            onSplit: (self) => {
              const chars = self.chars;
              const tl = g.timeline({ scrollTrigger: { trigger: h, start: "top 92%", end: "top 52%", scrub: 0.6 } });
              const step = 1 / Math.max(chars.length, 1);
              chars.forEach((c, i) => {
                const to = getComputedStyle(c).color;
                tl.fromTo(c, { color: "rgba(0, 0, 0, 0)" }, { color: ice, duration: step * 2, ease: "none" }, i * step)
                  .to(c, { color: blue, duration: step * 2, ease: "none" }, i * step + step * 2)
                  .to(c, { color: to, duration: step * 3, ease: "none" }, i * step + step * 4);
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
