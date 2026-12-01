"use client";
import { useId, useRef } from "react";
import { loadGsap } from "../lib/gsapLoad";

// The booking QR zoom, shared (owner, 28 Nov 2026: "open qr code with gsap animation, smooth"; 1 Dec 2026: "on click
// on the QR use the same zoom animation like we have in contact"): the small code flies from where it is to the middle
// of the screen while it grows, the white card opens round it and the words follow; closing flies it back. Reduced
// motion opens and closes at once. Put `pic` on the element that holds the small <img>, call `open` on click and render
// `dialog` once.
const calm = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
export function useQrZoom() {
  const hid = useId();
  const dlg = useRef(null);
  const pic = useRef(null);
  const busy = useRef(false);
  const flight = (g) => {
    const d = dlg.current, from = pic.current?.querySelector("img"), to = d.querySelector(".qr-card img");
    const a = from.getBoundingClientRect(), b = to.getBoundingClientRect();
    return { dx: a.left + a.width / 2 - (b.left + b.width / 2), dy: a.top + a.height / 2 - (b.top + b.height / 2), s: a.width / b.width, from, to, card: d.querySelector(".qr-card"), rest: d.querySelectorAll(".qr-card > :not(img)") };
  };
  const open = () => {
    const d = dlg.current; if (!d || d.open || busy.current) return;
    d.showModal();
    if (calm()) { d.classList.add("is-in"); return; }
    busy.current = true;
    loadGsap().then((g) => {
      requestAnimationFrame(() => d.classList.add("is-in"));
      if (!g) { busy.current = false; return; }
      const f = flight(g);
      f.from.style.visibility = "hidden";
      g.timeline({ onComplete: () => { g.set(f.card, { clearProps: "clipPath" }); busy.current = false; } })
        .fromTo(f.card, { opacity: 0, clipPath: "inset(22% 22% 40% 22% round 8px)" }, { opacity: 1, clipPath: "inset(0% 0% 0% 0% round 8px)", duration: .65, ease: "expo.inOut" }, 0)
        .fromTo(f.to, { x: f.dx, y: f.dy, scale: f.s }, { x: 0, y: 0, scale: 1, duration: .7, ease: "expo.inOut" }, 0)
        .fromTo(f.rest, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: .45, ease: "power3.out", stagger: .06 }, .35);
    });
  };
  const close = () => {
    const d = dlg.current; if (!d || !d.open || busy.current) return;
    const done = () => { d.classList.remove("is-in"); d.close(); const im = pic.current?.querySelector("img"); if (im) im.style.visibility = ""; busy.current = false; };
    if (calm()) { done(); return; }
    busy.current = true;
    loadGsap().then((g) => {
      if (!g) { done(); return; }
      const f = flight(g);
      d.classList.remove("is-in");
      g.timeline({ onComplete: () => { g.set([f.card, f.to, ...f.rest], { clearProps: "all" }); done(); } })
        .to(f.rest, { opacity: 0, y: 6, duration: .2, ease: "power2.out" }, 0)
        .to(f.to, { x: f.dx, y: f.dy, scale: f.s, duration: .55, ease: "expo.inOut" }, .05)
        .to(f.card, { opacity: 0, clipPath: "inset(22% 22% 40% 22% round 8px)", duration: .45, ease: "expo.inOut" }, .08);
    });
  };
  const dialog = (
    <dialog className="qr-dlg" ref={dlg} aria-labelledby={hid} onClick={(e) => { if (e.target === e.currentTarget) close(); }} onCancel={(e) => { e.preventDefault(); close(); }}>
        <div className="qr-card">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/cal-qr.svg?v=1" width="280" height="280" alt="QR code that opens the booking calendar" loading="lazy" />
          <p id={hid} className="qr-h">Scan to book</p>
          <p className="qr-p">Point your phone camera at the code. My calendar opens on your phone.</p>
          <button type="button" className="hero2-btn hero2-btn-light" onClick={close}>Close</button>
        </div>
    </dialog>
  );
  return { pic, open, close, dialog };
}
