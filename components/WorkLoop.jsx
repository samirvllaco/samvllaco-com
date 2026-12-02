"use client";
import Link from "next/link";
import { useEffect, useRef } from "react";
import FollowTag from "./FollowTag";
import CardGo from "./CardGo";
import WorkBadge from "./WorkBadge";
import { loop, onLive, reduced, watch } from "../lib/motion";

// The home work row under the verb title (owner, 2 Dec 2026: "make unlimited scroll and view all button"). Every project
// as the case study work card, in a row that never ends: three copies side by side, and whenever the scroll passes into
// the first or last copy it jumps back by one copy's width, which looks identical. It drifts slowly once the visitor is
// live and the row is on screen; hover or focus holds it, and the first swipe, drag, sideways wheel or key stops the
// drift for the rest of the visit on every autoplaying card (shared "pa-stop", DESIGN.md: carousels autoplay only until
// the first interaction). Scrolling by hand keeps wrapping. Reduced motion: no drift, the row still wraps.
const SPEED = 0.03; // px per ms, about 30px a second
let stoppedAll = false;

export default function WorkLoop({ items }) {
  const track = useRef(null);
  const n = items.length;
  useEffect(() => {
    const t = track.current;
    if (!t || n < 2) return undefined;
    const span = () => (t.children[n] ? t.children[n].offsetLeft - t.children[0].offsetLeft : 0);
    // Start on the middle copy so the row can move both ways from the first frame.
    const start = () => { const s = span(); if (s) t.scrollLeft = s; };
    start();
    let pos = t.scrollLeft;
    const wrap = () => {
      const s = span(); if (!s) return;
      if (t.scrollLeft < s * 0.5) { t.scrollLeft += s; pos += s; }
      else if (t.scrollLeft > s * 1.5) { t.scrollLeft -= s; pos -= s; }
    };
    t.addEventListener("scroll", wrap, { passive: true });
    const ro = new ResizeObserver(start);
    ro.observe(t);

    let vis = false, hold = false, live = false, stopLoop = null;
    const quit = () => { if (!stoppedAll) { stoppedAll = true; window.dispatchEvent(new Event("pa-stop")); } run(); };
    const run = () => {
      const on = vis && live && !hold && !stoppedAll && !document.hidden && !reduced();
      if (on && !stopLoop) {
        pos = t.scrollLeft;
        stopLoop = loop((now, dt) => { pos += Math.min(dt, 64) * SPEED; t.scrollLeft = pos; });
      } else if (!on && stopLoop) { stopLoop(); stopLoop = null; }
    };
    const onStop = () => { stoppedAll = true; run(); };
    const holdOn = () => { hold = true; run(); };
    const holdOff = () => { hold = false; run(); };
    const onWheel = (e) => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) quit(); };
    t.addEventListener("pointerdown", quit); t.addEventListener("touchstart", quit, { passive: true });
    t.addEventListener("keydown", quit); t.addEventListener("wheel", onWheel, { passive: true });
    t.addEventListener("pointerenter", holdOn); t.addEventListener("pointerleave", holdOff);
    t.addEventListener("focusin", holdOn); t.addEventListener("focusout", holdOff);
    window.addEventListener("pa-stop", onStop);
    document.addEventListener("visibilitychange", run);
    const offVis = watch(t, (v) => { vis = v; run(); }, { threshold: 0.3 });
    const offLive = onLive(() => { live = true; run(); });
    return () => {
      if (stopLoop) stopLoop();
      offVis(); if (offLive) offLive(); ro.disconnect();
      t.removeEventListener("scroll", wrap);
      t.removeEventListener("pointerdown", quit); t.removeEventListener("touchstart", quit);
      t.removeEventListener("keydown", quit); t.removeEventListener("wheel", onWheel);
      t.removeEventListener("pointerenter", holdOn); t.removeEventListener("pointerleave", holdOff);
      t.removeEventListener("focusin", holdOn); t.removeEventListener("focusout", holdOff);
      window.removeEventListener("pa-stop", onStop);
      document.removeEventListener("visibilitychange", run);
    };
  }, [n]);

  const all = [...items, ...items, ...items];
  return (
    <ul className="wl" ref={track} data-drag="" aria-label="Work">
      {all.map((o, i) => {
        const copy = i < n || i >= 2 * n; // only the middle copy is read out and focusable
        return (
          <li key={`${o.slug}-${i}`} aria-hidden={copy || undefined}>
            <Link prefetch={false} href={`/work/${o.slug}/`} className="work-card" tabIndex={copy ? -1 : undefined} draggable={false}>
              <span className="work-media">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={o.small} width={o.smallW} height={Math.round((o.smallW * o.h) / o.w)} alt={copy ? "" : o.alt} loading="lazy" draggable={false} />
                <WorkBadge slug={o.slug} />
                <FollowTag />
              </span>
              <span className="work-meta">
                <span className="work-title">{o.title}</span>
                <span className="work-sub">{o.sub}</span>
                <CardGo>See the case study</CardGo>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
