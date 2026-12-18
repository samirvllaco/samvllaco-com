import Link from "next/link";
import CallIcon from "./CallIcon";
import { HOURLY, MONTHLY_FROM, MONTHLY_TERMS, SPRINT_WEEK, TIERS, TRIAL_WEEK, TRIAL_REFUND_PCT, usd } from "../lib/plans";

const ORB = <span className="mb-orb" aria-hidden="true" />;

const TICK = <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12 4 4L19 6" /></svg>;

// Two ways to buy the same work (owner, 17 Dec 2026): a week at a time, or the month. The month is deliberately priced
// under four sprint weeks, and the card says so with the arithmetic rather than the word "save", so the reason to
// subscribe is visible on the page instead of being something I have to explain on the call.
const SPRINT = ["A kickoff call, then daily progress", "Flows, UI and a clickable prototype", "Figma files your team can build from", "Development included: Webflow, Framer or a custom landing page", "Add more weeks as you need them"];
const MONTHLY = ["Product UI/UX, new features and design systems", "Unlimited queued requests, one active at a time", "Most requests back in about 48 hours; larger work in stages", "Shared request board and weekly check-in", "Developer-ready Figma files you own"];

export default function Engagements({ standalone = false }) {
  if (!standalone) return (
    <section className="engagements engagement-compact stack" id="engagements" aria-labelledby="engagement-h">
      <header><h2 id="engagement-h">Need ongoing <span className="t2">design support?</span></h2><p className="work-lede">A dedicated senior designer for your product backlog, without a full-time hire.</p></header>
      <p className="engagement-note"><Link prefetch={false} href="/pricing/">See how the design membership works</Link></p>
    </section>
  );
  return (
    <section className="engagements stack membership-section" id="engagements" aria-label="Design pricing">
      <div className="membership-grid">
        <article className="engagement-card membership-card membership-sprint">
          <header className="membership-masthead">
            {ORB}
            <div className="membership-identity">
              <span className="membership-brand" aria-label="Sam Vllaco">Sam<span aria-hidden="true" /></span>
              <span className="membership-status">Booked week by week</span>
            </div>
            <h2>Weekly sprint</h2>
            <p className="engagement-fit">For one focused week on one problem, with no commitment after it.</p>
          </header>
          <div className="engagement-price"><span>Per week · USD</span><div className="membership-rate"><b>{usd(SPRINT_WEEK)}</b><span>/ week</span></div></div>
          <p className="membership-hrs">{Math.round(SPRINT_WEEK / HOURLY)} hours of design time, at {usd(HOURLY)} an hour.</p>
          <p className="membership-math">Your first week is the trial week, {usd(TRIAL_WEEK)} with {TRIAL_REFUND_PCT}% back if it is not a fit.</p>
          <ul className="membership-features">{SPRINT.map(item => <li key={item}>{TICK}<span>{item}</span></li>)}</ul>
          <Link prefetch={false} href="/book/?offer=trial" className="hero2-btn hero2-btn-light">Book a week<CallIcon /></Link>
          <p className="engagement-terms">One week, one problem. Add weeks as you need them, or move to the month at any point.</p>
        </article>
        <article className="engagement-card membership-card">
          <header className="membership-masthead">
            {ORB}
            <div className="membership-identity">
              <span className="membership-brand" aria-label="Sam Vllaco">Sam<span aria-hidden="true" /></span>
              <span className="mb-tag">Most popular</span>
              <span className="membership-status">Availability on request</span>
            </div>
            <h2>Monthly membership</h2>
            <p className="engagement-fit">For product teams that need ongoing design without hiring full time.</p>
          </header>
          <div className="engagement-price"><span>Starting at · USD</span><div className="membership-rate"><b>{usd(MONTHLY_FROM)}</b><span>/ month</span></div></div>
          <p className="membership-hrs">{TIERS[0].hours} hours of design time, which works out at {usd(Math.round(TIERS[0].mo / TIERS[0].hours))} an hour.</p>
          <p className="membership-math">Four sprint weeks cost {usd(SPRINT_WEEK * 4)}. A month is {usd(MONTHLY_FROM)}, so you get the fourth week for nothing.</p>
          <ul className="membership-features">{MONTHLY.map(item => <li key={item}>{TICK}<span>{item}</span></li>)}</ul>
          <Link prefetch={false} href="/book/?offer=monthly" className="hero2-btn hero2-btn-primary">Discuss membership<CallIcon /></Link>
          <p className="engagement-terms">{MONTHLY_TERMS}</p>
        </article>
      </div>
    </section>
  );
}
