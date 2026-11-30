"use client";
import { useEffect, useRef, useState } from "react";
import HireCard from "./HireCard";
import { loadGsap } from "../lib/gsapLoad";

// Sticky side column on case studies and articles: a table of contents and (case studies) a card to get in touch.
// The contents list has a 4px rail that fills with the reading, like the How I work steps (owner, 28 Nov 2026: "make the
// line thicker and use the same animation"): GSAP eases the fill, read items brighten, the current one turns white and
// its number blue. Articles leave the hire card out (owner, 28 Nov 2026: "hide contact from single blog").
const split = (label) => { const m = label.match(/^(\d+)\.\s+(.*)$/); return m ? [m[1].padStart(2, "0"), m[2]] : [null, label]; };
export default function CaseAside({ items, hire = true }) {
  const [active, setActive] = useState(items[0]?.id);
  const list = useRef(null);

  // Never cropped (owner, 30 Nov 2026: "don't crop"): when the column is taller than the screen it sticks by its foot,
  // 24px above the bottom, so the hire card and its buttons always come fully into view; short columns stick at the top.
  const side = useRef(null);
  useEffect(() => {
    const el = side.current;
    if (!el || !("ResizeObserver" in window)) return undefined;
    const set = () => el.style.setProperty("--aside-h", `${el.offsetHeight}px`);
    const ro = new ResizeObserver(set); ro.observe(el); set();
    return () => ro.disconnect();
  }, []);
  useEffect(() => {
    const ol = list.current;
    if (!ol || window.matchMedia("(prefers-reduced-motion: reduce)").matches) { ol?.style.setProperty("--p", "1"); return; }
    const v = { p: 0 };
    let q = null, raf = 0;
    const paint = () => ol.style.setProperty("--p", v.p.toFixed(4));
    const update = () => {
      raf = 0;
      const first = document.getElementById(items[0]?.id);
      const top = first ? first.getBoundingClientRect().top + window.scrollY : 0;
      const end = document.documentElement.scrollHeight - window.innerHeight;
      const t = Math.min(1, Math.max(0, (window.scrollY - top + 140) / Math.max(1, end - top + 140)));
      if (q) q(t); else { v.p = t; paint(); }
    };
    loadGsap().then((g) => { if (g) { q = g.quickTo(v, "p", { duration: 0.6, ease: "power3.out", onUpdate: paint }); update(); } });
    const on = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => { window.removeEventListener("scroll", on); window.removeEventListener("resize", on); cancelAnimationFrame(raf); };
  }, [items]);

  // A contents link lands on its own heading and stays there (senior designer's Loom, 30 Nov 2026: "I click red flags
  // and it passes red flags"): the browser's own jump and the smooth scroller could both move the page, so the click is
  // taken over: one glide to the heading, 104px under the top (clear of the header), and one check when it settles in
  // case pictures above loaded on the way and moved it.
  const jump = (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const id = decodeURIComponent(a.getAttribute("href").slice(1)), el = document.getElementById(id);
    if (!el) return;
    e.preventDefault();
    const y = () => Math.max(0, el.getBoundingClientRect().top + window.scrollY - 104);
    const fix = () => { if (Math.abs(el.getBoundingClientRect().top - 104) > 4) { if (window.__smooth) window.__smooth.scrollTo(y(), { immediate: true, force: true }); else window.scrollTo(0, y()); } };
    const smooth = window.__smooth;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (smooth && !still) smooth.scrollTo(y(), { duration: 0.9, force: true, onComplete: () => setTimeout(fix, 60) });
    else { window.scrollTo({ top: y(), behavior: still ? "auto" : "smooth" }); setTimeout(fix, 900); }
    history.replaceState(null, "", `#${id}`);
    setActive(id);
  };

  useEffect(() => {
    function onScroll() {
      let cur = items[0]?.id;
      for (const it of items) {
        const el = document.getElementById(it.id);
        if (el && el.getBoundingClientRect().top <= 140) cur = it.id;
      }
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) cur = items[items.length - 1].id;
      setActive(cur);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [items]);

  return (
    <aside className="case-aside" ref={side}>
      <nav className="case-toc" aria-label="On this page">
        <p className="case-toc-label">On this page</p>
        <ol ref={list} onClick={jump}>
          {items.map((it, i) => {
            const [n, t] = split(it.label);
            const at = items.findIndex((x) => x.id === active);
            return (
              <li key={it.id} className={i < at ? "is-read" : undefined}>
                <a href={`#${it.id}`} aria-current={active === it.id ? "true" : undefined}>{n ? <span className="toc-n">{n}</span> : null}<span className="toc-t">{t}</span></a>
              </li>
            );
          })}
        </ol>
      </nav>
      {hire ? <HireCard /> : null}
    </aside>
  );
}
