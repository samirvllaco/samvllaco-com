"use client";
import { useEffect, useRef } from "react";
import { loadGsap } from "../lib/gsapLoad";

// The work wall beside every form with more than one field (owner, 4 Dec 2026: "contact forms, AI slop review and other
// pages that have more than one field ... my work on left animated with GSAP full height, logos on bottom with
// gradient"; animation after motionsites.ai "Card Story"): real case study screens on a plane tilted back and turned,
// in columns that drift up and down in turn. The first time it shows, the screens fly in from a scatter (depth, turn,
// blur) and settle into the wall; then the columns drift. The rating and the logos sit at the foot on a fade.
// Decorative (aria-hidden), mouse or not; reduced motion: the wall stands still, no fly-in.
export default function WorkWall({ shots = [], logos = [] }) {
  const root = useRef(null);
  const cols = [0, 1, 2, 3, 4, 5].map((c) => [...shots, ...shots].filter((_, k) => k % 6 === c).slice(0, 5));
  useEffect(() => {
    const el = root.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let gone = false, tl = null;
    const io = new IntersectionObserver(([e]) => el.classList.toggle("is-on", e.isIntersecting));
    io.observe(el);
    loadGsap().then((g) => {
      if (!g || gone) return;
      const cards = [...el.querySelectorAll(".ww-card")].filter((c) => !c.closest("[data-dup]"));
      tl = g.timeline({ onComplete: () => el.classList.add("is-in") });
      tl.from(cards, {
        x: () => g.utils.random(-480, 480), y: () => g.utils.random(-360, 360), z: () => g.utils.random(200, 600),
        rotationX: () => g.utils.random(-50, 50), rotationY: () => g.utils.random(-60, 60), rotationZ: () => g.utils.random(-40, 40),
        opacity: 0, filter: "blur(12px)", duration: 1.4, ease: "power3.out", stagger: { each: 0.025, from: "random" },
      });
    });
    return () => { gone = true; io.disconnect(); tl?.kill(); };
  }, []);
  return (
    <aside className="ww" ref={root} aria-label="Recent work and clients">
      <div className="ww-stage" aria-hidden="true">
        <div className="ww-plane">
          {cols.map((col, c) => (
            <div className="ww-col" key={c} style={{ "--ww-d": `${46 + c * 6}s`, "--ww-dir": c % 2 ? "reverse" : "normal" }}>
              <div className="ww-run">
                {col.map((s) => <span className="ww-card" key={s}><img src={s} width="800" height="600" alt="" loading="lazy" decoding="async" draggable="false" /></span>)}
              </div>
              <div className="ww-run" data-dup="">
                {col.map((s) => <span className="ww-card" key={s}><img src={s} width="800" height="600" alt="" loading="lazy" decoding="async" draggable="false" /></span>)}
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="ww-foot">
        <p className="ww-rate"><span className="ww-stars" aria-hidden="true">★★★★★</span><b>5.0</b> from 200+ client reviews</p>
        <p className="ww-trust">Trusted by designers and engineers working at</p>
        <ul className="ww-logos">{logos.map(([id, name, svg]) => <li key={id} aria-label={name}><span dangerouslySetInnerHTML={{ __html: svg }} /></li>)}</ul>
      </div>
    </aside>
  );
}
