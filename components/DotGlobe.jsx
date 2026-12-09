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
    const ctx = cv.getContext("2d"); if (!ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0, h = 0, stop = null, on = false, dirty = true, ink = "white", inkAt = -1e5; const t0 = performance.now();
    const size = () => { const r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); w = r.width; h = r.height; cv.width = w * d; cv.height = h * d; ctx.setTransform(d, 0, 0, d, 0, 0); };
    // Reads as a solid ball (owner, 2 Dec 2026: "keep globe same but make it more 3D and noticeable that it is 3D"): a dark
    // body lit from the top left with a soft monochrome rim, the far side's dots faint through it, front dots that grow and
    // brighten toward the viewer and the light, and a small glint.
    const L = [-0.5, 0.55, 0.67];
    const draw = (now) => {
      const lon = -10 + ((now - t0) / 1000) * 4, c0 = 24 * RAD, R = w * 0.46, cx = w / 2, cy = h / 2;
      ctx.clearRect(0, 0, w, h);
      // The colour is read about once a second, not on every frame (a computed style read each frame forced style work).
      const wall = performance.now();
      if (wall - inkAt > 1000) { ink = getComputedStyle(cv).getPropertyValue("--white").trim() || "white"; inkAt = wall; }
      const pts = [];
      for (let i = 0; i < DOTS.length; i++) {
        const p = DOTS[i][0] * RAD, l = (DOTS[i][1] - lon) * RAD;
        const z = Math.sin(p) * Math.sin(c0) + Math.cos(p) * Math.cos(l) * Math.cos(c0);
        const x = Math.cos(p) * Math.sin(l), y = Math.sin(p) * Math.cos(c0) - Math.cos(p) * Math.cos(l) * Math.sin(c0);
        pts.push(x, y, z);
      }
      // far side, faint and small, seen through the body
      ctx.fillStyle = ink;
      for (let i = 0; i < pts.length; i += 3) {
        const z = pts[i + 2]; if (z > -0.02) continue;
        ctx.globalAlpha = 0.05 + 0.05 * -z;
        ctx.beginPath(); ctx.arc(cx - pts[i] * R, cy - pts[i + 1] * R, 0.7, 0, 7); ctx.fill();
      }
      // the body: lit from the top left, dark at the limb
      ctx.globalAlpha = 1;
      const body = ctx.createRadialGradient(cx - R * 0.4, cy - R * 0.45, R * 0.05, cx, cy, R);
      body.addColorStop(0, "rgba(68, 68, 68, .55)"); body.addColorStop(0.55, "rgba(23, 23, 23, .72)"); body.addColorStop(1, "rgba(8, 8, 8, .9)");
      ctx.fillStyle = body; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fill();
      // atmosphere: a thin neutral rim that fades out
      const rim = ctx.createRadialGradient(cx, cy, R * 0.92, cx, cy, R * 1.08);
      rim.addColorStop(0, "rgba(255, 255, 255, 0)"); rim.addColorStop(0.45, "rgba(255, 255, 255, .12)"); rim.addColorStop(1, "rgba(255, 255, 255, 0)");
      ctx.fillStyle = rim; ctx.beginPath(); ctx.arc(cx, cy, R * 1.08, 0, 7); ctx.fill();
      // near side: size and light by depth and by the angle to the light
      ctx.fillStyle = ink;
      for (let i = 0; i < pts.length; i += 3) {
        const x = pts[i], y = pts[i + 1], z = pts[i + 2]; if (z <= 0.02) continue;
        const lit = Math.max(0, x * L[0] + y * L[1] + z * L[2]);
        ctx.globalAlpha = Math.min(1, 0.1 + 0.85 * lit * (0.4 + 0.6 * z));
        ctx.beginPath(); ctx.arc(cx + x * R, cy - y * R, 0.55 + 1.15 * z, 0, 7); ctx.fill();
      }
      // glint
      ctx.globalAlpha = 1;
      const g = ctx.createRadialGradient(cx - R * 0.42, cy - R * 0.48, 0, cx - R * 0.42, cy - R * 0.48, R * 0.5);
      g.addColorStop(0, "rgba(255, 255, 255, .14)"); g.addColorStop(1, "rgba(255, 255, 255, 0)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fill();
    };
    // Turns on the shared GSAP clock (lib/motion.js loop) while on screen (owner, 28 Nov 2026, GSAP "do all").
    const run = (go) => { if (go && !stop) stop = loop(draw); if (!go && stop) { stop(); stop = null; } };
    // Nothing is measured or drawn on load (speed pass, 6 Dec 2026: the first frame cost about 300 ms on a throttled phone while
    // the card is far below the first screen). It sizes and draws the first frame when it comes within 200px of the screen.
    const first = () => { size(); dirty = false; inkAt = -1e5; draw(performance.now()); };
    const ro = new ResizeObserver(() => { dirty = true; if (on) first(); }); ro.observe(cv);
    const io = new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on && dirty) first(); run(on && !reduce); }, { rootMargin: "200px" }); io.observe(cv);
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
const REMOTE_CITIES = [["New York", "America/New_York"], ["San Francisco", "America/Los_Angeles"]];

// Small day bars: a dot shows where each city is in its day right now, and the lit part is working hours. A clock
// leads each row so it reads as times at a glance, and the last row is the visitor's own time (senior designer's
// Loom, 30 Nov 2026: "add the clock icons in front ... and say your time right now"; dots smaller and round).
const Clock = () => <svg className="ts-ico" viewBox="0 0 24 24" width="12" height="12" aria-hidden="true"><path d="M0 0ZM12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25ZM12.75 6a.75.75 0 0 0-1.5 0v6c0 .414.336.75.75.75h4.5a.75.75 0 0 0 0-1.5h-3.75V6Z" /></svg>;
// "9 AM", "3:30 PM": an hour on the 24 hour clock, as the visitor reads it.
const hourLabel = (h) => { const m = Math.round((((h % 24) + 24) % 24 % 1) * 60); const hh = Math.floor((((h % 24) + 24) % 24) + (m === 60 ? 1 : 0)) % 24; return `${hh % 12 || 12}${m && m < 60 ? ":" + String(m).padStart(2, "0") : ""} ${hh < 12 ? "AM" : "PM"}`; };
export function TimeStrip({ city = "Tirana", tz = "Europe/Tirane" } = {}) {
  const [now, setNow] = useState(null);
  const [mine, setMine] = useState("");
  const [seen, setSeen] = useState(false);
  const ref = useRef(null);
  const cities = [[city, tz], ...REMOTE_CITIES];
  useEffect(() => {
    let me = null; try { me = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch (e) { me = null; }
    const list = [[city, tz], ...REMOTE_CITIES, ["Your time", me || undefined]]; // undefined = the browser's own zone
    const f = () => {
      setNow(list.map(([n, z]) => ({ n, t: fmt(z), h: hourIn(z), you: n === "Your time" })));
      // My 9 to 18 in the visitor's own hours (computed, never typed): the answer to "when can I reach him".
      let d = hourIn(me || undefined) - hourIn(tz); d = ((d + 36) % 24) - 12;
      setMine(Math.abs(d) < 0.01 ? "Same time zone as me" : `My working hours, in your time: ${hourLabel(9 + d)} to ${hourLabel(18 + d)}`);
    };
    f(); const id = setInterval(f, 20000); return () => clearInterval(id);
  }, [city, tz]);
  // The bars fill and the dots slide in the first time the card is on screen, not while it is still below the fold.
  useEffect(() => {
    const el = ref.current; if (!el) return undefined;
    if (!("IntersectionObserver" in window)) { setSeen(true); return undefined; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }, { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <span ref={ref} className={`ts${seen ? " is-in" : ""}`} aria-label={`Current time in ${city}, New York, San Francisco and where you are`}>
      {/* The note line is always drawn (empty until the browser's zone is known) so the card does not grow when it fills. */}
      <span className="ts-note" suppressHydrationWarning>{mine || "\u00a0"}</span>
      {/* The server already draws the "Your time" row (empty), so the strip has its final height before the times arrive
          (fix-layout-shift, 2 Dec 2026: the fourth row used to push the card 26px taller after load). */}
      {(now || [...cities, ["Your time"]].map(([n]) => ({ n, t: "", h: 12, you: n === "Your time" }))).map((c, i) => {
        const work = c.h >= 9 && c.h < 18;
        return (
          <span className={`ts-row${c.you ? " is-you" : ""}`} key={c.n} style={{ "--i": i, "--p": seen ? +((c.h / 24) * 100).toFixed(2) : 0 }}>
            <span className="ts-n"><Clock />{c.n}</span>
            <span className="ts-bar"><i className={work ? "is-work" : undefined} /></span>
            <span className="ts-t" suppressHydrationWarning>{c.t}{work && c.t ? <span className="sr-only">, working hours</span> : null}</span>
          </span>
        );
      })}
    </span>
  );
}
