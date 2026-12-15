"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { onLive, reduced } from "../lib/motion";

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
    const made = [], obs = [], stop = [];
    const off = onLive(() => {
      // A title already on screen when the page opens stays as it is: there is no scroll left to write it in
      // (owner, 1 Dec 2026: "text not readable" on the services page head).
      const fold = window.innerHeight * 0.92;
      const hs = [...document.querySelectorAll("main h2")].filter((h) => !h.closest(SKIP) && h.getBoundingClientRect().top + window.scrollY > fold);
      if (!hs.length) return;
      {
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

        // One scroll loop for every title, not a ScrollTrigger each. Nine scrubbed triggers on the home page cost
        // more than the work they were doing: killing them in a real browser took a four second scroll from 83
        // frames to 143 (15 Dec 2026). Each title's place in the page is measured when it is built and again on
        // resize, so the loop only reads the scroll.
        const live = [];
        function place(t) {
          const r = t.h.getBoundingClientRect(), y = window.scrollY, vh = window.innerHeight;
          t.from = r.top + y - vh * 0.92;
          t.to = r.top + y - vh * 0.52;
          if (t.to <= t.from) t.to = t.from + 1;
        }
        function build(h) {
          const text = h.textContent.trim();
          const chars = cut(h);
          if (!chars.length) return;
          h.setAttribute("aria-label", text);   // the letters are decoration; the title is read as one phrase
          made.push({ el: h });
          const t = { h, chars, span: chars.length + 4, p: 0, aim: 0, drawn: -1, far: chars.length - 1, lit: new Set(), from: 0, to: 1 };
          place(t);
          live.push(t);
          paint(t, true);
          tick();
        }
        function paint(t, snap) {
          // The front eases toward where the scroll puts it, the way a scrub does.
          t.p = snap ? t.aim : t.p + (t.aim - t.p) * 0.18;
          if (Math.abs(t.aim - t.p) < 0.01) t.p = t.aim;
          if (t.drawn === t.p) return false;   // settled: nothing to write, so do not walk the letters
          t.drawn = t.p;
          const edge = Math.min(t.chars.length - 1, Math.ceil(t.p) + 1);
          const put = (c, a, d) => {
            if (c.__a !== a) { c.style.setProperty("--hr-a", a); c.__a = a; }
            if (c.__b !== d) { c.style.setProperty("--hr-b", d); c.__b = d; }
          };
          for (let i = 0; i <= edge; i++) {
            const c = t.chars[i];
            put(c, Math.min(1, Math.max(0, (t.p - i) / 3)).toFixed(2), Math.min(1, Math.max(0, 1 - (t.p - i - 3) / 4)).toFixed(2));
          }
          // Every letter the front has passed and then left behind goes back to waiting. Writing only up to the front
          // left the ones beyond it showing, which is why a title read "Need ongoing desi    support?" (15 Dec 2026).
          for (let i = edge + 1; i <= t.far; i++) put(t.chars[i], "0.00", "1.00");
          t.far = edge;
          // The few letters at the front keep their highlight sweeping while the reader pauses.
          const first = Math.max(0, Math.floor(t.p - 7) + 1);
          const last = Math.min(t.chars.length - 1, Math.floor(t.p - 0.45));
          for (const i of t.lit) if (i < first || i > last) { t.chars[i].classList.remove("hr-chrome-live"); t.lit.delete(i); }
          for (let i = first; i <= last; i++) if (!t.lit.has(i)) { t.chars[i].classList.add("hr-chrome-live"); t.lit.add(i); }
          return t.p !== t.aim;
        }
        let raf = 0;
        function frame() {
          raf = 0;
          const y = window.scrollY;
          let again = false;
          for (const t of live) {
            const aim = Math.min(1, Math.max(0, (y - t.from) / (t.to - t.from))) * t.span;
            if (aim === t.aim && t.drawn === t.p) continue;   // this title is settled and the scroll has not moved it
            t.aim = aim;
            if (paint(t)) again = true;
          }
          if (again) tick();
        }
        function tick() { if (!raf && !gone) raf = requestAnimationFrame(frame); }
        const onScroll = () => tick();
        addEventListener("scroll", onScroll, { passive: true });
        const onResize = () => { for (const t of live) place(t); tick(); };
        addEventListener("resize", onResize, { passive: true });
        stop.push(() => { removeEventListener("scroll", onScroll); removeEventListener("resize", onResize); if (raf) cancelAnimationFrame(raf); });
      }
    });
    return () => {
      gone = true; off();
      obs.forEach((o) => o.disconnect());
      stop.forEach((f) => f());
      for (const { el } of made) { el.textContent = el.getAttribute("aria-label") || el.textContent; el.removeAttribute("aria-label"); }
    };
  }, [path]);
  return null;
}
