import Engagements from "../../components/Engagements";
import Crumbs from "../../components/Crumbs";
import Faq from "../../components/Faq";
import Tiers from "../../components/Tiers";
import { HOURLY, MONTHLY_FROM, MONTHLY_TERMS, SPRINT_WEEK, PROJECT_FROM, TRIAL_WEEK, TRIAL_REFUND_PCT, TIERS, tierRate, usd } from "../../lib/plans";

// Title and description widened on 19 Dec 2026 (SEO audit, docs/SEO-PRICING-2026-12-19.md). They promised only the
// membership, which has been half of what this page sells since the sprint week went up on 17 Dec. "Membership"
// stays as the one keyword of its own section, so no other page has to move (one main keyword per page, seo.md).
export const metadata = { title: "UI/UX Design Pricing: Hourly, Weekly, Monthly", description: "What UI/UX design costs with me: an hourly rate, a sprint week, and a monthly membership with the hours each one buys. Prices and what is not included, in writing.", alternates: { canonical: "/pricing/" } };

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
  // Eight added 19 Dec 2026 from the SEO audit: the questions this price point raises that the first eight left
  // unanswered. Hours stay derived from lib/plans.js so the answers cannot drift from the cards above them.
  { q: "How many hours is a sprint week?", a: `A sprint week is about ${Math.round(SPRINT_WEEK / HOURLY)} hours of design time, which works out to a three day week at my base rate. It is time I commit to your work that week, not a timesheet I bill you against. If a week turns out to need less, I tell you rather than filling the hours.` },
  { q: "What happens if I need more than one week?", a: `You book the next one off the same board, or move to the month. There is nothing to renegotiate and no scope to re-sign. Most people who start with a sprint week and keep going move to the month, because four single weeks cost ${usd(SPRINT_WEEK * 4)} against ${usd(MONTHLY_FROM)}.` },
  { q: "Do unused hours roll over?", a: "No. Hours are time I hold in my calendar for you that month, so an unused hour is a week I could not sell to anyone else. If you know a quiet month is coming, drop to a sprint week for it and move back up afterwards. That flexibility is why the month can be paused." },
  { q: "Are revisions extra?", a: "No. Revisions are the work, not an add-on. A sprint week and a month both include revising what I designed until it is right. The only thing that costs more is changing what we agreed the work is, and I say so before I start rather than after." },
  { q: "Can I start small and move up?", a: `Yes, and most people do. The trial week is ${usd(TRIAL_WEEK)} with ${TRIAL_REFUND_PCT}% back if it is not a fit, so the cheapest way to find out whether we work well together is also the lowest risk one. Moving to the month afterwards takes a message.` },
  { q: "Who owns the files?", a: "You do, from day one. I work in your Figma rather than mine, so the file, the components and the design system are yours while the work is happening, not handed over at the end. If we stop, nothing has to be transferred and nothing is held back." },
  { q: "How quickly can you start?", a: "Usually one to two weeks, because I take one or two projects at a time. If you need something sooner, say so when you book the call: a sprint week is easier to slot in than a monthly commitment. I give you a real date rather than an optimistic one." },
  { q: "Do you work in my time zone?", a: "I am in Tirana and I work with clients across the US, Canada, Australia, the UK and the UAE. Most of the work is async, with written updates and a screen recording rather than standing calls, so the overlap matters less than it sounds." },
];

// A pricing page with no price in its structured data is invisible to the engines that read structured data for
// prices (SEO audit, 19 Dec 2026). Every figure is read from lib/plans.js, so this cannot drift from the cards.
const OFFERS = {
  "@context": "https://schema.org",
  "@type": "Service",
  serviceType: "UI/UX design",
  provider: { "@type": "Person", name: "Sam Vllaco", url: "https://samvllaco.com/" },
  areaServed: "Worldwide",
  url: "https://samvllaco.com/pricing/",
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "Ways to work together",
    itemListElement: [
      { "@type": "Offer", name: "Hourly", description: "Work small enough that scoping it would cost more than doing it.", priceSpecification: { "@type": "UnitPriceSpecification", price: String(HOURLY), priceCurrency: "USD", unitCode: "HUR" } },
      { "@type": "Offer", name: "Sprint week", description: `About ${Math.round(SPRINT_WEEK / HOURLY)} hours of design time, booked one week at a time with nothing scoped.`, priceSpecification: { "@type": "PriceSpecification", price: String(SPRINT_WEEK), priceCurrency: "USD" } },
      { "@type": "Offer", name: "Trial week", description: `The first sprint week, with ${TRIAL_REFUND_PCT}% back if it is not a fit.`, priceSpecification: { "@type": "PriceSpecification", price: String(TRIAL_WEEK), priceCurrency: "USD" } },
      ...TIERS.map((t) => ({ "@type": "Offer", name: `Monthly: ${t.name}`, description: `${t.hours} hours a month, ${usd(tierRate(t))} an hour.`, priceSpecification: { "@type": "PriceSpecification", price: String(t.mo), priceCurrency: "USD", billingDuration: 1, billingIncrement: 1 } })),
      { "@type": "Offer", name: "Scoped project", description: "A fixed price and timeline in writing before the work starts.", priceSpecification: { "@type": "PriceSpecification", minPrice: String(PROJECT_FROM), priceCurrency: "USD" } },
    ],
  },
};

export default function Pricing() {
  return <div className="wrap page stack-lg membership-page">
    <Crumbs items={[{ name: "Pricing", href: "/pricing/" }]} />
    <header className="case-head ph-std">
      <h1 id="engagement-h">UI/UX design <span className="t2">pricing</span></h1>
      <p className="ph-lede">Buy my time a week at a time at {usd(SPRINT_WEEK)} or a month at {usd(MONTHLY_FROM)}, or get a fixed-price project from {usd(PROJECT_FROM)}. You work with me, not with an account manager, and the price is in writing before anything starts.</p>
    </header>
    <Engagements standalone />
    <Tiers />

    <section className="sv-prose" aria-labelledby="pr-how-h">
      <h2 id="pr-how-h">How the pricing <span className="t2">works</span></h2>
      <p>Most design pricing is deliberately hard to compare. Agencies quote per project after a call, vetted networks publish no rate at all, and marketplaces show an hourly number that tells you nothing about whether the person is any good. So here is mine, written down, with the arithmetic shown. The base rate is {usd(HOURLY)} an hour with no commitment, and every plan below buys that same time cheaper by committing to more of it up front.</p>
      <p>A sprint week is {usd(SPRINT_WEEK)}. One week, one problem, nothing scoped in advance and no commitment after it. It suits a redesign of one flow, a UX audit with the top fixes made, or a landing page. Your first week is the trial week at the same price, with {TRIAL_REFUND_PCT}% back if it is not a fit, which means the most you can lose by trying this is {usd(Math.round(TRIAL_WEEK * (100 - TRIAL_REFUND_PCT) / 100))}.</p>
      <p>A month is {usd(MONTHLY_FROM)}. It reserves {TIERS[0].hours} hours of my time for your product, which would cost {usd(TIERS[0].hours * HOURLY)} at my base rate: the lower price is what you get for committing to the month. You queue requests and I work through them one at a time. {MONTHLY_TERMS} That is the right shape when design work keeps arriving, and the wrong shape when you have exactly one thing to build.</p>
      <p>A scoped project starts at {usd(PROJECT_FROM)}. You get a fixed price and a timeline in writing before I start, which is what most teams want when the work has a defined end and someone upstairs has to approve a number. The rate inside a project is higher than a sprint week because the price is fixed and the revisions are mine to absorb.</p>
      <p>What none of these include: an hourly meter running on your invoice, a minimum contract longer than a month, or a change in price if the work turns out harder than I estimated. If you want a rough figure for a project before we talk, the <a href="/tools/design-cost-calculator/">design cost calculator</a> gives a range from the kind of product and its size.</p>

      {/* Added 19 Dec 2026 (SEO audit): a price raises the question of what it buys, and the page answered it
          nowhere. Answer first in the opening sentence, per the AEO rule in seo.md. */}
      <h3 id="pr-pick-h">Sprint week or month, which one</h3>
      <p>Pick the week when you have one thing to fix and the month when design work keeps arriving. One flow, one audit, one landing page: that is a sprint week, and you owe nothing after it. A roadmap where something needs designing most weeks is the month, because the month buys the same hours for less than the week does. If you are not sure which you are, start with the trial week: it is the cheaper mistake.</p>
    </section>

    <section className="sv-prose" aria-labelledby="pr-buys-h">
      <h2 id="pr-buys-h">What a week of design <span className="t2">actually buys</span></h2>
      <p>A sprint week is about {Math.round(SPRINT_WEEK / HOURLY)} hours of design time, and here is where they go. Most weeks end with between three and eight screens designed properly: not three screens and a pile of variants, but the real states each one needs, which is where most handovers fall apart. Empty, loading, error, the long name, the zero case, the one with forty rows.</p>
      <p>Everything lands in your own Figma as you go, so you are never waiting for a handover to see progress. Components are built as components, spacing sits on a grid, and the file is one someone else can pick up. You get a screen recording walking through what changed and why, which is usually faster to watch than a call is to schedule.</p>
      <p>What a week does not buy is a finished product. One week is one problem solved well. If you need a whole app designed, that is a scoped project or several months, and I will tell you which before you book anything. Work like this is on my <a href="/work/">case studies</a>, including <a href="/work/marketing-dashboard/">a dashboard redesign</a> and <a href="/work/mobile-banking/">a banking app</a>. If you would rather see where your product stands first, the <a href="/free-audit/">free UX audit</a> costs nothing and the <a href="/services/ux-audit/">UX audit service</a> is the paid version of it.</p>
    </section>

    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(OFFERS) }} />

    <Faq items={FAQ} a="Questions" b="before you book" bg="var(--bg)" />
  </div>;
}
