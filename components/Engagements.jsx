import Link from "next/link";
import CallIcon from "./CallIcon";
import TimezoneCard from "./TimezoneCard";
import { MONTHLY_TERMS } from "../lib/plans";

// The ongoing-work section, which closes the home page (owner, 19 Dec 2026: "not fan of how everything is laid out").
//
// It was the membership teaser with two priced cards until the morning of 19 Dec, when every service price came off
// the site. What was left was a section-size heading, two lines and a plain underlined text link, 158px tall with the
// whole right half empty, sitting between the reviews and How I work. It read as something half removed, which is
// exactly what it was.
//
// Now it closes the page against the booking band, in two columns: the offer on the left with a real button, and the
// time zone card on the right, which used to hang off the foot of the reviews. "Will our hours overlap" is a question
// someone asks at the moment they are deciding to book, not while they are reading a review, and the card fills the
// half that was empty. The card gives up its own button here (cta={false}) so the section asks once, not twice.
//
// No price belongs in this file again: see lib/plans.js.
export default function Engagements() {
  return (
    <section className="engagements eg2" id="engagements" aria-labelledby="engagement-h">
      <div className="eg2-say">
        <h2 id="engagement-h">Need ongoing <span className="t2">design support?</span></h2>
        <p>A senior designer on your product backlog, without a full-time hire. Scoped with you on a call, then the same person from the first screen to the handover.</p>
        <ul className="eg2-list">
          <li>Design most weeks, month to month</li>
          <li>One request at a time, on a shared board</li>
          <li>Your own Figma from day one</li>
        </ul>
        <div className="eg2-go btn-row">
          <Link className="hero2-btn hero2-btn-primary" prefetch={false} href="/book/">Discuss your project<CallIcon /></Link>
          <Link className="hero2-btn hero2-btn-light" prefetch={false} href="/services/">See what I can help with</Link>
        </div>
        {/* Only Sam sets these terms, so they are read from lib/plans.js and never typed here (ds-css promise check). */}
        <p className="eg2-terms">{MONTHLY_TERMS}</p>
      </div>
      <TimezoneCard cta={false} />
    </section>
  );
}
