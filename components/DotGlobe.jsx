"use client";
import { useEffect, useRef, useState } from "react";
import DOTS from "../lib/globe-dots.json";
import { loop } from "../lib/motion";

const RAD = Math.PI / 180;
// Simple dotted globe that turns slowly. Only the top-left part shows inside its card.
export default function DotGlobe() {
  const ref = useRef(null);
  useEffect(() => {
    const cv = ref.current; if (!cv) return;
    const ctx = cv.getContext("2d");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0, h = 0, stop = null, on = false; const t0 = performance.now();
    const size = () => { const r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); w = r.width; h = r.height; cv.width = w * d; cv.height = h * d; ctx.setTransform(d, 0, 0, d, 0, 0); };
    const draw = (now) => {
      const lon = -10 + ((now - t0) / 1000) * 4, c0 = 24 * RAD, R = w * 0.5, cx = w / 2, cy = h / 2;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = getComputedStyle(cv).color;
      for (let i = 0; i < DOTS.length; i++) {
        const p = DOTS[i][0] * RAD, l = (DOTS[i][1] - lon) * RAD;
        const z = Math.sin(p) * Math.sin(c0) + Math.cos(p) * Math.cos(l) * Math.cos(c0);
        if (z <= 0.02) continue;
        const x = Math.cos(p) * Math.sin(l), y = Math.sin(p) * Math.cos(c0) - Math.cos(p) * Math.cos(l) * Math.sin(c0);
        ctx.globalAlpha = 0.15 + 0.6 * z;
        ctx.beginPath(); ctx.arc(cx + x * R, cy - y * R, 1.15, 0, 7); ctx.fill();
      }
      ctx.globalAlpha = 1;
    };
    // Turns on the shared GSAP clock (lib/motion.js loop) while on screen (owner, 28 Nov 2026, GSAP "do all").
    const run = (go) => { if (go && !stop) stop = loop(draw); if (!go && stop) { stop(); stop = null; } };
    size(); draw(performance.now());
    const ro = new ResizeObserver(() => { size(); draw(performance.now()); }); ro.observe(cv);
    const io = new IntersectionObserver(([e]) => { on = e.isIntersecting; run(on && !reduce); }); io.observe(cv);
    return () => { run(false); ro.disconnect(); io.disconnect(); };
  }, []);
  return <canvas ref={ref} className="dg" aria-hidden="true" />;
}

export function LocalClock({ tz = "Europe/Tirane" }) {
  const [t, setT] = useState("");
  useEffect(() => { const f = () => setT(new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", timeZone: tz }).format(new Date())); f(); const id = setInterval(f, 20000); return () => clearInterval(id); }, [tz]);
  return <span suppressHydrationWarning>{t}</span>;
}

const hourIn = (tz) => { const p = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "numeric", hourCycle: "h23", timeZone: tz }).formatToParts(new Date()); return +p.find((x) => x.type === "hour").value + +p.find((x) => x.type === "minute").value / 60; };
const fmt = (tz) => new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", timeZone: tz }).format(new Date());
const CITIES = [["Tirana", "Europe/Tirane"], ["New York", "America/New_York"], ["San Francisco", "America/Los_Angeles"]];

// Small day bars: a dot shows where each city is in its day right now, and the lit part is working hours. A clock
// leads each row so it reads as times at a glance, and the last row is the visitor's own time (senior designer's
// Loom, 30 Nov 2026: "add the clock icons in front ... and say your time right now"; dots smaller and round).
const Clock = () => <svg className="ts-ico" viewBox="0 0 16 16" width="12" height="12" aria-hidden="true"><circle cx="8" cy="8" r="6.25" fill="none" stroke="currentColor" strokeWidth="1.5" /><path d="M8 4.75V8l2.25 1.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>;
export function TimeStrip() {
  const [now, setNow] = useState(null);
  useEffect(() => {
    let mine = null; try { mine = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch (e) { mine = null; }
    const list = mine ? [...CITIES, ["Your time", mine]] : CITIES;
    const f = () => setNow(list.map(([n, tz]) => ({ n, t: fmt(tz), h: hourIn(tz), you: n === "Your time" })));
    f(); const id = setInterval(f, 20000); return () => clearInterval(id);
  }, []);
  return (
    <span className="ts" aria-label="Current time in Tirana, New York, San Francisco and where you are">
      {(now || CITIES.map(([n]) => ({ n, t: "", h: 12 }))).map((c) => (
        <span className={`ts-row${c.you ? " is-you" : ""}`} key={c.n}>
          <span className="ts-n"><Clock />{c.n}</span>
          <span className="ts-bar"><i style={{ left: `${(c.h / 24) * 100}%` }} className={c.h >= 9 && c.h < 18 ? "is-work" : undefined} /></span>
          <span className="ts-t" suppressHydrationWarning>{c.t}</span>
        </span>
      ))}
    </span>
  );
}
