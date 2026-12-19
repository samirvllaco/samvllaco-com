import Link from "next/link";
import CallIcon from "./CallIcon";
import { HOURLY, MONTHLY_FROM, MONTHLY_TERMS, SPRINT_WEEK, TIERS, TRIAL_WEEK, TRIAL_REFUND_PCT, usd } from "../lib/plans";

// The planet mark and the line art over the lit corner, after the owner's reference (18 Dec 2026). Drawn here rather
// than as a picture so both take the card's own hue from currentColor, and so the sparkles sit in the washed area.
const ORB = <span className="mb-orb" aria-hidden="true" />;
const SWOOSH = (
  <svg className="mb-art" viewBox="0 0 260 150" aria-hidden="true" fill="none" preserveAspectRatio="xMaxYMin slice">
    <path d="M196 6c-34 6-54 26-58 52-3 21 10 36 33 36 26 0 44-18 44-41 0-19-12-33-31-37" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" opacity=".5" />
    <path d="M232 22c-46 2-78 24-84 56-4 24 11 42 38 42" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" opacity=".3" />
    <path d="M150 128c22 10 54 6 78-12" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" opacity=".22" />
    <g fill="currentColor">
      <circle cx="120" cy="34" r="1.4" opacity=".65" /><circle cx="168" cy="96" r="1" opacity=".45" />
      <circle cx="214" cy="60" r="1.2" opacity=".55" /><circle cx="96" cy="78" r="1" opacity=".35" />
      <circle cx="240" cy="104" r="1.4" opacity=".4" /><circle cx="140" cy="62" r=".9" opacity=".3" />
    </g>
  </svg>
);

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
          {SWOOSH}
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
          <p className="membership-hrs">About {Math.round(SPRINT_WEEK / HOURLY)} hours of design time, at my {usd(HOURLY)} base rate.</p>
          <p className="membership-math">Your first week is the trial week, {usd(TRIAL_WEEK)} with {TRIAL_REFUND_PCT}% back if it is not a fit.</p>
          <ul className="membership-features">{SPRINT.map(item => <li key={item}>{TICK}<span>{item}</span></li>)}</ul>
          <Link prefetch={false} href="/book/?offer=trial" className="hero2-btn hero2-btn-light">Book a week<CallIcon /></Link>
          <p className="engagement-terms">One week, one problem. Add weeks as you need them, or move to the month at any point.</p>
        </article>
        <article className="engagement-card membership-card">
          {SWOOSH}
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
          <p className="membership-math">Bought by the hour, {TIERS[0].hours} hours would cost {usd(TIERS[0].hours * HOURLY)}. The month is {usd(MONTHLY_FROM)}, so every hour costs less when you commit.</p>
          <ul className="membership-features">{MONTHLY.map(item => <li key={item}>{TICK}<span>{item}</span></li>)}</ul>
          <Link prefetch={false} href="/book/?offer=monthly" className="hero2-btn hero2-btn-primary">Discuss membership<CallIcon /></Link>
          <p className="engagement-terms">{MONTHLY_TERMS}</p>
        </article>
      </div>
    </section>
  );
}
