"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useLive } from "../lib/motion";
import { SoundIcon } from "./SoundToggle";
import { soundOn } from "../lib/delight";

// Hero work window (owner, 27 Nov 2026: "dont copy them, come up with our own better version").
// Sam's desk, not a video player: the work on a dotted canvas (no frame label and no tab bar, owner 27 Nov 2026:
// "keep it clean", "remove this tab part"), and a status bar with the project's tags and a link to the case study.
// A bar along the frame's foot fills while a project plays, then the next one opens;
// a small spinner shows while a clip is still loading.
// First frame is a still image; videos load and the projects advance only after the first interaction (html.is-live),
// everything pauses off screen, and with reduced motion it stays on the first project.
// The page passes only the fields this needs, so lib/work.js stays out of the bundle.
// Showreel (owner, 10 Dec 2026: "use sound version on hero"): with a `reel`, the window plays one 30 s film instead of a
// clip per project. The items are the film's chapters (the reel itself, then each product in the order it appears), so the
// status bar, the bar along the foot and the arrows follow the film; the still is the film's closing grid and the film
// starts on that same frame. It starts muted, as every browser requires; the speaker button turns its sound on.
export default function HeroShow({ items: LIST, reel }) {
  const [i, setI] = useState(0);
  const live = useLive();
  const [seen, setSeen] = useState(true);
  const [visible, setVisible] = useState(true);
  const [wait, setWait] = useState(false);
  const [paused, setPaused] = useState(false);
  const [focused, setFocused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const root = useRef(null);
  const vid = useRef(null);
  const at = useRef(0); // the chapter on screen, readable inside media events
  const [sound, setSound] = useState(false);
  // Which chapter a moment of the film belongs to. Chapter 0 wraps round the loop point (closing grid, wordmark, opening).
  const chapterOf = (t) => { const c = reel.chapters; for (let k = 1; k < c.length; k++) if (t >= c[k] && t < (c[k + 1] ?? c[0])) return k; return 0; };
  const lead = (k, t) => (reel.chapters[k] - t + reel.dur) % reel.dur; // seconds until chapter k starts
  // Show chapter k, and bring the film there unless it is already in it or about to arrive by itself.
  const go = (k) => {
    const v = vid.current;
    if (reel && v && v.getAttribute("src") && chapterOf(v.currentTime) !== k && lead(k, v.currentTime) > .4) {
      if (!v.seekable.length) return; // a source that cannot jump (no byte ranges): the film stays the clock
      v.currentTime = reel.chapters[k] + .02;
    }
    at.current = k; setI(k);
  };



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
    if (!live || !reel) return;
    const v = vid.current;
    if (!v) return;
    if (paused || focused || hovered || !seen || !visible) { v.pause(); setWait(false); return; }
    // Data saver and slow connections keep the still: the film is 7 MB.
    const net = navigator.connection;
    if (net && (net.saveData || /2g|3g/.test(net.effectiveType || ""))) return;
    if (!v.getAttribute("src")) v.setAttribute("src", reel.src);
    v.muted = !sound;
    if (v.readyState < 3) setWait(true);
    // A browser that refuses sound without a tap gets the muted film instead of a frozen still.
    v.play().catch(() => { if (!v.muted) { v.muted = true; setSound(false); v.play().catch(() => setWait(false)); } else setWait(false); });
  }, [live, seen, visible, paused, focused, hovered, sound, reel]);

  // The header's sound switch turned off also silences the film.
  useEffect(() => {
    if (!reel) return;
    const off = (e) => { if (e.detail === "sound" && !soundOn()) setSound(false); };
    window.addEventListener("sv:change", off);
    return () => window.removeEventListener("sv:change", off);
  }, [reel]);

  useEffect(() => {
    if (!live || reel) return;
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
  const href = w.slug ? `/work/${w.slug}/` : "/work/";
  const span = reel ? lead((i + 1) % LIST.length, reel.chapters[i]) || reel.dur : 0; // this chapter's length in seconds
  // Remember a completed progress cycle even if focus or visibility changes on its last frame.
  // An animationend event only fires once; dropping it would leave the preview frozen until manual navigation.
  const [cycleComplete, setCycleComplete] = useState(false);
  const rotating = live && seen && visible && !paused && !focused && !hovered;
  useEffect(() => {
    if (!cycleComplete || !rotating) return;
    setCycleComplete(false);
    if (reel) go((at.current + 1) % LIST.length);
    else setI(v => (v + 1) % LIST.length);
  }, [cycleComplete, rotating, LIST.length]);
  const next = () => setCycleComplete(true);
  // The arrows step through projects and hold; in the film they jump to a chapter and it keeps playing.
  const move = delta => { setCycleComplete(false); if (reel) { go((at.current + delta + LIST.length) % LIST.length); return; } setPaused(true); setWait(false); setI(v => (v + delta + LIST.length) % LIST.length); };
  const flipSound = () => { const on = !sound; setSound(on); setPaused(false); const v = vid.current; if (v) { v.muted = !on; v.volume = .8; } };
  // The film is the clock while it plays: crossing into a chapter moves the status bar with it.
  const tick = (e) => { const t = e.currentTarget.currentTime, k = chapterOf(t); if (k !== at.current && !e.currentTarget.seeking && lead(at.current, t) > .5) { at.current = k; setI(k); } };
  return (
    <div className="hero-show" ref={root} data-reel={reel ? "" : undefined} data-live={live ? "" : undefined} data-paused={seen && visible && !paused && !focused && !hovered && !(reel && wait) ? undefined : ""} onFocusCapture={e => { if (e.target.matches(":focus-visible")) setFocused(true); }} onBlurCapture={e => { if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false); }}>
      <div className="hs-canvas" onPointerEnter={e => { if (e.pointerType === "mouse") setHovered(true); }} onPointerLeave={() => setHovered(false)}>
        <Link prefetch={false} className="hs-frame" href={href} tabIndex={-1} aria-hidden="true">
          {reel ? (
            <span className="hs-slide is-on">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={reel.poster} srcSet={reel.posterSet} sizes={reel.sizes} width={reel.w} height={reel.h} alt="" loading="eager" fetchPriority="high" decoding="async" />
              {live ? <video ref={vid} muted loop playsInline preload="none"
                onLoadedMetadata={e => { if (e.currentTarget.seekable.length) e.currentTarget.currentTime = reel.start; }}
                onPlaying={e => { e.currentTarget.classList.add("is-playing"); setWait(false); }}
                onWaiting={() => setWait(true)} onTimeUpdate={tick}
                onError={e => { e.currentTarget.classList.remove("is-playing"); setWait(false); }} /> : null}
            </span>
          ) : LIST.map((x, k) => {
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
          <i className="hs-prog" aria-hidden="true" key={`p${i}`} style={reel ? { animationDuration: `${span}s` } : undefined} onAnimationEnd={next} />
          {live && wait ? <span className="hs-spin" aria-hidden="true" /> : null}
        </Link>
      </div>
      <div className="hs-status">
        <div className="hs-controls" role="group" aria-label="Portfolio preview controls"><button type="button" className="sd-btn" aria-label="Previous project" onClick={() => move(-1)}>‹</button><button type="button" className="sd-btn" aria-label={paused ? "Resume project rotation" : "Pause project rotation"} onClick={() => { setFocused(false); setPaused(v => !v); }}>{paused ? "▶" : "Ⅱ"}</button><button type="button" className="sd-btn" aria-label="Next project" onClick={() => move(1)}>›</button>{reel ? <button type="button" className="sd-btn" aria-pressed={sound} aria-label={sound ? "Turn showreel sound off" : "Turn showreel sound on"} onClick={flipSound}><SoundIcon on={sound} /></button> : null}</div>
        <div className="hs-meta-stack">
          {LIST.map(x => <div className="hs-meta hs-meta-ghost" key={x.slug} aria-hidden="true"><p className="hs-name">{x.title}</p><p className="hs-tags">{x.tags.map((t, i) => <span key={t}>{i ? <i className="sr-only">, </i> : null}{t}</span>)}</p></div>)}
          <div className="hs-meta"><p className="hs-name">{w.title}</p><p className="hs-tags">{w.tags.map((t, i) => <span key={t}>{i ? <i className="sr-only">, </i> : null}{t}</span>)}</p></div>
        </div>
        <Link prefetch={false} className="hs-link" href={href}>{w.slug ? "Case study" : "All work"}{w.slug ? <span className="sr-only">: {w.title}</span> : null}<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg></Link>
      </div>
    </div>
  );
}
