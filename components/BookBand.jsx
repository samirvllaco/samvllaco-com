"use client";
import CalFrame from "./CalFrame";
import CopyEmailInline from "./HirePanelCopy";
import { useQrZoom } from "./QrZoom";
import { usePathname } from "next/navigation";
import { BOOKING_URL, SITE } from "../lib/site";
import { TRIAL_WEEK, usd } from "../lib/plans";

/* Booking calendar shown above the footer on every page except /book, which has its own. */
// The QR opens with GSAP (owner, 28 Nov 2026: "open qr code with gsap animation, smooth"): the small code flies from its
// place in the row to the middle of the screen while it grows, the white card opens round it and the words follow;
// closing flies it back. Reduced motion opens and closes at once.
export function BookAlt({ direct }) {
  const { pic, open, dialog } = useQrZoom();
  return (
    <div className="bb-alt">
      <div className="bb-alt-l">
        <p className="bb-alt-h"><b>Prefer to write?</b> <span><a href="/book/?contact=message">Send a message</a> or email me directly.{direct && BOOKING_URL ? <> Calendar not showing? <a href={BOOKING_URL} target="_blank" rel="noopener noreferrer">Open it directly<span className="sr-only"> (opens in a new tab)</span></a>.</> : null}</span></p>
        <div className="bb-alt-row">
          <a className="bb-x" href={SITE.links.x} target="_blank" rel="me noopener noreferrer"><i className="tg-ico" aria-hidden="true"><svg viewBox="0 0 24 24"><path style={{ fill: "#fff", stroke: "none" }} d="M17.75 3h3.07l-6.71 7.67L22 21h-6.18l-4.84-6.33L5.44 21H2.37l7.18-8.2L2 3h6.34l4.37 5.78zm-1.08 16.2h1.7L7.4 4.73H5.58z" /></svg></i>Message me on X<span className="sr-only"> (opens in a new tab)</span></a>
          <CopyEmailInline icon />
        </div>
      </div>
      <figure className="bb-qr">
        {/* Small in the row; click opens it big in the middle of the screen for a clean scan. */}
        <button type="button" className="bb-qr-pic" ref={pic} onClick={open} aria-haspopup="dialog">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/cal-qr.svg?v=1" width="96" height="96" alt="" loading="lazy" />
          <span className="sr-only">Show the booking QR code larger</span>
        </button>
        <figcaption><b>On your phone anyway?</b><span>Scan it and book in a minute. Click to enlarge.</span></figcaption>
      </figure>
      {dialog}
    </div>
  );
}

export default function BookBand() {
  const path = usePathname() || "";
  // Not on single articles either (owner, 28 Nov 2026: "hide contact from single blog"), nor on the free tools
  // (owner, 28 Nov 2026: "hide this from free tools": /tools/, each tool and the Slop Score).
  // Only the home page keeps the calendar band; every other page ends on the plain footer (owner, Loom 1 Dec 2026: "we can
  // remove the calendar and everything here and just keep the simple footer. You do the same treatment on all of the";
  // replaces the per-page list). /book/ has its own calendar.
  if (!BOOKING_URL || path !== "/") return null;
  return (
    <section className="wrap book-band bb-close" id="book" aria-labelledby="bb-h">
      {/* The closing call (owner, 3 Dec 2026: "apply all", after Notion, OpenTable and The Leap on Mobbin): one line over
          the calendar, the trial week as the quiet second way in. The calendar is the action, so no extra button. */}
      <header className="bb-close-head">
        <h2 id="bb-h">Your next product <span className="t2">starts with a conversation.</span></h2>
        <p>Tell me what you’re building in a free 15-minute call. No commitment. You get a plan and a fixed price in writing before any work starts. Or start small with <a href="/book/?offer=trial">a {usd(TRIAL_WEEK)} trial week</a>.</p>
        <p>Prefer not to use the embedded calendar? <a href="/book/?contact=message">Send a message instead</a> or <a href={BOOKING_URL} target="_blank" rel="noopener noreferrer">open the calendar directly<span className="sr-only"> (opens in a new tab)</span></a>.</p>
      </header>
      <div className="book-cal">
        <CalFrame src={`${BOOKING_URL}?embed=true&theme=dark&layout=month_view&ui.color-scheme=dark`} />
      </div>
      <BookAlt />
    </section>
  );
}
