// A short burst of brand-blue confetti on a canvas over the page, for the Slop Score wins (all free fixes done, the
// report unlocked). No library; removes itself when the pieces have fallen. Nothing for reduced motion.
export function confetti(from) {
  if (typeof window === "undefined" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const cs = getComputedStyle(document.documentElement);
  const cols = ["--blue-300", "--blue-500", "--white", "--blue-100"].map((v) => cs.getPropertyValue(v).trim()).filter(Boolean);
  const c = document.createElement("canvas");
  const dpr = Math.min(2, devicePixelRatio || 1);
  c.width = innerWidth * dpr; c.height = innerHeight * dpr;
  c.setAttribute("aria-hidden", "true");
  Object.assign(c.style, { position: "fixed", inset: "0", width: "100vw", height: "100vh", pointerEvents: "none", zIndex: "90" });
  document.body.appendChild(c);
  const x = c.getContext("2d"); x.scale(dpr, dpr);
  const ox = from ? from.x : innerWidth / 2, oy = from ? from.y : innerHeight * 0.4;
  const ps = Array.from({ length: 120 }, () => {
    const a = -Math.PI / 2 + (Math.random() - 0.5) * 1.9, v = 7 + Math.random() * 9;
    return { x: ox, y: oy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.3, w: 6 + Math.random() * 6, h: 4 + Math.random() * 4, c: cols[(Math.random() * cols.length) | 0] || "#62c1fd" };
  });
  const t0 = performance.now();
  const step = (t) => {
    const k = (t - t0) / 1000;
    x.clearRect(0, 0, innerWidth, innerHeight);
    let alive = 0;
    for (const p of ps) {
      p.vy += 0.32; p.vx *= 0.99; p.vy *= 0.99; p.x += p.vx; p.y += p.vy; p.r += p.vr;
      if (p.y < innerHeight + 20) alive++;
      x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.globalAlpha = Math.max(0, 1 - Math.max(0, k - 1.6)); x.fillStyle = p.c;
      x.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.r * 2))); x.restore();
    }
    if (alive && k < 2.6) requestAnimationFrame(step); else c.remove();
  };
  requestAnimationFrame(step);
}
