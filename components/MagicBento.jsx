"use client";
import { useEffect, useRef } from "react";

// Magic bento (owner, 3 Dec 2026: "/reanimate https://diagram-figma.webflow.io/ use my content that makes sense and
// content should reflect animation"). Motion taken from the reference's Magician cards, content is mine: a wand follows
// the pointer across the card and whatever it has passed turns from generic to designed (a wireframe into a screen, lorem
// ipsum into real copy, "Frame 2147223044" into a named layer). Reference timing: the wand trails the pointer with a
// smoothed follow (a slow start, half the way in about 0.8s, settled by about 2.6s), tilting from -25 to -14 degrees as it
// crosses. Touch: the card plays the pass once when it comes into view. Reduced motion: shown finished, no wand travel.
const TAU = 500; // ms, two cascaded follows (critically damped): 15% at 0.34s, 42% at 0.72s, 90% at 1.9s, as on the reference

function useWand(axis = "x", start = 0.06, end = 0.62) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const set = (v) => el.style.setProperty("--p", v.toFixed(4));
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { set(1); return undefined; }
    let p = start, q = start, target = start, raf = 0, last = 0;
    set(p);
    const tick = (now) => {
      const dt = last ? Math.min(64, now - last) : 16; last = now;
      const k = 1 - Math.exp(-dt / TAU);
      q += (target - q) * k; p += (q - p) * k;
      set(p);
      if (Math.abs(target - p) > 0.0005 || Math.abs(target - q) > 0.0005) raf = requestAnimationFrame(tick); else { raf = 0; last = 0; }
    };
    const go = (t) => { target = Math.max(0, Math.min(1, t)); if (!raf) raf = requestAnimationFrame(tick); };
    const move = (e) => {
      if (e.pointerType === "touch") return;
      const r = el.getBoundingClientRect();
      go(axis === "x" ? (e.clientX - r.left) / r.width : (e.clientY - r.top) / r.height);
    };
    el.addEventListener("pointermove", move);
    let io = null;
    if (matchMedia("(hover: none)").matches) {
      io = new IntersectionObserver((en) => { if (en[0].isIntersecting) { io.disconnect(); go(end); } }, { threshold: 0.6 });
      io.observe(el);
    }
    return () => { el.removeEventListener("pointermove", move); if (io) io.disconnect(); cancelAnimationFrame(raf); };
  }, [axis, start, end]);
  return ref;
}

const Wand = ({ cls = "" }) => <span className={`mg-wand ${cls}`} aria-hidden="true"><i className="mg-wand-tip" /><i className="mg-wand-shaft" /></span>;
const Head = ({ t, l }) => <div className="mg-head"><h3>{t}</h3><p>{l}</p></div>;

function Screens() {
  const ref = useWand("x", 0.04, 0.9);
  const shots = ["/work/tip-library-480.webp", "/work/tip-dropoff-480.webp", "/work/tip-tokens-480.webp"];
  return (
    <article className="mg-card mg-screens" ref={ref}>
      <Head t="From a sketch to finished screens" l="Bring a Loom, a doc or a napkin drawing. You get designed screens in your own Figma." />
      <div className="mg-tiles" aria-hidden="true">
        {shots.map((s, i) => (
          <div className="mg-tile" key={s} style={{ "--i": i }}>
            <span className="mg-wire"><i /><i /><i /><i /></span>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={s} width="480" height="232" alt="" loading="lazy" decoding="async" />
          </div>
        ))}
      </div>
      <Wand cls="mg-wand-a" />
    </article>
  );
}

function Copy() {
  const ref = useWand("x", 0.05, 0.85);
  return (
    <article className="mg-card mg-copy" ref={ref}>
      <Head t="Real words, not lorem ipsum" l="I write the UX copy with the screens, so every button says what it does." />
      <div className="mg-words" aria-hidden="true">
        <span className="mg-lorem">Lorem ipsum</span>
        <span className="mg-real">Start free trial</span>
      </div>
      <Wand cls="mg-wand-b" />
    </article>
  );
}

const LAYERS = [["Frame 2147223044", "Checkout", 0], ["Frame 2147223043", "Plan card", 1], ["Frame 2147223035", "Order summary", 1], ["Frame 2147223040", "Button / Pay now", 0]];
function Layers() {
  const ref = useWand("y", 0.2, 0.95);
  return (
    <article className="mg-card mg-layers" ref={ref}>
      <Head t="Figma files your developers can read" l="Every layer named and every component reused, handed over in your own Figma." />
      <div className="mg-panel" aria-hidden="true">
        <ul className="mg-tree">
          {LAYERS.map(([a, b, d], i) => (
            <li key={a} style={{ "--i": i, "--d": d }}>
              <svg viewBox="0 0 24 24" width="20" height="20"><path d="M8 3v18M16 3v18M3 8h18M3 16h18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
              <span className="mg-name"><span className="mg-old">{a}</span><span className="mg-new">{b}</span></span>
            </li>
          ))}
        </ul>
        <div className="mg-canvas"><span className="mg-frame-l"><span className="mg-old">Frame 2147223044</span><span className="mg-new">Checkout</span></span><span className="mg-frame" /></div>
      </div>
      <Wand cls="mg-wand-c" />
    </article>
  );
}

function Book() {
  const ref = useWand("x", 0.5, 0.5);
  return (
    <article className="mg-card mg-book" ref={ref}>
      <Head t="My AI slop playbook" l="27 copy-paste prompts that fix AI-built UI, in one book." />
      <a className="mg-book-a" href="/fix-ai-slop-ui/">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/book-cover.webp" width="300" height="400" alt="Fix AI Slop UI, the book" loading="lazy" decoding="async" />
      </a>
    </article>
  );
}

export default function MagicBento() {
  return (
    <div className="mg">
      <Screens />
      <Copy />
      <Book />
      <Layers />
    </div>
  );
}
