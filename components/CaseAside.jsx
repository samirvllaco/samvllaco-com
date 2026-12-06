"use client";
import { useEffect, useRef, useState } from "react";
import HireCard from "./HireCard";
import { loadGsap } from "../lib/gsapLoad";
import { onLive } from "../lib/motion";

// Sticky side column on case studies and articles: a table of contents and (case studies) a card to get in touch.
// The contents list has a 4px rail that fills with the reading, like the How I work steps (owner, 28 Nov 2026: "make the
// line thicker and use the same animation"): GSAP eases the fill, read items brighten, the current one turns white and
// its number blue. Articles leave the hire card out (owner, 28 Nov 2026: "hide contact from single blog").
const split = (label) => { const m = label.match(/^(\d+)\.\s+(.*)$/); return m ? [m[1].padStart(2, "0"), m[2]] : [null, label]; };
export default function CaseAside({ items, hire = true }) {
  const [active, setActive] = useState(items[0]?.id);
  const list = useRef(null);

  // The column always fits the screen and sticks at the top (owner, 4 Dec 2026: "this should be consistent on scroll,
  // On this page title should be visible, responsive, smart"): when the contents are longer than the room left under
  // the header and above the hire card, the list scrolls inside its own panel (title fixed above it, soft fades at the
  // ends) and keeps the section being read in view. Only on screens too short for even 160px of list does the column
  // fall back to sticking by its foot (30 Nov 2026: "don't crop"), so the hire card still comes fully into view.
  const side = useRef(null);
  const box = useRef(null);
  useEffect(() => {
    const el = side.current, sc = box.current, ol = list.current;
    if (!el || !sc || !ol || !("ResizeObserver" in window)) return undefined;
    const fit = () => {
      sc.style.maxHeight = ""; el.classList.remove("is-compact");
      const wide = matchMedia("(min-width: 1100px)").matches;
      const top = parseFloat(getComputedStyle(el).top) || 0;
      let room = window.innerHeight - (wide ? 124 : top) - 24 - (el.offsetHeight - sc.offsetHeight);
      let tall = ol.offsetHeight > room;
      let cramped = room < 160;
      // short screens: the hire card drops to its photo, name and Start a project, so the list keeps its room
      if (tall && room < 280) {
        el.classList.add("is-compact");
        room = window.innerHeight - (wide ? 124 : top) - 24 - (el.offsetHeight - sc.offsetHeight);
        cramped = room < 160;
      }
      el.classList.toggle("is-tall", tall && cramped);
      sc.classList.toggle("is-scroll", tall && !cramped);
      if (tall && !cramped) sc.style.maxHeight = `${Math.floor(room)}px`;
      el.style.setProperty("--aside-h", `${el.offsetHeight}px`);
      edges();
    };
    const edges = () => {
      sc.classList.toggle("at-top", sc.scrollTop < 2);
      sc.classList.toggle("at-end", sc.scrollTop + sc.clientHeight >= sc.scrollHeight - 2);
    };
    const ro = new ResizeObserver(fit); ro.observe(ol); fit();
    addEventListener("resize", fit); sc.addEventListener("scroll", edges, { passive: true });
    return () => { ro.disconnect(); removeEventListener("resize", fit); sc.removeEventListener("scroll", edges); };
  }, []);
  // keep the current section in the middle of the scrolling list (the list only, never the page)
  useEffect(() => {
    const sc = box.current, ol = list.current;
    if (!sc || !ol || !sc.classList.contains("is-scroll")) return;
    const k = items.findIndex((x) => x.id === active), li = ol.children[k];
    if (!li) return;
    const want = Math.max(0, li.offsetTop + li.offsetHeight / 2 - sc.clientHeight / 2);
    if (Math.abs(sc.scrollTop - want) > 4) sc.scrollTo({ top: want, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }, [active, items]);
  useEffect(() => {
    const ol = list.current;
    if (!ol || !items.length) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const v = { p: 0 };
    let q = null, raf = 0, gone = false;
    const paint = () => ol.style.setProperty("--p", v.p.toFixed(4));
    // The rail follows the sections, not the page (owner, 2 Dec 2026: "we are at screens already and table of contents
    // doesn't follow"): it fills to the current item, plus how far you are through that section, measured in the list's
    // own pixels, and the same reading sets the current item, so the two can never disagree.
    const LINE = 140;
    const update = () => {
      raf = 0;
      const els = items.map((it) => document.getElementById(it.id));
      const tops = els.map((el) => (el ? el.getBoundingClientRect().top + window.scrollY : Infinity));
      const y = window.scrollY + LINE, endY = document.documentElement.scrollHeight - window.innerHeight + LINE;
      let i = 0;
      tops.forEach((t, k) => { if (t <= y) i = k; });
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      if (atEnd) i = items.length - 1;
      const from = Math.min(tops[i], y), to = i + 1 < tops.length ? tops[i + 1] : Math.max(endY, from + 1);
      const frac = atEnd ? 1 : Math.min(1, Math.max(0, (y - from) / Math.max(1, to - from)));
      const lis = ol.children, li = lis[i];
      const t = li ? Math.min(1, (li.offsetTop + frac * li.offsetHeight) / Math.max(1, ol.scrollHeight)) : 0;
      setActive(items[i]?.id);
      if (q) q(t); else { v.p = t; paint(); }
    };
    const offLive = still ? () => {} : onLive(() => loadGsap().then((g) => { if (g && !gone) { q = g.quickTo(v, "p", { duration: 0.6, ease: "power3.out", onUpdate: paint }); update(); } }));
    const on = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => { gone = true; offLive(); q?.tween?.kill(); window.removeEventListener("scroll", on); window.removeEventListener("resize", on); cancelAnimationFrame(raf); };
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


  return (
    <aside className="case-aside" ref={side}>
      <nav className="case-toc" aria-label="On this page">
        <p className="case-toc-label">On this page</p>
        <div className="case-toc-box at-top" ref={box}>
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
        </div>
      </nav>
      {hire ? <HireCard /> : null}
    </aside>
  );
}
