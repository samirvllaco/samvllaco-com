"use client";
import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import FollowTag from "./FollowTag";
import CardGo from "./CardGo";
import WorkBadge from "./WorkBadge";

// The home work row under the verb title (owner, 2 Dec 2026: "make unlimited scroll and view all button"). Every project
// as the case study work card, in a row that never ends: three copies side by side, and whenever the scroll passes into
// the first or last copy it jumps back by one copy's width, which looks identical. It does not move by itself (owner,
// 2 Dec 2026: "don't make autoscroll, just make them swipeable"): swipe, drag with a mouse (data-drag), sideways wheel
// or keys, and each card snaps into place.
export default function WorkLoop({ items }) {
  const track = useRef(null);
  const n = items.length;
  const [expanded, setExpanded] = useState(false);
  const initialScroll = useRef(0);
  useEffect(() => {
    const t = track.current;
    if (!t || n < 2 || expanded) return;
    const expand = () => { initialScroll.current = t.scrollLeft; setExpanded(true); };
    if (!("IntersectionObserver" in window)) { expand(); return; }
    const io = new IntersectionObserver(entries => {
      if (entries.some(e => e.isIntersecting)) { io.disconnect(); expand(); }
    }, { rootMargin: "300px 0px" });
    io.observe(t);
    return () => io.disconnect();
  }, [n, expanded]);
  useLayoutEffect(() => {
    const t = track.current;
    if (!t || n < 2 || !expanded) return undefined;
    // Set up when the row nears the screen, not on load: reading its widths and moving the scroll forced a layout while the
    // first screen was still hydrating (speed pass, 6 Dec 2026). Before that it simply shows its first copy.
    let stop = () => {};
    const init = () => {
      const span = () => (t.children[n] ? t.children[n].offsetLeft - t.children[0].offsetLeft : 0);
      // Start on the middle copy so the row can move both ways from the first frame.
      const s = span(); if (s) t.scrollLeft = s + initialScroll.current;
      const wrap = () => {
        if (t.matches(":focus-within")) return;
        const w = span(); if (!w) return;
        if (t.scrollLeft < w * 0.5) t.scrollLeft += w;
        else if (t.scrollLeft > w * 1.5) t.scrollLeft -= w;
      };
      t.addEventListener("scroll", wrap, { passive: true });
      let previousWidth = span();
      const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(() => {
        const width = span();
        if (!width || width === previousWidth) return;
        const position = previousWidth ? t.scrollLeft / previousWidth : 1;
        previousWidth = width;
        t.scrollLeft = width * position;
      }) : null;
      ro?.observe(t);
      stop = () => { ro?.disconnect(); t.removeEventListener("scroll", wrap); };
    };
    init();
    return () => stop();
  }, [n, expanded]);

  const all = expanded && n > 1 ? [...items, ...items, ...items] : items;
  return (
    <ul className="wl" ref={track} data-drag="" aria-label="Work">
      {all.map((o, i) => {
        const copy = expanded && n > 1 && (i < n || i >= 2 * n); // only the middle copy is read out and focusable
        return (
          <li key={`${o.slug}-${!expanded && n > 1 ? i + n : i}`} aria-hidden={copy || undefined}>
            <Link prefetch={false} href={`/work/${o.slug}/`} className="work-card" tabIndex={copy ? -1 : undefined} draggable={false}>
              <span className="work-media">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={o.small} width={o.smallW} height={Math.round((o.smallW * o.h) / o.w)} alt={copy ? "" : o.alt} loading="lazy" decoding="async" draggable={false} />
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
