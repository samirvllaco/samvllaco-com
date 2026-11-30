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

    let dlg = null, set = [], cur = 0, from = null, busy = false;
    const $ = (s) => dlg.querySelector(s);

    const fit = (img) => img.classList.toggle("is-long", img.naturalHeight > img.naturalWidth * 1.6);

    const paint = (dir) => {
      const el = set[cur], stage = $(".sz-stage"), old = $(".sz-img.is-on");
      const img = document.createElement("img");
      img.className = "sz-img is-on"; img.alt = altOf(el); img.decoding = "async"; img.src = srcOf(el);
      if (img.complete) fit(img); else img.addEventListener("load", () => fit(img), { once: true });
      stage.append(img);
      $(".sz-n").textContent = `${cur + 1} / ${set.length}`;
      $(".sz-cap").textContent = altOf(el);
      $(".sz-prev").disabled = cur === 0;
      $(".sz-next").disabled = cur === set.length - 1;
      dlg.querySelectorAll(".sz-th").forEach((t, k) => { t.classList.toggle("is-on", k === cur); t.setAttribute("aria-current", k === cur ? "true" : "false"); });
      const th = dlg.querySelectorAll(".sz-th")[cur], strip = $(".sz-thumbs");
      if (th && strip) strip.scrollTo({ left: th.offsetLeft - (strip.clientWidth - th.offsetWidth) / 2, behavior: still ? "auto" : "smooth" });
      // Preload the neighbours so the next swipe never waits.
      [cur - 1, cur + 1].forEach((k) => { if (set[k]) { const p = new Image(); p.src = srcOf(set[k]); } });
      if (old) {
        old.classList.remove("is-on");
        if (g && !still && dir) {
          busy = true;
          g.to(old, { x: -dir * 120, opacity: 0, scale: 0.96, duration: 0.45, ease: "power3.inOut", onComplete: () => old.remove() });
          g.fromTo(img, { x: dir * 160, opacity: 0, scale: 0.96 }, { x: 0, opacity: 1, scale: 1, duration: 0.55, ease: "power3.out", delay: 0.05, onComplete: () => { busy = false; } });
        } else old.remove();
      }
      return img;
    };

    const go = (k) => {
      if (!dlg || busy || k < 0 || k >= set.length || k === cur) return;
      const dir = k > cur ? 1 : -1;
      cur = k;
      paint(dir);
    };

    const close = () => {
      if (!dlg) return;
      const d = dlg, img = $(".sz-img.is-on"), back = set[cur] === from ? from : null;
      dlg = null;
      const done = () => { d.close(); d.remove(); document.documentElement.classList.remove("sz-open"); (back || from)?.focus({ preventScroll: true }); };
      if (!g || still) { done(); return; }
      const chrome = d.querySelectorAll(".sz-top, .sz-arrow, .sz-thumbs");
      g.to(chrome, { opacity: 0, duration: 0.2, ease: "power2.out" });
      if (back && img && !img.classList.contains("is-long")) {
        const a = back.getBoundingClientRect(), b = img.getBoundingClientRect();
        g.to(img, { x: a.left + a.width / 2 - (b.left + b.width / 2), y: a.top + a.height / 2 - (b.top + b.height / 2), scale: a.width / b.width, duration: 0.35, ease: "power3.inOut" });
      } else if (img) g.to(img, { opacity: 0, scale: 0.96, duration: 0.25, ease: "power2.out" });
      g.to(d, { "--sz-veil": 0, duration: 0.35, ease: "power2.out", onComplete: done });
    };

    const open = (el) => {
      if (dlg) return;
      const root = el.closest(GROUP);
      set = root ? [...root.querySelectorAll("[data-zoom]")] : [el];
      if (!set.includes(el)) set = [el];
      cur = set.indexOf(el);
      from = el;
      dlg = document.createElement("dialog");
      dlg.className = "sz";
      dlg.setAttribute("aria-label", "Screen viewer");
      dlg.innerHTML = `
        <div class="sz-top"><span class="sz-n" aria-live="polite"></span><span class="sz-cap"></span><button type="button" class="sz-x" aria-label="Close"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
        <div class="sz-stage"></div>
        <button type="button" class="sz-arrow sz-prev" aria-label="Previous screen"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>
        <button type="button" class="sz-arrow sz-next" aria-label="Next screen"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>
        <div class="sz-thumbs" role="tablist" aria-label="All screens"></div>`;
      const strip = dlg.querySelector(".sz-thumbs");
      if (set.length < 2) dlg.classList.add("is-one");
      set.forEach((s, k) => {
        const b = document.createElement("button");
        b.type = "button"; b.className = "sz-th"; b.setAttribute("role", "tab"); b.setAttribute("aria-label", `Screen ${k + 1}: ${altOf(s)}`);
        b.innerHTML = `<img alt="" decoding="async">`;
        b.querySelector("img").src = srcOf(s);
        b.addEventListener("click", (e) => { e.stopPropagation(); go(k); });
        strip.append(b);
      });
      document.body.append(dlg);
      document.documentElement.classList.add("sz-open");
      dlg.showModal();
      const img = paint(0);
      dlg.querySelector(".sz-x").addEventListener("click", close);
      dlg.querySelector(".sz-prev").addEventListener("click", (e) => { e.stopPropagation(); go(cur - 1); });
      dlg.querySelector(".sz-next").addEventListener("click", (e) => { e.stopPropagation(); go(cur + 1); });
      // A click on the veil closes; a click on the screen, the bar or the thumbnails does not.
      dlg.addEventListener("click", (e) => { if (e.target === dlg || e.target.classList.contains("sz-stage")) close(); });
      dlg.addEventListener("cancel", (e) => { e.preventDefault(); close(); });
      dlg.addEventListener("keydown", (e) => {
        // Keys stay inside the viewer: the case study's own arrow keys (next project) must not fire behind it.
        if (["ArrowRight", "ArrowLeft", "Home", "End"].includes(e.key)) e.stopPropagation();
        if (e.key === "ArrowRight") { e.preventDefault(); go(cur + 1); }
        else if (e.key === "ArrowLeft") { e.preventDefault(); go(cur - 1); }
        else if (e.key === "Home") { e.preventDefault(); go(0); }
        else if (e.key === "End") { e.preventDefault(); go(set.length - 1); }
      });
      // Swipe: a sideways drag of 48px or more moves one screen; a long page still scrolls up and down.
      let sx = null, sy = 0;
      const stage = dlg.querySelector(".sz-stage");
      stage.addEventListener("pointerdown", (e) => { sx = e.clientX; sy = e.clientY; });
      stage.addEventListener("pointerup", (e) => {
        if (sx === null) return;
        const dx = e.clientX - sx, dy = e.clientY - sy; sx = null;
        if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy)) { go(cur + (dx < 0 ? 1 : -1)); stage.dataset.swiped = "1"; setTimeout(() => delete stage.dataset.swiped, 0); }
      });
      if (still) return;
      const enter = () => {
        if (!g) { dlg.style.setProperty("--sz-veil", 1); return; }
        g.fromTo(dlg, { "--sz-veil": 0 }, { "--sz-veil": 1, duration: 0.35, ease: "power2.out" });
        g.from(dlg.querySelectorAll(".sz-top, .sz-arrow"), { opacity: 0, duration: 0.3, delay: 0.15, ease: "power2.out", clearProps: "opacity" });
        g.from(dlg.querySelectorAll(".sz-th"), { y: 16, autoAlpha: 0, duration: 0.45, ease: "power3.out", stagger: 0.025, delay: 0.12, clearProps: "opacity,visibility,transform" });
        const a = el.getBoundingClientRect(), b = img.getBoundingClientRect();
        if (!b.width || img.classList.contains("is-long")) { g.from(img, { opacity: 0, scale: 0.96, duration: 0.4, ease: "power3.out" }); return; }
        g.from(img, { x: a.left + a.width / 2 - (b.left + b.width / 2), y: a.top + a.height / 2 - (b.top + b.height / 2), scale: a.width / b.width, duration: 0.5, ease: "power3.out" });
      };
      if (img.complete) enter(); else img.addEventListener("load", enter, { once: true });
    };

    const onClick = (e) => { const el = e.target.closest && e.target.closest("[data-zoom]"); if (el && !el.closest(".sz")) { e.preventDefault(); open(el); } };
    const onKey = (e) => { if ((e.key === "Enter" || e.key === " ") && e.target.dataset && e.target.dataset.zoom) { e.preventDefault(); open(e.target); } };
    document.addEventListener("click", onClick);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("click", onClick); document.removeEventListener("keydown", onKey); if (dlg) { dlg.close(); dlg.remove(); dlg = null; document.documentElement.classList.remove("sz-open"); } };
  }, [path]);
  return null;
}
