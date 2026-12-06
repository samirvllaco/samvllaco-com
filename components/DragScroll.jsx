"use client";
import { useEffect } from "react";
import { revealHorizontal } from "../lib/motion";

// Mouse drag and wheel swipe for horizontal chip rows (owner, 30 Nov 2026: "make this swipable", the Ask Sam's AI
// suggestion chips). Touch already swipes natively; with a mouse you can now drag the row (the row's own
// onWheel already turns a vertical wheel sideways). A drag of more than 5px cancels the click so a chip isn't pressed by accident.
// Any other sideways row opts in with data-drag (DESIGN.md › Interaction; checked by ds-lint drag-row).
const SEL = ".ask-chips, [data-drag]";

export default function DragScroll() {
  useEffect(() => {
    let row = null, x0 = 0, s0 = 0, moved = false;
    const down = (e) => {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      const r = e.target.closest && e.target.closest(SEL);
      if (!r || r.scrollWidth <= r.clientWidth) return;
      row = r; x0 = e.clientX; s0 = r.scrollLeft; moved = false;
    };
    const move = (e) => {
      if (!row) return;
      const dx = e.clientX - x0;
      if (!moved && Math.abs(dx) > 5) { moved = true; row.classList.add("is-drag"); }
      if (moved) row.scrollLeft = s0 - dx;
    };
    const up = () => { if (row) row.classList.remove("is-drag"); row = null; };
    // Links and images in a draggable row would start the browser's own drag; the row drags instead.
    const nodrag = (e) => { if (e.target.closest && e.target.closest(SEL)) e.preventDefault(); };
    const REVEAL = SEL + ", [data-reveal-row]";
    const reveal = (item, smooth) => {
      const r = item?.closest(REVEAL);
      if (r && !r.hasAttribute("data-reveal-own") && !item.matches(":disabled,[aria-disabled=true]")) revealHorizontal(r, item, smooth);
    };
    // Pointer focus precedes click: moving the row at that moment can move the
    // target away from the pointer. Keyboard focus still reveals immediately.
    const focus = e => {
      const item = e.target.closest?.("button, a[href], [role=tab], [role=radio]");
      if (item?.matches(":focus-visible")) reveal(item, false);
    };
    const click = (e) => {
      if (moved && e.detail !== 0 && e.target.closest?.(SEL)) { e.preventDefault(); e.stopPropagation(); moved = false; return; }
      const item = e.target.closest?.("button,[role=tab],[role=radio]");
      // The component keeps ownership of activation. Read the final geometry after
      // its own click handler has run; never delay navigation or submit twice.
      if (item) requestAnimationFrame(() => { if (item.isConnected) reveal(item, true); });
    };
    document.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    document.addEventListener("focusin", focus);
    document.addEventListener("click", click, true);
    document.addEventListener("dragstart", nodrag);
    return () => { document.removeEventListener("pointerdown", down); window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up); window.removeEventListener("pointercancel", up); document.removeEventListener("focusin", focus); document.removeEventListener("click", click, true); document.removeEventListener("dragstart", nodrag); };
  }, []);
  return null;
}
