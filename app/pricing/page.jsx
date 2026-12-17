import Engagements from "../../components/Engagements";
import Crumbs from "../../components/Crumbs";
import Faq from "../../components/Faq";
import Tiers from "../../components/Tiers";
import { HOURLY, MONTHLY_FROM, MONTHLY_TERMS, SPRINT_WEEK, PROJECT_FROM, TRIAL_WEEK, TRIAL_REFUND_PCT, usd } from "../../lib/plans";

export const metadata = { title: "Monthly UI/UX Design Membership", description: "Work directly with Sam Vllaco, an independent senior product designer, through a monthly UI/UX design membership.", alternates: { canonical: "/pricing/" } };

// The page used to be a title and two cards, 196 words in total (owner, 18 Dec 2026: "use more content on sections ...
// full keywords"). "What does a UI/UX designer cost" is a question people type and that AI answers get asked, and this
// page had almost nothing written on it to answer with. Every price below is read from lib/plans.js, never typed.
const FAQ = [
  { q: "What does it cost to work with you?", a: `Three ways to buy the same work. A week is ${usd(SPRINT_WEEK)}, booked one week at a time with nothing scoped. A month is ${usd(MONTHLY_FROM)}, which is three sprint weeks, so four weeks of work costs less than four single weeks. A scoped project starts at ${usd(PROJECT_FROM)} with the price fixed in writing before I start.` },
  { q: "How does the trial week work?", a: `Your first week is ${usd(TRIAL_WEEK)}. If it is not a fit at the end of it, ${TRIAL_REFUND_PCT}% comes back and you keep everything I made that week. It is the same week as a sprint, so if it goes well you carry straight on.` },
  { q: "What is in the monthly membership?", a: "Product UI and UX, new features, design systems and landing pages. You queue requests on a shared board and I work on one at a time, most back in about 48 hours, larger work in stages. Development is included for Webflow, Framer or a custom marketing page. Files live in your own Figma from day one." },
  { q: "Can I pause or cancel?", a: `${MONTHLY_TERMS} The ${usd(MONTHLY_FROM)} month is the only commitment, and pausing is common around a launch or a quiet quarter. Work you have already had is yours either way.` },
  { q: "Why is a project week more expensive than a sprint week?", a: "A sprint week is sold one week at a time with nothing scoped and nothing promised past that week. A project carries the scoping, the revisions until it is right, and the risk of a price fixed in writing before any work starts. That is what the difference pays for." },
  { q: "Do you charge by the hour?", a: `Yes, ${usd(HOURLY)} an hour, for work small enough that scoping it would cost more than doing it. For anything bigger a week, a month or a fixed-price project is better for both of us: you get the number before it starts and neither of us is watching a clock. The hours in each plan are time I commit to, not a timesheet you are billed against.` },
  { q: "What is not included?", a: "I am one person, so a launch that needs motion, 3D, print and a brand system at the same time is not mine to take. Back-end work is not included. I take one or two projects at a time, so I am often booked a week or two out." },
  { q: "Who is this not for?", a: "Projects under $3,500, teams that need several designers working in parallel, and anyone who needs a vendor large enough to satisfy a procurement process. If the budget is smaller, the free UX audit is an honest place to start." },
];

export default function Pricing() {
  return <div className="wrap page stack-lg membership-page">
    <Crumbs items={[{ name: "Pricing", href: "/pricing/" }]} />
    <header className="case-head ph-std">
      <h1 id="engagement-h">Design <span className="t2">membership</span></h1>
      <p className="ph-lede">Two ways to buy the same work: a week at a time at {usd(SPRINT_WEEK)}, or a month at {usd(MONTHLY_FROM)}. You work with me, not with an account manager, and the price is in writing before anything starts.</p>
    </header>
    <Engagements standalone />
    <Tiers />

    <section className="sv-prose" aria-labelledby="pr-how-h">
      <h2 id="pr-how-h">How the pricing <span className="t2">works</span></h2>
      <p>Most design pricing is deliberately hard to compare. Agencies quote per project after a call, vetted networks publish no rate at all, and marketplaces show an hourly number that tells you nothing about whether the person is any good. So here is mine, written down, with the arithmetic shown. The base rate is {usd(HOURLY)} an hour with no commitment, and every plan below buys that same time cheaper by committing to more of it up front.</p>
      <p>A sprint week is {usd(SPRINT_WEEK)}. One week, one problem, nothing scoped in advance and no commitment after it. It suits a redesign of one flow, a UX audit with the top fixes made, or a landing page. Your first week is the trial week at the same price, with {TRIAL_REFUND_PCT}% back if it is not a fit, which means the most you can lose by trying this is {usd(Math.round(TRIAL_WEEK * (100 - TRIAL_REFUND_PCT) / 100))}.</p>
      <p>A month is {usd(MONTHLY_FROM)}. Four sprint weeks bought one at a time would be {usd(SPRINT_WEEK * 4)}, so the month is priced at three of them: you get the fourth week for nothing in exchange for committing to the month. You queue requests and I work through them one at a time. {MONTHLY_TERMS} That is the right shape when design work keeps arriving, and the wrong shape when you have exactly one thing to build.</p>
      <p>A scoped project starts at {usd(PROJECT_FROM)}. You get a fixed price and a timeline in writing before I start, which is what most teams want when the work has a defined end and someone upstairs has to approve a number. The rate inside a project is higher than a sprint week because the price is fixed and the revisions are mine to absorb.</p>
      <p>What none of these include: an hourly rate, a minimum contract longer than a month, or a change in price if the work turns out harder than I estimated. If you want a rough figure for a project before we talk, the design cost calculator gives a range from the kind of product and its size.</p>
    </section>

    <Faq items={FAQ} a="Questions" b="before you book" bg="var(--bg)" />
  </div>;
}
