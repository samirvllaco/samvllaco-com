"use client";
import Link from "next/link";
import Roll from "./Roll";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { openPop } from "../lib/onePop";
import { play } from "../lib/delight";

// Menu sounds follow the header sound switch. Hover is not a gesture, so they wait for the first tap or key press
// (browsers block audio before it), and two within 80ms (a fast sweep across the menus) play once.
let lastSnd = 0;
function menuSound(kind) {
  const now = performance.now();
  if (now - lastSnd < 80 || navigator.userActivation?.hasBeenActive === false) return;
  lastSnd = now; play(kind);
}

// A header item that opens a wide panel on hover, click or keyboard. children(close) renders the panel content.
// Pages that count as "inside" each menu, so its button shows as the current page.
const ROOTS = { "mega-services": ["/services/", "/pricing/"], "mega-tools": ["/tools/", "/slop-score/"], "mega-resources": ["/resources/", "/fix-ai-slop-ui/", "/products/", "/free-audit/"] };

export default function MegaShell({ id, label, href, children }) {
  const here = (usePathname() || "/").replace(/\/?$/, "/");
  const cur = (ROOTS[id] || [href]).some((r) => here.startsWith(r)) ? " is-current" : "";
  const [open, setOpen] = useState(false);
  // shown: the panel is in the page. on: the panel sits in its open state. The panel moves with CSS transitions,
  // so opening and closing quickly reverses from wherever it is instead of jumping back to the start.
  const [shown, setShown] = useState(false);
  const [on, setOn] = useState(false);
  // The panel content is built the first time it opens, then kept, so hidden menus cost nothing on page load.
  const [built, setBuilt] = useState(false);
  const hideT = useRef(null);
  const handoff = useRef(false);
  const wrap = useRef(null);
  const timer = useRef(null);
  const enterT = useRef(null);
  const focusFirst = useRef(false);
  const path = usePathname();
  const wasOpen = useRef(false);
  const navigating = useRef(false);

  useEffect(() => { navigating.current = true; setOpen(false); }, [path]);
  // Build the panel as soon as the pointer reaches the header, so its pictures are in before it opens; a panel built on
  // the first hover showed empty thumbnails (Loom feedback, 4 Dec 2026).
  useEffect(() => {
    const row = wrap.current?.closest(".head-row");
    if (!row || built) return;
    const warm = () => setBuilt(true);
    row.addEventListener("pointerenter", warm, { once: true });
    return () => row.removeEventListener("pointerenter", warm);
  }, [built]);
  useEffect(() => {
    // Sound on open and on a close the visitor made; a swap to the next menu (it plays its own open) and a page change
    // (the link click already ticks) stay silent.
    if (open && !wasOpen.current) menuSound("open");
    else if (!open && wasOpen.current && !handoff.current && !navigating.current) menuSound("shut");
    wasOpen.current = open; navigating.current = false;
    if (open) {
      clearTimeout(hideT.current); handoff.current = false;
      setBuilt(true); setShown(true);
      openPop(id);
      return;
    }
    focusFirst.current = false;
    setOn(false);
    if (handoff.current) { handoff.current = false; clearTimeout(hideT.current); setShown(false); return; }
    clearTimeout(hideT.current);
    hideT.current = setTimeout(() => setShown(false), 220);
  }, [open, id]);
  // Once the panel is in the page, read its layout first so the open transition always starts from the closed state.
  useLayoutEffect(() => {
    if (!open || !shown || on) return;
    const btn = wrap.current?.querySelector(".mega-btn"); const panel = document.getElementById(id);
    if (btn && panel) {
      const b = btn.getBoundingClientRect(); const pr = panel.getBoundingClientRect();
      if (pr.width) panel.style.setProperty("--mx-ox", `${Math.round(b.left + b.width / 2 - pr.left)}px`);
    }
    setOn(true);
  }, [open, shown, on, id]);
  useLayoutEffect(() => {
    if (!open || !shown || !on || !focusFirst.current) return;
    focusFirst.current = false;
    document.getElementById(id)?.querySelector("a[href], button:not([disabled])")?.focus();
  }, [open, shown, on, id]);
  useEffect(() => () => { clearTimeout(hideT.current); clearTimeout(timer.current); clearTimeout(enterT.current); }, []);
  // While a big menu is out, the floating extras (avatar bubble, book widget, buy bar, back to top) step aside.
  useEffect(() => {
    if (!shown) return;
    const root = document.documentElement;
    root.classList.add("mega-open");
    return () => { if (!document.querySelector(".mega.is-on")) root.classList.remove("mega-open"); };
  }, [shown]);
  // Moving from one menu to the next swaps them at once, with no close animation in between.
  useEffect(() => {
    const swap = (e) => { if (e.detail === id) return; clearTimeout(enterT.current); clearTimeout(timer.current); clearTimeout(hideT.current); handoff.current = true; setOpen(false); setOn(false); setShown(false); };
    window.addEventListener("pop:open", swap);
    return () => window.removeEventListener("pop:open", swap);
  }, [id]);
  useEffect(() => {
    if (!open) return;
    function onKey(e) {
      if (e.key === "Escape") { setOpen(false); wrap.current?.querySelector(".mega-btn")?.focus(); }
    }
    function onDown(e) { if (wrap.current && !wrap.current.contains(e.target)) setOpen(false); }
    window.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => { window.removeEventListener("keydown", onKey); document.removeEventListener("pointerdown", onDown); };
  }, [open]);

  const hoverable = () => window.matchMedia && window.matchMedia("(hover: hover) and (min-width: 1261px)").matches;
  function enter() {
    if (!hoverable()) return;
    clearTimeout(timer.current); clearTimeout(enterT.current);
    if (open) return;
    enterT.current = setTimeout(() => { if (wrap.current?.matches(":hover")) setOpen(true); }, 120);
  }
  function leave() {
    clearTimeout(enterT.current);
    if (hoverable()) {
      clearTimeout(timer.current);
      timer.current = setTimeout(() => {
        if (wrap.current?.matches(":hover")) return;
        if (document.getElementById(id)?.contains(document.activeElement) && document.activeElement?.matches(":focus-visible")) return;
        setOpen(false);
      }, 280);
    }
  }
  function handleKey(e) {
    if (e.key !== "ArrowDown") return;
    clearTimeout(enterT.current);
    e.preventDefault();
    clearTimeout(timer.current);
    if (open && shown && on) document.getElementById(id)?.querySelector("a[href], button:not([disabled])")?.focus();
    else { focusFirst.current = true; setOpen(true); }
  }
  const close = () => setOpen(false);

  return (
    <span className="mega-wrap" ref={wrap} onMouseEnter={enter} onMouseLeave={leave} onBlur={(e) => { if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) { clearTimeout(timer.current); setOpen(false); } }}>
      {href ? (
        // A real link to the section page; hover (or ArrowDown on the keyboard) opens the panel.
        <Link prefetch={false} href={href} className={`mega-btn${open ? " is-open" : ""}${cur}`} aria-expanded={open} aria-controls={built ? id : undefined} aria-current={here === href ? "page" : cur ? "true" : undefined}
          onKeyDown={handleKey}
          onClick={(e) => { if (!hoverable() && !open) { e.preventDefault(); setOpen(true); } else setOpen(false); }}>
          <Roll>{label}</Roll>
          {/* Only items that open a panel carry a chevron (owner, 29 Nov 2026: "no dropdown no chevron"). */}
          <svg className="mega-chev" viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 9l6 6 6-6" /></svg>
        </Link>
      ) : (
        <button type="button" className={`mega-btn${open ? " is-open" : ""}${cur}`} aria-expanded={open} aria-controls={built ? id : undefined} onKeyDown={handleKey} onClick={() => setOpen((v) => !v)}>
          {label}
          <svg className="mega-chev" viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 9l6 6 6-6" /></svg>
        </button>
      )}
      {built ? (
        <div id={id} className={`mega mx${on ? " is-on" : ""}`} hidden={!shown} inert={!open || !shown || !on} aria-hidden={!open || !shown || !on}>
          {children(close)}
        </div>
      ) : null}
    </span>
  );
}
