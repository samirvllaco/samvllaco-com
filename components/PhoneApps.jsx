"use client";
import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { loadGsap } from "../lib/gsapLoad";
import { reduced, watch } from "../lib/motion";
import { PHONE_APPS, PHONE_ART } from "../lib/phones";
import { BRANDS } from "../lib/brands";
import PhoneLive from "./PhoneLive";

// Swipe like iOS (owner, 29 Nov 2026: "i want swipe animation on iphones"): arrows and keys glide the phone screens with
// GSAP's power3 curve instead of the browser's linear smooth scroll. Snap is off while GSAP moves the track, so the two
// don't fight, and back on after. Reduced motion jumps straight to the screen.
const stopped = { all: false };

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
function PhoneApp({ slug, title, a, desk }) {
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
  // Autoplay (owner, 29 Nov 2026: "do autoplay swap"): while at least half the card is on screen, the screens glide to
  // the next one every 3.5s and wrap at the end; the active dot fills as a timer. Hover, focus or a finger on the card
  // holds it; leaving resumes. Hidden tabs and reduced motion never autoplay.
  const stage = useRef(null);
  const [auto, setAuto] = useState(false);
  useEffect(() => {
    const el = stage.current, t = track.current;
    if (!el || !t || n < 2 || reduced()) return undefined;
    let vis = false, hold = false, timer = 0, lead = 0, alive = true;
    const run = () => {
      clearTimeout(timer); clearTimeout(lead);
      const on = vis && !hold && !document.hidden && !stopped.all;
      setAuto(on);
      if (!on) return;
      timer = setTimeout(() => {
        // The touch lands first and the screens follow it (PhoneLive plays the press on this event), so the gesture
        // reads as the cause of the change rather than something happening beside it.
        el.dispatchEvent(new CustomEvent("pa-move", { detail: { dir: 1 } }));
        lead = setTimeout(() => {
          const cur = Math.round(t.scrollLeft / Math.max(1, t.clientWidth));
          slide(t, ((cur + 1) % n) * t.clientWidth, { duration: 0.7 }).then(() => { if (alive) run(); });
        }, 260);
      }, 3500);
    };
    const holdOn = () => { hold = true; run(); };
    const holdOff = () => { hold = false; run(); };
    // Once someone slides or clicks any card, autoplay stops on every card for the rest of the visit (owner, 30 Nov
    // 2026: "stop all autoplay when people slide or interact"). Hover only pauses; a vertical wheel over a card is page
    // scrolling and doesn't count.
    const quit = () => { if (!stopped.all) { stopped.all = true; window.dispatchEvent(new Event("pa-stop")); } };
    const onWheel = (e) => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) quit(); };
    el.addEventListener("pointerdown", quit); el.addEventListener("touchstart", quit, { passive: true });
    el.addEventListener("keydown", quit); el.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("pa-stop", run);
    const off = watch(el, (v) => { vis = v; run(); }, { threshold: 0.5 });
    el.addEventListener("pointerenter", holdOn); el.addEventListener("pointerleave", holdOff);
    el.addEventListener("focusin", holdOn); el.addEventListener("focusout", holdOff);
    el.addEventListener("touchstart", holdOn, { passive: true }); el.addEventListener("touchend", holdOff);
    document.addEventListener("visibilitychange", run);
    return () => {
      alive = false; clearTimeout(timer); clearTimeout(lead); off();
      el.removeEventListener("pointerdown", quit); el.removeEventListener("touchstart", quit);
      el.removeEventListener("keydown", quit); el.removeEventListener("wheel", onWheel); window.removeEventListener("pa-stop", run);
      el.removeEventListener("pointerenter", holdOn); el.removeEventListener("pointerleave", holdOff);
      el.removeEventListener("focusin", holdOn); el.removeEventListener("focusout", holdOff);
      el.removeEventListener("touchstart", holdOn); el.removeEventListener("touchend", holdOff);
      document.removeEventListener("visibilitychange", run);
    };
  }, [n]);
  const go = (d) => {
    const t = track.current;
    if (!t) return;
    const next = (i + d + n) % n;
    if (stage.current) stage.current.dispatchEvent(new CustomEvent("pa-move", { detail: { dir: d } }));
    slide(t, next * t.clientWidth);
  };
  return (
    <li className="pa">
      <div ref={stage} className={`pa-stage${auto ? " is-auto" : ""}`} role="group" aria-roledescription="carousel" aria-label={`${a.name} screens`}>
        {desk ? null : <PhoneLive stage={stage} art={PHONE_ART[slug] || []} />}
        <span className="pa-tag">{a.tag}</span>
        <span className="pa-dots" aria-hidden="true">{a.screens.map((s, k) => <i key={k === i ? `${s.src}-on` : s.src} className={k === i ? "is-on" : undefined} />)}</span>
        <div className="pa-track" ref={track} onScroll={onScroll} tabIndex={0} aria-label={`${a.name}, screen ${i + 1} of ${n}`}
          onKeyDown={(e) => { if (e.key === "ArrowRight") { e.preventDefault(); go(1); } if (e.key === "ArrowLeft") { e.preventDefault(); go(-1); } }}>
          {a.screens.map((s, k) => (
            <div className="pa-slide" key={s.src}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {desk
                // Desktop screens zoom on click (ShotZoom); the case study opens only from the row under the card.
                ? <img src={s.src} width={s.w} height={s.h} alt={s.alt || `${a.name} screen ${k + 1}`} loading={k ? "lazy" : undefined} decoding="async" data-zoom="1" role="button" tabIndex={0} aria-label={`Zoom in: ${s.alt || `${a.name} screen ${k + 1}`}`} />
                : <img src={s.src} width={s.w} height={s.h} alt={`${a.name} screen ${k + 1}`} loading="lazy" decoding="async" />}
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
          ? <img className="pa-ico pa-logo" src={BRANDS[slug].logo} width="40" height="40" alt="" loading="lazy" />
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

// Desktop projects as the same swipe card (owner, 29 Nov 2026: "make desktop portfolio also swipable like mobile", only
// under the Desktop filter so the All grid keeps its hover animation). Screens are the case study's own 4:3 slides; the
// logo slide and long full-page shots are left out.
function deskApp(w) {
  const rest = (w.moreScreens || w.screens || []).filter((s) => s.h * 4 === s.w * 3);
  const first = { src: w.big, w: w.w, h: w.h, alt: w.alt };
  const b = BRANDS[w.slug];
  return { name: (b && b.name) || w.title, line: w.sub, tag: w.tags[0], icon: { bg: "var(--gray-750)", fg: "var(--gray-50)", t: ((b && b.name) || w.title)[0] }, screens: [first, ...rest].filter((s, k, all) => all.findIndex((x) => x.src.split("?")[0] === s.src.split("?")[0]) === k) };
}

export default function PhoneApps({ items, desk = false }) {
  const list = desk ? items : items.filter((w) => PHONE_APPS[w.slug]);
  const ul = useRef(null);
  useRise(ul);
  return <ul className={`pa-grid${desk ? " is-desk" : ""}`} ref={ul}>{list.map((w) => <PhoneApp key={w.slug} slug={w.slug} title={w.title} desk={desk} a={desk ? deskApp(w) : PHONE_APPS[w.slug]} />)}</ul>;
}
