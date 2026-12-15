// NOT RENDERED (15 Dec 2026). Measured in the owner's own Chrome, an 11 core Mac, over a four second scroll of the
// home page: with this on, 73 frames and a 109ms 90th percentile; with it destroyed, 119 frames and 75ms. It moved
// the scroll off the compositor and onto the main thread, where the page's own work already was, so every hitch in
// that work became a hitch in the scroll itself. A Mac trackpad scrolls smoothly without it.
// Every caller of window.__smooth (HowIWorkMotion, FaqFit, CaseAside) already falls back to native smooth scrolling.
// Put <SmoothScroll /> back in LazyExtras to restore it.
"use client";
import { useEffect } from "react";
import "locomotive-scroll/dist/locomotive-scroll.css";

// Very light inertia on mouse and trackpad devices (owner, 27 Nov 2026: "super subtle,
// almost unnoticeable"): lerp .2 settles in about a quarter second. Loaded after the page
// is idle, and skipped on touch screens, which already scroll smoothly.
export default function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    let scroll = null, dead = false;
    const start = () => import("locomotive-scroll").then(({ default: LocomotiveScroll }) => {
      if (dead) return;
      document.documentElement.classList.add("has-smooth");
      scroll = new LocomotiveScroll({ lenisOptions: { lerp: 0.2, smoothWheel: true, wheelMultiplier: 1 } });
      window.__smooth = scroll; // for gentle snaps (HowIWorkMotion)
    });
    const id = "requestIdleCallback" in window ? window.requestIdleCallback(start, { timeout: 2500 }) : setTimeout(start, 1200);
    return () => {
      dead = true;
      if ("cancelIdleCallback" in window) window.cancelIdleCallback(id); else clearTimeout(id);
      scroll?.destroy();
      document.documentElement.classList.remove("has-smooth");
    };
  }, []);
  return null;
}
