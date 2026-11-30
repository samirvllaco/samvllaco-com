"use client";
import { useEffect } from "react";
import { reduced } from "../lib/motion";

// Header button light (owner, 28 Nov 2026: "animate Start a project slightly"; 29 Nov 2026: "don't zoom the button, just
// an animated stroke running through, lighter, smooth"; 30 Nov 2026: "stroke should animate only when people stop, do
// nothing"). A soft light runs round the edge of the header's Start a project button (`.cta-run`, a masked ring, see
// globals.css) only while the visitor is idle: after 3s with no scroll, pointer move, touch or key press it fades in and
// keeps circling at an even pace; any activity fades it out where it is. Nothing scales or moves. Off for reduced motion,
// in a hidden tab and while the menu is open.
const IDLE = 3000;

export default function CtaNudge() {
  useEffect(() => {
    if (reduced()) return undefined;
    const html = document.documentElement;
    let timer = 0, btn = null;
    const find = () => [...document.querySelectorAll(".site-header .head-cta")].find((b) => b.getClientRects().length && getComputedStyle(b).visibility !== "hidden");
    const start = () => {
      if (document.hidden || html.classList.contains("mm-open")) return;
      btn = find();
      if (!btn) return;
      if (!btn.querySelector(":scope > .cta-run")) { const r = document.createElement("span"); r.className = "cta-run"; r.setAttribute("aria-hidden", "true"); btn.append(r); }
      btn.classList.add("is-run");
    };
    const wake = () => {
      if (btn) { btn.classList.remove("is-run"); btn = null; }
      clearTimeout(timer);
      timer = setTimeout(start, IDLE);
    };
    const evs = ["scroll", "pointermove", "pointerdown", "keydown", "touchstart", "wheel", "visibilitychange"];
    evs.forEach((e) => (e === "visibilitychange" ? document : window).addEventListener(e, wake, { passive: true }));
    wake();
    return () => { clearTimeout(timer); if (btn) btn.classList.remove("is-run"); evs.forEach((e) => (e === "visibilitychange" ? document : window).removeEventListener(e, wake)); };
  }, []);
  return null;
}
