"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";

// Zoom into project screens (owner, 29 Nov 2026: "offer ability to zoom in projects images"). On a case study, a click or
// Enter on a screen opens it at full size over a dark veil; it grows out of the screen you clicked (FLIP, 250ms ease-out)
// and shrinks back into it on close (Esc, a click anywhere, or the close button). Wide screens fit the window; a long
// page opens at full width and scrolls inside the view. Reduced motion opens and closes without the move.
const SEL = ".case-shots .case-shot img, .case-shots .case-shot .hv, .case-shots .case-tall";
const EASE = "cubic-bezier(.23, 1, .32, 1)";

export default function ShotZoom() {
  const path = usePathname();
  useEffect(() => {
    if (!document.querySelector(".case-shots, .work-panel, .ab-work")) return undefined;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const targets = () => [...document.querySelectorAll(SEL)].filter((el) => !el.closest(".hv") || el.matches(".hv"));
    const mark = () => targets().forEach((el) => {
      if (el.dataset.zoom) return;
      el.dataset.zoom = "1"; el.setAttribute("role", "button"); el.tabIndex = 0;
      el.setAttribute("aria-label", `Zoom in: ${(el.querySelector("img") || el).getAttribute("alt") || "screen"}`);
    });
    mark();
    let dlg = null, from = null;
    const close = () => {
      if (!dlg) return;
      const img = dlg.querySelector("img"), d = dlg;
      dlg = null;
      const done = () => { d.close(); d.remove(); if (from) from.focus({ preventScroll: true }); };
      if (still || !from) { done(); return; }
      const a = from.getBoundingClientRect(), b = img.getBoundingClientRect();
      img.animate([{ transform: "none" }, { transform: `translate(${a.left - b.left}px, ${a.top - b.top}px) scale(${a.width / b.width})` }], { duration: 220, easing: EASE, fill: "forwards" });
      d.animate([{ backgroundColor: "rgba(0,0,0,.88)" }, { backgroundColor: "rgba(0,0,0,0)" }], { duration: 220, easing: EASE, fill: "forwards" }).onfinish = done;
    };
    const open = (el) => {
      const src = (el.querySelector("img") || el).currentSrc || (el.querySelector("img") || el).src;
      if (!src) return;
      from = el;
      dlg = document.createElement("dialog");
      dlg.className = "sz";
      dlg.setAttribute("aria-label", "Zoomed screen");
      dlg.innerHTML = `<button type="button" class="sz-x" aria-label="Close">×</button><div class="sz-scroll"><img alt=""></div>`;
      const img = dlg.querySelector("img");
      img.alt = (el.querySelector("img") || el).getAttribute("alt") || "";
      img.src = src;
      document.body.append(dlg);
      dlg.showModal();
      dlg.addEventListener("click", close);
      dlg.addEventListener("cancel", (e) => { e.preventDefault(); close(); });
      if (still) return;
      const go = () => {
        const a = el.getBoundingClientRect(), b = img.getBoundingClientRect();
        if (!b.width) return;
        img.animate([{ transform: `translate(${a.left - b.left}px, ${a.top - b.top}px) scale(${a.width / b.width})` }, { transform: "none" }], { duration: 250, easing: EASE });
        dlg.animate([{ backgroundColor: "rgba(0,0,0,0)" }, { backgroundColor: "rgba(0,0,0,.88)" }], { duration: 250, easing: EASE });
      };
      if (img.complete) go(); else img.addEventListener("load", go, { once: true });
    };
    const onClick = (e) => { const el = e.target.closest && e.target.closest("[data-zoom]"); if (el) { e.preventDefault(); open(el); } };
    const onKey = (e) => { if ((e.key === "Enter" || e.key === " ") && e.target.dataset && e.target.dataset.zoom) { e.preventDefault(); open(e.target); } };
    document.addEventListener("click", onClick);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("click", onClick); document.removeEventListener("keydown", onKey); close(); };
  }, [path]);
  return null;
}
