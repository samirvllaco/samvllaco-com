"use client";
import { useEffect, useRef } from "react";

// Header avatar: starts as the normal photo, then rotates through Sam doing different things.
// Idle: one change every 10 seconds. Hovering the logo flips through them quickly.
const FACES = ["/sam-face-144.webp?v=1", "/me/wave2.webp", "/me/laptop.webp", "/me/coffee2.webp", "/me/sketch2.webp", "/me/think2.webp"];

export default function BrandFace({ className = "brand-face" }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const link = el.closest("a, button");
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    let loaded = false;
    const load = () => { if (loaded) return; loaded = true; FACES.forEach((s) => { const im = new Image(); im.src = s; }); };
    let i = 0, slow, fast;
    const next = () => {
      i = (i + 1) % FACES.length;
      el.src = FACES[i];
      if (!mq.matches && !document.hidden && el.animate) el.animate([{ transform: "scale(.78) rotate(-10deg)", filter: "blur(3px)" }, { transform: "none", filter: "none" }], { duration: 460, easing: "cubic-bezier(.3,1.4,.5,1)" });
    };
    slow = setInterval(() => { if (!mq.matches && !fast && !document.hidden && document.documentElement.classList.contains("is-live")) { load(); next(); } }, 10000);
    const over = (e) => { if (fast || mq.matches || document.hidden || e.pointerType !== "mouse") return; load(); next(); fast = setInterval(() => { if (!mq.matches && !document.hidden) next(); }, 1000); };
    const out = () => { clearInterval(fast); fast = null; };
    const sync = () => { if (mq.matches || document.hidden) out(); };
    mq.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    link?.addEventListener("pointerenter", over);
    link?.addEventListener("pointerleave", out);
    return () => { clearInterval(slow); clearInterval(fast); mq.removeEventListener("change", sync); document.removeEventListener("visibilitychange", sync); link?.removeEventListener("pointerenter", over); link?.removeEventListener("pointerleave", out); };
  }, []);
  // eslint-disable-next-line @next/next/no-img-element
  return <img ref={ref} className={className} src="/sam-face-144.webp?v=1" width="72" height="72" alt="" />;
}
