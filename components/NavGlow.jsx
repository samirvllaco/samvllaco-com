"use client";
import { useEffect } from "react";
import { reduced } from "../lib/motion";

// A blue light runs along the edge of the whole nav bar and follows the pointer (owner, 1 Dec 2026, after usarion.com's nav):
// it glides toward the pointer each frame (time constant about 110ms) and fades when the pointer leaves. Mouse only.
export default function NavGlow() {
  useEffect(() => {
    const nav = document.querySelector(".site-header .head-row");
    if (!nav || !matchMedia("(hover: hover) and (pointer: fine)").matches) return undefined;
    const o = { x: 0, y: 0, tx: 0, ty: 0, raf: 0, t: 0 };
    const set = () => { nav.style.setProperty("--nx", `${o.x}px`); nav.style.setProperty("--ny", `${o.y}px`); };
    const step = (now) => {
      const k = 1 - Math.exp(-(now - o.t) / 110); o.t = now;
      o.x += (o.tx - o.x) * k; o.y += (o.ty - o.y) * k; set();
      o.raf = Math.abs(o.tx - o.x) + Math.abs(o.ty - o.y) > 0.1 ? requestAnimationFrame(step) : 0;
    };
    const move = (e, snap) => {
      if (e.pointerType !== "mouse") return;
      const r = nav.getBoundingClientRect(); o.tx = e.clientX - r.left; o.ty = e.clientY - r.top;
      if (snap || reduced()) { o.x = o.tx; o.y = o.ty; set(); return; }
      if (!o.raf) { o.t = performance.now(); o.raf = requestAnimationFrame(step); }
    };
    const enter = (e) => move(e, true);
    nav.addEventListener("pointerenter", enter); nav.addEventListener("pointermove", move);
    return () => { nav.removeEventListener("pointerenter", enter); nav.removeEventListener("pointermove", move); cancelAnimationFrame(o.raf); };
  }, []);
  return null;
}
