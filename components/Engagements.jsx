import Link from "next/link";
import CallIcon from "./CallIcon";
import { MONTHLY_FROM, usd } from "../lib/plans";

export default function Engagements({ standalone = false }) {
  if (!standalone) return (
    <section className="engagements engagement-compact stack" id="engagements" aria-labelledby="engagement-h">
      <header><h2 id="engagement-h">Need ongoing <span className="t2">design support?</span></h2><p className="work-lede">Work directly with me as your senior design partner, month to month.</p></header>
      <p className="engagement-note"><Link prefetch={false} href="/pricing/">Explore the design membership</Link></p>
    </section>
  );
  return (
    <section className="engagements stack membership-section" id="engagements" aria-label="Monthly design membership">
      <article className="engagement-card membership-card">
        <h2>Monthly membership</h2>
        <p className="engagement-fit">One senior designer, whenever your product needs design support.</p>
        <div className="engagement-price"><b>{usd(MONTHLY_FROM)}</b><span>Starting price per month · USD</span></div>
        <ul className="membership-features">
          {["Ongoing UI/UX and product design","One active request at a time","Shared request board and regular updates","Developer-ready Figma files and handover","Month-to-month flexibility"].map(item=><li key={item}><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12 4 4L19 6"/></svg><span>{item}</span></li>)}
        </ul>
        <Link prefetch={false} href="/book/?offer=monthly" className="hero2-btn hero2-btn-primary">Discuss membership<CallIcon /></Link>
        <p className="engagement-terms">Pause or cancel monthly, as agreed in writing. Confirm scope and billing before starting.</p>
      </article>
    </section>
  );
}
