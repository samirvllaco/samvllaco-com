import { TRIAL_WEEK, PROJECT_FROM, MONTHLY_FROM, TRIAL_REFUND_PCT, usd } from "../lib/plans";
import CallIcon from "./CallIcon";
import SilkLoop from "./SilkLoop";

// Trial week (owner, 27 Nov 2026: "a good section to add on the home page before the FAQ"; $1,500 since 30 Nov 2026).
// Price card (owner, 3 Dec 2026: "apply all" from the section-by-section artifact, after Dabbit, Quicken and HoneyBook on
// Mobbin): words left, a lit price card right with the price large, what the week includes, the refund beside the price
// and one button. Terms only from lib/plans.js. No conversion stat: there is no real number for it yet.
const TICK = <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>;

export default function TrialWeek() {
  return (
    <section className="tw tw-v2" id="trial" aria-labelledby="tw-h" data-bg="#0e0e10">
      <div className="tw-copy">
        <h2 id="tw-h">Start with a trial week</h2>
        <p>One week on a real problem in your product, so you see how I think, how fast I move and what the files look like. If it fits, the full project starts from there, from {usd(PROJECT_FROM)}, or keep me on a monthly plan from {usd(MONTHLY_FROM)} a month.</p>
        <p className="tw-pause">
          <i aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M0 0ZM2.25 12c0-5.385 4.365-9.75 9.75-9.75s9.75 4.365 9.75 9.75-4.365 9.75-9.75 9.75S2.25 17.385 2.25 12ZM9 8.25a.75.75 0 0 0-.75.75v6c0 .414.336.75.75.75h.75a.75.75 0 0 0 .75-.75V9a.75.75 0 0 0-.75-.75H9Zm5.25 0a.75.75 0 0 0-.75.75v6c0 .414.336.75.75.75H15a.75.75 0 0 0 .75-.75V9a.75.75 0 0 0-.75-.75h-.75Z" /></svg></i>
          <span><b>Pause anytime.</b> On the monthly plan from {usd(MONTHLY_FROM)}, pause or cancel whenever you need.</span>
        </p>
        <div className="tw-go btn-row">
          <a className="hero2-btn hero2-btn-light" href="/work/">See my work</a>
        </div>
      </div>
      {/* Sam's chrome silk flows behind the offer (owner, 4 Dec 2026), drawn live so its loop has no seam. The eclipse
          sphere that sat here first is gone ("remove the sphere in price CTA, doesn't make sense"). */}
      <SilkLoop className="tw-silk" min={901} />
      <div className="tw-card lit-card">
        <p className="tw-label">Trial week</p>
        <div className="tw-price-row">
          <b className="tw-price">{usd(TRIAL_WEEK)}</b>
          <span className="tw-per">one week</span>
        </div>
        <p className="tw-back">{TICK}{TRIAL_REFUND_PCT}% back if it isn&apos;t a fit, no questions asked</p>
        <ul className="tw-ticks">
          <li>{TICK}One real problem in your product, designed</li>
          <li>{TICK}You see how I think and how fast I move</li>
          <li>{TICK}You keep everything I made that week</li>
          <li>{TICK}If it fits, the project starts from {usd(PROJECT_FROM)}</li>
        </ul>
        <a className="hero2-btn hero2-btn-primary" href="/book/">Start a trial week<CallIcon /></a>
      </div>
    </section>
  );
}
