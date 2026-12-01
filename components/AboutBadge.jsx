"use client";
import { useEffect, useRef } from "react";
import { reduced } from "../lib/motion";
import Verified from "./Verified";

// About: the portrait hangs as a 3D design pass on a lanyard (owner, 1 Dec 2026: "about left side should be a 3D badge",
// after jagdishm.netlify.app). The pass swings from the top of its strap like a pendulum: scrolling gives it a push,
// it can be grabbed and swung, and a mouse tilts it in 3D as it moves over the card. A small spring (stiffness, damping)
// runs only while it is moving and stops when it settles. Reduced motion: it hangs still. Every number is real
// (years, clients, rating) and the strap and barcode are decoration (aria-hidden).
export default function AboutBadge({ children }) {
  const root = useRef(null);
  useEffect(() => {
    const el = root.current;
    if (!el || reduced()) return undefined;
    const card = el.querySelector(".bdg-card");
    let a = 0, v = 0, tx = 0, ty = 0, rx = 0, ry = 0, raf = 0, drag = null, lastY = window.scrollY;
    const K = 38, C = 4.2;
    const paint = () => {
      el.style.setProperty("--a", `${a.toFixed(3)}deg`);
      el.style.setProperty("--sw", `${Math.max(-12, Math.min(12, v * 0.2)).toFixed(2)}deg`);
      card.style.setProperty("--rx", `${rx.toFixed(2)}deg`);
      const turn = Math.max(-28, Math.min(28, ry - v * 0.3));
      card.style.setProperty("--ry", `${turn.toFixed(2)}deg`);
      card.style.setProperty("--e", `${Math.max(-8, Math.min(8, -turn * 0.6)).toFixed(2)}px`);
      card.style.setProperty("--sx", `${Math.max(-40, Math.min(40, -a * 2.5)).toFixed(1)}px`);
    };
    let t0 = 0;
    const step = (t) => {
      const dt = Math.min(0.032, t0 ? (t - t0) / 1000 : 0.016);
      t0 = t;
      if (!drag) { v += (-K * a - C * v) * dt; a += v * dt; }
      rx += (tx - rx) * Math.min(1, dt * 10);
      ry += (ty - ry) * Math.min(1, dt * 10);
      paint();
      if (!drag && Math.abs(a) < 0.02 && Math.abs(v) < 0.05 && Math.abs(rx - tx) < 0.02 && Math.abs(ry - ty) < 0.02) { a = 0; v = 0; paint(); raf = 0; t0 = 0; return; }
      raf = requestAnimationFrame(step);
    };
    const go = () => { if (!raf) raf = requestAnimationFrame(step); };
    const onScroll = () => {
      const y = window.scrollY, d = y - lastY;
      lastY = y;
      if (Math.abs(d) < 1) return;
      v += Math.max(-40, Math.min(40, d * 0.35));
      go();
    };
    const box = () => el.getBoundingClientRect();
    const onMove = (e) => {
      if (e.pointerType !== "mouse" || drag) return;
      const r = card.getBoundingClientRect();
      ty = ((e.clientX - r.left) / r.width - 0.5) * 14;
      tx = -((e.clientY - r.top) / r.height - 0.5) * 10;
      go();
    };
    const onLeave = () => { tx = 0; ty = 0; go(); };
    const onDown = (e) => {
      if (e.button !== 0) return;
      e.preventDefault();
      const r = box();
      drag = { x: r.left + r.width / 2, y: r.top, id: e.pointerId, last: a, lt: performance.now() };
      card.setPointerCapture(e.pointerId);
      el.classList.add("is-drag");
      go();
    };
    const onDrag = (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const ang = (Math.atan2(drag.x - e.clientX, e.clientY - drag.y) * 180) / Math.PI;
      const now = performance.now();
      const na = Math.max(-35, Math.min(35, ang));
      v = ((na - drag.last) / Math.max(8, now - drag.lt)) * 1000 * 0.6;
      drag.last = na; drag.lt = now; a = na;
    };
    const onUp = (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      drag = null;
      el.classList.remove("is-drag");
      go();
    };
    // A first small swing as the pass comes into view.
    const io = new IntersectionObserver(([en]) => { if (en.isIntersecting) { v += 26; go(); io.disconnect(); } }, { threshold: 0.3 });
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
      <div className="bdg-card">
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
          <a className="bdg-foot" href="/book/">
            <span><b>Scan to book a call</b><span>Tirana · Works worldwide</span></span>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="bdg-qr" src="/cal-qr.svg?v=1" width="64" height="64" alt="QR code to book a call with Sam" loading="lazy" draggable={false} />
          </a>
        </div>
      </div>
    </div>
  );
}
