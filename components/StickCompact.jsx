"use client";
import { useEffect } from "react";

// Sticky search bars go compact once stuck (owner, 4 Dec 2026: "on scroll make it compact so it doesn't occupy space,
// same for all pages that have a following fixed panel"): the Insights and Resources bars (.ig2-bar) get .is-stuck when
// they reach their sticky top, and CSS trims their padding and control heights while a matching margin keeps the
// content below in place (no layout shift). Read on scroll inside one requestAnimationFrame.
export default function StickCompact() {
  useEffect(() => {
    let raf = 0;
    const check = () => {
      raf = 0;
      document.querySelectorAll(".ig2-bar").forEach((b) => {
        const top = parseFloat(getComputedStyle(b).top) || 0;
        b.classList.toggle("is-stuck", window.scrollY > 0 && b.getBoundingClientRect().top <= top + 1);
      });
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(check); };
    addEventListener("scroll", on, { passive: true }); addEventListener("resize", on);
    on();
    return () => { removeEventListener("scroll", on); removeEventListener("resize", on); cancelAnimationFrame(raf); };
  }, []);
  return null;
}
