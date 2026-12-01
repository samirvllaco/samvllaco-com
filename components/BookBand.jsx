"use client";
import CalFrame from "./CalFrame";
import CopyEmailInline from "./HirePanelCopy";
import { useQrZoom } from "./QrZoom";
import { usePathname } from "next/navigation";
import { BOOKING_URL, SITE } from "../lib/site";

/* Booking calendar shown above the footer on every page except /book, which has its own. */
// The QR opens with GSAP (owner, 28 Nov 2026: "open qr code with gsap animation, smooth"): the small code flies from its
// place in the row to the middle of the screen while it grows, the white card opens round it and the words follow;
// closing flies it back. Reduced motion opens and closes at once.
export function BookAlt() {
  const { pic, open, dialog } = useQrZoom();
  return (
    <div className="bb-alt">
      <div className="bb-alt-l">
        <p className="bb-alt-h"><b>Not a fan of calendars?</b> <span>Me neither. Just say hi.</span></p>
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
  if (!BOOKING_URL || path.startsWith("/book") || path.startsWith("/fix-ai-slop-ui") || path.startsWith("/tools") || path.startsWith("/slop-score") || path.startsWith("/writing/") || path.startsWith("/resources/")) return null; // Insights and Resources too (senior designer's Loom, 30 Nov 2026: "on blogs remove the product strategy call", "same on resources")
  return (
    <section className="wrap book-band" id="book" aria-label="Book a call">
      <div className="book-cal">
        <CalFrame src={`${BOOKING_URL}?embed=true&theme=dark&layout=month_view&ui.color-scheme=dark`} />
      </div>
      <BookAlt />
    </section>
  );
}
