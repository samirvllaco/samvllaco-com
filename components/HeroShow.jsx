"use client";
import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { useLive } from "../lib/motion";

// Hero work window (owner, 27 Nov 2026: "dont copy them, come up with our own better version").
// Sam's desk, not a video player: the work on a dotted canvas (no frame label and no tab bar, owner 27 Nov 2026:
// "keep it clean", "remove this tab part"), and a status bar with the project's tags and a link to the case study.
// A bar along the frame's foot fills while a project plays, then the next one opens;
// a small spinner shows while a clip is still loading.
// First frame is a still image; videos load and the projects advance only after the first interaction (html.is-live),
// everything pauses off screen, and with reduced motion it stays on the first project.
// The page passes only the fields this needs, so lib/work.js stays out of the bundle.
// Clay stage (owner, 9 Dec 2026: "make portfolio hero like this show mobile and desktop mockups simple white or clay,
// animated and grid line behind animations", after a wallet-credentials hero video): the reel plays on a clay desktop,
// my mobile banking screens play on a clay phone beside it, and a dashed grid with two ring nodes and one wire sits
// behind both. The phone screens are cut from the banking case study (public/hero-phone-*.webp), so the reel above
// leaves that project out. Nothing here hides the first slide, so the LCP image paints at once.
const PHONE = [
  { src: "/hero-phone-home.webp", alt: "" },
  { src: "/hero-phone-spend.webp", alt: "" },
  { src: "/hero-phone-send.webp", alt: "" },
];
// The board is 640 by 580 (the stage's own ratio). Lines sit 160 apart so a cell reads as a room, not a texture,
// and a soft blurred ellipse in a mask fades them toward the edges (no gradient). Each line fades in on its own delay,
// counted outward from the middle, so the grid opens like a ripple. Two wires follow the lines, each with a ring at
// its ends, a light that runs along it and a ping where it lands.
const GRID_X = [80, 240, 400, 560];
const GRID_Y = [50, 210, 370, 530];
const WIRES = [{ d: "M80 530H400", n: [[80, 530], [400, 530]], t: 0 }, { d: "M560 50V210", n: [[560, 50]], t: 1 }];
const ring = (v, c) => Math.round(Math.abs(v - c) / 160);

function HeroGrid({ id }) {
  return (
    <svg className="hs-grid" viewBox="0 0 640 580" aria-hidden="true" focusable="false">
      <defs>
        <filter id={`${id}b`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="64" /></filter>
        <mask id={`${id}m`} maskUnits="userSpaceOnUse" x="0" y="0" width="640" height="580">
          <rect width="640" height="580" className="hs-m0" />
          <ellipse cx="320" cy="290" rx="470" ry="430" className="hs-m1" filter={`url(#${id}b)`} />
        </mask>
      </defs>
      <g mask={`url(#${id}m)`}>
        <g className="hs-gl">
          {GRID_X.map(x => <line key={`x${x}`} style={{ "--i": ring(x, 320) }} x1={x} y1="0" x2={x} y2="580" />)}
          {GRID_Y.map(y => <line key={`y${y}`} style={{ "--i": ring(y, 290) }} x1="0" y1={y} x2="640" y2={y} />)}
        </g>
        <g className="hs-cells"><rect x="80" y="370" width="160" height="160" /><rect x="400" y="50" width="160" height="160" /></g>
        {WIRES.map(w => (
          <g key={w.d} style={{ "--t": w.t }}>
            <path className="hs-wire" d={w.d} />
            <path className="hs-flow" d={w.d} pathLength="1000" />
            {w.n.map(([x, y]) => <circle key={`${x}${y}`} className="hs-node" cx={x} cy={y} r="12" />)}
            <circle className="hs-ping" cx={w.n[w.n.length - 1][0]} cy={w.n[w.n.length - 1][1]} r="12" />
          </g>
        ))}
      </g>
    </svg>
  );
}

export default function HeroShow({ items: LIST }) {
  const [i, setI] = useState(0);
  const live = useLive();
  const [seen, setSeen] = useState(true);
  const [visible, setVisible] = useState(true);
  const [wait, setWait] = useState(false);
  const [paused, setPaused] = useState(false);
  const [focused, setFocused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const root = useRef(null);
  const gid = useId().replace(/:/g, "");
  const swipe = useRef(null);



  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting));
    if (root.current) io.observe(root.current);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const sync = () => setVisible(!document.hidden);
    sync();
    document.addEventListener("visibilitychange", sync);
    return () => document.removeEventListener("visibilitychange", sync);
  }, []);

  useEffect(() => {
    if (!live) return;
    if (paused || focused || hovered || !seen || !visible) setWait(false);
    root.current?.querySelectorAll("video").forEach((v) => {
      if (Number(v.dataset.index) === i && seen && visible && !paused && !focused && !hovered) {
        if (!v.dataset.src) { setWait(false); return; } // a still project: no clip, no spinner
        if (!v.getAttribute("src") && v.dataset.src) v.setAttribute("src", v.dataset.src); // a project with no video never asks for "/undefined" (break-ui, 30 Nov 2026)
        // Spinner until the clip actually plays; a cached clip starts at once and never shows it.
        if (v.readyState < 3) setWait(true);
        v.onplaying = () => { v.classList.add("is-playing"); setWait(false); };
        v.onwaiting = () => setWait(true);
        v.onerror = () => { v.classList.remove("is-playing"); setWait(false); };
        v.play().catch(() => { v.classList.remove("is-playing"); setWait(false); });
      } else { v.pause(); v.onplaying = v.onwaiting = v.onerror = null; }
    });
  }, [i, live, seen, visible, paused, focused, hovered]);

  const w = LIST[i];
  // Remember a completed progress cycle even if focus or visibility changes on its last frame.
  // An animationend event only fires once; dropping it would leave the preview frozen until manual navigation.
  const [cycleComplete, setCycleComplete] = useState(false);
  const rotating = live && seen && visible && !paused && !focused && !hovered;
  useEffect(() => {
    if (!cycleComplete || !rotating) return;
    setCycleComplete(false);
    setI(v => (v + 1) % LIST.length);
  }, [cycleComplete, rotating, LIST.length]);
  // The phone is on the reel's screen: every project change (auto, arrows or a swipe) turns it too.
  const pi = i % PHONE.length;
  const next = () => setCycleComplete(true);
  const move = delta => { setCycleComplete(false); setPaused(true); setWait(false); setI(v => (v + delta + LIST.length) % LIST.length); };
  // Swipe on the stage (touch or pen): left for next, right for previous. The page still scrolls up and down (touch-action pan-y),
  // and a swipe never opens the case study link under the finger.
  const down = e => { if (e.pointerType !== "mouse") swipe.current = { x: e.clientX, y: e.clientY, hit: false }; };
  const up = e => {
    const s0 = swipe.current; swipe.current = null;
    if (!s0) return;
    const dx = e.clientX - s0.x, dy = e.clientY - s0.y;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5) { swipe.current = { hit: true }; move(dx < 0 ? 1 : -1); setTimeout(() => { swipe.current = null; }, 400); }
  };
  const stopClick = e => { if (swipe.current?.hit) { e.preventDefault(); e.stopPropagation(); } };
  return (
    <div className="hero-show" ref={root} data-live={live ? "" : undefined} data-paused={seen && visible && !paused && !focused && !hovered ? undefined : ""} onFocusCapture={e => { if (e.target.matches(":focus-visible")) setFocused(true); }} onBlurCapture={e => { if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false); }}>
      <div className="hs-canvas hs-stage" onPointerDown={down} onPointerUp={up} onPointerCancel={() => { swipe.current = null; }} onClickCapture={stopClick} onPointerEnter={e => { if (e.pointerType === "mouse") setHovered(true); }} onPointerLeave={() => setHovered(false)}>
        <HeroGrid id={gid} />
        <div className="hs-desk">
        <Link prefetch={false} className="hs-frame" href={`/work/${w.slug}/`} tabIndex={-1} aria-hidden="true">
          {LIST.map((x, k) => {
            const nearby = k === i || (live && (k === (i + 1) % LIST.length || k === (i - 1 + LIST.length) % LIST.length));
            if (!nearby) return null;
            return (
            <span className={`hs-slide${k === i ? " is-on" : ""}`} key={x.slug}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={x.small} width={x.smallW} height={Math.round((x.smallW * x.h) / x.w)} alt="" loading={k ? "lazy" : "eager"} fetchPriority={k ? undefined : "high"} decoding="async" />
              {live && x.video ? <video muted loop playsInline preload="none" poster={x.small} data-index={k} data-src={x.video} /> : null}
            </span>
            );
          })}
          <i className="hs-prog" aria-hidden="true" key={`p${i}`} onAnimationEnd={next} />
          {live && wait ? <span className="hs-spin" aria-hidden="true" /> : null}
        </Link>
        <i className="hs-neck" aria-hidden="true" /><i className="hs-foot" aria-hidden="true" />
        </div>
        <Link prefetch={false} className="hs-phone" href="/work/mobile-banking/" tabIndex={-1} aria-hidden="true">
          <span className="hs-pscreen">
            {PHONE.map((x, k) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={x.src} data-rel={(k - pi + PHONE.length) % PHONE.length} src={x.src} width="440" height="988" alt={x.alt} loading="eager" fetchPriority="low" decoding="async" />
            ))}
          </span>
        </Link>
      </div>
      <div className="hs-status">
        <div className="hs-controls" role="group" aria-label="Portfolio preview controls"><button type="button" className="sd-btn" aria-label="Previous project" onClick={() => move(-1)}>‹</button><button type="button" className="sd-btn" aria-label={paused ? "Resume project rotation" : "Pause project rotation"} onClick={() => { setFocused(false); setPaused(v => !v); }}>{paused ? "▶" : "Ⅱ"}</button><button type="button" className="sd-btn" aria-label="Next project" onClick={() => move(1)}>›</button></div>
        <div className="hs-meta-stack">
          {LIST.map(x => <div className="hs-meta hs-meta-ghost" key={x.slug} aria-hidden="true"><p className="hs-name">{x.title}</p><p className="hs-tags">{x.tags.map(t => <span key={t}>{t}</span>)}</p></div>)}
          <div className="hs-meta"><p className="hs-name">{w.title}</p><p className="hs-tags">{w.tags.map((t) => <span key={t}>{t}</span>)}</p></div>
        </div>
        <Link prefetch={false} className="hs-link" href={`/work/${w.slug}/`}>Case study<span className="sr-only">: {w.title}</span><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg></Link>
      </div>
    </div>
  );
}
