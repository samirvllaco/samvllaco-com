"use client";
import { useEffect, useId, useRef } from "react";
import { finePointer, onLive, reduced, watch } from "../lib/motion";
import { loadGsap } from "../lib/gsapLoad";

// The AI sphere (owner, 4 Dec 2026: "first video was better from Higgsfield so we use theirs"): Sam's glass sphere as a
// 5 s loop, the one face of AI on the site (the bento ball and the empty Ask Sam's AI greeting). The still shows first;
// the clip loads after the first interaction, plays only while on screen, and never with reduced motion.
// `liquid` (owner, 4 Dec 2026: "animation sphere is interactive with GSAP, we can deform, liquidate etc slightly"): with a
// mouse, the glass leans and stretches a little toward the pointer and wobbles back like a drop when it leaves (GSAP
// elastic); a press sends a ripple through it (an SVG displacement that GSAP eases from 22 to 0). Small on purpose:
// at most 7% stretch. Touch gets the ripple only; reduced motion gets none of it.
export default function AiSphere({ className = "", liquid = false, interactive = false }) {
  const box = useRef(null);
  const v = useRef(null);
  const fid = `liq${useId().replace(/[^a-z0-9]/gi, "")}`;
  useEffect(() => {
    const el = v.current;
    if (!el || reduced()) return;
    let seen = false, live = false;
    const sync = () => {
      if (!live) return;
      if (seen) { if (!el.getAttribute("src")) el.setAttribute("src", "/media/ai-sphere.mp4?v=1"); el.play().catch(() => {}); }
      else el.pause();
    };
    const offSeen = watch(el, (on) => { seen = on; sync(); }, { rootMargin: "200px" });
    const offLive = onLive(() => { live = true; sync(); });
    return () => { offSeen(); offLive?.(); };
  }, []);
  useEffect(() => {
    const b = box.current;
    if (!liquid || !b || reduced()) return;
    let g = null, gone = false, toS, toA, wob = null, hot = false;
    const disp = b.querySelector("feDisplacementMap"), turb = b.querySelector("feTurbulence");
    const filterOn = (on) => { b.style.setProperty("--liq", on ? `url(#${fid})` : "none"); };
    loadGsap().then((gs) => {
      if (gone || !gs) return;
      g = gs;
      toS = g.quickTo(b, "--s", { duration: 0.5, ease: "power3.out" });
      toA = g.quickTo(b, "--a", { duration: 0.35, ease: "power3.out" });
    });
    const move = (e) => {
      if (!g || !finePointer()) return;
      const r = b.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2), dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
      const d = Math.min(1, Math.hypot(dx, dy));
      toA(Math.atan2(dy, dx) * 57.2958);
      toS(0.07 * d);
      if (!hot) {
        hot = true; filterOn(true);
        wob = g.timeline({ repeat: -1, yoyo: true }).to(turb, { attr: { baseFrequency: "0.016 0.02" }, duration: 1.6, ease: "sine.inOut" });
        g.to(disp, { attr: { scale: 5 }, duration: 0.5, ease: "power2.out", overwrite: "auto" });
      }
    };
    const leave = () => {
      if (!g) return;
      hot = false;
      g.to(b, { "--s": 0, duration: 1.2, ease: "elastic.out(1, 0.3)", overwrite: "auto" });
      g.to(disp, { attr: { scale: 0 }, duration: 0.6, ease: "power2.out", overwrite: "auto", onComplete: () => { if (!hot) { wob?.kill(); filterOn(false); } } });
    };
    const press = () => {
      if (!g) return;
      filterOn(true);
      g.fromTo(disp, { attr: { scale: 22 } }, { attr: { scale: hot ? 5 : 0 }, duration: 1.1, ease: "elastic.out(1, 0.35)", overwrite: "auto", onComplete: () => { if (!hot) filterOn(false); } });
      g.fromTo(b, { "--k": 0.94 }, { "--k": 1, duration: 0.9, ease: "elastic.out(1, 0.4)", overwrite: "auto" });
    };
    b.addEventListener("pointermove", move);
    b.addEventListener("pointerleave", leave);
    b.addEventListener("pointerdown", press);
    return () => { gone = true; wob?.kill(); b.removeEventListener("pointermove", move); b.removeEventListener("pointerleave", leave); b.removeEventListener("pointerdown", press); };
  }, [liquid, fid]);
  const artwork = (
    <span ref={box} className={`ai-sphere${liquid ? " is-liquid" : ""} ${interactive ? "" : className}`.trim()} aria-hidden="true">
      {liquid ? (
        <svg className="ai-liq" width="0" height="0" focusable="false">
          <filter id={fid} x="-10%" y="-10%" width="120%" height="120%">
            <feTurbulence type="fractalNoise" baseFrequency="0.012 0.016" numOctaves="2" seed="7" />
            <feDisplacementMap in="SourceGraphic" scale="0" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </svg>
      ) : null}
      <video ref={v} muted loop playsInline preload="none" poster="/media/ai-sphere.webp?v=1" width="400" height="400" />
    </span>
  );
  return interactive ? <button type="button" className={className} aria-label="Ask Sam’s AI" onClick={() => window.dispatchEvent(new Event("ask:open"))}>{artwork}</button> : artwork;
}
