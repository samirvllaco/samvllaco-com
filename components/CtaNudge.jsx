"use client";
import { useEffect } from "react";
import { onLive, reduced } from "../lib/motion";

// Header button nudge (owner, 28 Nov 2026: "animate Start a project slightly when the user scrolls down and stops").
// When a visitor scrolls down and then stops for a moment, the header's Start a project button gives one small spring
// and its arrow nudges right. Transform only (scale and translate), so nothing moves in layout. At most once every 15
// seconds and 4 times a page; never while the header is hidden or the menu is open; off for reduced motion.
export default function CtaNudge() {
  useEffect(() => {
    if (reduced()) return;
    let lastY = window.scrollY, down = false, timer = 0, last = -Infinity, count = 0, live = false;
    const html = document.documentElement;
    const nudge = () => {
      const now = performance.now();
      if (!live || count >= 4 || now - last < 15000 || window.scrollY < 400) return;
      if (html.classList.contains("hw-hide") || html.classList.contains("mm-open")) return;
      const btn = [...document.querySelectorAll(".site-header .head-cta")].find((b) => b.getClientRects().length && getComputedStyle(b).visibility !== "hidden");
      if (!btn) return;
      last = now; count++;
      btn.classList.remove("is-nudge");
      void btn.offsetWidth;
      btn.classList.add("is-nudge");
      btn.addEventListener("animationend", (e) => { if (e.target === btn) btn.classList.remove("is-nudge"); }, { once: true });
    };
    const onScroll = () => {
      const y = window.scrollY;
      down = y > lastY + 2 ? true : y < lastY - 2 ? false : down;
      lastY = y;
      clearTimeout(timer);
      if (down) timer = setTimeout(nudge, 900);
    };
    const off = onLive(() => { live = true; });
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { off(); clearTimeout(timer); window.removeEventListener("scroll", onScroll); };
  }, []);
  return null;
}
