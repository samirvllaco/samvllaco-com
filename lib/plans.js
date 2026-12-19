// Design plans (updated 5 Dec 2026). Approved starting prices are public on /pricing/. Previous guidance: "add a range
// on contact, from 5-10k upwards"): projects start at PROJECT_FROM, the contact page asks for a budget from BUDGETS, and
// the home page offers a paid trial week. The EAA fix sprint starts at the trial week price (owner, 27 Nov 2026).
export const PROJECT_FROM = 3500; // owner, 11 Dec 2026: "say project start at 3500 not 5000 so i have competitive edge over designjoy" (was 5000)
export const BUDGETS = ["$1,500 to $5,000", "$5,000 to $10,000", "$10,000 to $25,000", "$25,000 to $50,000", "$50,000+"]; // the Cal.com booking form has the same ranges from $5,000 up; "$1,500 to $5,000" added 19 Dec 2026 (review loop: the trial week and sprints are $1,500 and projects start at $3,500, so a $5k floor turned away buyers the pricing page invites)
export const TRIAL_WEEK = 1500; // owner, 30 Nov 2026: "make one week $1,500" (was 2500)
// Guarantees Sam set himself (owner, 30 Nov 2026, after designjoy.co): the trial week comes with half back if it is not a
// fit, and a monthly plan from MONTHLY_FROM that can be paused or cancelled anytime. Only these terms go on the site.
export const TRIAL_REFUND_PCT = 50;
// Slop Score $5 report: money back on request (owner, 2 Dec 2026, asked: "Yes, add the refund line"). Sam refunds by hand in Stripe.
export const SLOP_REFUND = { lead: "Not useful?", link: "Email me", tail: "and I refund the", subject: "Slop Score refund" };
// Weekly sprint, published since 17 Dec 2026 (owner: "sprints are correct 1500 per week"). The same price as the trial
// week, because the trial week is the first sprint: half back if it is not a fit, then more weeks at the same rate.
export const SPRINT_WEEK = 1500;
// A week of a scoped, fixed-price project costs more than a sprint week, and the design cost calculator estimates with
// this one (17 Dec 2026). The two are not the same week: a sprint week is sold week by week off a shared board with
// nothing scoped and nothing promised beyond that week, while a project week carries the scoping, the revisions until
// it is right and the risk of a price fixed in writing before the work starts. Where either number appears in writing,
// say which week it is, or the two read as one price contradicting itself.
export const PROJECT_WEEK = 2500;
// Hourly rate and the monthly tiers (owner, 18 Dec 2026: "need plans like this + hourly rate fixed as-well",
// "hourly rate 65$"). $65 is the base rate with no commitment; a month buys hours in advance, so the rate inside a
// month is lower and the card shows the discount against $65 rather than claiming a saving nobody can check.
// The ladder stops at a real full-time month. I am one person: 160 hours is the ceiling, so a "150+ hours" tier like
// an agency's would be a promise I cannot keep. Hours are what I commit to in the month, not a timesheet to bill against.
export const HOURLY = 65;
export const TIERS = [
  { id: "parttime", name: "Part time", mo: 4500, hours: 75, fit: "A product that needs design most weeks, without a full-time hire." },
  { id: "most", name: "Most of the week", mo: 7000, hours: 125, fit: "An active roadmap where design is the thing holding up release." },
  { id: "dedicated", name: "Dedicated", mo: 8800, hours: 160, fit: "Your designer, full time on one product, in your stand-ups." },
];
// The effective hourly rate and how far it sits under the no-commitment rate, both worked out, never typed.
export const tierRate = (t) => Math.round(t.mo / t.hours);
export const tierOff = (t) => Math.round((1 - tierRate(t) / HOURLY) * 100);
// owner, 17 Dec 2026: "we can raise monthly a bit so sprints make sense". Four sprint weeks are usd(SPRINT_WEEK * 4), so
// the month has to sit under that and far enough under it that subscribing is obviously the cheaper way to buy a month.
// 4500 is exactly three sprint weeks, which is the whole argument: four weeks of work, pay for three. (3500 before, 5000
// before that.) Keep MONTHLY_FROM below SPRINT_WEEK * 4 whenever either price changes.
export const MONTHLY_FROM = 4500;
export const MONTHLY_TERMS = "Pause or cancel monthly, as agreed in writing. Confirm scope and billing before starting.";

export const PLANS = [
  { k: "Weekly sprint", tag: "Ship it fast", icon: "rocket", who: "Founders and early teams", mock: "phones",  lead: "One focused week on one problem.", eg: "Redesign your onboarding, or take a new feature from flow to final screens.", items: ["A kickoff call, then daily progress", "One request at a time, most back in about 48 hours", "Flows, UI and a clickable prototype", "Figma files your team can build from", "Development included: Webflow, Framer or a custom landing page", "Add more weeks as you need them"] },
  { k: "Monthly", tag: "Design on call", icon: "bolt", who: "Growing product teams", mock: "browser",  hot: true, lead: "Your designer on call, every week.", eg: "Ship new features each sprint while your product, site and brand stay consistent.", items: ["Unlimited requests, one at a time", "Most requests back in about 48 hours", "UI/UX, web, brand and marketing design", "Development included: Webflow, Framer or custom marketing pages", "A shared board and a weekly call", "Pause or cancel any month"] },
];

export const STEPS = [
  { t: "Subscribe", d: "Pick the weekly sprint or the monthly plan. I start with a short call, so I know your product before the first request." },
  { t: "Request", d: "Add what you need to a shared board: a screen, a flow, a landing page, a deck. As many requests as you like, worked on one at a time." },
  { t: "Receive", d: "Most requests come back in about 48 hours, as Figma files. Ask for changes until it is right, then I move to the next one." },
];

export const REQUESTS = ["Web apps", "Mobile apps", "Dashboards", "Landing pages", "Websites", "Design systems", "UX audits", "Prototypes", "Brand identity", "Logos", "Pitch decks", "Ad creatives", "Email design", "App store screenshots", "Social templates"];

export const WHY = [
  { t: "One fixed price", d: "The same amount every week or month. No hourly meter, no surprise invoice." },
  { t: "Fast turnaround", d: "Most requests are back in about 48 hours. Bigger ones are split into steps you see every day or two." },
  { t: "One senior designer", d: "You work with me from the first call to the last file. Nothing is passed to a junior or outsourced." },
  { t: "Pause or cancel", d: "Monthly runs month to month. Pause when you have nothing to design, come back when you do." },
  { t: "Revisions included", d: "Ask for changes until you are happy with the design. It does not cost more." },
  { t: "You own the files", d: "Organized Figma files, components and exports. Everything I make for you is yours." },
];

// Accessibility and Slop Score offers (owner, 25 Nov 2026). The only place these prices are set.
export const EAA_AUDIT_PRICE = 1500; // one-week EAA audit, 5 working days
export const MANAGED_FROM = 3000; // managed accessibility, per month, "from"
export const SLOP_REPORT_PRICE = 5; // full Slop Score AI report, one-time (owner, 25 Nov 2026: $5 by Stripe)
export const usd = (n) => `$${n.toLocaleString("en-US")}`;

// Offer ladder (owner, 25 Nov 2026): every way to work with Sam, smallest step first. Read by the chat facts.
export const LADDER = [
  { name: "Slop Score", price: "Free", who: "Anyone with a live site. See how AI-generated it looks.", href: "/slop-score/" },
  { name: "The 27 prompts book", price: "$12.99", who: "Builders who want to fix it themselves tonight.", href: "/fix-ai-slop-ui/" },
  { name: "Loom review", price: "$49 or $99", who: "Founders who want a designer's eyes on their product.", href: "/fix-ai-slop-ui/#options" },
  { name: "EAA audit", price: usd(EAA_AUDIT_PRICE), who: "Teams selling in the EU that need to know where they stand.", href: "/eaa-audit/" },
  { name: "Trial week", price: usd(TRIAL_WEEK), who: "Teams that want to see how I work before a full project.", href: "/book/?offer=trial" },
  { name: "Weekly sprint", price: `${usd(SPRINT_WEEK)} a week`, who: "One focused week on one problem, as many weeks as you need.", href: "/pricing/" },
  { name: "Design projects", price: `From ${usd(PROJECT_FROM)}`, who: "Websites, apps, redesigns and design systems, scoped and priced in writing after the first conversation.", href: "/book/?offer=project" },
  { name: "Monthly design partnership", price: `From ${usd(MONTHLY_FROM)} a month`, who: "Teams needing recurring senior product design. Cheaper than four sprint weeks.", href: "/book/?offer=monthly" },
  { name: "Managed accessibility", price: `From ${usd(MANAGED_FROM)} a month`, who: "Larger product teams that need to stay compliant.", href: "/accessibility/" },
];
