"use client";
import { useEffect, useRef } from "react";
import { loadPlugins, reduced } from "../lib/motion";

// Reading progress across the top of case studies and articles (owner, 28 Nov 2026: "make the top line thicker and
// animated, consistent, use GSAP"): a 4px blue line, the same look as the rails beside the steps and the contents list.
// GSAP ScrollTrigger scrubs it from the top of the page to the end (owner, 28 Nov 2026: "do all"), eased so it glides
// instead of stepping with the scroll; reduced motion follows the scroll directly. Without GSAP a scroll listener sets it.
// Articles also show how far you are as a small percentage riding the tip of the line (owner, 1 Dec 2026: "add
// percentage on line scroll on single articles").
export default function ReadLine({ pct = false }) {
  const bar = useRef(null);
  const tag = useRef(null);
  useEffect(() => {
    const el = bar.current;
    if (!el) return;
    let tw = null, gone = false, raf = 0, last = -1;
    // The pill rides the tip every frame on a transform, in step with the eased line (owner, 2 Dec 2026: "this animation
    // feels laggy": it used to jump in 1% steps on `left`); only the number and the header offset wait for a new percent.
    const wide = () => el.parentElement.getBoundingClientRect().width || innerWidth; // the line's own width, no scrollbar
    let W = wide();
    const onResize = () => { W = wide(); };
    addEventListener("resize", onResize, { passive: true });
    const say = (v) => {
      const t = tag.current; if (!t) return;
      const x = Math.min(W - 28, Math.max(28, v * W));
      t.style.transform = `translate3d(${x.toFixed(1)}px, 0, 0) translateX(-50%)`;
      const n = Math.round(v * 100); if (n === last) return; last = n;
      t.textContent = `${n}%`;
      const h = document.querySelector(".site-header");
      t.parentElement.style.setProperty("--hb", `${h ? Math.max(0, Math.round(h.getBoundingClientRect().bottom)) : 0}px`);
      t.parentElement.classList.toggle("is-pct", n > 0 && n < 100); // hidden at 0 and once the read is complete (owner, 2 Dec 2026)
    };
    const plain = () => {
      const update = () => { raf = 0; const end = document.querySelector(".end-mark"); const max = end ? end.getBoundingClientRect().bottom + scrollY - innerHeight : document.documentElement.scrollHeight - innerHeight; const v = max > 0 ? Math.min(1, scrollY / max) : 0; el.style.transform = `scaleX(${v.toFixed(4)})`; say(v); };
      const on = () => { if (!raf) raf = requestAnimationFrame(update); };
      update(); addEventListener("scroll", on, { passive: true }); addEventListener("resize", on);
      return () => { removeEventListener("scroll", on); removeEventListener("resize", on); cancelAnimationFrame(raf); };
    };
    let off = null;
    loadPlugins("ScrollTrigger").then((g) => {
      if (gone) return;
      if (!g) { off = plain(); return; }
      // The line is full when the article or case study ends (its end card), not at the foot of the page (owner, 28 Nov
      // 2026: "don't include More articles in the table of contents and in the animation on top").
      const end = document.querySelector(".end-mark");
      tw = g.fromTo(el, { scaleX: 0 }, { scaleX: 1, ease: "none", onUpdate() { say(this.progress()); }, scrollTrigger: end ? { start: 0, endTrigger: end, end: "bottom bottom", scrub: reduced() ? true : 0.5 } : { start: 0, end: "max", scrub: reduced() ? true : 0.5 } });
    });
    return () => { gone = true; removeEventListener("resize", onResize); if (tw) { tw.scrollTrigger && tw.scrollTrigger.kill(); tw.kill(); } if (off) off(); };
  }, []);
  return <div className="dl-read" aria-hidden="true"><span ref={bar} />{pct ? <b className="dl-pct" ref={tag}>0%</b> : null}</div>;
}
