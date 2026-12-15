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
    const made = [], obs = [], tls = [];
    const off = onLive(() => {
      // A title already on screen when the page opens stays as it is: there is no scroll left to write it in
      // (owner, 1 Dec 2026: "text not readable" on the services page head).
      const fold = window.innerHeight * 0.92;
      const hs = [...document.querySelectorAll("main h2")].filter((h) => !h.closest(SKIP) && h.getBoundingClientRect().top + window.scrollY > fold);
      if (!hs.length) return;
      loadPlugins("ScrollTrigger").then((g) => {
        if (!g || gone) return;
        // A title is wired only once it is within two screens of the viewport, so nothing is built for titles
        // the reader may never reach (14 Dec 2026).
        const near = new IntersectionObserver((rows) => {
          for (const r of rows) {
            if (!r.isIntersecting || gone) continue;
            near.unobserve(r.target);
            build(r.target);
          }
        }, { rootMargin: "200% 0px" });
        hs.forEach((h) => near.observe(h));
        obs.push(near);

        // Letters are wrapped in plain spans, words kept whole with nowrap. SplitText measured every letter with
        // getBoundingClientRect to group it into a line, which was 42% of the scroll work; the browser already
        // knows how to wrap words, so nothing here needs measuring (14 Dec 2026).
        function cut(h) {
          const chars = [];
          const walk = (node) => {
            for (const n of [...node.childNodes]) {
              if (n.nodeType === 3) {
                if (!n.nodeValue.trim()) continue;
                const frag = document.createDocumentFragment();
                for (const part of n.nodeValue.split(/(\s+)/)) {
                  if (!part) continue;
                  if (!part.trim()) { frag.appendChild(document.createTextNode(part)); continue; }
                  const w = document.createElement("span");
                  w.className = "hr-w";
                  for (const ch of [...part]) {
                    const c = document.createElement("span");
                    c.className = "hr-c"; c.textContent = ch;
                    chars.push(c); w.appendChild(c);
                  }
                  frag.appendChild(w);
                }
                n.replaceWith(frag);
              } else if (n.nodeType === 1) walk(n);
            }
          };
          // The letters are built in a fragment and put in once: writing an index onto each letter while it was
          // already in the page restyled the title on every write (14 Dec 2026).
          const frag = document.createDocumentFragment();
          while (h.firstChild) frag.appendChild(h.firstChild);
          walk(frag);
          chars.forEach((c, i) => c.style.setProperty("--i", i));
          h.appendChild(frag);
          return chars;
        }

        function build(h) {
          const text = h.textContent.trim();
          const chars = cut(h);
          if (!chars.length) return;
          h.setAttribute("aria-label", text);   // the letters are decoration; the title is read as one phrase
          made.push({ el: h, html: null });
          // Each letter carries its index and the title carries one front position: the fade and the chrome
          // drain are worked out in CSS, so a scroll frame writes one property on one element instead of
          // initialising two tweens for every letter (14 Dec 2026).
          const o = { p: 0 };
          const lit = new Set();
          const tl = g.timeline({ scrollTrigger: { trigger: h, start: "top 92%", end: "clamp(top 52%)", scrub: 0.6 } });
          tl.fromTo(o, { p: 0 }, {
            p: chars.length + 4, ease: "none", duration: 1,
            onUpdate: () => {
              // Only the letters whose value actually moved are written, and the value goes on the letter itself.
              // Writing one progress number on the title looked cheaper but it is inherited, so every letter in the
              // title restyled on every frame: about 40 elements a write, 147 writes in a nine second scroll
              // (14 Dec 2026).
              const edge = Math.min(chars.length - 1, Math.ceil(o.p) + 1);
              for (let i = 0; i <= edge; i++) {
                const c = chars[i];
                const a = Math.min(1, Math.max(0, (o.p - i) / 3)).toFixed(2);
                const d = Math.min(1, Math.max(0, 1 - (o.p - i - 3) / 4)).toFixed(2);
                if (c.__a !== a) { c.style.setProperty("--hr-a", a); c.__a = a; }
                if (c.__b !== d) { c.style.setProperty("--hr-b", d); c.__b = d; }
              }
              // The few letters at the front keep their highlight sweeping while the reader pauses.
              const first = Math.max(0, Math.floor(o.p - 7) + 1);
              const last = Math.min(chars.length - 1, Math.floor(o.p - 0.45));
              for (const i of lit) if (i < first || i > last) { chars[i].classList.remove("hr-chrome-live"); lit.delete(i); }
              for (let i = first; i <= last; i++) if (!lit.has(i)) { chars[i].classList.add("hr-chrome-live"); lit.add(i); }
            },
          });
          tls.push(tl);
        }
      });
    });
    return () => {
      gone = true; off();
      obs.forEach((o) => o.disconnect());
      tls.forEach((t) => { t.scrollTrigger?.kill(); t.kill(); });
      for (const { el } of made) { el.textContent = el.getAttribute("aria-label") || el.textContent; el.removeAttribute("aria-label"); }
    };
  }, [path]);
  return null;
}
