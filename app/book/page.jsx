import { PROJECT_FROM, usd } from "../../lib/plans";
import CalFrame from "../../components/CalFrame";
import { BookAlt } from "../../components/BookBand";
import ContactSwitch from "../../components/ContactSwitch";
import FaProof from "../../components/FaProof";
import { PROOF, LOGOS, WORKSHOTS, WALL_SHOTS } from "../../lib/proof";
import { SITE, BOOKING_URL, EMAIL } from "../../lib/site";

const TITLE = "Start a project with Sam Vllaco";
const DESC = `Book a free 30-minute call or send a message. Fixed-scope projects start at ${usd(PROJECT_FROM)}.`;

export const metadata = {
  title: "Start a project",
  description: DESC,
  alternates: { canonical: "/book/" },
  openGraph: { title: TITLE, description: DESC, url: "/book/", type: "website", images: [{ url: "/og-book-call-2.jpg", width: 1200, height: 630, alt: "Book a strategy design call. Sam Vllaco holding a laptop." }] },
  twitter: { card: "summary_large_image", title: TITLE, description: DESC, images: ["/og-book-call-2.jpg"], site: SITE.handle, creator: SITE.handle },
};


// Just the calendar, full width (owner, 27 Nov 2026). What people need and their budget are asked in Cal.com's own
// booking form, so every answer lands with the booking ("we use cal.com for now, we can't track it" on the site).
export default function Book() {
  return (
    <div className="wrap page pg svc">
      <header className="case-head ph-std">
        <h1>Let’s talk about your <span className="t2">product</span></h1>
        <p className="lede">Book a free 30-minute call or send a message. We’ll clarify what you need, discuss the scope and agree on a next step. Fixed-scope projects start at {usd(PROJECT_FROM)}.</p>
        <p className="fa-small">Prefer not to use the calendar? <a href="/book/?contact=message">Send a message instead</a> or email <a href={`mailto:${EMAIL}`}>{EMAIL}</a>{BOOKING_URL ? <> · <a href={BOOKING_URL} target="_blank" rel="noopener noreferrer">Open calendar directly</a></> : null}</p>
      </header>
      <div className="book-split is-full">
      {BOOKING_URL ? (
        <section className="book-cal" id="calendar" aria-label="Book a call or send a message">
          <ContactSwitch aside={<FaProof items={PROOF} logos={LOGOS} work={WORKSHOTS} wall={WALL_SHOTS} />} call={<><CalFrame src={`${BOOKING_URL}?embed=true&theme=dark&layout=month_view&ui.color-scheme=dark`} /><BookAlt /></>} />
        </section>
      ) : null}
      </div>
    </div>
  );
}
