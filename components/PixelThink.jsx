"use client";
import { useEffect, useRef } from "react";

// A 5x5 pixel "Thinking" matrix for Ask Sam's AI (owner, 4 Dec 2026, after uixamjad's pixel indicators: "use this loader
// on AI when replying, but our branding"). Each frame works out a brightness per pixel from (x, y, t), eased, with short
// trails (the last frame decays by .85), and draws the lit pixels twice: blurred for the glow, then sharp. The brand
// blue (--blue-300) replaces the clip's amber. One small canvas, requestAnimationFrame, nothing else repaints.
// Reduced motion: one still centre pixel. Variants: ripple, ring, scan, sparkle, snake, typing.
const N = 5, P = 4, G = 2, S = N * P + (N - 1) * G; // 5 pixels of 4px, 2px apart: 28px
const ease = (v) => v * v * (3 - 2 * v);
const RING = [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [4, 1], [4, 2], [4, 3], [4, 4], [3, 4], [2, 4], [1, 4], [0, 4], [0, 3], [0, 2], [0, 1]];
const SNAKE = Array.from({ length: 25 }, (_, k) => { const y = Math.floor(k / 5), x = y % 2 ? 4 - (k % 5) : k % 5; return [x, y]; });
const F = {
  // a wave of light from the centre outward
  ripple: (x, y, t) => { const d = Math.hypot(x - 2, y - 2); return Math.max(0, 1 - Math.abs(((t * 2.2) % 3.6) - d) / 0.9); },
  // a light running round the edge
  ring: (x, y, t) => { const k = Math.floor((t * 12) % 16); const [a, b] = RING[k]; return a === x && b === y ? 1 : 0; },
  // a line sweeping down and up
  scan: (x, y, t) => { const p = (Math.sin(t * 3) + 1) * 2; return Math.max(0, 1 - Math.abs(p - y) / 0.8); },
  // a few pixels flicker on at random
  sparkle: (x, y, t) => { const s = Math.sin((x * 12.9898 + y * 78.233) + Math.floor(t * 8) * 4.1) * 43758.5; return s - Math.floor(s) > 0.9 ? 1 : 0; },
  // a snake through every row
  snake: (x, y, t) => { const k = Math.floor((t * 16) % 25); const [a, b] = SNAKE[k]; return a === x && b === y ? 1 : 0; },
  // short bursts on the bottom row, like keys being typed, rising up their column
  typing: (x, y, t) => { const beat = Math.floor(t * 6); const col = (beat * 3 + 1) % 5; const age = (t * 6) % 1; return x === col && 4 - y <= Math.floor(age * 3) ? 1 - age * 0.6 : 0; },
};

export default function PixelThink({ variant = "ripple" }) {
  const cv = useRef(null);
  const vr = useRef(variant);
  vr.current = variant;
  useEffect(() => {
    const c = cv.current;
    if (!c) return undefined;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    c.width = c.height = (S + 8) * dpr;
    const x = c.getContext("2d");
    x.scale(dpr, dpr); x.translate(4, 4);
    const col = getComputedStyle(c).getPropertyValue("--px").trim() || getComputedStyle(document.documentElement).getPropertyValue("--blue-300").trim();
    const lit = new Float32Array(N * N);
    const draw = (t) => {
      x.clearRect(-4, -4, S + 8, S + 8);
      for (let pass = 0; pass < 2; pass++) {
        x.shadowBlur = pass ? 0 : 6; x.shadowColor = col;
        for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
          const v = lit[j * N + i];
          if (pass === 0 && v < 0.15) continue;
          x.globalAlpha = pass ? 0.14 + v * 0.86 : v * 0.8;
          x.fillStyle = col;
          x.beginPath(); x.roundRect(i * (P + G), j * (P + G), P, P, 1); x.fill();
        }
      }
      x.globalAlpha = 1;
    };
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { lit[12] = 1; draw(0); return undefined; }
    let raf = 0, t0 = performance.now();
    const step = (now) => {
      const t = (now - t0) / 1000, f = F[vr.current] || F.ripple;
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
        const k = j * N + i, v = ease(Math.min(1, Math.max(0, f(i, j, t))));
        lit[k] = Math.max(v, lit[k] * 0.85); // short trail
      }
      draw(t);
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, []);
  return <canvas ref={cv} className="px-think" aria-hidden="true" />;
}
