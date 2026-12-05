"use client";
import { useEffect } from "react";
import { reduced } from "../lib/motion";

// One localized chrome reflection on the floating header rim. Pointer tracking
// eases to the mouse; the CSS chrome loop keeps rotating even when it stops.
export default function NavGlow() {
  useEffect(() => {
    const nav = document.querySelector(".site-header .head-row");
    if (!nav || !matchMedia("(hover: hover) and (pointer: fine)").matches) return undefined;
    const o = { x: 0, y: 0, tx: 0, ty: 0, raf: 0, t: 0 };
    const set = () => { nav.style.setProperty("--nx", `${o.x}px`); nav.style.setProperty("--ny", `${o.y}px`); };
    const stop = () => {
      nav.classList.remove("nav-chrome-live");
      cancelAnimationFrame(o.raf); o.raf = 0;
    };
    const step = (now) => {
      const k = 1 - Math.exp(-(now - o.t) / 90); o.t = now;
      o.x += (o.tx - o.x) * k; o.y += (o.ty - o.y) * k; set();
      o.raf = Math.abs(o.tx - o.x) + Math.abs(o.ty - o.y) > 0.1 ? requestAnimationFrame(step) : 0;
    };
    const move = (e, snap = false) => {
      if (e.pointerType !== "mouse") return;
      const r = nav.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) { stop(); return; }
      if (reduced()) { stop(); return; }
      o.tx = e.clientX - r.left; o.ty = e.clientY - r.top;
      const entering = !nav.classList.contains("nav-chrome-live");
      nav.classList.add("nav-chrome-live");
      if (snap || entering) { cancelAnimationFrame(o.raf); o.raf = 0; o.x = o.tx; o.y = o.ty; set(); return; }
      if (!o.raf) { o.t = performance.now(); o.raf = requestAnimationFrame(step); }
    };
    const enter = (e) => move(e, true);
    const track = (e) => move(e);
    nav.addEventListener("pointerenter", enter);
    nav.addEventListener("pointermove", track);
    nav.addEventListener("pointerleave", stop);
    nav.addEventListener("pointercancel", stop);
    window.addEventListener("blur", stop);
    return () => {
      nav.removeEventListener("pointerenter", enter);
      nav.removeEventListener("pointermove", track);
      nav.removeEventListener("pointerleave", stop);
      nav.removeEventListener("pointercancel", stop);
      window.removeEventListener("blur", stop);
      stop(); nav.style.removeProperty("--nx"); nav.style.removeProperty("--ny");
    };
  }, []);
  return null;
}
