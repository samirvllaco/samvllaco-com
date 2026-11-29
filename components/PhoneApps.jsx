"use client";
import Link from "next/link";
import { useLayoutEffect, useRef, useState } from "react";
import { loadGsap } from "../lib/gsapLoad";
import { reduced, watch } from "../lib/motion";
import { PHONE_APPS } from "../lib/phones";
import { BRANDS } from "../lib/brands";

// Swipe like iOS (owner, 29 Nov 2026: "i want swipe animation on iphones"): arrows and keys glide the phone screens with
// GSAP's power3 curve instead of the browser's linear smooth scroll. Snap is off while GSAP moves the track, so the two
// don't fight, and back on after. Reduced motion jumps straight to the screen.
function slide(t, left, opts = {}) {
  if (reduced()) { t.scrollLeft = left; return Promise.resolve(); }
  return loadGsap().then((g) => new Promise((done) => {
    if (!g) { t.scrollTo({ left, behavior: "smooth" }); done(); return; }
    t.style.scrollSnapType = "none";
    g.to(t, { scrollLeft: left, duration: opts.duration || 0.6, ease: opts.ease || "power3.inOut", overwrite: true,
      onComplete: () => { t.style.scrollSnapType = ""; done(); } });
  }));
}

// One mobile app per card: its screens in a phone you can swipe or step through, then the app icon, name and one line.
function PhoneApp({ slug, title }) {
  const a = PHONE_APPS[slug];
  const track = useRef(null);
  const [i, setI] = useState(0);
  const n = a.screens.length;
  const raf = useRef(0);
  const onScroll = () => {
    if (raf.current) return;
    raf.current = requestAnimationFrame(() => {
      raf.current = 0;
      const t = track.current;
      if (t) setI(Math.round(t.scrollLeft / Math.max(1, t.clientWidth)));
    });
  };
  const go = (d) => {
    const t = track.current;
    if (!t) return;
    const next = (i + d + n) % n;
    slide(t, next * t.clientWidth);
  };
  return (
    <li className="pa">
      <div className="pa-stage" role="group" aria-roledescription="carousel" aria-label={`${a.name} screens`}>
        <span className="pa-tag">{a.tag}</span>
        <span className="pa-dots" aria-hidden="true">{a.screens.map((s, k) => <i key={s.src} className={k === i ? "is-on" : undefined} />)}</span>
        <div className="pa-track" ref={track} onScroll={onScroll} tabIndex={0} aria-label={`${a.name}, screen ${i + 1} of ${n}`}
          onKeyDown={(e) => { if (e.key === "ArrowRight") { e.preventDefault(); go(1); } if (e.key === "ArrowLeft") { e.preventDefault(); go(-1); } }}>
          {a.screens.map((s, k) => (
            <div className="pa-slide" key={s.src}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={s.src} width={s.w} height={s.h} alt={`${a.name} screen ${k + 1}`} loading="lazy" decoding="async" />
            </div>
          ))}
        </div>
        <button type="button" className="pa-arrow pa-prev" onClick={() => go(-1)} aria-label="Previous screen"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M19 12H6m5.5-5.5L6 12l5.5 5.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg></button>
        <button type="button" className="pa-arrow pa-next" onClick={() => go(1)} aria-label="Next screen"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M5 12h13m-5.5-5.5L18 12l-5.5 5.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg></button>
        <span className="pa-count" aria-hidden="true">{i + 1} of {n}</span>
      </div>
      <Link prefetch={false} href={`/work/${slug}/`} className="pa-meta">
        {BRANDS[slug] && BRANDS[slug].logo
          // The product's own logo from its case study (owner, 29 Nov 2026: "don't use the old logo"); the letter tile only when there is none.
          // eslint-disable-next-line @next/next/no-img-element
          ? <img className="pa-ico pa-logo" src={BRANDS[slug].logo} width="48" height="48" alt="" loading="lazy" />
          : <i className="pa-ico" aria-hidden="true" style={{ background: a.icon.bg, color: a.icon.fg }}>{a.icon.t}</i>}
        <span className="pa-txt"><b>{a.name}</b><span>{a.line}</span></span>
        <span className="pa-go">Case study<span aria-hidden="true"> →</span><span className="sr-only">: {title}</span></span>
      </Link>
    </li>
  );
}

// Phones rise in as they reach the screen (owner, 29 Nov 2026: "make phones appear with gsap animation smoothly"): the phone
// lifts 40px and settles from 96% while it fades in, then the app row follows. Each card plays once; cards that come into
// view together step 90ms apart. Reduced motion shows everything at once. Hidden before first paint so nothing flashes.
function useRise(ref) {
  useLayoutEffect(() => {
    const root = ref.current;
    if (!root || reduced()) return undefined;
    const cards = [...root.querySelectorAll(".pa")];
    const parts = (c) => [c.querySelector(".pa-track"), c.querySelector(".pa-meta")].filter(Boolean);
    cards.forEach((c) => parts(c).forEach((el, k) => { el.style.opacity = "0"; el.style.transform = k ? "translateY(12px)" : "translateY(40px) scale(.96)"; }));
    let g = null, alive = true, batch = [], t = 0;
    const show = (c) => {
      const [ph, meta] = parts(c);
      if (!g) { [ph, meta].forEach((el) => { if (el) { el.style.opacity = ""; el.style.transform = ""; } }); return; }
      const d = batch.length * 0.09;
      batch.push(c);
      clearTimeout(t); t = setTimeout(() => { batch = []; }, 60);
      g.to(ph, { opacity: 1, y: 0, scale: 1, duration: 0.9, delay: d, ease: "power3.out", clearProps: "transform,opacity" });
      if (meta) g.to(meta, { opacity: 1, y: 0, duration: 0.6, delay: d + 0.25, ease: "power2.out", clearProps: "transform,opacity" });
      // Once the phone has landed, it swipes to the next screen and back, so people see the screens move and can swipe.
      const tr = ph;
      if (tr && tr.scrollWidth > tr.clientWidth + 4) {
        g.delayedCall(d + 1.1, () => {
          if (tr.scrollLeft > 4 || tr.matches(":hover")) return;
          slide(tr, tr.clientWidth * 0.32, { duration: 0.55, ease: "power2.inOut" }).then(() => slide(tr, 0, { duration: 0.7, ease: "power3.out" }));
        });
      }
    };
    const offs = [];
    loadGsap().then((x) => {
      if (!alive) return;
      g = x;
      if (g) cards.forEach((c) => g.set(parts(c)[0], { y: 40, scale: 0.96 }));
      cards.forEach((c) => { const off = watch(c, (on) => { if (on) { off(); show(c); } }, { threshold: 0.2 }); offs.push(off); });
    });
    return () => { alive = false; clearTimeout(t); offs.forEach((f) => f()); };
  }, [ref]);
}

export default function PhoneApps({ items }) {
  const list = items.filter((w) => PHONE_APPS[w.slug]);
  const ul = useRef(null);
  useRise(ul);
  return <ul className="pa-grid" ref={ul}>{list.map((w) => <PhoneApp key={w.slug} slug={w.slug} title={w.title} />)}</ul>;
}
