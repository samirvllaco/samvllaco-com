import Link from "next/link";
import CallIcon from "./CallIcon";
import { PROJECT_FROM, TRIAL_WEEK, MONTHLY_FROM, TRIAL_REFUND_PCT, usd } from "../lib/plans";

// The three engagement models are distinct from the service catalog. Prices come
// from the existing approved offer, not from speculative package pricing.
const OPTIONS = [
  { id: "trial", title: "Trial week", price: usd(TRIAL_WEEK), unit: "for one week", fit: "Try working with me before committing to a project.", items: ["One agreed product problem", "Visible progress in Figma", "Keep the work from the week"], terms: `${TRIAL_REFUND_PCT}% back if it is not a fit.`, cta: "Discuss a trial week" },
  { id: "project", title: "Fixed-scope project", price: `From ${usd(PROJECT_FROM)}`, unit: "per project", fit: "You have a defined launch, redesign or product milestone.", items: ["Scope and timeline agreed in writing", "Design and delivery for the agreed scope", "Organized files and handover"], terms: "A fixed quote before work begins.", cta: "Discuss your project" },
  { id: "monthly", title: "Fractional design partnership", price: `From ${usd(MONTHLY_FROM)}`, unit: "per month", fit: "Get ongoing senior design support without a full-time hire.", items: ["One active design request at a time", "Shared request board and regular updates", "Ongoing product and UX improvements"], terms: "Pause or cancel monthly, as agreed in writing.", cta: "Discuss monthly support" },
];

export default function Engagements({ standalone = false }) {
  if (!standalone) return (
    <section className="engagements engagement-compact stack" id="engagements" aria-labelledby="engagement-h">
      <header><h2 id="engagement-h">Ways to <span className="t2">work with me</span></h2><p className="work-lede">Choose the kind of support that fits your product and your team.</p></header>
      <ul className="engagement-simple">
        {OPTIONS.map(o => <li key={o.id}><h3>{o.title}</h3><p>{o.fit}</p></li>)}
      </ul>
      <p className="engagement-note"><Link prefetch={false} href="/pricing/">Compare engagement options and pricing</Link></p>
    </section>
  );
  return (
    <section className="engagements stack" id="engagements" aria-labelledby={standalone ? undefined : "engagement-h"} aria-label={standalone ? "Engagement options" : undefined}>
      {standalone ? null : <header><h2 id="engagement-h">Choose how to <span className="t2">work with me</span></h2><p className="work-lede">Start small, get a fixed quote for a project, or keep a senior designer on your team.</p></header>}
      <div className="engagement-grid">
        {OPTIONS.map(o => <article key={o.id} className="engagement-card">
          <h3>{o.title}</h3>
          <p className="engagement-fit">{o.fit}</p>
          <div className="engagement-price"><b>{o.price}</b><span>{o.unit}</span></div>
          <ul>{o.items.map(item => <li key={item}>{item}</li>)}</ul>
          <p className="engagement-terms">{o.terms}</p>
          <Link prefetch={false} href={`/book/?offer=${o.id}`} className={`hero2-btn ${o.id === "project" ? "hero2-btn-primary" : "hero2-btn-light"}`}>{o.cta}<CallIcon /></Link>
        </article>)}
      </div>
      <p className="engagement-note">Not sure which option fits? <Link href="/book/?contact=call" prefetch={false}>Book a free 15-minute call</Link>.{standalone ? null : <> <Link href="/pricing/" prefetch={false}>Compare all options.</Link></>}</p>
    </section>
  );
}
