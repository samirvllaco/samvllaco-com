// What I sell, and the only prices published anywhere on this site (rewritten 19 Dec 2026).
//
// Owner, 19 Dec 2026: "remove all pricing i switch to uxsub for pricing stuff dont mention here this should be
// sharable and more act like portfolio and serives about me blogs etc". Everything priced for design services left the
// site that day: projects from $3,500, the $1,500 trial week and weekly sprint, the $4,500 to $8,800 monthly tiers, the
// $65 hourly rate, the design cost calculator, the whole /pricing/ page, and the accessibility prices ($1,500 EAA audit,
// managed from $3,000 a month). samvllaco.com is now the portfolio, the services, the about page and the writing, and a
// design engagement is scoped and priced in writing after one call, in private.
//
// The design subscription and its public prices moved to a separate brand. That brand is deliberately NOT linked from
// here and is not named in any copy (owner, 19 Dec 2026, confirmed the same day: keep the two brands apart).
//
// Still published, because these are products and not design services: the book and the recorded reviews (sold on
// Whop, prices written in their own pages) and the $5 Slop Score report below. Nothing else.
//
// Do not put a service price back on the site without a new dated owner line in .claude/rules/. A price typed into a
// component instead of imported from here is the failure this file exists to prevent.

// The budget ranges on the contact form, and the same ranges on the Cal.com booking form. This is a question asked of
// the client so I can tell early whether I am the right fit, not a price published by me, which is why it stays.
export const BUDGETS = ["$1,500 to $5,000", "$5,000 to $10,000", "$10,000 to $25,000", "$25,000 to $50,000", "$50,000+"];

// How an engagement is agreed, now that no number is published. Used wherever a price used to sit, so the answer is the
// same sentence everywhere instead of being reworded per page.
export const PRICED = "Scoped and priced in writing after one call";
export const MONTHLY_TERMS = "Pause or cancel monthly, as agreed in writing. Confirm scope and billing before starting.";

// Slop Score $5 report, one time (owner, 25 Nov 2026: $5 by Stripe). Kept on 19 Dec 2026 when service pricing came off:
// it is a product people buy on the spot, not a design engagement.
export const SLOP_REPORT_PRICE = 5;
// Money back on request (owner, 2 Dec 2026, asked: "Yes, add the refund line"). Sam refunds by hand in Stripe.
export const SLOP_REFUND = { lead: "Not useful?", link: "Email me", tail: "and I refund the", subject: "Slop Score refund" };

export const usd = (n) => `$${n.toLocaleString("en-US")}`;

// Every way to work with me, smallest step first. Read by the chat facts (slopscore/src/ask.js) and components/SamNote.jsx.
// A price appears here only where the thing is a product with a checkout. Design work says how it is priced instead.
export const LADDER = [
  { name: "Slop Score", price: "Free", who: "Anyone with a live site. See how AI-generated it looks.", href: "/slop-score/" },
  { name: "Free UX audit", price: "Free", who: "Founders who want a designer's eyes on their product before spending anything.", href: "/free-audit/" },
  { name: "The 27 prompts book", price: "$12.99", who: "Builders who want to fix it themselves tonight.", href: "/fix-ai-slop-ui/" },
  { name: "Loom review", price: "$49 or $99", who: "Founders who want their whole product walked through on a recording.", href: "/fix-ai-slop-ui/#options" },
  { name: "EAA audit", price: "Scoped on a call", who: "Teams selling in the EU that need to know where they stand.", href: "/eaa-audit/" },
  { name: "Design projects", price: PRICED, who: "Websites, apps, redesigns and design systems, with the price fixed in writing before the work starts.", href: "/book/?offer=project" },
  { name: "Ongoing design support", price: PRICED, who: "Teams needing recurring senior product design, month to month.", href: "/book/?offer=monthly" },
  { name: "Managed accessibility", price: "Scoped on a call", who: "Larger product teams that need to stay compliant.", href: "/accessibility/" },
];
