"use client";
import { useEffect } from "react";

// Runs the bento widget loops only while a card is on screen: [data-loop] gets .is-on in view.
// Every section also pauses its CSS loops while it is off screen (owner, 1 Dec 2026, /find-animation-opportunities
// "do all": How I work, the bento, the logo strip, the ebook steps and the About card ran 8 to 12 loops nobody could
// see). An attribute, not a class, so a React re-render never wipes it; the CSS is `[data-off]` in globals.css.
export default function WidgetLoops() {
  useEffect(() => {
    if (!("IntersectionObserver" in window)) return undefined;
    const els = document.querySelectorAll("[data-loop]");
    const io = new IntersectionObserver((en) => en.forEach((e) => e.target.classList.toggle("is-on", e.isIntersecting)), { rootMargin: "80px 0px" });
    els.forEach((e) => io.observe(e));
    const secs = document.querySelectorAll("section, footer, aside, .bdg-3d");
    const off = new IntersectionObserver((en) => en.forEach((e) => { if (e.isIntersecting) e.target.removeAttribute("data-off"); else e.target.setAttribute("data-off", ""); }), { rootMargin: "120px 0px" });
    secs.forEach((s) => off.observe(s));
    return () => { io.disconnect(); off.disconnect(); };
  }, []);
  return null;
}
