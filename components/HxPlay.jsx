"use client";
import { useEffect } from "react";
import { feel } from "../lib/feel";
import { reduced, finePointer } from "../lib/motion";

// The How I work / How it works scenes as one story (owner, 3 Dec 2026; HowMocks.jsx):
// 1) A scene plays its story once when it comes on: it gets [data-on]. On the pinned How I work stage HowIWorkMotion
//    decides (the screen being shown); everywhere else a scene is on while half of it is in view.
// 2) Its parts answer clicks (they sit inside the card's link, so a click on them stays in the picture): pick another
//    day or time and the booking toast follows; point at or click a delivered screen and the selection moves to it.
//    Clicks tick (lib/feel), nothing plays a sound by itself.
// 3) The delivered scene counts its hours up to 46 as it comes on, while the 48h bar fills.
export default function HxPlay() {
  useEffect(() => {
    const all = [...document.querySelectorAll(".hx")];
    if (!all.length) return undefined;
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.target.closest(".hw-gs")) return; // the pinned stage is driven by HowIWorkMotion
      e.target.toggleAttribute("data-on", e.isIntersecting);
    }), { threshold: 0.5 });
    all.forEach((el) => io.observe(el));

    // Hours: 0 to 46 over 0.9s, starting as the selection lands.
    const timers = new Map();
    const count = (sc) => {
      const out = sc.querySelector('[data-hx-out="hours"]');
      if (!out) return;
      cancelAnimationFrame(timers.get(sc));
      if (reduced() || !document.documentElement.classList.contains("is-live")) { out.textContent = "46"; return; }
      out.textContent = "0";
      const t0 = performance.now() + 500;
      const step = (now) => {
        const p = Math.min(1, Math.max(0, (now - t0) / 900));
        out.textContent = String(Math.round(46 * (1 - Math.pow(1 - p, 3))));
        if (p < 1) timers.set(sc, requestAnimationFrame(step));
      };
      timers.set(sc, requestAnimationFrame(step));
    };
    const mo = new MutationObserver((ms) => ms.forEach((m) => { if (m.target.hasAttribute("data-on") && m.target.classList.contains("hx-canvas")) count(m.target); }));
    all.forEach((el) => mo.observe(el, { attributes: true, attributeFilter: ["data-on"] }));

    const pickFrame = (f, sound) => {
      const box = f.parentElement, k = [...box.querySelectorAll('[data-hx="frame"]')].indexOf(f);
      if (k < 0 || box.style.getPropertyValue("--sel") === String(k)) return;
      box.style.setProperty("--sel", k);
      box.closest(".hx")?.classList.add("hx-user");
      const o = box.querySelector('[data-hx-out="screen"]'); if (o) o.textContent = String(k + 1);
      if (sound) feel.tick();
    };
    const click = (e) => {
      const it = e.target.closest?.(".hx [data-hx]");
      if (!it) return;
      const kind = it.dataset.hx;
      if (kind === "queue") return; // BoardLive handles its own queue
      e.preventDefault(); e.stopPropagation();
      const sc = it.closest(".hx");
      if (kind === "day" || kind === "slot") {
        it.parentElement.querySelectorAll(":scope > span").forEach((s) => s.classList.toggle("is-on", s === it));
        sc.classList.add("hx-user");
        const day = sc.querySelector('.hx-days .is-on')?.textContent.split(" ")[0] || "Tue";
        const time = sc.querySelector('.hx-slots .is-on')?.textContent || "4:00 PM";
        const out = sc.querySelector('[data-hx-out="when"]'); if (out) out.textContent = `${day} ${time}`;
        const toast = sc.querySelector(".hx-toast");
        if (toast) { toast.classList.remove("is-new"); void toast.offsetWidth; toast.classList.add("is-new"); }
        feel.tick();
      } else if (kind === "frame") pickFrame(it, true);
    };
    const over = (e) => { const f = e.target.closest?.('.hx [data-hx="frame"]'); if (f) pickFrame(f, false); };
    document.addEventListener("click", click, true);
    if (finePointer()) document.addEventListener("pointerover", over, { passive: true });
    return () => { io.disconnect(); mo.disconnect(); timers.forEach((r) => cancelAnimationFrame(r)); document.removeEventListener("click", click, true); document.removeEventListener("pointerover", over); };
  }, []);
  return null;
}
