import Link from "next/link";
import CallIcon from "./CallIcon";
import { MONTHLY_FROM, MONTHLY_TERMS, usd } from "../lib/plans";

export default function Engagements({ standalone = false }) {
  if (!standalone) return (
    <section className="engagements engagement-compact stack" id="engagements" aria-labelledby="engagement-h">
      <header><h2 id="engagement-h">Need ongoing <span className="t2">design support?</span></h2><p className="work-lede">A dedicated senior designer for your product backlog, without a full-time hire.</p></header>
      <p className="engagement-note"><Link prefetch={false} href="/pricing/">See how the design membership works</Link></p>
    </section>
  );
  return (
    <section className="engagements stack membership-section" id="engagements" aria-label="Monthly design membership">
      <article className="engagement-card membership-card">
        <header className="membership-masthead">
          <div className="membership-identity">
            <span className="membership-brand" aria-label="Sam Vllaco">Sam<span aria-hidden="true" /></span>
            <span className="membership-status">Availability on request</span>
          </div>
          <h2>Monthly membership</h2>
          <p className="engagement-fit">For product teams that need ongoing design without hiring full time.</p>
        </header>
        <div className="engagement-price"><span>Starting at · USD</span><div className="membership-rate"><b>{usd(MONTHLY_FROM)}</b><span>/ month</span></div></div>
        <ul className="membership-features">
          {["Product UI/UX, new features and design systems","Unlimited queued requests, one active at a time","Most requests back in about 48 hours; larger work in stages","Shared request board and weekly check-in","Developer-ready Figma files you own"].map(item=><li key={item}><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12 4 4L19 6"/></svg><span>{item}</span></li>)}
        </ul>
        <Link prefetch={false} href="/book/?offer=monthly" className="hero2-btn hero2-btn-primary">Discuss membership<CallIcon /></Link>
        <p className="engagement-terms">{MONTHLY_TERMS}</p>
      </article>
    </section>
  );
}
