"use client";
import { useEffect, useRef, useState } from "react";
import { useOnePop } from "../lib/onePop";

// "See all" for the toolbox: hover (or tap, or keyboard) opens a panel with every tool at once.
export default function ToolAll({ count, quiet = false, children }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useOnePop("tools-all", open, () => setOpen(false));
  // Keep the panel inside the screen and its card wherever the button sits (owner, 2 Dec 2026: "I can't see all tools"):
  // measure it with no nudge, then slide it in by the overflow.
  const fit = () => {
    const pn = ref.current?.querySelector(".tb-all-panel");
    if (!pn) return;
    // the edges it must stay inside: the screen, or a card that clips its sides (the bento cell clips overflow-x)
    let lo = 16, hi = document.documentElement.clientWidth - 16;
    for (let n = ref.current.parentElement; n && n !== document.body; n = n.parentElement) {
      if (getComputedStyle(n).overflowX !== "visible") { const b = n.getBoundingClientRect(); lo = Math.max(lo, b.left + 8); hi = Math.min(hi, b.right - 8); break; }
    }
    // as many 72px columns as fit (6 at most), so a narrow card shows every tool in more rows
    pn.style.setProperty("--tb-cols", String(Math.max(3, Math.min(6, Math.floor((hi - lo - 24) / 80)))));
    // layout box, not the rect: the opening scale would shrink the rect, and translate does not move the layout box
    const left = ref.current.getBoundingClientRect().left + pn.offsetLeft, right = left + pn.offsetWidth;
    const dx = left < lo ? lo - left : right > hi ? hi - right : 0;
    pn.style.translate = dx ? `${Math.round(dx)}px 0` : "none";
    // Open downward when the space above (under the floating header) is too short, so the header never covers the top
    // rows (polish, 4 Dec 2026: Photoshop and Illustrator sat under the header bar).
    const hd = document.querySelector(".site-header .head-row")?.getBoundingClientRect().bottom || 0;
    const room = ref.current.getBoundingClientRect().top - Math.max(hd, 0) - 24;
    ref.current.classList.toggle("is-down", pn.offsetHeight > room);
  };
  useEffect(() => {
    if (!open) return;
    fit();
    const off = (e) => { if (!ref.current?.contains(e.target)) setOpen(false); };
    const key = (e) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("pointerdown", off);
    document.addEventListener("keydown", key);
    return () => { document.removeEventListener("pointerdown", off); document.removeEventListener("keydown", key); };
  }, [open]);
  return (
    <div className={`tb-all${open ? " is-open" : ""}`} ref={ref} onPointerEnter={fit} onFocus={fit}>
      {/* quiet: the bento's header link, like "My story" and "Reviews" (owner /polish, 4 Dec 2026: "remove clutter"). */}
      <button type="button" className={quiet ? "tb-more" : "hero2-btn hero2-btn-light"} aria-expanded={open} aria-controls="tb-all-panel" onClick={() => setOpen((v) => !v)}>
        {quiet ? <>All {count} tools<span aria-hidden="true"> →</span></> : <>See all {count} tools</>}
      </button>
      <div className="tb-all-panel" id="tb-all-panel" role="region" aria-label="All tools">{children}</div>
    </div>
  );
}
