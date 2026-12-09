"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { loadGsap } from "../lib/gsapLoad";

// Screen viewer (owner, 29 Nov 2026: "offer ability to zoom in projects images"; 30 Nov 2026: "when clicking on a
// single image on work make it carousel style, we see thumbnails of what's next below, super good UX, using GSAP").
// A click or Enter on a case-study screen (or a screen in a swipe card) opens a full-screen viewer over a dark veil:
// the screen grows out of the one clicked, a counter and its caption sit on top, round previous and next buttons at the
// sides, and every screen of the same set runs as thumbnails along the foot (the current one ringed in blue, kept in
// view). Arrow keys, Home, End, a swipe or a thumbnail move between screens; GSAP slides the next one in from its side
// while the last one leaves the other way. Esc, the close button or a click on the veil closes it, flying the screen
// back into its place when it is still the one you opened. Long pages open at full width and scroll inside the view.
// Reduced motion: no movement, screens swap in place.
const SEL = ".case-shots .case-shot img, .case-shots .case-shot .hv, .case-shots .case-tall";
const GROUP = ".case-shots, .pa-stage";

const srcOf = (el) => { const i = el.querySelector("img") || el; return i.currentSrc || i.src || ""; };
const altOf = (el) => (el.querySelector("img") || el).getAttribute("alt") || "";

export default function ShotZoom() {
  const path = usePathname();
  useEffect(() => {
    if (!document.querySelector(".case-shots, .work-panel, .ab-work, .pa-grid")) return undefined;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const targets = () => [...document.querySelectorAll(SEL)].filter((el) => !el.closest(".hv") || el.matches(".hv"));
    const mark = () => targets().forEach((el) => {
      if (el.dataset.zoom) return;
      el.dataset.zoom = "1"; el.setAttribute("role", "button"); el.tabIndex = 0;
      el.setAttribute("aria-label", `Open in the viewer: ${altOf(el) || "screen"}`);
    });
    mark();
    let g = null;
    loadGsap().then((x) => { g = x; });

    let dlg = null, set = [], cur = 0, from = null, busy = false, ended = false;
    const $ = (s) => dlg.querySelector(s);


    const paint = (dir) => {
      const el = set[cur], stage = $(".sz-stage"), old = $(".sz-img.is-on");
      const img = document.createElement("img");
      img.className = "sz-img is-on"; img.alt = altOf(el); img.decoding = "async"; img.src = srcOf(el);
      stage.append(img);
      $(".sz-n").textContent = `${cur + 1} / ${set.length}`;
      $(".sz-cap").textContent = altOf(el);
      $(".sz-prev").disabled = cur === 0;
      $(".sz-next").disabled = cur === set.length - 1;
      end(set.length > 1 && cur === set.length - 1);
      dlg.querySelectorAll(".sz-th").forEach((t, k) => { t.classList.toggle("is-on", k === cur); t.setAttribute("aria-current", k === cur ? "true" : "false"); });
      const th = dlg.querySelectorAll(".sz-th")[cur], strip = $(".sz-thumbs");
      if (th && strip) strip.scrollTo({ left: th.offsetLeft - (strip.clientWidth - th.offsetWidth) / 2, behavior: still ? "auto" : "smooth" });
      // Preload the neighbours so the next swipe never waits.
      [cur - 1, cur + 1].forEach((k) => { if (set[k]) { const p = new Image(); p.src = srcOf(set[k]); } });
      if (old) {
        old.classList.remove("is-on");
        if (g && !still && dir) {
          // A plain slide, like a track: the old screen leaves by a full stage width, the new one arrives from the other
          // side, both fully opaque (owner, 30 Nov 2026: "it fades, hurts eyes, I want a smooth slide in").
          busy = true;
          const span = stage.clientWidth;
          g.to(old, { x: -dir * span, duration: 0.6, ease: "power3.inOut", onComplete: () => old.remove() });
          g.fromTo(img, { x: dir * span }, { x: 0, duration: 0.6, ease: "power3.inOut", onComplete: () => { busy = false; } });
        } else old.remove();
      }
      return img;
    };

    // Zoom (owner, 30 Nov 2026: "add power tools like zoom in, zoom out"): 100% to 400% in steps, the buttons, + - 0
    // keys, ctrl or pinch wheel, double-click to zoom on a point; drag to pan when zoomed. Resets on every new screen.
    const Z = [1, 1.5, 2, 3, 4];
    let z = 1, px = 0, py = 0;
    const clampPan = (img) => {
      const st = $(".sz-stage"), w = img.offsetWidth * z, h = img.offsetHeight * z;
      const mx = Math.max(0, (w - st.clientWidth) / 2), my = Math.max(0, (h - st.clientHeight) / 2);
      px = Math.min(mx, Math.max(-mx, px)); py = Math.min(my, Math.max(-my, py));
    };
    const applyZoom = (instant) => {
      const img = $(".sz-img.is-on"); if (!img) return;
      clampPan(img);
      dlg.classList.toggle("is-zoomed", z > 1);
      $(".sz-zv").textContent = `${Math.round(z * 100)}%`;
      $(".sz-zo").disabled = z <= Z[0]; $(".sz-zi").disabled = z >= Z[Z.length - 1]; $(".sz-zr").disabled = z === 1;
      if (g && !still && !instant) g.to(img, { x: px, y: py, scale: z, duration: 0.35, ease: "power3.out", overwrite: "auto" });
      else img.style.transform = `translate(${px}px, ${py}px) scale(${z})`;
    };
    const zoomTo = (nz, cx, cy) => {
      const img = $(".sz-img.is-on"); if (!img || busy) return;
      nz = Math.min(Z[Z.length - 1], Math.max(Z[0], nz));
      if (cx != null) { const r = img.getBoundingClientRect(), ox = cx - (r.left + r.width / 2), oy = cy - (r.top + r.height / 2); px -= ox * (nz / z - 1); py -= oy * (nz / z - 1); }
      if (nz === 1) { px = 0; py = 0; }
      z = nz; applyZoom();
    };
    const step = (d) => { const i = Z.findIndex((v) => v >= z - 0.001); zoomTo(Z[Math.min(Z.length - 1, Math.max(0, (d > 0 ? (Z[i] > z + 0.001 ? i : i + 1) : (i - 1))))]); };
    const resetZoom = () => { z = 1; px = 0; py = 0; if (dlg) applyZoom(true); };

    // The last screen carries a compact end bar at its foot (owner, 2 Dec 2026, /polish: "this should appear compactly
    // on the last screen, the user should not slide again to see this"; replaces the end card that came after it,
    // senior designer's Loom of 30 Nov 2026): "That's every screen", Start a project and the next case study (from the
    // case bar) or All work. The screen stays in view; nothing takes focus.
    const end = (on) => {
      if (!dlg || on === ended) return;
      ended = on;
      const card = $(".sz-end");
      card.hidden = !on; dlg.classList.toggle("is-end", on);
      if (on) {
        const nx = document.querySelector(".case-fab-next");
        const a = card.querySelector(".sz-end-next");
        if (nx) { a.href = nx.getAttribute("href"); a.querySelector("b").textContent = nx.querySelector("span")?.lastChild?.textContent || "Next project"; a.hidden = false; } else a.hidden = true;
        if (g && !still) g.fromTo(card, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.45, delay: 0.25, ease: "power3.out" });
      }
    };
    const go = (k) => {
      if (!dlg || busy) return;
      if (k < 0 || k >= set.length || k === cur) return;
      if (z !== 1) { const old = $(".sz-img.is-on"); if (old) { old.style.transform = ""; if (g) g.set(old, { clearProps: "transform" }); } z = 1; px = 0; py = 0; }
      const dir = k > cur ? 1 : -1;
      cur = k;
      paint(dir);
      resetZoom();
    };

    // iOS ignores overflow: hidden on the page while a dialog is open, so the body is pinned in place and put back on close
    // (owner, 2 Dec 2026: "page should not be scrollable when gallery opens").
    let lockY = 0;
    const lockPage = () => { lockY = window.scrollY; const b = document.body.style; b.position = "fixed"; b.top = `-${lockY}px`; b.left = b.right = "0"; document.documentElement.classList.add("sz-open"); };
    const unlockPage = () => { const h = document.documentElement, b = document.body.style; h.classList.remove("sz-open"); b.position = b.top = b.left = b.right = ""; h.style.scrollBehavior = "auto"; window.scrollTo(0, lockY); h.style.scrollBehavior = ""; };
    const close = () => {
      if (!dlg) return;
      const d = dlg, img = $(".sz-img.is-on"), back = set[cur] === from ? from : null;
      dlg = null;
      const done = () => { d.close(); d.remove(); unlockPage(); (back || from)?.focus({ preventScroll: true }); };
      if (!g || still) { done(); return; }
      const chrome = d.querySelectorAll(".sz-top, .sz-arrow, .sz-thumbs");
      g.to(chrome, { opacity: 0, duration: 0.2, ease: "power2.out" });
      if (back && img && z === 1) {
        const a = back.getBoundingClientRect(), b = img.getBoundingClientRect();
        g.to(img, { x: a.left + a.width / 2 - (b.left + b.width / 2), y: a.top + a.height / 2 - (b.top + b.height / 2), scale: a.width / b.width, duration: 0.35, ease: "power3.inOut" });
      } else if (img) g.to(img, { opacity: 0, scale: 0.96, duration: 0.25, ease: "power2.out" });
      g.to(d, { "--sz-veil": 0, duration: 0.35, ease: "power2.out", onComplete: done });
    };

    const open = (el) => {
      if (dlg) return;
      // .case-flow: a case study whose screens sit between its text sections, one set for the viewer (2 Dec 2026).
      const root = el.closest(".case-flow") || el.closest(GROUP);
      set = root ? [...root.querySelectorAll("[data-zoom]")] : [el];
      if (!set.includes(el)) set = [el];
      cur = set.indexOf(el);
      from = el; ended = false;
      dlg = document.createElement("dialog");
      dlg.className = "sz";
      dlg.setAttribute("aria-label", "Screen viewer");
      dlg.innerHTML = `
        <div class="sz-top"><span class="sz-n" aria-live="polite"></span><span class="sz-cap"></span><span class="sz-zoom" role="group" aria-label="Zoom"><button type="button" class="sz-zb sz-zo" aria-label="Zoom out"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M5 12h14"/></svg></button><span class="sz-zv" aria-live="polite">100%</span><button type="button" class="sz-zb sz-zi" aria-label="Zoom in"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button><button type="button" class="sz-zb sz-zr" aria-label="Fit to screen"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button></span><button type="button" class="sz-x" aria-label="Close"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
        <div class="sz-stage"></div>
        <button type="button" class="sz-arrow sz-prev" aria-label="Previous screen"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>
        <button type="button" class="sz-arrow sz-next" aria-label="Next screen"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>
        <div class="sz-thumbs" role="tablist" aria-label="All screens"></div>
        <div class="sz-end" hidden><p class="sz-end-t">That's every screen. Like this work?</p><a class="sz-end-btn is-primary" href="/book/">Discuss your project</a><a class="sz-end-btn sz-end-next" href="/work/" hidden><span>Next:</span> <b></b><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></a><a class="sz-end-btn sz-end-all" href="/work/">All work</a></div>`;
      const strip = dlg.querySelector(".sz-thumbs");
      if (set.length < 2) dlg.classList.add("is-one");
      set.forEach((s, k) => {
        const b = document.createElement("button");
        b.type = "button"; b.className = "sz-th"; b.setAttribute("role", "tab"); b.setAttribute("aria-label", `Screen ${k + 1}: ${altOf(s)}`);
        // The first nine carry their number key in a corner, so the shortcut is seen where it is used.
        b.innerHTML = `<img alt="" decoding="async">${k < 9 ? `<kbd class="sz-k" aria-hidden="true">${k + 1}</kbd>` : ""}`;
        if (k < 9) b.setAttribute("aria-keyshortcuts", String(k + 1));
        b.querySelector("img").src = srcOf(s);
        b.addEventListener("click", (e) => { e.stopPropagation(); go(k); });
        strip.append(b);
      });
      document.body.append(dlg);
      // The end bar floats 16px over the thumbnails (2 Dec 2026).
      dlg.style.setProperty("--sz-th-h", `${set.length < 2 ? 0 : strip.offsetHeight}px`);
      lockPage();
      dlg.showModal();
      const img = paint(0);
      dlg.querySelector(".sz-x").addEventListener("click", close);
      dlg.querySelector(".sz-zi").addEventListener("click", (e) => { e.stopPropagation(); step(1); });
      dlg.querySelector(".sz-zo").addEventListener("click", (e) => { e.stopPropagation(); step(-1); });
      dlg.querySelector(".sz-zr").addEventListener("click", (e) => { e.stopPropagation(); zoomTo(1); });
      resetZoom();
      dlg.querySelector(".sz-prev").addEventListener("click", (e) => { e.stopPropagation(); go(cur - 1); });
      dlg.querySelector(".sz-next").addEventListener("click", (e) => { e.stopPropagation(); go(cur + 1); });
      // A click on the veil closes; a click on the screen, the bar or the thumbnails does not.
      dlg.addEventListener("click", (e) => { if (z > 1 || stage.dataset.panned) return; if (e.target === dlg || e.target.classList.contains("sz-stage")) close(); });
      dlg.addEventListener("cancel", (e) => { e.preventDefault(); close(); });
      // Keys are caught on the document while the viewer is open, wherever focus sits.
      const onViewKey = (e) => {
        if (!dlg) { document.removeEventListener("keydown", onViewKey, true); return; }
        // Keys stay inside the viewer: the case study's own arrow keys (next project) must not fire behind it.
        if (["ArrowRight", "ArrowLeft", "Home", "End"].includes(e.key)) e.stopPropagation();
        if (e.key === "ArrowRight") { e.preventDefault(); go(cur + 1); }
        else if (e.key === "ArrowLeft") { e.preventDefault(); go(cur - 1); }
        else if (e.key === "Home") { e.preventDefault(); go(0); }
        else if (e.key === "End") { e.preventDefault(); go(set.length - 1); }
        else if (e.key === "+" || e.key === "=") { e.preventDefault(); step(1); }
        else if (e.key === "-") { e.preventDefault(); step(-1); }
        else if (e.key === "0") { e.preventDefault(); zoomTo(1); }
        // Number keys jump to that screen (owner, 2 Dec 2026: "user can also change this with number, slide 1 2 3 ... shortcuts").
        else if (/^[1-9]$/.test(e.key) && !e.metaKey && !e.ctrlKey && !e.altKey && +e.key <= set.length) { e.preventDefault(); e.stopPropagation(); go(+e.key - 1); }
      };
      document.addEventListener("keydown", onViewKey, true);
      // At 100% a sideways drag of 48px or more moves one screen; zoomed in, a drag pans the screen.
      let sx = null, sy = 0, p0 = null, moved = false;
      const stage = dlg.querySelector(".sz-stage");
      stage.addEventListener("pointerdown", (e) => { sx = e.clientX; sy = e.clientY; p0 = [px, py]; moved = false; if (z > 1) { stage.setPointerCapture(e.pointerId); stage.classList.add("is-pan"); } });
      stage.addEventListener("pointermove", (e) => {
        if (sx === null || z <= 1) return;
        const img = $(".sz-img.is-on"); if (!img) return;
        px = p0[0] + (e.clientX - sx); py = p0[1] + (e.clientY - sy); moved = moved || Math.abs(e.clientX - sx) + Math.abs(e.clientY - sy) > 4;
        clampPan(img); img.style.transform = `translate(${px}px, ${py}px) scale(${z})`;
        if (g) g.set(img, { x: px, y: py, scale: z });
      });
      stage.addEventListener("pointerup", (e) => {
        if (sx === null) return;
        const dx = e.clientX - sx, dy = e.clientY - sy; sx = null; stage.classList.remove("is-pan");
        if (z > 1) { if (moved) stage.dataset.panned = "1", setTimeout(() => delete stage.dataset.panned, 0); return; }
        if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy)) go(cur + (dx < 0 ? 1 : -1));
      });
      stage.addEventListener("dblclick", (e) => { e.stopPropagation(); if (e.target.classList.contains("sz-img")) zoomTo(z > 1 ? 1 : 2, e.clientX, e.clientY); });
      stage.addEventListener("wheel", (e) => { if (!e.ctrlKey && !e.metaKey) return; e.preventDefault(); zoomTo(z * (e.deltaY < 0 ? 1.15 : 1 / 1.15), e.clientX, e.clientY); }, { passive: false });
      if (still) return;
      const enter = () => {
        if (!g) { dlg.style.setProperty("--sz-veil", 1); return; }
        g.fromTo(dlg, { "--sz-veil": 0 }, { "--sz-veil": 1, duration: 0.35, ease: "power2.out" });
        g.from(dlg.querySelectorAll(".sz-top, .sz-arrow"), { opacity: 0, duration: 0.3, delay: 0.15, ease: "power2.out", clearProps: "opacity" });
        g.from(dlg.querySelectorAll(".sz-th"), { y: 16, autoAlpha: 0, duration: 0.45, ease: "power3.out", stagger: 0.025, delay: 0.12, clearProps: "opacity,visibility,transform" });
        const a = el.getBoundingClientRect(), b = img.getBoundingClientRect();
        if (!b.width) return;
        g.from(img, { x: a.left + a.width / 2 - (b.left + b.width / 2), y: a.top + a.height / 2 - (b.top + b.height / 2), scale: a.width / b.width, duration: 0.5, ease: "power3.out" });
      };
      if (img.complete) enter(); else img.addEventListener("load", enter, { once: true });
    };

    const onClick = (e) => { const el = e.target.closest && e.target.closest("[data-zoom]"); if (el && !el.closest(".sz")) { e.preventDefault(); open(el); } };
    const onKey = (e) => { if ((e.key === "Enter" || e.key === " ") && e.target.dataset && e.target.dataset.zoom) { e.preventDefault(); open(e.target); } };
    document.addEventListener("click", onClick);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("click", onClick); document.removeEventListener("keydown", onKey); if (dlg) { dlg.close(); dlg.remove(); dlg = null; unlockPage(); } };
  }, [path]);
  return null;
}
