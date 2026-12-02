"use client";
import { useEffect } from "react";

// Smart FAQ (owner, 2 Dec 2026: "if a user clicks the last FAQ, scroll automatically to fit and open the answer"): when a
// question opens and its answer runs past the foot of the screen, the page glides just far enough to show the whole
// answer, clear of the AI key, never pushing the question under the header. Waits for the 250ms open; skipped for
// reduced motion (the page jumps instead) and when the answer already fits.
export default function FaqFit() {
  useEffect(() => {
    let t = 0;
    const onToggle = (e) => {
      const d = e.target;
      if (!(d instanceof HTMLDetailsElement) || !d.open || !d.closest(".faq-list")) return;
      clearTimeout(t);
      t = setTimeout(() => {
        const r = d.getBoundingClientRect();
        const head = document.querySelector(".site-header .head-row");
        const top = Math.max(96, head ? head.getBoundingClientRect().bottom + 16 : 96);
        const foot = window.innerHeight - 88; // room for the AI key at the bottom
        if (r.bottom <= foot) return;
        const by = Math.min(r.bottom - foot, r.top - top);
        if (by <= 0) return;
        const y = window.scrollY + by;
        const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (window.__smooth && window.__smooth.scrollTo) window.__smooth.scrollTo(y, still ? { immediate: true } : { duration: 0.6, easing: (x) => 1 - Math.pow(1 - x, 3) });
        else window.scrollTo({ top: y, behavior: still ? "auto" : "smooth" });
      }, 260);
    };
    document.addEventListener("toggle", onToggle, true);
    return () => { clearTimeout(t); document.removeEventListener("toggle", onToggle, true); };
  }, []);
  return null;
}
