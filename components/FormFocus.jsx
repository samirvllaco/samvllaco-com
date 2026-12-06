"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { finePointer, reduced } from "../lib/motion";

// Ready to type (owner, 29 Nov 2026: "when you click on any tool or any form, always focus the first field so the
// user can type immediately"). 1) A page that opens with a form on its first screen (the free audit, the Slop Score,
// each free tool) puts the caret in its first field, on desktop (on phones a keyboard popping up on load would cover
// the page). 2) Anywhere, when a click or a submit brings new fields into view (Send message on /book/, the next
// Slop Score step), the first of them gets the caret. Never scrolls the page, never takes focus from a field the
// visitor is already in, never touches the header, footer, chat or dialogs.
const FIELD = 'input:not([type]), input[type="text"], input[type="email"], input[type="url"], input[type="search"], input[type="tel"], input[type="number"], textarea';

const usable = (el) => {
  if (el.disabled || el.readOnly || el.tabIndex < 0 || el.closest("[inert], [aria-hidden='true'], .site-header, .site-footer, dialog, [role='dialog'], .ask")) return false;
  const r = el.getBoundingClientRect();
  if (r.width < 8 || r.height < 8 || r.bottom < 0 || r.top > window.innerHeight * 0.9) return false;
  const cs = getComputedStyle(el);
  return cs.visibility !== "hidden" && cs.display !== "none" && Number(cs.opacity) > 0.05;
};
const fields = () => [...document.querySelectorAll(`main ${FIELD.split(", ").join(", main ")}`)].filter(usable);
const typing = () => { const a = document.activeElement; return !!(a && a.matches && a.matches(`${FIELD}, select, [contenteditable='true']`)); };

export default function FormFocus() {
  const path = usePathname();

  // 1) On load and on every new page.
  useEffect(() => {
    if (!finePointer() || location.hash) return undefined;
    // Only contact and message forms take the caret on load (owner, Loom 1 Dec 2026: "we should not focus immediately
    // ... on insights or other parts, only on contact and messaging"); search fields and tools wait for a click.
    if (!/^\/(free-audit|book)\/?$/.test(path || "")) return undefined;
    const initial = document.activeElement;
    const t = setTimeout(() => {
      if (document.activeElement !== initial || (initial !== document.body && initial !== document.documentElement) || typing() || window.scrollY > 120) return;
      const f = fields().filter((el) => el.type !== "search" && !el.closest("[role='search'], .ig-search, .dir-search"))[0];
      if (f) f.focus({ preventScroll: true });
    }, 350);
    return () => clearTimeout(t);
  }, [path]);

  // 2) After a click or a submit that brings new fields in.
  useEffect(() => {
    let t = 0;
    const before = (e) => {
      if (e.target.closest && e.target.closest(".site-header, .site-footer, dialog, [role='dialog'], .ask")) return;
      const had = new Set(fields());
      const initial = document.activeElement;
      clearTimeout(t);
      t = setTimeout(() => {
        if (typing() || (document.activeElement !== initial && document.activeElement !== document.body)) return;
        const f = fields().find((x) => !had.has(x));
        if (f) f.focus({ preventScroll: true });
      }, 450);
    };
    document.addEventListener("click", before, true);
    document.addEventListener("submit", before, true);
    return () => { clearTimeout(t); document.removeEventListener("click", before, true); document.removeEventListener("submit", before, true); };
  }, [path]);
  // 3) The keyboard never covers the field (owner, 1 Dec 2026). On touch screens, once the keyboard is up, the
  // focused field (with its label and button) moves into the middle of what is left of the screen: below the sticky
  // header and clear of the keyboard and its suggestion bar. Fields in fixed panels (the chat) handle themselves.
  useEffect(() => {
    if (finePointer()) return undefined;
    const vv = window.visualViewport;
    let t = 0;
    const fit = () => {
      const a = document.activeElement;
      if (!a || !a.matches || !a.matches(`${FIELD}, select`) || a.closest(".ask, dialog, [role='dialog']")) return;
      for (let n = a; n && n !== document.body; n = n.parentElement) if (getComputedStyle(n).position === "fixed") return;
      const box = (a.closest("form, label, .field") || a).getBoundingClientRect();
      const r = box.height > (vv ? vv.height : innerHeight) * 0.5 ? a.getBoundingClientRect() : box;
      const head = document.querySelector(".site-header");
      const top = Math.max(vv ? vv.offsetTop : 0, head ? head.getBoundingClientRect().bottom : 0) + 16;
      const bottom = (vv ? vv.offsetTop + vv.height : innerHeight) - 72; // 72: room for the iOS suggestion bar
      if (r.top >= top && r.bottom <= bottom) return;
      const want = top + Math.max(0, (bottom - top - r.height) / 2);
      window.scrollBy({ top: r.top - want, behavior: reduced() ? "instant" : "smooth" });
    };
    const soon = () => { clearTimeout(t); t = setTimeout(fit, 320); };
    const onFocus = (e) => { if (e.target.matches && e.target.matches(`${FIELD}, select`)) soon(); };
    document.addEventListener("focusin", onFocus);
    vv && vv.addEventListener("resize", soon);
    return () => { clearTimeout(t); document.removeEventListener("focusin", onFocus); vv && vv.removeEventListener("resize", soon); };
  }, []);
  return null;
}
