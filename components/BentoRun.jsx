"use client";
import { PUBLIC_PROOF } from "../lib/stats";
import { useEffect } from "react";
import { onLive, loop as clock, watch } from "../lib/motion";
import { loadGsap } from "../lib/gsapLoad";
import { FIRST_YEAR, LAST_YEAR, factOf } from "../lib/years";

// Motion for the home bento (owner, 28 Nov 2026: "bento grid like this with our context", after grafit.agency).
// 1) A dithered sphere: square pixels against a 4x4 Bayer matrix, lit from the top left, with bands that turn slowly.
//    The work's parts orbit it as chips; a chip behind the sphere is hidden by its solid disc, never faded, so its
//    words keep their contrast. 2) 576 dots, 573 of them lit, one per client, lighting up with the count.
// The section gets .is-in once in view (the gauge and the line draw in CSS). Loops run only after the first
// interaction (html.is-live) and while on screen; reduced motion keeps the end state.
const CLIENTS = PUBLIC_PROOF.clients, COLS = 48, ROWS = 12;

export default function BentoRun({ at }) {
  useEffect(() => {
    const sec = at.current?.closest(".bx2");
    if (!sec) return;
    const html = document.documentElement;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const offs = [];
    // Start costly animation setup only when the section approaches the viewport.
    const onceNear = (fn) => {
      if (!("IntersectionObserver" in window)) { fn(); return () => {}; }
      const off = watch(sec, on => { if (on) { off(); fn(); } }, { rootMargin: "600px 0px" });
      return off;
    };

    // three.js (owner, 2 Dec 2026): the liquid-metal ball in the big cell loads after the first interaction, once the bento
    // is near, from one long-cached file (scripts/bento3d). Without WebGL the chips orbit an empty middle.
    const stages = [...sec.querySelectorAll("[data-3d]")];
    if (stages.length) {
      const kills = [];
      let gone = false;
      const go = () => import(/* webpackIgnore: true */ "/vendor/bento3d-6.js").then(({ mount }) => {
        if (gone) return;
        for (const el of stages) { try { kills.push(mount(el)); } catch { /* no WebGL */ } }
      }).catch(() => {});
      let offLive = () => {};
      const offNear = onceNear(() => { if (!gone) offLive = onLive(go); });
      offs.push(() => { gone = true; offNear(); offLive(); kills.forEach((k) => k()); });
    }

    // In view: the gauge and the line draw (CSS on .is-in).
    const seen = new IntersectionObserver(([e]) => { if (e.isIntersecting) { sec.classList.add("is-in"); seen.disconnect(); } }, { threshold: 0.2 });
    seen.observe(sec);
    offs.push(() => seen.disconnect());

    // The ball's socket: a click or tap on the metal (b3d-splash from the three.js scene) gives a soft tap sound and a
    // short buzz on touch screens; the ring of words turns only while the bento is on screen after the first interaction.
    // The lines in the Design and Build cells run from the moat down to each icon: their length is the icon's offset.
    const halves = [...sec.querySelectorAll(".bx2-half")];
    if (halves.length) {
      const set = () => halves.forEach((c) => { const ic = c.querySelector(".bx2-ic"); if (ic) c.style.setProperty("--ic", `${ic.offsetTop}px`); });
      set();
      const ro2 = new ResizeObserver(set);
      halves.forEach((c) => ro2.observe(c));
      offs.push(() => ro2.disconnect());
    }
    let askT = 0; offs.push(() => clearTimeout(askT));
    const cellA = sec.querySelector("[data-3d-zone]");
    if (cellA) {
      const splash = () => {
        import("../lib/feel").then(({ feel }) => feel.tap()).catch(() => {});
        // The ball opens Ask Sam's AI once its ripple has shown (Loom feedback, 4 Dec 2026).
        clearTimeout(askT); askT = setTimeout(() => window.dispatchEvent(new Event("ask:open")), 380);
      };
      cellA.addEventListener("b3d-splash", splash);
      // The React sphere owns click/keyboard activation; do not dispatch a delayed duplicate.
      offs.push(() => cellA.removeEventListener("b3d-splash", splash));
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
    const shade = (n) => { const u = ((n * 2654435761) >>> 0) % 1000 / 1000; return `hsl(0 0% ${(57 + u * 23).toFixed(1)}%)`; };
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
        if (n < CLIENTS && near < 0.04) { fill = "#f5f5f5"; rr = r * (1.35 - near * 8); }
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
    // Reduced motion still keeps the experience gauge interactive; only the animated sweep is disabled.
    if (still) {
      const gauge = sec.querySelector(".bg-gauge");
      if (gauge) {
        const needle = gauge.querySelector(".bg-needle");
        const yearEl = gauge.querySelector(".bg-year"), factEl = gauge.querySelector(".bg-fact");
        const svg = gauge.querySelector("svg");
        let year = LAST_YEAR;
        const setYear = value => {
          year = Math.max(FIRST_YEAR, Math.min(LAST_YEAR, value));
          const angle = (year - FIRST_YEAR) / (LAST_YEAR - FIRST_YEAR) * 180 - 90;
          needle?.setAttribute("transform", `rotate(${angle} 110 108)`);
          if (yearEl) yearEl.textContent = year;
          if (factEl) factEl.textContent = factOf(year);
          gauge.setAttribute("aria-valuenow", year);
          gauge.setAttribute("aria-valuetext", `${year}: ${factOf(year)}`);
        };
        const key = e => {
          const d = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[e.key];
          if (!d && e.key !== "Home" && e.key !== "End") return;
          e.preventDefault();
          setYear(e.key === "Home" ? FIRST_YEAR : e.key === "End" ? LAST_YEAR : year + d);
        };
        const point = e => {
          if (!svg) return;
          const r = svg.getBoundingClientRect();
          if (!r.width || !r.height) return;
          let angle = Math.atan2(e.clientY - r.top - r.height * 108 / 112, e.clientX - r.left - r.width / 2) * 180 / Math.PI;
          if (angle > 0) angle = angle > 90 ? -180 : 0;
          setYear(Math.round(FIRST_YEAR + (angle + 180) / 180 * (LAST_YEAR - FIRST_YEAR)));
        };
        gauge.addEventListener("keydown", key);
        gauge.addEventListener("pointerdown", point);
        const move = e => { if (e.pointerType === "mouse" || e.buttons === 1) point(e); };
        gauge.addEventListener("pointermove", move);
        gauge.dataset.gaugeReady = "";
        offs.push(() => { delete gauge.dataset.gaugeReady; gauge.removeEventListener("keydown", key); gauge.removeEventListener("pointerdown", point); gauge.removeEventListener("pointermove", move); });
      }
    }
    if (!still) {
      let gone = false;
      offs.push(() => { gone = true; });
      offs.push(onceNear(() => loadGsap().then((g) => {
        if (!g || gone) return;
        sec.classList.add("gs");
        const tls = [];
        offs.push(() => tls.forEach((t) => t.kill()));
        // Edge light (owner, 4 Dec 2026: "add this effect on bento on hover", the UI Moments board): one soft light
        // follows the pointer across the whole grid and lights the edges of every cell it passes (white core, rose, blue),
        // eased with GSAP. Cell boxes are read on enter and on scroll, never per frame. Mouse only.
        const grid = sec.querySelector(".bx2-grid");
        if (grid && matchMedia("(hover: hover) and (pointer: fine)").matches) {
          const cells = [...grid.querySelectorAll(".bx2-c")];
          let rects = [];
          const measure = () => { rects = cells.map((c) => c.getBoundingClientRect()); };
          const pt = { x: 0, y: 0 };
          const paint = () => cells.forEach((c, k) => { const r = rects[k]; if (!r) return; c.style.setProperty("--rx", `${Math.round(pt.x - r.left)}px`); c.style.setProperty("--ry", `${Math.round(pt.y - r.top)}px`); });
          const qx = g.quickTo(pt, "x", { duration: 0.5, ease: "power3.out", onUpdate: paint }), qy = g.quickTo(pt, "y", { duration: 0.5, ease: "power3.out", onUpdate: paint });
          const enter = (e) => { measure(); g.set(pt, { x: e.clientX, y: e.clientY }); paint(); };
          const move = (e) => { qx(e.clientX); qy(e.clientY); };
          const onScroll = () => { measure(); paint(); };
          grid.addEventListener("pointerenter", enter); grid.addEventListener("pointermove", move);
          addEventListener("scroll", onScroll, { passive: true });
          offs.push(() => { grid.removeEventListener("pointerenter", enter); grid.removeEventListener("pointermove", move); removeEventListener("scroll", onScroll); });
        }
        // A light that follows the pointer inside each stat cell.
        sec.querySelectorAll(".bx2-c:not(.bx2-a)").forEach((cell) => {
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
          const DIM = "rgba(255,255,255,0.16)", activeInk = getComputedStyle(sec).getPropertyValue("--gray-350").trim(), state = ticks.map(() => "");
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
              g.to(tk, { stroke: s2 === "hot" ? "#ffffff" : s2 === "on" ? activeInk : DIM, duration: 0.25, overwrite: true });
              g.to(glows[k], { opacity: s2 === "hot" ? 1 : s2 === "on" ? 0.55 : 0, duration: 0.3, overwrite: true });
            });
            if (grad) grad.setAttribute("cx", `${(8 + t * 84).toFixed(1)}%`);
            show(Math.round(FIRST_YEAR + t * SPAN));
          };
          const turn = g.quickTo(needle, "rotation", { duration: 0.7, ease: "power3.out", onUpdate: light });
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
              .to(needle, { rotation: 90, svgOrigin: "110 108", duration: 2.8, ease: "power2.inOut", onUpdate: light })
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
              shimmer = g.timeline({ repeat: -1, repeatDelay: 5, paused: true }).fromTo(dot, { wave: -0.1 }, { wave: 1.15, duration: 2.8, ease: "sine.inOut", onUpdate: paintDots, onComplete: () => { dot.wave = -1; paintDots(); } });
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
          const sel = dd.querySelector(".dd-sel"), lines = dd.querySelectorAll(".dd-ln"), dots = dd.querySelectorAll(".dd-link i"), links = dd.querySelectorAll(".dd-link");
          const browser = dd.querySelector(".dd-browser"), card = dd.querySelector(".dd-card-live"), btn = card.querySelector(".dd-btn"), ring = card.querySelector(".dd-ring"), cur = dd.querySelector(".dd-cur");
          const stages = dd.querySelectorAll(".dd-stage"), caps = dd.querySelectorAll(".dd-pane figcaption");
          // Phones: the panes share one stage (links hidden), so each step wipes in over the last.
          const stacked = () => links[0].offsetWidth === 0;
          const shut = () => (stacked() ? "inset(0 0 0 100%)" : "inset(0 0 0 0%)");
          const dim = getComputedStyle(caps[0]).color, lit = "#f5f5f7";
          const run = (dot, link) => g.fromTo(dot, { x: 0, opacity: 1 }, { x: () => link.offsetWidth, duration: 0.45, ease: "power2.inOut" });
          const at = (f) => () => { const b = browser.getBoundingClientRect(), r = btn.getBoundingClientRect(); return f(b, r); };
          const tl = g.timeline({ repeat: -1, repeatDelay: 1.4, paused: true })
            .set(sel, { clipPath: "inset(50% 50% 50% 50%)" })
            .set(lines, { clipPath: "inset(0 100% 0 0)" })
            .set(dots, { opacity: 0, x: 0, y: 0 })
            .set(card, { clipPath: "inset(0 0 100% 0 round 8px)", y: 10 })
            .set(cur, { opacity: 0, x: at((b) => b.width - 24), y: at((b) => b.height - 20) })
            .set(ring, { opacity: 0, scale: 1 })
            .set([stages[1], stages[2]], { clipPath: shut })
            .set(caps, { color: dim })
            .to(caps[0], { color: lit, duration: 0.3, ease: "none" }, 0.2)
            .to(sel, { clipPath: "inset(-40px -40px -40px -40px)", duration: 0.5, ease: "power3.out" }, 0.2)
            .add(run(dots[0], links[0]), ">0.15")
            .to(dots[0], { opacity: 0, duration: 0.15 }, ">-0.05")
            .to(stages[1], { clipPath: "inset(0 0 0 0%)", duration: 0.5, ease: "power3.inOut" }, "<")
            .to(caps[1], { color: lit, duration: 0.3, ease: "none" }, "<")
            .to(lines, { clipPath: "inset(0 0% 0 0)", duration: 0.28, ease: "none", stagger: 0.14 }, ">-0.05")
            .add(run(dots[1], links[1]), ">0.1")
            .to(dots[1], { opacity: 0, duration: 0.15 }, ">-0.05")
            .to(stages[2], { clipPath: "inset(0 0 0 0%)", duration: 0.5, ease: "power3.inOut" }, "<")
            .to(caps[2], { color: lit, duration: 0.3, ease: "none" }, "<")
            .to(card, { clipPath: "inset(0 0 0% 0 round 8px)", y: 0, duration: 0.55, ease: "power3.out" }, ">-0.05")
            .to(cur, { opacity: 1, duration: 0.2, ease: "none" }, ">-0.1")
            .to(cur, { x: at((b, r) => r.left - b.left + r.width * 0.6), y: at((b, r) => r.top - b.top + r.height * 0.5), duration: 0.9, ease: "power3.inOut" }, "<")
            .to(btn, { scale: 0.94, duration: 0.12, ease: "power2.out" })
            .to(btn, { scale: 1, duration: 0.45, ease: "back.out(3)" })
            .fromTo(ring, { opacity: 0.9, scale: 1 }, { opacity: 0, scale: 1.35, duration: 0.7, ease: "power2.out" }, "<")
            .to(cur, { opacity: 0, duration: 0.3, ease: "none" }, "+=0.9")
            .to(caps, { color: dim, duration: 0.4, ease: "none" }, "+=0.4")
            .to([stages[2], stages[1]], { clipPath: shut, duration: 0.5, ease: "power3.inOut", stagger: 0.15 }, "<");
          tls.push(tl);
          const ro = new ResizeObserver(() => tl.invalidate());
          ro.observe(dd);
          offs.push(() => ro.disconnect());
          let seenD = false, liveD = false;
          const syncD = () => { if (seenD && liveD) tl.play(); else tl.pause(); };
          offs.push(onLive(() => { liveD = true; syncD(); }));
          offs.push(watch(dd, (v) => { seenD = v; syncD(); }, { threshold: 0.3 }));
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
      })));
    }
    return () => offs.forEach((f) => f());
  }, [at]);
  return null;
}
