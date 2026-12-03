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
  // The photo follows the pointer (owner, 3 Dec 2026: "smooth frames looking left, middle to right following cursor"):
  // 33 frames of one head turn (two Higgsfield clips that meet on the real front photo, blinks and closed eyes left out)
  // in one 6x6 sprite. The pointer's place across the pass, half a card each side of its centre, picks a spot on the
  // turn; the spot eases after it and the two nearest frames are blended, so the head turns smoothly with no steps.
  // The sprite loads on the first pointer move (or when the pass comes into view on a phone, where the head turns once
  // left and right on its own). Reduced motion: the still front photo.
  useEffect(() => {
    const el = root.current;
    const cv = el?.querySelector(".ap-turn");
    if (!el || !cv || reduced()) return undefined;
    const card = el.querySelector(".bdg-card");
    const N = 33, COLS = 6, S = 640;
    const POS = [0, .029, .051, .063, .066, .076, .097, .13, .163, .207, .226, .314, .342, .373, .395, .421, .471, .487, .5, .522, .555, .686, .716, .738, .753, .757, .775, .82, .865, .896, .927, .965, 1];
    let img = null, ok = false, t = 0.5, want = 0.5, raf = 0, last = 0, shown = false;
    const draw = () => {
      const w = cv.clientWidth, h = cv.clientHeight, dpr = Math.min(2, devicePixelRatio || 1);
      if (cv.width !== Math.round(w * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
      const g = cv.getContext("2d");
      let k = 0; while (k < N - 2 && POS[k + 1] < t) k++;
      // blend only around the middle of a step, so two poses never sit on top of each other for long (no ghost face)
      const f0 = Math.min(1, Math.max(0, ((t - POS[k]) / (POS[k + 1] - POS[k]) - 0.35) / 0.3)), f = f0 * f0 * (3 - 2 * f0);
      const at = (n, a) => { g.globalAlpha = a; g.drawImage(img, (n % COLS) * S, Math.floor(n / COLS) * S, S, S, 0, 0, cv.width, cv.height); };
      at(k, 1); if (f > 0.01) at(k + 1, f);
      g.globalAlpha = 1;
      if (!shown) { shown = true; cv.classList.add("is-on"); }
    };
    const tick = (now) => {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016; last = now;
      t += (want - t) * (1 - Math.pow(0.0008, dt));
      if (ok) draw();
      if (Math.abs(want - t) > 0.001) raf = requestAnimationFrame(tick); else { raf = 0; last = 0; }
    };
    // Where two frames are far apart (the turns the clips made with eyes closed are left out), the pointer's spot snaps to
    // the nearer frame, so the head passes through the blend but never rests on a half-and-half face.
    const snap = (v) => { let k = 0; while (k < N - 2 && POS[k + 1] < v) k++; return POS[k + 1] - POS[k] > 0.05 ? (v - POS[k] < POS[k + 1] - v ? POS[k] : POS[k + 1]) : v; };
    const go = () => { if (!raf) raf = requestAnimationFrame(tick); };
    const load = () => {
      if (img) return;
      img = new Image(); img.decoding = "async";
      img.onload = () => { ok = true; go(); };
      img.src = "/me/sam-turn-640.webp?v=2";
    };
    const move = (e) => {
      load();
      const r = card.getBoundingClientRect();
      want = snap(Math.min(1, Math.max(0, 0.5 + (e.clientX - (r.left + r.width / 2)) / r.width)));
      go();
    };
    addEventListener("pointermove", move, { passive: true });
    // Phones: one slow look left, right and back when the pass comes into view.
    let io = null, tour = 0;
    if (matchMedia("(hover: none)").matches) {
      io = new IntersectionObserver(([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect(); load();
        const steps = [[600, 0.12], [1700, 0.88], [2800, 0.5]];
        steps.forEach(([ms, v]) => { tour = setTimeout(() => { want = v; go(); }, ms); });
      }, { threshold: 0.5 });
      io.observe(card);
    }
    return () => { removeEventListener("pointermove", move); cancelAnimationFrame(raf); io?.disconnect(); clearTimeout(tour); };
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
