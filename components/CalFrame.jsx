"use client";
import { useEffect, useRef, useState } from "react";
import { EMAIL } from "../lib/site";
import { conversion } from "../lib/conversion";
import { INTENTS, readIntent, intentLine } from "../lib/intent";
import { bookingSuccessListener, isBookingOrigin } from "../lib/booking-success.mjs";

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

// Brand blue on the picked day, buttons and links (owner, 1 Dec 2026: "use our brand color here"). The calendar lives in
// Cal.com's own frame and can't read the site's tokens, so their values are read here and sent with the "ui" message.
const tok = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const withBrand = () => {
  const blue = tok("--blue-500"), sky = tok("--blue-300"), white = tok("--white") || "white";
  if (!blue) return UI;
  return { ...UI, styles: { ...UI.styles, branding: { brandColor: blue, darkBrandColor: blue } },
    cssVarsPerTheme: { dark: { ...UI.cssVarsPerTheme.dark, "cal-brand": blue, "cal-brand-emphasis": sky || blue, "cal-brand-text": white } } };
};

export default function CalFrame({ src }) {
  const ref = useRef(null);
  // The calendar (about 5 MB from Cal.com) loads only when the frame is about a screen away, not with the page: on a slow
  // phone connection it held the page's load for 15 s (QA on throttled 3G, 29 Nov 2026). The frame keeps its height.
  const [near, setNear] = useState(false);
  // Loading and fallback (break-ui, 30 Nov 2026: an empty box while Cal.com loads, or forever when a blocker stops it,
  // reads as a broken site): a quiet placeholder until Cal.com first talks to us, and if it hasn't after 8 seconds, a
  // short note with the direct booking link and the email.
  const [ready, setReady] = useState(false);
  const [stuck, setStuck] = useState(false);
  // A time picked on the How I work booking card comes as ?date=&slot= and opens straight on that time's form.
  const [pre, setPre] = useState("");
  const [note, setNote] = useState("");
  useEffect(() => {
    const q = new URLSearchParams(location.search), d = q.get("date"), t = q.get("slot");
    // The card clicked earlier in this visit (or ?offer=) starts the booking form's notes (lib/intent.js).
    const asked = q.get("offer"), line = intentLine(Object.hasOwn(INTENTS, asked) ? asked : readIntent());
    if (line) setNote(`&notes=${encodeURIComponent(`Interested in: ${line}`)}`);
    if (d && /^\d{4}-\d{2}-\d{2}$/.test(d)) setPre(`&date=${d}&month=${d.slice(0, 7)}` + (t && !isNaN(Date.parse(t)) ? `&slot=${encodeURIComponent(t)}` : ""));
  }, []);
  useEffect(() => {
    if (!near || ready) return undefined;
    const t = setTimeout(() => setStuck(true), 8000);
    return () => clearTimeout(t);
  }, [near, ready]);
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
    const send = (origin) => { const f = ref.current; if (f && f.contentWindow && isBookingOrigin(origin)) { f.contentWindow.postMessage({ originator: "CAL", method: "ui", arg: withBrand() }, origin); sent++; } };
    const reportBooking = bookingSuccessListener(() => ref.current?.contentWindow, () => conversion("booking_submitted"));
    const onMsg = (e) => {
      reportBooking(e);
      const f = ref.current;
      if (!f || e.source !== f.contentWindow || !isBookingOrigin(e.origin)) return;
      const d = e.data;
      if (!d || d.originator !== "CAL") return;
      setReady(true);
      if (sent < 3) send(e.origin);
      if (d.type === "__dimensionChanged" && Number.isFinite(d.data?.iframeHeight) && d.data.iframeHeight > 200 && d.data.iframeHeight <= 5000) {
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
  const direct = src ? src.split("?")[0] : "";
  return (
    <div className="cal-clip">
      <iframe ref={ref} src={near ? src + pre + note : undefined} title="Booking calendar" loading="lazy" />
      {ready ? null : (
        <div className={`cal-wait${stuck ? " is-stuck" : ""}`} role="status">
          {stuck ? (
            <>
              <b>The calendar is taking a while.</b>
              <span>Some networks and ad blockers stop it. You can book on Cal.com directly, or email me.</span>
              <span className="cal-wait-go">
                <a className="hero2-btn hero2-btn-light" href={direct} target="_blank" rel="noopener noreferrer">Open the calendar</a>
                <a className="cal-wait-mail" href={`mailto:${EMAIL}`}>{EMAIL}</a>
              </span>
            </>
          ) : (
            <>
              <span className="cal-sk" aria-hidden="true"><i /><i /><i /><i /><i /><i /><i /><i /></span>
              <span>Loading the calendar…</span>
            </>
          )}
        </div>
      )}
    </div>
  );
}
