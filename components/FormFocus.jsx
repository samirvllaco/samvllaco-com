"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { finePointer } from "../lib/motion";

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
    const t = setTimeout(() => {
      if (typing() || window.scrollY > 120) return;
      const f = fields()[0];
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
      clearTimeout(t);
      t = setTimeout(() => {
        if (typing()) return;
        const f = fields().find((x) => !had.has(x));
        if (f) f.focus({ preventScroll: true });
      }, 450);
    };
    document.addEventListener("click", before, true);
    document.addEventListener("submit", before, true);
    return () => { clearTimeout(t); document.removeEventListener("click", before, true); document.removeEventListener("submit", before, true); };
  }, []);
  return null;
}
