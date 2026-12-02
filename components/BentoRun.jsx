"use client";
import { useEffect } from "react";
import { orbitAt, orbitTf } from "../lib/orbit";
import { onLive, loop as clock, watch } from "../lib/motion";
import { loadGsap } from "../lib/gsapLoad";
import { FIRST_YEAR, LAST_YEAR, factOf } from "../lib/years";

// Motion for the home bento (owner, 28 Nov 2026: "bento grid like this with our context", after grafit.agency).
// 1) A dithered sphere: square pixels against a 4x4 Bayer matrix, lit from the top left, with bands that turn slowly.
//    The work's parts orbit it as chips; a chip behind the sphere is hidden by its solid disc, never faded, so its
//    words keep their contrast. 2) 576 dots, 573 of them lit, one per client, lighting up with the count.
// The section gets .is-in once in view (the gauge and the line draw in CSS). Loops run only after the first
// interaction (html.is-live) and while on screen; reduced motion keeps the end state.
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
const CLIENTS = 573, COLS = 48, ROWS = 12;

export default function BentoRun({ at }) {
  useEffect(() => {
    const sec = at.current?.closest(".bx2");
    if (!sec) return;
    const html = document.documentElement;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const offs = [];

    // three.js stages (owner, 2 Dec 2026): the clay characters and the glass ball load after the first interaction, once
    // the bento is near, from one long-cached file (scripts/bento3d, about 140 kB gzipped). A stage that fails stays empty.
    const stages = [...sec.querySelectorAll("[data-3d]")];
    if (stages.length) {
      const kills = [];
      let gone = false;
      const go = () => import(/* webpackIgnore: true */ "/vendor/bento3d-2.js").then(({ mount }) => {
        if (gone) return;
        for (const el of stages) { try { kills.push(mount(el, el.dataset["3d"])); } catch { /* no WebGL: keep the card as it is */ } }
      }).catch(() => {});
      const offLive = onLive(go);
      offs.push(() => { gone = true; offLive?.(); kills.forEach((k) => k()); });
    }

    // In view: the gauge and the line draw (CSS on .is-in).
    const seen = new IntersectionObserver(([e]) => { if (e.isIntersecting) { sec.classList.add("is-in"); seen.disconnect(); } }, { threshold: 0.2 });
    seen.observe(sec);
    offs.push(() => seen.disconnect());

    // Sphere and orbit.
    const stage = sec.querySelector(".bs-stage"), c = stage?.querySelector("canvas");
    if (stage && c) {
      const chips = [...stage.querySelectorAll(".bs-chip")];
      const ctx = c.getContext("2d");
      const L = [-0.55, -0.62, 0.56].map((x, _, v) => x / Math.hypot(...v));
      let size = 0, dpr = 1, cell = 4, rot = 0;
      const fit = () => { dpr = Math.min(2, window.devicePixelRatio || 1); size = c.clientWidth; cell = size < 200 ? 3 : 4; c.width = Math.round(size * dpr); c.height = Math.round(size * dpr); };
      const draw = () => {
        if (!size) return;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, size, size);
        const R = size / 2 - 1, n = Math.floor(size / cell), h = size / 2;
        ctx.fillStyle = "#0e0e10";
        ctx.beginPath(); ctx.arc(h, h, R, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#d9d9de";
        for (let j = 0; j < n; j++) {
          const ny = ((j + 0.5) * cell - h) / R;
          for (let i = 0; i < n; i++) {
            const nx = ((i + 0.5) * cell - h) / R, q = nx * nx + ny * ny;
            if (q >= 1) continue;
            const nz = Math.sqrt(1 - q);
            const lit = Math.max(0, nx * L[0] + ny * L[1] + nz * L[2]);
            const band = 0.5 + 0.5 * Math.sin((Math.atan2(nx, nz) + rot) * 4) * Math.cos(Math.asin(ny) * 3);
            const v = 0.05 + lit * (0.6 + 0.4 * band) + 0.2 * Math.pow(1 - nz, 3);
            if (v > BAYER[(j % 4) * 4 + (i % 4)]) ctx.fillRect(i * cell + 0.5, j * cell + 0.5, cell - 1, cell - 1);
            else if ((i + j) % 2 === 0) { ctx.fillStyle = "#2c2c31"; ctx.fillRect(i * cell + 1, j * cell + 1, cell - 2, cell - 2); ctx.fillStyle = "#d9d9de"; }
          }
        }
      };
      const place = (a) => chips.forEach((ch, i) => { const p = orbitAt(i, a); ch.style.transform = orbitTf(p); ch.classList.toggle("is-back", !p.front); });
      fit(); draw();
      const ro = new ResizeObserver(() => { fit(); draw(); });
      ro.observe(c);
      // The orbit and the sphere run on the shared GSAP clock (lib/motion.js), only on screen (owner, 28 Nov 2026, "do all").
      let stop = null, on = false, live = html.classList.contains("is-live"), last = 0, ang = 0, prev = 0;
      const loop = (now) => {
        const dt = prev ? Math.min(0.1, (now - prev) / 1000) : 0;
        prev = now; ang += dt * 0.16; rot += dt * 0.35;
        place(ang);
        if (now - last > 33) { last = now; draw(); }
      };
      const sync = () => {
        const go = on && live && !still;
        if (go && !stop) { prev = 0; stop = clock(loop); }
        if (!go && stop) { stop(); stop = null; }
      };
      const io = new IntersectionObserver(([e]) => { on = e.isIntersecting; sync(); }, { threshold: 0.05 });
      io.observe(stage);
      const offLive = onLive(() => { live = true; sync(); });
      offs.push(() => { if (stop) stop(); io.disconnect(); offLive(); ro.disconnect(); });
    }

    // Stat cells (owner, 28 Nov 2026: "improve animation here + alignment + use GSAP to add effects, depth and make it
    // feel super smooth"). With GSAP: a light follows the pointer in each cell; the gauge's needle sweeps from 2013 to
    // today and lights each tick as it passes, with a soft glow and halo under the arc; the client dots light in a wave
    // from left to right with a bright front, and a faint shimmer runs across them now and then; the turnaround line
    // runs a lit head from request to "back to you", where a ring opens. Loops wait for the first interaction and
    // pause off screen; reduced motion and no GSAP show the end state.
    const dc = sec.querySelector(".bd-dots");
    // Clients (owner, 28 Nov 2026: "make the first dots super big then go smaller to give a feeling of more clients, count
    // and unique"): the grid starts zoomed in on the first few clients as big dots and zooms out to all 573 while the
    // number counts; every dot has its own shade of the blue. Dot 574 is "you", a link to book a call (Bento.jsx).
    const dot = { w: 0, h: 0, dpr: 1, ctx: dc ? dc.getContext("2d") : null, p: 1, wave: -1, z: 1 };
    const shade = (n) => { const u = ((n * 2654435761) >>> 0) % 1000 / 1000; return `hsl(203 96% ${(60 + u * 16).toFixed(1)}%)`; };
    const fitDots = () => { if (!dc) return; dot.dpr = Math.min(2, window.devicePixelRatio || 1); dot.w = dc.clientWidth; dot.h = dc.clientHeight; dc.width = Math.round(dot.w * dot.dpr); dc.height = Math.round(dot.h * dot.dpr); };
    const paintDots = () => {
      const { ctx, w, h, dpr } = dot;
      if (!ctx || !w) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const z = dot.z, sx = (w / COLS) * z, sy = (h / ROWS) * z, r = Math.min(w / COLS, h / ROWS) * 0.3 * Math.min(z, 1 + (z - 1) * 0.55);
      for (let n = 0; n < COLS * ROWS; n++) {
        if (n === CLIENTS) continue; // the "you" dot is a link drawn over the canvas
        const c = n % COLS, rw = Math.floor(n / COLS), x = (c + 0.5) * sx, y = (rw + 0.5) * sy;
        if (x - r > w || y - r > h) continue;
        const t = (c / COLS) * 0.85 + (rw / ROWS) * 0.15, near = Math.abs(dot.wave - t);
        let fill = n < CLIENTS ? shade(n) : "rgba(255,255,255,.14)", rr = r;
        if (n < CLIENTS && near < 0.04) { fill = "#d8f0ff"; rr = r * (1.35 - near * 8); }
        ctx.fillStyle = fill;
        ctx.beginPath(); ctx.arc(x, y, rr, 0, Math.PI * 2); ctx.fill();
      }
    };
    if (dc) {
      fitDots(); paintDots();
      const ro = new ResizeObserver(() => { fitDots(); paintDots(); });
      ro.observe(dc);
      offs.push(() => ro.disconnect());
    }
    if (!still) {
      let gone = false;
      offs.push(() => { gone = true; });
      loadGsap().then((g) => {
        if (!g || gone) return;
        sec.classList.add("gs");
        const tls = [];
        offs.push(() => tls.forEach((t) => t.kill()));
        // A light that follows the pointer inside each stat cell.
        sec.querySelectorAll(".bx2-s").forEach((cell) => {
          const qx = g.quickTo(cell, "--mx", { duration: 0.6, ease: "power3.out" }), qy = g.quickTo(cell, "--my", { duration: 0.6, ease: "power3.out" });
          const mv = (e) => { const r = cell.getBoundingClientRect(); qx(((e.clientX - r.left) / r.width) * 100); qy(((e.clientY - r.top) / r.height) * 100); };
          cell.addEventListener("pointermove", mv);
          offs.push(() => cell.removeEventListener("pointermove", mv));
        });
        // Gauge: a year slider (owner, 28 Nov 2026: "make this interactive, show years like in About, add light
        // effects, indicate experience"). The needle sweeps from 2013 to today once in view while the year under it
        // rolls; then the pointer, a drag or the arrow keys move it year by year, it lights the ticks it passes, the tick
        // under it glows white and the halo follows it. It returns to today when the pointer leaves.
        const gauge = sec.querySelector(".bg-gauge");
        if (gauge) {
          const svg = gauge.querySelector("svg"), ticks = [...gauge.querySelectorAll(".bg-ticks line")], glows = [...gauge.querySelectorAll(".bg-ticks-glow line")];
          const needle = gauge.querySelector(".bg-needle"), halo = gauge.querySelector(".bg-halo"), tip = needle.querySelector("circle"), grad = gauge.querySelector("#bg-glow");
          const yearEl = gauge.querySelector(".bg-year"), factEl = gauge.querySelector(".bg-fact"), cap = gauge.querySelector(".bg-cap");
          const SPAN = LAST_YEAR - FIRST_YEAR, rotOf = (y) => ((y - FIRST_YEAR) / SPAN) * 180 - 90;
          const DIM = "rgba(255,255,255,0.16)", state = ticks.map(() => "");
          let shown = LAST_YEAR, ready = false;
          g.set(ticks, { stroke: DIM }); g.set(glows, { opacity: 0 }); g.set(halo, { opacity: 0 });
          g.set(needle, { rotation: -90, svgOrigin: "110 108" });
          const show = (y) => {
            if (y === shown) return;
            shown = y;
            yearEl.textContent = y; factEl.textContent = factOf(y);
            gauge.setAttribute("aria-valuenow", y); gauge.setAttribute("aria-valuetext", `${y}: ${factOf(y)}`);
            g.fromTo(cap, { y: 10, clipPath: "inset(0 0 100% 0)" }, { y: 0, clipPath: "inset(0 0 0% 0)", duration: 0.35, ease: "power3.out", overwrite: true });
          };
          const light = () => {
            const a = g.getProperty(needle, "rotation"), t = (a + 90) / 180, act = Math.round(t * 26);
            ticks.forEach((tk, k) => {
              const s2 = k === act ? "hot" : (k / 26) * 180 - 90 <= a + 0.5 ? "on" : "off";
              if (s2 === state[k]) return;
              state[k] = s2;
              g.to(tk, { stroke: s2 === "hot" ? "#ffffff" : s2 === "on" ? "#62c1fd" : DIM, duration: 0.25, overwrite: true });
              g.to(glows[k], { opacity: s2 === "hot" ? 1 : s2 === "on" ? 0.55 : 0, duration: 0.3, overwrite: true });
            });
            if (grad) grad.setAttribute("cx", `${(8 + t * 84).toFixed(1)}%`);
            show(Math.round(FIRST_YEAR + t * SPAN));
          };
          const turn = g.quickTo(needle, "rotation", { duration: 0.55, ease: "power3.out", onUpdate: light });
          const go = (y) => { y = Math.max(FIRST_YEAR, Math.min(LAST_YEAR, y)); turn(rotOf(y)); };
          let back = 0;
          const yearAt = (e) => {
            const r = svg.getBoundingClientRect(), hx = r.left + (r.width * 110) / 220, hy = r.top + (r.height * 108) / 112;
            let ang = (Math.atan2(e.clientY - hy, e.clientX - hx) * 180) / Math.PI; // -180 left, -90 up, 0 right
            if (ang > 0) ang = ang > 90 ? -180 : 0;
            return Math.round(FIRST_YEAR + ((ang + 180) / 180) * SPAN);
          };
          const move = (e) => { if (!ready) return; clearTimeout(back); go(yearAt(e)); };
          const leave = () => { if (!ready) return; clearTimeout(back); back = setTimeout(() => go(LAST_YEAR), 1200); };
          const key = (e) => {
            if (!ready) return;
            const d = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[e.key];
            if (e.key === "Home") { e.preventDefault(); go(FIRST_YEAR); return; }
            if (e.key === "End") { e.preventDefault(); go(LAST_YEAR); return; }
            if (!d) return;
            e.preventDefault(); clearTimeout(back); go(shown + d);
          };
          gauge.addEventListener("pointermove", move); gauge.addEventListener("pointerleave", leave); gauge.addEventListener("keydown", key); gauge.addEventListener("blur", leave);
          offs.push(() => { clearTimeout(back); gauge.removeEventListener("pointermove", move); gauge.removeEventListener("pointerleave", leave); gauge.removeEventListener("keydown", key); gauge.removeEventListener("blur", leave); });
          // The sweep from 2013 to today: once in view, and again on every click in the cell (owner, 28 Nov 2026: "when
          // they click they can rerun the animations here").
          let sweepTl = null;
          const sweep = () => {
            ready = false; clearTimeout(back);
            if (sweepTl) sweepTl.kill();
            g.killTweensOf(needle);
            g.set(needle, { rotation: -90, svgOrigin: "110 108" });
            light(); shown = 0;
            sweepTl = g.timeline({ onComplete: () => { ready = true; } })
              .to(needle, { rotation: 90, svgOrigin: "110 108", duration: 2.4, ease: "power2.inOut", onUpdate: light })
              .to(halo, { opacity: 1, duration: 1.2, ease: "power2.out" }, 0.3)
              .fromTo(tip, { scale: 1, transformOrigin: "50% 50%" }, { scale: 1.8, duration: 0.25, yoyo: true, repeat: 1, ease: "power2.out" }, ">-0.1");
            tls.push(sweepTl);
          };
          const cellB = gauge.closest(".bx2-s");
          const replay = (e) => { if (e.target.closest("a")) return; sweep(); const n = cellB.querySelector(".bx2-n > b"); if (n) n.dispatchEvent(new Event("cu-replay")); };
          cellB.addEventListener("click", replay);
          offs.push(() => cellB.removeEventListener("click", replay));
          const off = watch(gauge, (on) => {
            if (!on) return; off();
            sweep();
          }, { threshold: 0.5 });
          offs.push(off);
        }
        // Client dots: start zoomed in on the first clients as big dots, zoom out to all of them in step with the
        // count, then "you" appears as the next dot. A faint shimmer runs across them now and then.
        if (dc) {
          dot.z = 7; paintDots();
          let shimmer = null;
          let zoomTw = null;
          const zoom = (first) => {
            if (zoomTw) zoomTw.kill();
            sec.classList.remove("you-on");
            dot.z = 7; dot.wave = -1; paintDots();
            zoomTw = g.to(dot, { z: 1, duration: 2.2, ease: "power3.inOut", onUpdate: paintDots, onComplete: () => { sec.classList.add("you-on"); if (first) first(); } });
            tls.push(zoomTw);
          };
          // A click in the Clients cell zooms in on the first clients and counts again (owner, 28 Nov 2026).
          const cellC = dc.closest(".bx2-s");
          const replayC = (e) => { if (e.target.closest("a")) return; zoom(); const n = cellC.querySelector(".bx2-n > b"); if (n) n.dispatchEvent(new Event("cu-replay")); };
          cellC.addEventListener("click", replayC);
          offs.push(() => cellC.removeEventListener("click", replayC));
          const off = watch(dc, (on) => {
            if (!on) return; off();
            zoom(() => {
              shimmer = g.timeline({ repeat: -1, repeatDelay: 5, paused: true }).fromTo(dot, { wave: -0.1 }, { wave: 1.15, duration: 1.6, ease: "none", onUpdate: paintDots, onComplete: () => { dot.wave = -1; paintDots(); } });
              tls.push(shimmer);
              let v = true, lv = false;
              const sync = () => { if (v && lv) shimmer.play(); else shimmer.pause(); };
              offs.push(onLive(() => { lv = true; sync(); }));
              offs.push(watch(dc, (x) => { v = x; sync(); }));
            });
          }, { threshold: 0.5 });
          offs.push(off);
        }
        // Design and front end (owner, 28 Nov 2026: "show on the bento that I design and develop"): the button is picked
        // in the design pane, a light runs to the code pane where the lines type in, then to the live pane where the card
        // builds and a pointer presses the button. Words move only inside clips. Loops while live and on screen.
        const dd = sec.querySelector(".dd");
        if (dd) {
          // Four panes (owner, 2 Dec 2026: design, code, SEO, audit): the design selection opens, the code types in, the
          // product's search result climbs from third to first, then the live card builds, two audit pins pop and the
          // checks tick. Everything returns to its start at the end, so the loop restarts without a jump.
          const sel = dd.querySelector(".dd-sel"), lines = dd.querySelectorAll(".dd-ln");
          const others = [...dd.querySelectorAll(".dd-r:not(.dd-mine)")], mine = dd.querySelector(".dd-mine");
          const card = dd.querySelector(".dd-card-live"), pins = dd.querySelectorAll(".dd-pin"), checks = dd.querySelectorAll(".dd-checks li");
          const stages = dd.querySelectorAll(".dd-stage"), caps = dd.querySelectorAll(".dd-pane figcaption");
          // Phones: the panes share one stage, so each step wipes in over the last.
          const stacked = () => matchMedia("(max-width: 719px)").matches;
          const shut = () => (stacked() ? "inset(0 0 0 100%)" : "inset(0 0 0 0%)");
          const dim = getComputedStyle(caps[0]).color, lit = "#f5f5f7";
          const step = () => mine.offsetHeight + 4;
          const tl = g.timeline({ repeat: -1, repeatDelay: 1.2, paused: true })
            .set(sel, { clipPath: "inset(50% 50% 50% 50%)" })
            .set(lines, { clipPath: "inset(0 100% 0 0)" })
            .set([mine, ...others], { y: 0 })
            .set(card, { clipPath: "inset(0 0 100% 0 round 8px)", y: 10 })
            .set(pins, { scale: 0 })
            .set(checks, { clipPath: "inset(0 100% 0 0)" })
            .set([stages[1], stages[2], stages[3]], { clipPath: shut })
            .set(caps, { color: dim })
            .to(caps[0], { color: lit, duration: 0.3, ease: "none" }, 0.2)
            .to(sel, { clipPath: "inset(-40px -40px -40px -40px)", duration: 0.5, ease: "power3.out" }, 0.2)
            .to(stages[1], { clipPath: "inset(0 0 0 0%)", duration: 0.5, ease: "power3.inOut" }, ">0.3")
            .to(caps[1], { color: lit, duration: 0.3, ease: "none" }, "<")
            .to(lines, { clipPath: "inset(0 0% 0 0)", duration: 0.24, ease: "none", stagger: 0.12 }, ">-0.05")
            .to(stages[2], { clipPath: "inset(0 0 0 0%)", duration: 0.5, ease: "power3.inOut" }, ">0.2")
            .to(caps[2], { color: lit, duration: 0.3, ease: "none" }, "<")
            .to(mine, { y: () => -2 * step(), duration: 0.8, ease: "power3.inOut" }, ">0.1")
            .to(others, { y: () => step(), duration: 0.8, ease: "power3.inOut" }, "<")
            .to(stages[3], { clipPath: "inset(0 0 0 0%)", duration: 0.5, ease: "power3.inOut" }, ">0.2")
            .to(caps[3], { color: lit, duration: 0.3, ease: "none" }, "<")
            .to(card, { clipPath: "inset(0 0 0% 0 round 8px)", y: 0, duration: 0.55, ease: "power3.out" }, ">-0.05")
            .to(pins, { scale: 1, duration: 0.4, ease: "back.out(2.5)", stagger: 0.15 }, ">-0.1")
            .to(checks, { clipPath: "inset(0 0% 0 0)", duration: 0.35, ease: "power2.out", stagger: 0.12 }, ">-0.1")
            .to(caps, { color: dim, duration: 0.4, ease: "none" }, "+=1.6")
            .to([mine, ...others], { y: 0, duration: 0.5, ease: "power3.inOut" }, "<")
            .to(pins, { scale: 0, duration: 0.25, ease: "power2.in" }, "<")
            .to(checks, { clipPath: "inset(0 100% 0 0)", duration: 0.25, ease: "power2.in" }, "<")
            .to(card, { clipPath: "inset(0 0 100% 0 round 8px)", y: 10, duration: 0.4, ease: "power2.in" }, "<")
            .to(lines, { clipPath: "inset(0 100% 0 0)", duration: 0.3, ease: "power2.in" }, "<")
            .to(sel, { clipPath: "inset(50% 50% 50% 50%)", duration: 0.3, ease: "power2.in" }, "<")
            .to([stages[3], stages[2], stages[1]], { clipPath: shut, duration: 0.5, ease: "power3.inOut", stagger: 0.15 }, "<");
          tls.push(tl);
          const ro = new ResizeObserver(() => tl.invalidate());
          ro.observe(dd);
          offs.push(() => ro.disconnect());
          let seenD = false, liveD = false;
          const syncD = () => { if (seenD && liveD) tl.play(); else tl.pause(); };
          offs.push(onLive(() => { liveD = true; syncD(); }));
          offs.push(watch(dd, (v) => { seenD = v; syncD(); }, { threshold: 0.3 }));
        }
        // Grok-style cells (owner, 2 Dec 2026: "bentos should have illustrations like this ... super smoothly animated").
        // The checks log streams: every 2.6s the oldest row comes back on top with the time moved on, rising out of a
        // clip while the others slide down one row. The turnaround line fills from the request to the delivery while
        // its hours count up. Both play once in view; the log loops only while live and on screen.
        const log = sec.querySelector(".gk-log ol");
        if (log) {
          let t = 0, seenL = false, liveL = false, timer = 0, clock = 10 * 3600 + 41 * 60 + 7;
          const fmt = (n) => [Math.floor(n / 3600), Math.floor(n / 60) % 60, n % 60].map((v) => String(v).padStart(2, "0")).join(":");
          const tick = () => {
            const rows = log.children, last = rows[rows.length - 1], h = rows[0].getBoundingClientRect().height;
            clock += 3 + (t++ % 4) * 2;
            last.querySelector("time").textContent = fmt(clock);
            log.prepend(last);
            g.fromTo([...log.children].slice(1), { y: -h }, { y: 0, duration: 0.6, ease: "power3.out" });
            g.fromTo(last, { clipPath: "inset(0 0 100% 0)", y: -8 }, { clipPath: "inset(0 0 0% 0)", y: 0, duration: 0.6, ease: "power3.out", clearProps: "clipPath" });
          };
          const syncL = () => { clearInterval(timer); if (seenL && liveL) timer = setInterval(tick, 2600); };
          offs.push(() => clearInterval(timer));
          offs.push(onLive(() => { liveL = true; syncL(); }));
          offs.push(watch(log, (v) => { seenL = v; syncL(); }, { threshold: 0.3 }));
        }
        // Cards in the Grok-style cells rise into place once, in reading order.
        // Checked on scroll (like Delight): a shared observer missed some cells, which left their cards clipped shut.
        const gkWait = [];
        sec.querySelectorAll(".gk").forEach((cell) => {
          const parts = cell.querySelectorAll(".gk-ask, .gk-card, .gk-rate, .gk-run, .gk-bar");
          if (!parts.length || cell.getBoundingClientRect().top < innerHeight * 0.85) return;
          g.set(parts, { y: 16, clipPath: "inset(0 0 100% 0)" });
          gkWait.push([cell, parts]);
        });
        if (gkWait.length) {
          let raf = 0;
          const check = () => {
            raf = 0;
            for (let k = gkWait.length - 1; k >= 0; k--) {
              const [cell, parts] = gkWait[k];
              if (cell.getBoundingClientRect().top < innerHeight * 0.85) {
                gkWait.splice(k, 1);
                g.to(parts, { y: 0, clipPath: "inset(0 0 0% 0)", duration: 0.7, ease: "power3.out", stagger: (j) => [0, 0.09, 0.16, 0.21, 0.24, 0.26, 0.275, 0.285, 0.29, 0.295][Math.min(j, 9)], clearProps: "clipPath,transform" });
              }
            }
            if (!gkWait.length) { removeEventListener("scroll", onS); removeEventListener("resize", onS); }
          };
          const onS = () => { if (!raf) raf = requestAnimationFrame(check); };
          addEventListener("scroll", onS, { passive: true }); addEventListener("resize", onS); onS();
          offs.push(() => { removeEventListener("scroll", onS); removeEventListener("resize", onS); cancelAnimationFrame(raf); });
        }
        const run = sec.querySelector(".gk-run");
        if (run) {
          const fill = run.querySelector("i"), hrs = run.querySelector("b"), o = { v: 0 };
          g.set(fill, { scaleX: 0, transformOrigin: "0 50%" });
          const off = watch(run, (on) => {
            if (!on) return; off();
            g.to(fill, { scaleX: 1, duration: 1.6, ease: "power2.inOut", delay: 0.5 });
            g.to(o, { v: 46, duration: 1.6, ease: "power2.inOut", delay: 0.5, onUpdate: () => { hrs.textContent = `${Math.round(o.v)}h`; } });
          }, { threshold: 0.4 });
          offs.push(off);
        }
        // Turnaround line.
        const track = sec.querySelector(".bt-track");
        if (track) {
          const fill = track.querySelector(".bt-dot"), head = track.querySelector(".bt-head"), end = track.querySelector(".bt-end");
          g.set(fill, { "--k": 0 });
          const tl = g.timeline({ repeat: -1, repeatDelay: 0.8, paused: true })
            .set(fill, { "--k": 0 }).set(head, { x: 0, opacity: 0 }).set(end, { scale: 1, opacity: 0 })
            .to(head, { opacity: 1, duration: 0.25, ease: "none" })
            .to(fill, { "--k": 1, duration: 1.8, ease: "power2.inOut" }, "<")
            .to(head, { x: () => track.clientWidth, duration: 1.8, ease: "power2.inOut" }, "<")
            .to(end, { opacity: 0.9, duration: 0.01 })
            .to(end, { scale: 2.6, opacity: 0, duration: 0.8, ease: "power2.out" })
            .to(head, { opacity: 0, duration: 0.3, ease: "none" }, "<0.3")
            .to(fill, { "--k": 0, duration: 0.5, ease: "power2.in" }, "+=0.9");
          tls.push(tl);
          const ro = new ResizeObserver(() => tl.invalidate());
          ro.observe(track);
          offs.push(() => ro.disconnect());
          let seenT = false, liveT = false;
          const sync = () => { if (seenT && liveT) tl.play(); else tl.pause(); };
          offs.push(onLive(() => { liveT = true; sync(); }));
          offs.push(watch(track, (v) => { seenT = v; sync(); }, { threshold: 0.5 }));
        }
      });
    }
    return () => offs.forEach((f) => f());
  }, [at]);
  return null;
}
