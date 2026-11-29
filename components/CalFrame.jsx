"use client";
import { useEffect, useRef, useState } from "react";

// Booking calendar. Cal.com reports its own height, so the frame grows for the form step and never leaves a gap.
// Once Cal.com talks to us, we send it the site's colours through its embed "ui" message: a transparent page and
// the site's dark tones, so the calendar sits on the page with one frame instead of a black box around it.
const UI = {
  colorScheme: "dark",
  styles: { body: { background: "transparent" } },
  cssVarsPerTheme: {
    dark: {
      "cal-bg": "#0e0e10",
      "cal-bg-muted": "#141416",
      "cal-bg-subtle": "#1a1a1d",
      "cal-bg-emphasis": "#232326",
      "cal-border": "rgba(255, 255, 255, 0.12)",
      "cal-border-subtle": "rgba(255, 255, 255, 0.08)",
      "cal-border-booker": "rgba(255, 255, 255, 0.08)",
    },
  },
};

export default function CalFrame({ src }) {
  const ref = useRef(null);
  // The calendar (about 5 MB from Cal.com) loads only when the frame is about a screen away, not with the page: on a slow
  // phone connection it held the page's load for 15 s (QA on throttled 3G, 29 Nov 2026). The frame keeps its height.
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || near) return undefined;
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { setNear(true); io.disconnect(); } }, { rootMargin: "800px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, [near]);
  useEffect(() => {
    // The frame starts at the height Cal.com settles at (CSS), and before the visitor touches it, it only ever grows
    // (CLS fix, 28 Nov 2026): while loading, Cal.com reports a short height first and then the real one, which made the
    // page jump twice. Once the pointer or focus is in the calendar, every new height applies (steps, the form).
    let sent = 0, touched = false, settle = 0;
    const touch = () => { touched = true; };
    const fr = ref.current;
    if (fr) { fr.addEventListener("pointerenter", touch); fr.addEventListener("focus", touch); }
    const send = () => { const f = ref.current; if (f && f.contentWindow) { f.contentWindow.postMessage({ originator: "CAL", method: "ui", arg: UI }, "*"); sent++; } };
    const onMsg = (e) => {
      const f = ref.current;
      if (!f || e.source !== f.contentWindow) return;
      const d = e.data;
      if (!d || d.originator !== "CAL") return;
      if (sent < 3) send();
      if (d.type === "__dimensionChanged" && d.data && d.data.iframeHeight > 200) {
        const h = Math.ceil(d.data.iframeHeight);
        if (touched || h > f.offsetHeight) f.style.height = `${h}px`;
        // Cal.com first reports a tall loading height, then the real one (2172px, then 1188px on a phone with 8 slots).
        // Grow-only kept the tall one and left a big empty gap (owner, 29 Nov 2026: "fix empty space here"), so once the
        // reports stop for 700ms the frame takes the last height, smaller or not.
        clearTimeout(settle);
        settle = setTimeout(() => { if (ref.current) ref.current.style.height = `${h}px`; }, 700);
      }
    };
    window.addEventListener("message", onMsg);
    return () => { clearTimeout(settle); window.removeEventListener("message", onMsg); if (fr) { fr.removeEventListener("pointerenter", touch); fr.removeEventListener("focus", touch); } };
  }, []);
  // The Cal.com footer mark under the booker is clipped off: the frame sits in a clipping box and pulls
  // its last 80px (the branding strip) below the box edge (owner, 27 Nov 2026).
  return <div className="cal-clip"><iframe ref={ref} src={near ? src : undefined} title="Booking calendar" loading="lazy" /></div>;
}
