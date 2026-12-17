import Link from "next/link";
import CallIcon from "./CallIcon";
import { HOURLY, TIERS, SPRINT_WEEK, tierRate, tierOff, usd } from "../lib/plans";

const TICK = <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12 4 4L19 6" /></svg>;

// The hours ladder (owner, 18 Dec 2026: "need plans like this + hourly rate fixed as-well", "hourly rate 65$").
// One row per way to buy, cheapest commitment first, each showing the hours it buys and what that works out to an
// hour. The percentage is measured against the no-commitment rate, so the reader can check every number on the row
// instead of being told it is a saving. Rates and hours come from lib/plans.js; nothing here is typed twice.
export default function Tiers() {
  const rows = [
    { id: "hourly", name: "Hourly", price: usd(HOURLY), unit: "/ hour", label: "Time", hours: "As much or as little as you need", rate: usd(HOURLY), off: 0, fit: "A small defined piece of work: a landing page, a flow, a set of screens. No commitment of any kind." },
    { id: "week", name: "Sprint week", price: usd(SPRINT_WEEK), unit: "/ week", label: "Time a week", hours: `${Math.round(SPRINT_WEEK / HOURLY)} hours`, rate: usd(HOURLY), off: 0, fit: "One focused week on one problem, booked a week at a time. The same rate as hourly, bought as a block." },
    ...TIERS.map((t) => ({ id: t.id, name: t.name, price: usd(t.mo), unit: "/ month", label: "Time a month", hours: `${t.hours} hours`, rate: usd(tierRate(t)), off: tierOff(t), fit: t.fit })),
  ];

  return (
    <section className="tiers" aria-labelledby="tiers-h">
      <h2 id="tiers-h">Buy more time, <span className="t2">pay less an hour</span></h2>
      <p className="tiers-lede">Every row is the same work by the same person. The only thing that changes is how much time you commit to up front, and what that works out to an hour.</p>
      <ul className="tiers-list">
        {rows.map((r) => (
          <li key={r.id} className="tier">
            <div className="tier-id">
              <b className="tier-name">{r.name}{r.off ? <span className="tier-off">-{r.off}%</span> : null}</b>
              <span className="tier-price"><b>{r.price}</b><span>{r.unit}</span></span>
            </div>
            <p className="tier-fit">{r.fit}</p>
            <ul className="tier-facts">
              <li>{TICK}<span>{r.label}: <b>{r.hours}</b></span></li>
              <li>{TICK}<span>Works out at: <b>{r.rate} an hour</b></span></li>
            </ul>
            <Link prefetch={false} className="hero2-btn hero2-btn-light tier-go" href={`/book/?offer=${r.id}`}>Talk it through<CallIcon /></Link>
          </li>
        ))}
      </ul>
      <p className="tiers-note">Hours are the time I commit to in a month, not a timesheet you are billed against. I am one person, so the ladder stops at a full-time month: anyone promising more than that is quoting you a team.</p>
    </section>
  );
}
