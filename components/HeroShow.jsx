"use client";
import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { flushSync } from "react-dom";
import { useLive } from "../lib/motion";
import { loadGsap } from "../lib/gsapLoad";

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
// Desktop or mobile (owner, 10 Dec 2026: "add desktop or mobile switcher so they can switch between animations also add
// black mockups to match the bg", then "animate white grids like in this example dont add blue line animation ... just have
// a good reveal in use gsap"; then "desktop show only desktop not mobile"). Desktop shows only the monitor, centred, with the
// desktop case studies; Mobile shows only the phones: the phone in the middle with its neighbours fanned out behind it.
// The mockups are dark, the page's own ground.
// The phone screens are cut from the mobile banking case study (public/hero-phone-*.webp); the page passes them with the title.

// The board is 640 by 580 (the stage's own ratio). Lines sit 160 apart at white 18%; two edge masks fade the outer 12% on each
// side to nothing (owner, 10 Dec 2026: "fade grids ... make opacity lower"), so no line ends hard at the stage edge. The reveal is one GSAP timeline: the lines grow out from the middle, the monitor and the phone come
// out of a blur, a scatter of 80-unit squares flickers on and off, then the two marked cells, the wires and their rings settle.
// No light runs along the wires (owner: "doesnt make sense"). Switching views flickers a few squares again.
const GRID_X = [80, 240, 400, 560];
const GRID_Y = [50, 210, 370, 530];
const PX = Array.from({ length: 64 }, (_, k) => [(k % 8) * 80, -30 + Math.floor(k / 8) * 80]);

// A scatter of squares lights up and fades in random order over `spread` seconds (the reference's cell flicker).
function flicker(g, st, n, spread) {
  const px = g.utils.shuffle([...st.querySelectorAll(".hs-px rect")]).slice(0, n);
  const t = g.timeline();
  px.forEach(el => {
    const at = Math.random() * spread;
    t.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.16, ease: "power1.out" }, at).to(el, { opacity: 0, duration: 0.7, ease: "power2.out" }, at + 0.24);
  });
  return t;
}

function HeroGrid({ id }) {
  return (
    <svg className="hs-grid" viewBox="0 0 640 580" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`${id}x`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" className="hs-s0" /><stop offset="0.12" className="hs-s1" /><stop offset="0.88" className="hs-s1" /><stop offset="1" className="hs-s0" />
        </linearGradient>
        <linearGradient id={`${id}y`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" className="hs-s0" /><stop offset="0.12" className="hs-s1" /><stop offset="0.88" className="hs-s1" /><stop offset="1" className="hs-s0" />
        </linearGradient>
        <mask id={`${id}mx`} maskUnits="userSpaceOnUse" x="0" y="0" width="640" height="580"><rect width="640" height="580" fill={`url(#${id}x)`} /></mask>
        <mask id={`${id}my`} maskUnits="userSpaceOnUse" x="0" y="0" width="640" height="580"><rect width="640" height="580" fill={`url(#${id}y)`} /></mask>
      </defs>
      <g mask={`url(#${id}mx)`}><g mask={`url(#${id}my)`}>
        <g className="hs-px">{PX.map(([x, y]) => <rect key={`${x} ${y}`} x={x} y={y} width="80" height="80" />)}</g>
        <g className="hs-gl">
          {GRID_X.map(x => <line key={`x${x}`} className="is-v" x1={x} y1="0" x2={x} y2="580" />)}
          {GRID_Y.map(y => <line key={`y${y}`} className="is-h" x1="0" y1={y} x2="640" y2={y} />)}
        </g>
        <g className="hs-cells"><rect x="80" y="370" width="160" height="160" /><rect x="400" y="50" width="160" height="160" /></g>
        <line className="hs-wire is-h" x1="80" y1="530" x2="400" y2="530" />
        <line className="hs-wire is-v" x1="560" y1="50" x2="560" y2="210" />
        <circle className="hs-node" cx="80" cy="530" r="12" />
        <circle className="hs-node" cx="400" cy="530" r="12" />
        <circle className="hs-node" cx="560" cy="50" r="12" />
      </g></g>
    </svg>
  );
}

const CLEAR = "filter,--rx,--ry,--ro";
const DESK_ICON = "M0 0ZM2.25 5.25a3 3 0 0 1 3-3h13.5a3 3 0 0 1 3 3V15a3 3 0 0 1-3 3h-3v.257c0 .597.237 1.17.659 1.591l.621.622a.75.75 0 0 1-.53 1.28h-9a.75.75 0 0 1-.53-1.28l.621-.622a2.25 2.25 0 0 0 .659-1.59V18h-3a3 3 0 0 1-3-3V5.25Zm1.5 0v7.5a1.5 1.5 0 0 0 1.5 1.5h13.5a1.5 1.5 0 0 0 1.5-1.5v-7.5a1.5 1.5 0 0 0-1.5-1.5H5.25a1.5 1.5 0 0 0-1.5 1.5Z";
const PHONE_ICON = "M0 0ZM10.5 18.75a.75.75 0 0 0 0 1.5h3a.75.75 0 0 0 0-1.5h-3ZM8.625.75A3.375 3.375 0 0 0 5.25 4.125v15.75a3.375 3.375 0 0 0 3.375 3.375h6.75a3.375 3.375 0 0 0 3.375-3.375V4.125A3.375 3.375 0 0 0 15.375.75h-6.75ZM7.5 4.125C7.5 3.504 8.004 3 8.625 3H9.75v.375c0 .621.504 1.125 1.125 1.125h2.25c.621 0 1.125-.504 1.125-1.125V3h1.125c.621 0 1.125.504 1.125 1.125v15.75c0 .621-.504 1.125-1.125 1.125h-6.75A1.125 1.125 0 0 1 7.5 19.875V4.125Z";

export default function HeroShow({ items: LIST, phones: PH }) {
  const N = PH.length;
  const [view, setView] = useState("desktop");
  const [i, setI] = useState(0);
  const [m, setM] = useState(0);
  const [rev, setRev] = useState(false);
  const live = useLive();
  const [seen, setSeen] = useState(true);
  const [visible, setVisible] = useState(true);
  const [wait, setWait] = useState(false);
  const [paused, setPaused] = useState(false);
  const [focused, setFocused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const root = useRef(null);
  const stage = useRef(null);
  const gs = useRef(null);
  const gid = useId().replace(/:/g, "");
  const swipe = useRef(null);
  const mobile = view === "mobile";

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

  // The reveal. Reduced motion or Stop motion shows the final picture at once; if GSAP does not arrive in 3 seconds,
  // the stage shows itself without it. The monitor is blurred but never hidden, so the first slide still paints for LCP.
  useEffect(() => {
    const st = stage.current;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.motion === "off";
    if (!st || still) { setRev(true); return; }
    let gone = false, tl = null, safety = 0, hard = 0, mo = null, started = false;
    const html = document.documentElement;
    // The home's brand intro covers the page for about two seconds on a first visit: start when its columns begin to lift
    // (intro-gs or intro-out) or when it is done or skipped (no-intro), and at the latest after 4 seconds.
    const clear = () => !html.classList.contains("intro-brand") || /\b(no-intro|intro-gs|intro-out)\b/.test(html.className);
    const begin = () => {
      if (started || gone) return;
      started = true; if (mo) mo.disconnect(); clearTimeout(hard);
      safety = setTimeout(() => setRev(true), 3000);
      loadGsap().then(g => run(g, html.classList.contains("no-intro") ? 0 : 0.25));
    };
    if (clear()) begin(); else { mo = new MutationObserver(() => { if (clear()) begin(); }); mo.observe(html, { attributes: true, attributeFilter: ["class"] }); hard = setTimeout(begin, 4000); }
    const run = (g, delay) => {
      clearTimeout(safety);
      if (gone) return;
      if (!g) { setRev(true); return; }
      gs.current = g;
      const q = sel => [...st.querySelectorAll(sel)];
      tl = g.timeline({ delay, defaults: { ease: "power3.out" }, onComplete: () => setRev(true) });
      tl.fromTo(q(".hs-gl .is-v"), { scaleY: 0, opacity: 0, transformOrigin: "50% 50%" }, { scaleY: 1, opacity: 1, duration: 1.2, stagger: { each: 0.08, from: "center" } }, 0)
        .fromTo(q(".hs-gl .is-h"), { scaleX: 0, opacity: 0, transformOrigin: "50% 50%" }, { scaleX: 1, opacity: 1, duration: 1.2, stagger: { each: 0.08, from: "center" } }, 0.1)
        .to(q(".hs-desk"), { "--ry": "0px", "--rb": "0px", duration: 1.1 }, 0.15)
        .add(flicker(g, st, 24, 0.9), 0.45)
        .fromTo(q(".hs-cells rect"), { opacity: 0 }, { opacity: 1, duration: 0.8, stagger: 0.15 }, 1)
        .fromTo(q(".hs-wire.is-h"), { scaleX: 0, opacity: 0, transformOrigin: "0% 50%" }, { scaleX: 1, opacity: 1, duration: 0.8 }, 1.1)
        .fromTo(q(".hs-wire.is-v"), { scaleY: 0, opacity: 0, transformOrigin: "50% 0%" }, { scaleY: 1, opacity: 1, duration: 0.6 }, 1.2)
        .fromTo(q(".hs-node"), { scale: 0.4, opacity: 0, transformOrigin: "50% 50%" }, { scale: 1, opacity: 1, duration: 0.6, stagger: 0.12 }, 1.15);
    };
    return () => { gone = true; clearTimeout(safety); clearTimeout(hard); if (mo) mo.disconnect(); if (tl) tl.kill(); };
  }, []);

  useEffect(() => {
    if (!live) return;
    if (paused || focused || hovered || !seen || !visible || mobile) setWait(false);
    root.current?.querySelectorAll("video").forEach((v) => {
      if (Number(v.dataset.index) === i && seen && visible && !paused && !focused && !hovered && !mobile) {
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
  }, [i, live, seen, visible, paused, focused, hovered, mobile]);

  // Remember a completed progress cycle even if focus or visibility changes on its last frame.
  // An animationend event only fires once; dropping it would leave the preview frozen until manual navigation.
  // Desktop runs on the bar along the monitor's foot, Mobile on the dot under the phone.
  const [cycleComplete, setCycleComplete] = useState(false);
  const rotating = live && seen && visible && !paused && !focused && !hovered;
  useEffect(() => {
    if (!cycleComplete || !rotating) return;
    setCycleComplete(false);
    if (mobile) setM(v => (v + 1) % N); else setI(v => (v + 1) % LIST.length);
  }, [cycleComplete, rotating, mobile, N, LIST.length]);
  // Each view keeps its own place: the monitor reel and the phone reel never move each other.
  const pi = m;
  const w = mobile ? PH[m] : LIST[i];
  const next = () => setCycleComplete(true);
  const move = delta => {
    setCycleComplete(false); setPaused(true); setWait(false);
    if (mobile) setM(v => (v + delta + N) % N); else setI(v => (v + delta + LIST.length) % LIST.length);
  };
  // Switching views is a GSAP hand-off (owner, 10 Dec 2026: "use gsap to show devices"): the devices on screen lift and blur
  // away, a few grid squares flicker, then the other view's devices come in out of a blur, the side phones sliding out from
  // behind the middle one. CSS holds the end state of each view, so without GSAP (or with reduced motion) the switch is instant.
  const shown = useRef("desktop");
  const sw = useRef(null);
  const pick = v => {
    if (v === shown.current) return;
    shown.current = v;
    setCycleComplete(false);
    const g = gs.current, st = stage.current;
    if (sw.current) { sw.current.kill(); sw.current = null; }
    const desk = st?.querySelector(".hs-desk"), main = st?.querySelector(".hs-phone.is-main");
    const left = st?.querySelector(".hs-phone.is-l"), right = st?.querySelector(".hs-phone.is-r");
    const all = [desk, main, left, right].filter(Boolean);
    const still = !g || !st || matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.motion === "off";
    if (g) g.set(all, { clearProps: CLEAR });
    if (still) { setView(v); return; }
    const toMobile = v === "mobile";
    const away = toMobile ? [desk] : [main, left, right];
    const come = toMobile ? [main, left, right] : [desk];
    const tl = g.timeline({ onComplete: () => { g.set(all, { clearProps: CLEAR }); sw.current = null; } });
    sw.current = tl;
    tl.fromTo(away, { "--ry": "0px", "--ro": 1, filter: "blur(0px)" }, { "--ry": "16px", "--ro": 0, filter: "blur(8px)", duration: 0.3, ease: "power2.out" }, 0)
      .set(come, { "--ry": "32px", "--ro": 0, filter: "blur(14px)" }, 0)
      .add(flicker(g, st, 12, 0.6), 0)
      .call(() => flushSync(() => setView(v)), null, 0.3);
    if (toMobile) {
      tl.set(left, { "--rx": "40%" }, 0).set(right, { "--rx": "-40%" }, 0)
        .to(main, { "--ry": "0px", "--ro": 1, filter: "blur(0px)", duration: 0.9, ease: "expo.out" }, 0.3)
        .to([left, right], { "--rx": "0%", "--ry": "0px", "--ro": 1, filter: "blur(0px)", duration: 0.9, ease: "expo.out", stagger: 0.06 }, 0.42);
    } else {
      tl.to(desk, { "--ry": "0px", "--ro": 1, filter: "blur(0px)", duration: 0.9, ease: "expo.out" }, 0.3);
    }
  };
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
  const screens = at => PH.map((x, k) => {
    const r = (k - at + N) % N;
    // eslint-disable-next-line @next/next/no-img-element
    return <img key={x.src} data-side={r === 0 ? "on" : r === N - 1 ? "l" : "r"} src={x.src} width="440" height="988" alt="" loading="eager" fetchPriority="low" decoding="async" />;
  });
  return (
    <div className="hero-show" ref={root} data-live={live ? "" : undefined} data-paused={seen && visible && !paused && !focused && !hovered ? undefined : ""} onFocusCapture={e => { if (e.target.matches(":focus-visible")) setFocused(true); }} onBlurCapture={() => setFocused(false)}>
      <div className="wf2-seg hs-views" role="group" aria-label="Preview">
        <button type="button" aria-pressed={!mobile} onClick={() => pick("desktop")}><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d={DESK_ICON} /></svg>Desktop</button>
        <button type="button" aria-pressed={mobile} onClick={() => pick("mobile")}><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d={PHONE_ICON} /></svg>Mobile</button>
      </div>
      <div ref={stage} className={`hs-canvas hs-stage${rev ? " is-rev" : ""}`} data-view={view} onPointerDown={down} onPointerUp={up} onPointerCancel={() => { swipe.current = null; }} onClickCapture={stopClick} onPointerEnter={e => { if (e.pointerType === "mouse") setHovered(true); }} onPointerLeave={() => setHovered(false)}>
        <HeroGrid id={gid} />
        <div className="hs-desk">
        <Link prefetch={false} className="hs-frame" href={`/work/${LIST[i].slug}/`} tabIndex={-1} aria-hidden="true">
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
          <i className="hs-prog" aria-hidden="true" key={`p${i}`} onAnimationEnd={() => { if (!mobile) next(); }} />
          {live && wait ? <span className="hs-spin" aria-hidden="true" /> : null}
        </Link>
        <i className="hs-neck" aria-hidden="true" /><i className="hs-foot" aria-hidden="true" />
        </div>
        <span className="hs-phone is-side is-l" aria-hidden="true" onClick={() => mobile && move(-1)}><span className="hs-pscreen">{screens((pi - 1 + N) % N)}</span></span>
        <span className="hs-phone is-side is-r" aria-hidden="true" onClick={() => mobile && move(1)}><span className="hs-pscreen">{screens((pi + 1) % N)}</span></span>
        <Link prefetch={false} className="hs-phone is-main" href={`/work/${PH[pi].slug}/`} tabIndex={-1} aria-hidden="true">
          <span className="hs-pscreen">{screens(pi)}</span>
        </Link>
        <span className="hs-dots" aria-hidden="true">
          {PH.map((x, k) => <i key={x.src} className={k === m ? "is-on" : undefined}>{k === m && mobile ? <b key={`d${m}`} onAnimationEnd={next} /> : null}</i>)}
        </span>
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
