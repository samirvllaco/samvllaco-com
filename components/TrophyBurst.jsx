"use client";
import { useEffect, useRef, useState } from "react";
import { onLive, reduced, watch } from "../lib/motion";
import { play } from "../lib/delight";

// A trophy badge that bursts into place (owner, 4 Dec 2026, after Adrian Kuleszo's clip on kitesmotion.com: "use it on
// 1 3", the Slop Score result when a site scores Designed and the review thank-you page). Built to the footage:
//   0.00  a dark, blurred silhouette at scale .6
//   0.20  the star pops with a spring (to 1.08, settles at 1) and turns into place, colour clearing from the centre
//   0.40  the trophy rises into the badge
//   0.80  a ring shock-waves out, 20 confetti pieces burst with gravity, the light rays fan out (40%, 20 s a turn)
//   1.20  a glass shine sweeps across; then sparkles twinkle and the badge floats ±3px every 3 s
// In the site's tokens instead of the clip's violet, pink and gold (blue petals, a silver trophy). Only transform and
// opacity move. It plays once when it is on screen; pressing it replays from the start without queueing, and a press
// mid-burst restarts cleanly. Reduced motion: the finished badge fades in, no burst, no float.
const N = 20;
const CONF = Array.from({ length: N }, (_, k) => {
  const a = (k / N) * Math.PI * 2 + (k % 3) * 0.12;
  const d = 118 + ((k * 37) % 46);
  return { x: Math.cos(a) * d, y: Math.sin(a) * d, r: ((k * 73) % 360) - 180, c: k % 4, s: 0.8 + ((k * 13) % 5) / 10 };
});
const SPARKS = [[-86, -70, 0], [92, -46, 0.6], [-72, 84, 1.2], [96, 78, 1.8]];

export default function TrophyBurst({ size = 240, label = "Achievement", sound = true, className = "" }) {
  const root = useRef(null);
  const [run, setRun] = useState(0);
  const busy = useRef(false);

  const fire = () => {
    const el = root.current;
    if (!el || reduced()) { el?.classList.add("is-done"); return; }
    busy.current = true;
    el.classList.remove("is-done", "is-on");
    void el.offsetWidth; // restart the CSS parts from frame one
    el.classList.add("is-on");
    // Confetti pieces fall under gravity: an arc out, then a drop, with their own spin.
    el.querySelectorAll(".tb-conf i").forEach((p, k) => {
      const c = CONF[k];
      p.getAnimations().forEach((x) => x.cancel());
      p.animate([
        { transform: "translate(-50%,-50%) translate(0,0) rotate(0deg) scale(.4)", opacity: 0 },
        { transform: `translate(-50%,-50%) translate(${c.x * 0.55}px,${c.y * 0.55}px) rotate(${c.r * 0.5}deg) scale(${c.s})`, opacity: 1, offset: 0.25 },
        { transform: `translate(-50%,-50%) translate(${c.x}px,${c.y + 60}px) rotate(${c.r * 2}deg) scale(${c.s})`, opacity: 0 },
      ], { duration: 1500, delay: 800, easing: "cubic-bezier(.2,.7,.3,1)", fill: "both" });
    });
    if (sound) setTimeout(() => play("win"), 800);
    setTimeout(() => { busy.current = false; el.classList.add("is-done"); }, 2300);
  };

  useEffect(() => {
    const el = root.current;
    if (!el) return undefined;
    if (reduced()) { el.classList.add("is-done"); return undefined; }
    let seen = false, live = false, done = false;
    const go = () => { if (!done && seen && live) { done = true; fire(); } };
    const off1 = watch(el, (on) => { seen = on; go(); }, { threshold: 0.6 });
    const off2 = onLive(() => { live = true; go(); });
    return () => { off1(); off2?.(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [run]);

  return (
    <button type="button" ref={root} className={`tb ${className}`} style={{ "--tb": `${size}px` }} aria-label={`${label}. Play again`}
      onClick={() => { if (!busy.current) fire(); }}>
      <span className="tb-rays" aria-hidden="true"><svg viewBox="-150 -150 300 300">{Array.from({ length: 18 }, (_, k) => <path key={k} d="M-3 -62 L3 -62 L1.2 -146 L-1.2 -146Z" transform={`rotate(${k * 20})`} />)}</svg></span>
      <span className="tb-ring" aria-hidden="true" />
      <span className="tb-float">
        <span className="tb-pop">
          <svg className="tb-badge" viewBox="-120 -120 240 240" aria-hidden="true">
            <defs>
              <linearGradient id="tb-g1" x1="0" y1="-1" x2="0" y2="1"><stop offset="0" className="tb-s-sky" /><stop offset="1" className="tb-s-blue" /></linearGradient>
              <linearGradient id="tb-g2" x1="0" y1="-1" x2="0" y2="1"><stop offset="0" className="tb-s-blue4" /><stop offset="1" className="tb-s-deep" /></linearGradient>
              <linearGradient id="tb-cup" x1="0" y1="0" x2="1" y2="1"><stop offset="0" className="tb-s-white" /><stop offset=".55" className="tb-s-silver" /><stop offset="1" className="tb-s-steel" /></linearGradient>
              <radialGradient id="tb-fan" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(0 -6) scale(96)"><stop offset="0" className="tb-s-white" /><stop offset="1" className="tb-s-sky" stopOpacity="0" /></radialGradient>
            </defs>
            {/* back petals: an eight point star */}
            <g className="tb-back">
              <rect x="-74" y="-74" width="148" height="148" rx="22" fill="url(#tb-g1)" />
              <rect x="-74" y="-74" width="148" height="148" rx="22" fill="url(#tb-g1)" transform="rotate(45)" />
            </g>
            {/* front star */}
            <g className="tb-front">
              <rect x="-64" y="-64" width="128" height="128" rx="18" fill="url(#tb-g2)" transform="rotate(22.5)" />
              <rect x="-64" y="-64" width="128" height="128" rx="18" fill="url(#tb-g2)" transform="rotate(67.5)" />
              <path className="tb-fan" d="M0 -6 L-34 -78 A92 92 0 0 1 34 -78Z M0 -6 L-70 -48 A86 86 0 0 1 -44 -70Z M0 -6 L70 -48 A86 86 0 0 0 44 -70Z" fill="url(#tb-fan)" />
              <rect className="tb-line" x="-50" y="-50" width="100" height="100" rx="12" transform="rotate(22.5)" />
            </g>
            {/* trophy */}
            <g className="tb-cup">
              <path d="M-30 -22 C-46 -22 -48 2 -26 8 M30 -22 C46 -22 48 2 26 8" fill="none" stroke="url(#tb-cup)" strokeWidth="7" strokeLinecap="round" />
              <path d="M-32 -28 H32 V-12 C32 12 16 24 0 24 C-16 24 -32 12 -32 -12Z" fill="url(#tb-cup)" />
              <rect x="-6" y="22" width="12" height="16" fill="url(#tb-cup)" />
              <path d="M-22 38 H22 L16 66 L0 76 L-16 66Z" className="tb-shield" />
              <path d="M-24 -22 H-14 V-8 C-14 4 -20 6 -24 2Z" className="tb-hi" />
            </g>
            <path className="tb-star" d="M0 -98 L4 -88 L14 -84 L4 -80 L0 -70 L-4 -80 L-14 -84 L-4 -88Z" />
          </svg>
          <span className="tb-shine" aria-hidden="true" />
          <span className="tb-dark" aria-hidden="true" />
        </span>
      </span>
      <span className="tb-conf" aria-hidden="true">{CONF.map((c, k) => <i key={k} className={`c${c.c}`} />)}</span>
      <span className="tb-sparks" aria-hidden="true">{SPARKS.map(([x, y, d], k) => <i key={k} style={{ "--x": `${x}px`, "--y": `${y}px`, "--d": `${d}s` }} />)}</span>
    </button>
  );
}
