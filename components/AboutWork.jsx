"use client";
import { useEffect, useRef } from "react";
import { loadPlugins, reduced } from "../lib/motion";

// About portrait: Sam plans, designs and builds (owner, 29 Nov 2026: "make this an animation of me planning, designing
// and coding, so on scroll they see I do these 3 things and I'm their right-hand partner, 3D"). A three-sided panel
// floats in front of the photo, a real 3D prism (CSS 3D, preserve-3d); GSAP turns it one face per third of the story as
// it scrolls past the pinned photo (on phones, as the photo itself scrolls by): Plan (a user flow and its checklist),
// Design (a card picked in a design file) and Build (the code, then "Live"). Each face draws its parts in from a clip as
// it turns to the front. Decorative (aria-hidden): the story text says the same. Without GSAP the Plan face shows;
// reduced motion switches faces without the turn.
const STEPS = ["Plan", "Design", "Build"];

export default function AboutWork() {
  const root = useRef(null);
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const prism = el.querySelector(".aw-prism");
    const faces = el.querySelectorAll(".aw-face");
    const steps = el.querySelectorAll(".aw-step");
    let mm = null, gone = false, cur = -1;
    const still = reduced();
    const show = (i, g) => {
      if (i === cur) return;
      cur = i;
      steps.forEach((s, k) => s.classList.toggle("is-on", k === i));
      if (!g || still) { prism.style.setProperty("--r", String(-120 * i)); return; }
      g.to(prism, { "--r": -120 * i, duration: 1.1, ease: "power3.inOut", overwrite: true });
      const parts = faces[i].querySelectorAll("[data-in]");
      g.fromTo(parts, { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: 0.55, stagger: 0.09, ease: "power2.out", delay: 0.45, overwrite: true });
    };
    show(0);
    loadPlugins("ScrollTrigger").then((g) => {
      if (!g || gone) return;
      mm = g.matchMedia();
      mm.add({ wide: "(min-width: 861px)", narrow: "(max-width: 860px)" }, (ctx) => {
        const wide = ctx.conditions.wide;
        const trigger = wide ? document.querySelector(".ab-wrap .ab") : el.closest(".ap") || el;
        if (!trigger) return undefined;
        const st = window.ScrollTrigger.create({
          trigger,
          start: wide ? "top 55%" : "top 75%",
          end: wide ? "bottom 70%" : "bottom 25%",
          onUpdate: (s) => show(Math.min(2, Math.floor(s.progress * 3)), g),
          onLeaveBack: () => show(0, g),
        });
        return () => st.kill();
      });
    });
    return () => { gone = true; if (mm) mm.revert(); };
  }, []);

  return (
    <div className="aw" ref={root} aria-hidden="true">
      <ol className="aw-steps">
        {STEPS.map((s, i) => <li key={s} className={`aw-step${i === 0 ? " is-on" : ""}`}><b>{i + 1}</b>{s}</li>)}
      </ol>
      <div className="aw-stage">
        <div className="aw-prism">
          <section className="aw-face aw-plan" style={{ "--k": 0 }}>
            <p className="aw-k"><i />Plan the product</p>
            <div className="aw-flow" data-in="">
              <span>Sign up</span><em /><span>Onboarding</span><em /><span className="is-hot">First win</span>
            </div>
            <ul className="aw-list">
              <li data-in=""><i className="is-done" />Goals and users</li>
              <li data-in=""><i className="is-done" />The main flow</li>
              <li data-in=""><i />One number to move</li>
            </ul>
          </section>
          <section className="aw-face aw-design" style={{ "--k": 1 }}>
            <p className="aw-k"><i />Design the screens</p>
            <div className="aw-canvas" data-in="">
              <div className="aw-card"><b>Weekly report</b><span>Signups up 18%</span><em>View report<s className="aw-sel"><i /><i /><i /><i /></s></em></div>
              <div className="aw-sw"><i /><i /><i /><i /></div>
            </div>
          </section>
          <section className="aw-face aw-build" style={{ "--k": 2 }}>
            <p className="aw-k"><i />Build it, production ready</p>
            <pre className="aw-code">
              <span data-in=""><u>&lt;Card&gt;</u></span>
              <span data-in="">  <u>&lt;h3&gt;</u>Weekly report<u>&lt;/h3&gt;</u></span>
              <span data-in="">  <u>&lt;Button&gt;</u>View report<u>&lt;/Button&gt;</u></span>
              <span data-in=""><u>&lt;/Card&gt;</u></span>
            </pre>
            <p className="aw-live" data-in=""><i />Live on yourapp.com</p>
          </section>
        </div>
      </div>
      <p className="aw-tag">Your right-hand partner</p>
    </div>
  );
}
