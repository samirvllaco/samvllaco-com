"use client";
import { useEffect } from "react";
import { reduced } from "../lib/motion";

// Header button light (owner, 28 Nov 2026: "animate Start a project slightly when the user scrolls"; 29 Nov 2026:
// "don't zoom the button, just an animated stroke running through, lighter, smooth"; later the same day: "it should
// start when we scroll and stop"). A soft light runs round the edge of the header's Start a project button
// (`.cta-run`, a masked ring, see globals.css) only while the page is scrolling: it starts with the scroll and fades
// out 200ms after the scroll stops. Nothing scales or moves. Off for reduced motion and while the menu is open.
export default function CtaNudge() {
  useEffect(() => {
    if (reduced()) return undefined;
    const html = document.documentElement;
    let timer = 0, btn = null;
    const find = () => [...document.querySelectorAll(".site-header .head-cta")].find((b) => b.getClientRects().length && getComputedStyle(b).visibility !== "hidden");
    const stop = () => { if (btn) btn.classList.remove("is-run"); btn = null; };
    const onScroll = () => {
      clearTimeout(timer);
      timer = setTimeout(stop, 200);
      if (btn || html.classList.contains("mm-open")) return;
      btn = find();
      if (!btn) return;
      if (!btn.querySelector(":scope > .cta-run")) { const r = document.createElement("span"); r.className = "cta-run"; r.setAttribute("aria-hidden", "true"); btn.append(r); }
      btn.classList.add("is-run");
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { clearTimeout(timer); stop(); window.removeEventListener("scroll", onScroll); };
  }, []);
  return null;
}
