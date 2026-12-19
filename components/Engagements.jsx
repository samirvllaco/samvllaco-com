import Link from "next/link";

// The one ongoing-work section on the home page. It used to be the membership teaser with the two priced cards
// (sprint week and month) and a link to /pricing/; both the cards and that page went on 19 Dec 2026 when the owner
// took every service price off the site ("remove all pricing ... this should be sharable and more act like
// portfolio"). What is left says the shape of the work and sends people to the services, so the home page still
// answers "can I keep you on this?" without naming a number. No price belongs in this file again (see lib/plans.js).
export default function Engagements() {
  return (
    <section className="engagements engagement-compact stack" id="engagements" aria-labelledby="engagement-h">
      <header>
        <h2 id="engagement-h">Need ongoing <span className="t2">design support?</span></h2>
        <p className="work-lede">A senior designer on your product backlog, without a full-time hire. Scoped with you on a call, then the same person from the first screen to the handover.</p>
      </header>
      <p className="engagement-note"><Link prefetch={false} href="/services/">See what I can help with</Link></p>
    </section>
  );
}
