import { TRIAL_WEEK, PROJECT_FROM, MONTHLY_FROM, TRIAL_REFUND_PCT, usd } from "../lib/plans";
import CallIcon from "./CallIcon";

// Trial week (owner, 27 Nov 2026: "a good section to add on the home page before the FAQ"; $1,500 since 30 Nov 2026). A closing call, so
// it sits centred like the footer call. No conversion stat: there is no real number for it yet.
export default function TrialWeek() {
  return (
    <section className="tw" id="trial" aria-labelledby="tw-h" data-bg="#0e0e10">
      <h2 id="tw-h">Start with a trial week <span className="t2">for only</span> <mark className="tw-price">{usd(TRIAL_WEEK)}</mark></h2>
      <p>One week on a real problem in your product, so you see how I think, how fast I move and what the files look like. If it fits, the full project starts from there, from {usd(PROJECT_FROM)}, or keep me on a monthly plan from {usd(MONTHLY_FROM)} a month. If not, you keep everything I made that week.</p>
      <div className="tw-go btn-row">
        <a className="hero2-btn hero2-btn-primary" href="/book/">Start a trial week<CallIcon /></a>
        <a className="hero2-btn hero2-btn-light" href="/work/">See my work</a>
      </div>
      {/* Two promises (owner, 30 Nov 2026, after designjoy.co's guarantee cards; terms set by Sam: 50% back after the
          trial week, pause or cancel the monthly plan anytime). */}
      <ul className="tw-promise">
        <li>
          <i aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M0 0ZM2.25 12c0-5.385 4.365-9.75 9.75-9.75s9.75 4.365 9.75 9.75-4.365 9.75-9.75 9.75S2.25 17.385 2.25 12Zm13.36-1.814a.75.75 0 1 0-1.22-.872l-3.236 4.53L9.53 12.22a.75.75 0 0 0-1.06 1.06l2.25 2.25a.75.75 0 0 0 1.14-.094l3.75-5.25Z" /></svg></i>
          <b>Try it for a week</b>
          <span>Not happy after the trial week? Get {TRIAL_REFUND_PCT}% back, no questions asked.</span>
        </li>
        <li>
          <i aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M0 0ZM2.25 12c0-5.385 4.365-9.75 9.75-9.75s9.75 4.365 9.75 9.75-4.365 9.75-9.75 9.75S2.25 17.385 2.25 12ZM9 8.25a.75.75 0 0 0-.75.75v6c0 .414.336.75.75.75h.75a.75.75 0 0 0 .75-.75V9a.75.75 0 0 0-.75-.75H9Zm5.25 0a.75.75 0 0 0-.75.75v6c0 .414.336.75.75.75H15a.75.75 0 0 0 .75-.75V9a.75.75 0 0 0-.75-.75h-.75Z" /></svg></i>
          <b>Pause anytime</b>
          <span>On the monthly plan, pause or cancel whenever you need. Come back when you have the next thing to design.</span>
        </li>
      </ul>
    </section>
  );
}
