"use client";
import { useEffect, useRef } from "react";
import { loadGsap } from "../lib/gsapLoad";

// An arrow in a rounded box follows the cursor over a thumbnail (owner, 28 Nov 2026; 1 Dec 2026: "don't add full text, just
// arrow works better, rounded box, on all"). `label` stays for callers but is no longer shown. It jumps to the pointer when it enters,
// then trails it, eased by the vendored GSAP, and stays inside the picture. Mouse and trackpad only: touch and keyboard
// keep the tag in its corner. Also on the home What I do pictures (owner, 28 Nov 2026), where the before and after
// says "Drag to compare" with a left and right arrow.
const clamp = (v, a, b) => Math.min(Math.max(v, a), Math.max(a, b));

export default function FollowTag({ label = "View case study", drag = false }) {
  const me = useRef(null);
  useEffect(() => {
    const tag = me.current;
    const box = tag && tag.parentElement;
    if (!box || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const o = { x: 0, y: 0 }, st = { s: 0 };
    let qx = null, qy = null, qs = null, back = 0, last = null;
    const body = tag.querySelector(".lg-body");
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const paint = () => { tag.style.setProperty("--fx", `${o.x.toFixed(1)}px`); tag.style.setProperty("--fy", `${o.y.toFixed(1)}px`); };
    // Floating parts never touch (owner, 2 Dec 2026: "this can't connect together like this, make a rule to never
    // connect"): the tag keeps GAP clear of the logo badge and anything marked data-avoid in the same picture. When the
    // pointer would put it against one, it sits GAP above it instead (or beside it when there is no room above).
    const GAP = 14;
    const at = (e) => {
      const r = box.getBoundingClientRect();
      const tw = tag.offsetWidth / 2, th = tag.offsetHeight / 2, w = tw + 12, h = th + 12;
      let x = clamp(e.clientX - r.left, w, r.width - w), y = clamp(e.clientY - r.top, h, r.height - h);
      for (const el of box.querySelectorAll(".wbadge, [data-avoid]")) {
        if (el === tag || !el.offsetWidth) continue;
        const b = el.getBoundingClientRect(), L = b.left - r.left - GAP, R = b.right - r.left + GAP, T = b.top - r.top - GAP, B = b.bottom - r.top + GAP;
        if (x + tw > L && x - tw < R && y + th > T && y - th < B) {
          if (T - th >= h) y = T - th;
          else x = R + tw <= r.width - 12 ? R + tw : L - tw;
        }
      }
      return [x, y];
    };
    const enter = (e) => {
      [o.x, o.y] = at(e);
      if (qx) { qx.tween.progress(1); qy.tween.progress(1); }
      paint();
      tag.classList.add("is-follow");
      // the round glass button grows into the capsule with a jelly spring, once per entry
      if (!still && body) { tag.classList.remove("is-grow"); void tag.offsetWidth; tag.classList.add("is-grow"); }
      last = null;
      loadGsap().then((g) => {
        if (g && !qx) {
          qx = g.quickTo(o, "x", { duration: 0.45, ease: "power3.out", onUpdate: paint });
          qy = g.quickTo(o, "y", { duration: 0.45, ease: "power3.out", onUpdate: paint });
          // the glass stretches the way the pointer moves and settles back like a drop
          qs = g.quickTo(st, "s", { duration: 0.7, ease: "elastic.out(1, 0.35)", onUpdate: () => body && body.style.setProperty("--ls", st.s.toFixed(3)) });
        }
      });
    };
    const move = (e) => {
      const [x, y] = at(e);
      if (qx) { qx(x); qy(y); } else { o.x = x; o.y = y; paint(); }
      if (qs && body && !still) {
        const t = performance.now();
        if (last) {
          const dt = Math.max(8, t - last.t), vx = (e.clientX - last.x) / dt, vy = (e.clientY - last.y) / dt, v = Math.hypot(vx, vy);
          if (v > 0.05) { body.style.setProperty("--la", `${Math.atan2(vy, vx).toFixed(2)}rad`); qs(Math.min(0.16, v * 0.09)); }
          clearTimeout(back); back = setTimeout(() => qs(0), 90);
        }
        last = { x: e.clientX, y: e.clientY, t };
      }
    };
    box.addEventListener("pointerenter", enter);
    box.addEventListener("pointermove", move);
    return () => { clearTimeout(back); box.removeEventListener("pointerenter", enter); box.removeEventListener("pointermove", move); };
  }, []);
  return (
    // Liquid glass capsule (owner, 4 Dec 2026, after the liquid-glass voice recorder clip: "use this on top of thumbnails
    // to read a case study or view work"): the label and a round glass key with the arrow, a soft brand glow inside.
    <span ref={me} className="work-open lg" aria-hidden="true">
      <span className="lg-body">
        <i className="lg-glow"><b /><b /><b /></i>
        <span className="lg-t">{label}</span>
        <span className="lg-key"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">{drag ? <path d="m9 7-5 5 5 5M15 7l5 5-5 5" /> : <path d="M7 17L17 7M9 7h8v8" />}</svg></span>
      </span>
    </span>
  );
}
