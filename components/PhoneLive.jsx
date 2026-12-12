"use client";
import { useEffect, useRef, useState } from "react";
import { loadGsap } from "../lib/gsapLoad";
import { reduced, finePointer, watch } from "../lib/motion";

// The phone cards play instead of sitting still (owner, 12 Dec 2026: "animate more of my portfolio single screens ...
// single mobile screen animate inside mockup taps, lights depth 3D elements around woosh transitions").
// Around the phone: a blue key light behind it, a soft floor shadow under it and three glass pieces at different
// depths, in the same glass language as the solution cards. Under the pointer the scene tilts, the phone leading and
// the glass trailing, so the card has depth. On every screen change a touch presses the glass and drags, a light
// streak crosses the scene and the glass pieces are pushed by the movement: the whoosh.
// Mouse only for the tilt; the touch plays only while the card is playing itself, so once someone swipes it stops.
// Reduced motion keeps the light and the shadow and drops every moving part.

// Each app brings its own pieces, made for it and named per card (see PHONE_ART), so the glass around a golf app is
// golf and the glass around a bank is money. A card with no art of its own shows none.


export default function PhoneLive({ stage, art = [] }) {
  const over = useRef(null);
  // React owns the stage's className, so the "on screen" flag lives here and rides on the scene's own element.
  const [live, setLive] = useState(false);
  const vis = useRef(false);
  useEffect(() => {
    const el = stage.current, amb = el && el.querySelector(".pl-amb"), ov = over.current;
    if (!el || !amb || !ov) return undefined;
    const still = reduced();
    const touch = ov.querySelector(".pl-touch"), streak = ov.querySelector(".pl-streak");
    const bits = [...amb.querySelectorAll(".pl-el")];
    let g = null, alive = true, tl = null;
    const offs = [];

    // The scene tilts to the pointer: one write a frame, and only while the card is on screen.
    if (finePointer() && !still) {
      let raf = 0, tx = 0, ty = 0;
      const write = () => { raf = 0; el.style.setProperty("--tx", tx.toFixed(3)); el.style.setProperty("--ty", ty.toFixed(3)); };
      const move = (e) => {
        const b = el.getBoundingClientRect();
        tx = Math.max(-1, Math.min(1, ((e.clientX - b.left) / b.width - 0.5) * 2));
        ty = Math.max(-1, Math.min(1, ((e.clientY - b.top) / b.height - 0.5) * 2));
        if (!raf) raf = requestAnimationFrame(write);
      };
      const leave = () => { tx = 0; ty = 0; if (!raf) raf = requestAnimationFrame(write); };
      el.addEventListener("pointermove", move); el.addEventListener("pointerleave", leave);
      offs.push(() => { cancelAnimationFrame(raf); el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", leave); });
    }

    // The drift only runs while the card is in view, so a page of cards is not animating off screen.
    if (!still) {
      const off = watch(el, (v) => { vis.current = v; setLive(v); }, { threshold: 0.15 });
      offs.push(off);
    }

    // One screen change: the touch presses and drags, the streak crosses, the glass is pushed along.
    const play = (e) => {
      if (still || !g || !vis.current) return;
      const dir = (e.detail && e.detail.dir) || 1;
      const auto = el.classList.contains("is-auto");
      if (tl) tl.kill();
      tl = g.timeline();
      if (auto) {
        tl.set(touch, { opacity: 0, scale: 1, x: 0, y: 0 })
          .to(touch, { opacity: 1, duration: 0.16, ease: "power2.out" })
          .to(touch, { scale: 0.82, duration: 0.12, ease: "power2.in" }, ">")
          .fromTo(touch.querySelector("b"), { opacity: 0.9, scale: 0.4 }, { opacity: 0, scale: 1.9, duration: 0.5, ease: "power2.out" }, "<")
          .to(touch, { x: -56 * dir, scale: 0.9, duration: 0.45, ease: "power2.inOut" }, "<0.06")
          .to(touch, { opacity: 0, duration: 0.2, ease: "power1.in" }, ">-0.1");
      }
      const at = auto ? 0.26 : 0;
      tl.fromTo(streak, { opacity: 0, xPercent: 120 * dir }, { opacity: 1, duration: 0.14, ease: "none" }, at)
        .to(streak, { xPercent: -130 * dir, duration: 0.5, ease: "power2.in" }, at)
        .to(streak, { opacity: 0, duration: 0.18, ease: "power1.in" }, at + 0.34);
      bits.forEach((b, k) => tl.to(b, { x: -(14 + k * 6) * dir, duration: 0.22, ease: "power2.out" }, at + 0.02)
        .to(b, { x: 0, duration: 0.8, ease: "elastic.out(1, .55)" }, at + 0.26));
    };
    el.addEventListener("pa-move", play);
    offs.push(() => el.removeEventListener("pa-move", play));
    if (!still) loadGsap().then((x) => { if (alive) g = x; });
    return () => { alive = false; if (tl) tl.kill(); offs.forEach((f) => f()); };
  }, [stage]);

  return (
    <>
      <span className={`pl-amb${live ? " is-live" : ""}`} aria-hidden="true">
        <i className="pl-key" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {art.map((src, n) => <b key={src} className={`pl-el pl-el-${n + 1}`}><img src={src} width="224" height="224" alt="" loading="lazy" decoding="async" /></b>)}
        <i className="pl-floor" />
      </span>
      <span className="pl-over" ref={over} aria-hidden="true">
        <i className="pl-streak" />
        <i className="pl-touch"><b /></i>
      </span>
    </>
  );
}
