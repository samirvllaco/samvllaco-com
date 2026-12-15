"use client";
import { useEffect, useRef, useState } from "react";
import DOTS from "../lib/globe-dots.json";
import { loop } from "../lib/motion";
import { HOME, CITY_GROUPS } from "../lib/zones";

const RAD = Math.PI / 180;
const vec = (la, lo) => { const p = la * RAD, l = lo * RAD; return [Math.cos(p) * Math.cos(l), Math.cos(p) * Math.sin(l), Math.sin(p)]; };
const unvec = (v) => [Math.asin(v[2]) / RAD, Math.atan2(v[1], v[0]) / RAD];
// Shortest signed arc from a to b, in degrees.
const arcTo = (a, b) => (((b - a + 540) % 360) - 180);

// Dotted globe. It no longer spins past the horizon: it holds Tirana in view and drifts gently around it, and
// when a client city is chosen it eases over so the line between the two is on the near side (owner Loom,
// 15 Dec 2026: "can you animate this globe a bit better to maybe show me on Tirana? That will be a bit cleaner").
export default function DotGlobe({ focus = null }) {
  const ref = useRef(null);
  const aim = useRef({ to: HOME.lon, at: HOME.lon, city: null, since: -1e5 });
  // The focus is read inside the frame loop, so changing it never restarts the canvas.
  useEffect(() => {
    const half = focus ? arcTo(HOME.lon, focus.lon) / 2 : 0;
    aim.current.to = HOME.lon + Math.max(-48, Math.min(48, half));
    aim.current.city = focus || null;
    aim.current.since = performance.now();
  }, [focus]);
  useEffect(() => {
    const cv = ref.current; if (!cv) return;
    const ctx = cv.getContext("2d"); if (!ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0, h = 0, stop = null, on = false, dirty = true, ink = "white", mark = "white", inkAt = -1e5; const t0 = performance.now();
    const size = () => { const r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); w = r.width; h = r.height; cv.width = w * d; cv.height = h * d; ctx.setTransform(d, 0, 0, d, 0, 0); };
    // Reads as a solid ball (owner, 2 Dec 2026: "keep globe same but make it more 3D and noticeable that it is 3D"): a dark
    // body lit from the top left with a soft monochrome rim, the far side's dots faint through it, front dots that grow and
    // brighten toward the viewer and the light, and a small glint.
    const L = [-0.5, 0.55, 0.67];
    const c0 = 24 * RAD;
    // One projection for the dots, the pins and the arc, so they sit on the same ball.
    const proj = (la, lo, lon) => {
      const p = la * RAD, l = (lo - lon) * RAD;
      return [Math.cos(p) * Math.sin(l), Math.sin(p) * Math.cos(c0) - Math.cos(p) * Math.cos(l) * Math.sin(c0), Math.sin(p) * Math.sin(c0) + Math.cos(p) * Math.cos(l) * Math.cos(c0)];
    };
    const draw = (now) => {
      const el = (now - t0) / 1000;
      const a = aim.current;
      // ease toward the aim (about 1.2 s to settle) and drift gently so it never looks frozen
      a.at += (a.to - a.at) * 0.035;
      const lon = a.at + 14 * Math.sin(el / 9);
      const R = w * 0.46, cx = w / 2, cy = h / 2;
      ctx.clearRect(0, 0, w, h);
      // The colours are read about once a second, not on every frame (a computed style read each frame forced style work).
      const wall = performance.now();
      if (wall - inkAt > 1000) { const cs = getComputedStyle(cv); ink = cs.getPropertyValue("--white").trim() || "white"; mark = cs.getPropertyValue("--blue-300").trim() || ink; inkAt = wall; }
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
      // the line between here and the chosen city, over the near side only, with a dot running along it
      const city = a.city;
      if (city) {
        const age = Math.min(1, (now - a.since) / 900);
        const A = vec(HOME.lat, HOME.lon), B = vec(city.lat, city.lon);
        const dot = Math.max(-1, Math.min(1, A[0] * B[0] + A[1] * B[1] + A[2] * B[2])), om = Math.acos(dot);
        const N = 60; const path = [];
        for (let i = 0; i <= N; i++) {
          const s = i / N, k1 = om < 1e-6 ? 1 - s : Math.sin((1 - s) * om) / Math.sin(om), k2 = om < 1e-6 ? s : Math.sin(s * om) / Math.sin(om);
          const [la, lo] = unvec([A[0] * k1 + B[0] * k2, A[1] * k1 + B[1] * k2, A[2] * k1 + B[2] * k2]);
          path.push(proj(la, lo, lon));
        }
        ctx.strokeStyle = mark; ctx.lineWidth = 1.25; ctx.lineCap = "round";
        for (let i = 0; i < N; i++) {
          const p = path[i], q = path[i + 1]; if (p[2] <= 0.02 || q[2] <= 0.02) continue;
          ctx.globalAlpha = 0.5 * age * Math.min(1, p[2] * 2.2);
          ctx.beginPath(); ctx.moveTo(cx + p[0] * R, cy - p[1] * R); ctx.lineTo(cx + q[0] * R, cy - q[1] * R); ctx.stroke();
        }
        // the runner: one dot travelling from here to there, every 3.6 s
        const t = ((el % 3.6) / 3.6), r = path[Math.round(t * N)];
        if (r && r[2] > 0.02) {
          ctx.globalAlpha = age * Math.sin(t * Math.PI) * 0.9;
          ctx.fillStyle = mark; ctx.beginPath(); ctx.arc(cx + r[0] * R, cy - r[1] * R, 1.8, 0, 7); ctx.fill();
        }
        // the city itself
        const c = proj(city.lat, city.lon, lon);
        if (c[2] > 0.02) {
          ctx.globalAlpha = age; ctx.fillStyle = ink;
          ctx.beginPath(); ctx.arc(cx + c[0] * R, cy - c[1] * R, 2.2, 0, 7); ctx.fill();
        }
      }
      // where I am: a steady mark with one slow ring, so the globe says Tirana without a caption
      const hm = proj(HOME.lat, HOME.lon, lon);
      if (hm[2] > 0.02) {
        const px = cx + hm[0] * R, py = cy - hm[1] * R, ring = (el % 2.8) / 2.8;
        ctx.globalAlpha = 0.34 * (1 - ring); ctx.strokeStyle = mark; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(px, py, 3 + ring * 9, 0, 7); ctx.stroke();
        ctx.globalAlpha = 1; ctx.fillStyle = mark;
        ctx.beginPath(); ctx.arc(px, py, 2.6, 0, 7); ctx.fill();
        if (hm[2] > 0.4) {
          ctx.globalAlpha = 0.75; ctx.fillStyle = ink;
          ctx.font = "500 10px ui-sans-serif, system-ui, sans-serif"; ctx.textBaseline = "middle";
          const tw = ctx.measureText(HOME.name).width;
          ctx.fillText(HOME.name, px + 8 + tw < w ? px + 8 : px - 8 - tw, py);
        }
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
  // The canvas sits in its own clip layer so the card itself no longer needs overflow:hidden and the city list can
  // open past the card edge (owner Loom, 15 Dec 2026).
  return <span className="dg-clip" aria-hidden="true"><canvas ref={ref} className="dg" aria-hidden="true" /></span>;
}

export function LocalClock({ tz = "Europe/Tirane" }) {
  const [t, setT] = useState("");
  useEffect(() => { const f = () => setT(new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", timeZone: tz }).format(new Date())); f(); const id = setInterval(f, 20000); return () => clearInterval(id); }, [tz]);
  return <span suppressHydrationWarning>{t}</span>;
}

const hourIn = (tz) => { const p = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "numeric", hourCycle: "h23", timeZone: tz }).formatToParts(new Date()); return +p.find((x) => x.type === "hour").value + +p.find((x) => x.type === "minute").value / 60; };
const fmt = (tz) => new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", timeZone: tz }).format(new Date());

// Small day bars: a dot shows where each city is in its day right now, and the lit part is working hours. A clock
// leads each row so it reads as times at a glance, and the last row is the visitor's own time (senior designer's
// Loom, 30 Nov 2026: "add the clock icons in front ... and say your time right now"; dots smaller and round).
const Clock = () => <svg className="ts-ico" viewBox="0 0 24 24" width="12" height="12" aria-hidden="true"><path d="M0 0ZM12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25ZM12.75 6a.75.75 0 0 0-1.5 0v6c0 .414.336.75.75.75h4.5a.75.75 0 0 0 0-1.5h-3.75V6Z" /></svg>;
const Chev = () => <svg className="ts-chev" viewBox="0 0 24 24" width="12" height="12" aria-hidden="true"><path d="M0 0Zm5.47 8.47a.75.75 0 0 1 1.06 0L12 13.94l5.47-5.47a.75.75 0 1 1 1.06 1.06l-6 6a.75.75 0 0 1-1.06 0l-6-6a.75.75 0 0 1 0-1.06Z" /></svg>;
// "9 AM", "3:30 PM": an hour on the 24 hour clock, as the visitor reads it.
const hourLabel = (h) => { const m = Math.round((((h % 24) + 24) % 24 % 1) * 60); const hh = Math.floor((((h % 24) + 24) % 24) + (m === 60 ? 1 : 0)) % 24; return `${hh % 12 || 12}${m && m < 60 ? ":" + String(m).padStart(2, "0") : ""} ${hh < 12 ? "AM" : "PM"}`; };

export function TimeStrip({ city = HOME.name, tz = HOME.tz, pick = null, onPick = null } = {}) {
  const [now, setNow] = useState(null);
  const [mine, setMine] = useState("");
  const [seen, setSeen] = useState(false);
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const pop = useRef(null);
  const rows = pick ? [[city, tz], [pick.name, pick.tz, true]] : [[city, tz]];
  const pickName = pick ? pick.name : "", pickTz = pick ? pick.tz : "";
  useEffect(() => {
    let me = null; try { me = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch (e) { me = null; }
    const list = [[city, tz, false], ...(pickName ? [[pickName, pickTz, true]] : []), ["Your time", me || undefined, false]]; // undefined = the browser's own zone
    const f = () => {
      setNow(list.map(([n, z, p]) => ({ n, t: fmt(z), h: hourIn(z), you: n === "Your time", pick: !!p })));
      // My 9 to 18 in the visitor's own hours (computed, never typed): the answer to "when can I reach him".
      let d = hourIn(me || undefined) - hourIn(tz); d = ((d + 36) % 24) - 12;
      setMine(Math.abs(d) < 0.01 ? "Same time zone as me" : `My working hours, in your time: ${hourLabel(9 + d)} to ${hourLabel(18 + d)}`);
    };
    f(); const id = setInterval(f, 20000); return () => clearInterval(id);
  }, [city, tz, pickName, pickTz]);
  // The bars fill and the dots slide in the first time the card is on screen, not while it is still below the fold.
  useEffect(() => {
    const el = ref.current; if (!el) return undefined;
    if (!("IntersectionObserver" in window)) { setSeen(true); return undefined; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }, { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  // The list closes on a click outside or Escape, like every other menu on the site.
  useEffect(() => {
    if (!open) return undefined;
    const away = (e) => { if (pop.current && !pop.current.contains(e.target)) setOpen(false); };
    const key = (e) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("pointerdown", away); document.addEventListener("keydown", key);
    return () => { document.removeEventListener("pointerdown", away); document.removeEventListener("keydown", key); };
  }, [open]);
  const names = [city, ...(pick ? [pick.name] : []), "where you are"];
  return (
    <span ref={ref} className={`ts${seen ? " is-in" : ""}${pick ? " has-pick" : ""}`} aria-label={`Current time in ${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`}>
      {/* The note line is always drawn (empty until the browser's zone is known) so the card does not grow when it fills. */}
      <span className="ts-note" suppressHydrationWarning>{mine || " "}</span>
      {/* The server already draws the "Your time" row (empty), so the strip has its final height before the times arrive
          (fix-layout-shift, 2 Dec 2026: the fourth row used to push the card 26px taller after load). */}
      {(now || [...rows, ["Your time"]].map(([n, , p]) => ({ n, t: "", h: 12, you: n === "Your time", pick: !!p }))).map((c, i) => {
        const work = c.h >= 9 && c.h < 18;
        return (
          <span className={`ts-row${c.you ? " is-you" : ""}${i === 0 ? " is-home" : ""}`} key={c.pick ? "pick" : c.n} style={{ "--i": i, "--p": seen ? +((c.h / 24) * 100).toFixed(2) : 0 }}>
            {c.pick && onPick ? (
              <span className="ts-pickwrap" ref={pop}>
                <button type="button" className="ts-n ts-pick" aria-expanded={open} aria-haspopup="listbox" onClick={() => setOpen((v) => !v)}>
                  <Clock /><span className="ts-pick-n">{c.n}</span><Chev />
                </button>
                {open ? (
                  <span className="ts-menu" role="listbox" aria-label="Pick a city">
                    {CITY_GROUPS.map((g) => (
                      <span className="ts-menu-g" key={g.country}>
                        <span className="ts-menu-h">{g.country}</span>
                        {g.cities.map((x) => (
                          <button type="button" role="option" aria-selected={x.name === c.n} className={`ts-menu-i${x.name === c.n ? " is-on" : ""}`} key={x.name} onClick={() => { onPick(x); setOpen(false); }}>{x.name}</button>
                        ))}
                      </span>
                    ))}
                  </span>
                ) : null}
              </span>
            ) : (
              <span className="ts-n"><Clock />{c.n}</span>
            )}
            <span className="ts-bar"><i className={work ? "is-work" : undefined} /></span>
            <span className="ts-t" suppressHydrationWarning>{c.t}{work && c.t ? <span className="sr-only">, working hours</span> : null}</span>
          </span>
        );
      })}
    </span>
  );
}

