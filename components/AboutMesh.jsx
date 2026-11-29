"use client";
import { useEffect, useRef } from "react";
import { loop, onLive, reduced, watch } from "../lib/motion";

// Wireframe mask on the About portrait (owner, 29 Nov 2026: "I want an effect like this", a portrait with a 3D
// wireframe visor wrapped round the lower face). A real 3D shell, drawn on a canvas: the lower part of an ellipsoid
// round the head, from the eye line to under the chin, a little wider than the face, as rings and meridians. Every
// point is turned and projected with perspective each frame, so it turns toward the pointer (and sways gently on its
// own), and the far side shows fainter through the gaps. It draws itself in, ring by ring, the first time the photo
// is in view after the first interaction, and only ticks while the photo is on screen. Decorative (aria-hidden).
// Reduced motion: drawn once, still.
const CX = 50.8, CY = 45, A = 0.31, B = 0.34, C = 0.3; // centre in image %, radii as parts of the photo width/height
const TILT = -16; // seen a little from above, so the rings sag at the front like a visor
const RINGS = [88, 101, 114, 127, 140, 153, 166];
const MERID = Array.from({ length: 17 }, (_, i) => -104 + i * 13);
const rad = (d) => (d * Math.PI) / 180;

export default function AboutMesh() {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current, fig = c && c.parentElement;
    if (!c || !fig) return undefined;
    const still = reduced();
    let W = 0, H = 0, dpr = 1, on = false, live = false, stop = null, born = -1;
    let yaw = 0, pitch = TILT, ty = 0, tp = 0, hover = false;
    const size = () => {
      const r = fig.getBoundingClientRect();
      W = r.width; H = r.height; dpr = Math.min(2, devicePixelRatio || 1);
      c.width = Math.round(W * dpr); c.height = Math.round(H * dpr);
    };
    // A point on the shell: th = round the head (0 = facing us), ph = down from the crown.
    const pt = (th, ph, cy, sy, cp, sp) => {
      const x = A * W * Math.sin(rad(th)) * Math.sin(rad(ph));
      const y = -B * H * Math.cos(rad(ph));
      const z = C * W * Math.cos(rad(th)) * Math.sin(rad(ph));
      const x1 = x * cy + z * sy, z1 = -x * sy + z * cy; // yaw
      const y2 = y * cp - z1 * sp, z2 = y * sp + z1 * cp; // pitch
      const f = W * 2.4, k = f / (f - z2);
      return [W * CX / 100 + x1 * k, H * CY / 100 + y2 * k, z2];
    };
    const line = (g, pts, frac) => {
      const n = Math.max(2, Math.ceil(pts.length * frac));
      for (let i = 1; i < n; i++) {
        const a = pts[i - 1], b = pts[i], front = (a[2] + b[2]) / 2 > -W * 0.02;
        g.strokeStyle = front ? "rgba(236, 240, 248, .5)" : "rgba(236, 240, 248, .14)";
        g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke();
      }
    };
    const draw = (now) => {
      const g = c.getContext("2d");
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
      const p = still ? 1 : Math.min(1, born < 0 ? 0 : (now - born) / 1600);
      if (p <= 0) return;
      const sway = still || hover ? 0 : Math.sin(now / 2600) * 5;
      yaw += (ty + sway - yaw) * (still ? 1 : 0.06); pitch += (TILT + tp - pitch) * (still ? 1 : 0.06);
      const cy = Math.cos(rad(yaw)), sy = Math.sin(rad(yaw)), cp = Math.cos(rad(pitch)), sp = Math.sin(rad(pitch));
      g.lineWidth = 1; g.lineJoin = "round";
      // Rings draw in from the top down, then the meridians run down them.
      RINGS.forEach((ph, i) => {
        const f = Math.min(1, Math.max(0, p * 1.6 - i * 0.08));
        if (f <= 0) return;
        const pts = []; for (let th = MERID[0]; th <= MERID[MERID.length - 1]; th += 4) pts.push(pt(th, ph, cy, sy, cp, sp));
        line(g, pts, f);
      });
      const fm = Math.min(1, Math.max(0, (p - 0.35) / 0.65));
      if (fm > 0) MERID.forEach((th) => {
        const pts = []; for (let ph = RINGS[0]; ph <= RINGS[RINGS.length - 1]; ph += 3) pts.push(pt(th, ph, cy, sy, cp, sp));
        line(g, pts, fm);
      });
    };
    const start = () => {
      if (stop || !on || !live) return;
      if (born < 0) born = performance.now();
      if (still) { draw(performance.now()); return; }
      stop = loop((now) => draw(now));
    };
    const halt = () => { if (stop) { stop(); stop = null; } };
    const move = (e) => {
      if (e.pointerType === "touch") return;
      const r = fig.getBoundingClientRect();
      ty = ((e.clientX - r.left) / r.width - 0.5) * 28; tp = -((e.clientY - r.top) / r.height - 0.5) * 14; hover = true;
    };
    const leave = () => { ty = 0; tp = 0; hover = false; };
    size();
    const ro = new ResizeObserver(() => { size(); if (still && born >= 0) draw(performance.now()); });
    ro.observe(fig);
    fig.addEventListener("pointermove", move); fig.addEventListener("pointerleave", leave);
    const offLive = onLive(() => { live = true; start(); });
    const unwatch = watch(fig, (v) => { on = v; if (v) start(); else halt(); });
    return () => { halt(); ro.disconnect(); offLive(); unwatch(); fig.removeEventListener("pointermove", move); fig.removeEventListener("pointerleave", leave); };
  }, []);
  return <canvas ref={ref} className="ap-mesh" aria-hidden="true" />;
}
