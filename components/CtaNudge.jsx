"use client";
import { useEffect } from "react";
import { onLive, reduced } from "../lib/motion";

// Header button nudge (owner, 28 Nov 2026: "animate Start a project slightly when the user scrolls down and stops";
// 29 Nov 2026: "don't zoom the button, just add an animated stroke running through, lighter, smooth, easy on the eye").
// When a visitor scrolls down and then stops for a moment, a soft light runs once round the edge of the header's
// Start a project button (`.cta-run`, a masked ring, see globals.css). Nothing scales or moves. At most once every 15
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
      let run = btn.querySelector(":scope > .cta-run");
      if (!run) { run = document.createElement("span"); run.className = "cta-run"; run.setAttribute("aria-hidden", "true"); btn.append(run); }
      btn.classList.remove("is-nudge");
      void run.offsetWidth;
      btn.classList.add("is-nudge");
      run.addEventListener("animationend", () => btn.classList.remove("is-nudge"), { once: true });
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
