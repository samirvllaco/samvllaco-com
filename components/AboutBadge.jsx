"use client";
import { useEffect, useRef } from "react";
import { reduced } from "../lib/motion";
import Verified from "./Verified";
import { useQrZoom } from "./QrZoom";

// About: the portrait hangs as a 3D design pass on a lanyard (owner, 1 Dec 2026: "about left side should be a 3D badge",
// after jagdishm.netlify.app). The pass swings from the top of its strap like a pendulum: scrolling gives it a push,
// it can be grabbed and swung, and a mouse tilts it in 3D as it moves over the card. A damped spring (see the effect)
// runs only while it is moving and stops when it settles. Reduced motion: it hangs still. Every number is real
// (years, clients, rating) and the strap and barcode are decoration (aria-hidden).
export default function AboutBadge({ children }) {
  const root = useRef(null);
  const qr = useQrZoom();
  // The photo turns toward the pointer (owner, 3 Dec 2026: "animate those pictures smoothly depending on where the cursor
  // goes left or right"): three frames of one shoot (left, front, right), lined up on the head and neck, so a switch is
  // only a 200ms crossfade of the face. A quarter of the card width left or right of its centre turns it; it comes back
  // a little nearer the middle, so it never flickers on the line. Mouse and pen anywhere on the page, touch while dragging.
  useEffect(() => {
    const el = root.current;
    if (!el || reduced()) return undefined;
    let look = "c", raf = 0, px = null;
    const pick = () => {
      raf = 0; if (px === null) return;
      const r = el.querySelector(".bdg-card").getBoundingClientRect();
      const d = (px - (r.left + r.width / 2)) / r.width;
      const next = look === "l" ? (d > -0.15 ? (d > 0.25 ? "r" : "c") : "l") : look === "r" ? (d < 0.15 ? (d < -0.25 ? "l" : "c") : "r") : d < -0.25 ? "l" : d > 0.25 ? "r" : "c";
      if (next !== look) { look = next; el.dataset.look = look; }
    };
    const move = (e) => { px = e.clientX; if (!raf) raf = requestAnimationFrame(pick); };
    addEventListener("pointermove", move, { passive: true });
    return () => { removeEventListener("pointermove", move); cancelAnimationFrame(raf); };
  }, []);
  useEffect(() => {
    const el = root.current;
    if (!el || reduced()) return undefined;
    const box3 = el.querySelector(".bdg-3d"), card = el.querySelector(".bdg-card");
    // Super smooth (owner, 1 Dec 2026: "make the 3D ID feel super smooth"): the pass is a damped spring that follows a
    // target angle instead of taking kicks. Scrolling sets the target from a smoothed scroll speed (it leans with the
    // page and settles with one soft overshoot when the page stops); a drag sets the target from the pointer and a stiffer
    // spring follows it; the tilt eases toward the pointer. The spring is integrated in fixed 4ms steps, so it moves the
    // same at 60 and 120 frames a second, and everything it writes is a transform (the thickness is a real 3D layer, the
    // shadow and sheen move by translate), so no frame repaints. The loop sleeps once everything is at rest.
    let a = 0, v = 0, aT = 0, sv = 0, rx = 0, ry = 0, tx = 0, ty = 0, raf = 0, last = 0, lastY = window.scrollY, acc = 0, drag = null;
    // Lift (owner, 2 Dec 2026: "people can push this up as well"): dragging also moves the pass up (or a little down),
    // on its own spring, and it drops back with one soft bounce when let go. On touch the header bar is the handle.
    let ly = 0, lv = 0, lyT = 0;
    const write = () => {
      el.style.setProperty("--a", `${a.toFixed(3)}deg`);
      el.style.setProperty("--ly", `${ly.toFixed(2)}px`);
      el.style.setProperty("--sw", `${Math.max(-6, Math.min(6, v * 0.1)).toFixed(2)}deg`);
      const turn = Math.max(-16, Math.min(16, ry - v * 0.12));
      box3.style.setProperty("--rx", `${rx.toFixed(3)}deg`);
      box3.style.setProperty("--ry", `${turn.toFixed(3)}deg`);
      box3.style.setProperty("--sx", `${Math.max(-40, Math.min(40, -a * 2.4)).toFixed(2)}px`);
      box3.style.setProperty("--sh", `${(turn * 6).toFixed(1)}px`);
    };
    const tick = (t) => {
      const dt = Math.min(0.05, last ? (t - last) / 1000 : 1 / 60);
      last = t;
      const y = window.scrollY;
      const raw = (y - lastY) / Math.max(dt, 0.001);
      lastY = y;
      sv += (Math.max(-2500, Math.min(2500, raw)) - sv) * (1 - Math.exp(-dt * 4));
      if (!drag) aT = Math.max(-3.5, Math.min(3.5, sv * 0.0025));
      const K = drag ? 140 : 22, C = drag ? 22 : 6.6;
      acc += dt;
      const LK = drag ? 160 : 70, LC = drag ? 24 : 9;
      while (acc >= 0.004) { v += (-K * (a - aT) - C * v) * 0.004; a += v * 0.004; lv += (-LK * (ly - lyT) - LC * lv) * 0.004; ly += lv * 0.004; acc -= 0.004; }
      const k = 1 - Math.exp(-dt * 6);
      rx += (tx - rx) * k; ry += (ty - ry) * k;
      write();
      const rest = !drag && Math.abs(sv) < 2 && Math.abs(a - aT) < 0.01 && Math.abs(v) < 0.01 && Math.abs(ly - lyT) < 0.05 && Math.abs(lv) < 0.05 && Math.abs(rx - tx) < 0.01 && Math.abs(ry - ty) < 0.01;
      if (rest) { raf = 0; last = 0; acc = 0; return; }
      raf = requestAnimationFrame(tick);
    };
    const go = () => { if (!raf) { lastY = window.scrollY; raf = requestAnimationFrame(tick); } };
    const onScroll = () => go();
    const onMove = (e) => {
      if (e.pointerType !== "mouse" || drag) return;
      const r = card.getBoundingClientRect();
      ty = ((e.clientX - r.left) / r.width - 0.5) * 12;
      tx = -((e.clientY - r.top) / r.height - 0.5) * 9;
      go();
    };
    const onLeave = () => { tx = 0; ty = 0; go(); };
    const onDown = (e) => {
      if (e.button !== 0 || e.target.closest("button, a")) return;
      if (e.pointerType !== "mouse" && !e.target.closest(".bdg-top")) return; // touch: the rest of the card still scrolls the page
      e.preventDefault();
      const r = el.getBoundingClientRect();
      drag = { x: r.left + r.width / 2, y: r.top - 72, id: e.pointerId, sy: e.clientY - ly };
      card.setPointerCapture(e.pointerId);
      el.classList.add("is-drag");
      go();
    };
    const onDrag = (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      aT = Math.max(-12, Math.min(12, (Math.atan2(drag.x - e.clientX, e.clientY - drag.y) * 180) / Math.PI));
      const d = e.clientY - drag.sy; // up is free to 160px then gives like rubber; down only stretches a little
      lyT = d < 0 ? -(d < -160 ? 160 + (-d - 160) * 0.25 : -d) : Math.min(24, d * 0.3);
      go();
    };
    const onUp = (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      drag = null; aT = 0; lyT = 0;
      el.classList.remove("is-drag");
      go();
    };
    // One soft swing as the pass first comes into view.
    const io = new IntersectionObserver(([en]) => { if (en.isIntersecting) { v += 10; go(); io.disconnect(); } }, { threshold: 0.3 });
    io.observe(el);
    window.addEventListener("scroll", onScroll, { passive: true });
    card.addEventListener("pointermove", onMove);
    card.addEventListener("pointerleave", onLeave);
    card.addEventListener("pointerdown", onDown);
    card.addEventListener("pointermove", onDrag);
    card.addEventListener("pointerup", onUp);
    card.addEventListener("pointercancel", onUp);
    return () => {
      cancelAnimationFrame(raf); io.disconnect();
      window.removeEventListener("scroll", onScroll);
      card.removeEventListener("pointermove", onMove); card.removeEventListener("pointerleave", onLeave);
      card.removeEventListener("pointerdown", onDown); card.removeEventListener("pointermove", onDrag);
      card.removeEventListener("pointerup", onUp); card.removeEventListener("pointercancel", onUp);
    };
  }, []);

  return (
    <div className="bdg" ref={root}>
      <div className="bdg-strap" aria-hidden="true"><span>Sam Vllaco · Sam Vllaco · Sam Vllaco</span></div>
      <div className="bdg-clip" aria-hidden="true"><i /></div>
      <div className="bdg-3d">
      <i className="bdg-shadow" aria-hidden="true" />
      <i className="bdg-edge" aria-hidden="true" />
      <i className="bdg-rim" aria-hidden="true" />
      <div className="bdg-card">
        <i className="bdg-sheen" aria-hidden="true" />
        <div className="bdg-top"><b>Design pass</b><code aria-hidden="true">SV-2013</code></div>
        <div className="bdg-photo">{children}</div>
        <div className="bdg-body">
          <p className="bdg-name">Sam Vllaco<Verified size={18} /></p>
          <p className="bdg-role">Product designer<span className="bdg-open"><i aria-hidden="true" />Open to new projects</span></p>
          <ul className="bdg-stats">
            <li><b>10+</b><span>years</span></li>
            <li><b>573</b><span>clients</span></li>
            <li><b>5.0</b><span>rating</span></li>
          </ul>
          {/* The pass's code is the real booking QR (the same Cal.com link as the booking band; owner, 1 Dec 2026). */}
          <div className="bdg-foot">
            <span><b>Scan to book a call</b><span>Tirana · Works worldwide</span></span>
            {/* A click opens the code big with the same zoom as the booking band (owner, 1 Dec 2026). */}
            <button type="button" className="bdg-qr-btn" ref={qr.pic} onClick={qr.open} aria-haspopup="dialog">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="bdg-qr" src="/cal-qr.svg?v=1" width="64" height="64" alt="" loading="lazy" draggable={false} />
              <span className="sr-only">Show the booking QR code larger</span>
            </button>
          </div>
        </div>
      </div>
      </div>
      {qr.dialog}
    </div>
  );
}
