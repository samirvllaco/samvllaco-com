// Questions shown in the FAQ section on the home page. Also used for FAQ structured data.
// Senior designer's Loom (30 Nov 2026): "the FAQ should come from the 500 objections ... pick the best ones, the real
// objections" (https://claude.ai/artifact/Q6G9zPEGEgy15pZLYPAW2X, answers from its "My answer" column). Prices and the
// trial-week promise come from lib/plans.js.
import { PROJECT_FROM, TRIAL_WEEK, TRIAL_REFUND_PCT, usd } from "./plans.js";

export const FAQ = [
  { open: true, q: "What does it cost to work with you?", a: `It depends on scope. Projects start at **${usd(PROJECT_FROM)}**, or you can begin with a **${usd(TRIAL_WEEK)} trial week**. After the first call you get ==a fixed price and a timeline in writing==. Smaller budget? Start with [a 30-min UI/UX review from $49](/fix-ai-slop-ui/#options), or [message me](/book/) and I will find what fits.` },
  { q: "Why pay a designer when v0, Lovable or Figma Make gives me a UI in a minute?", a: "**Use them.** They are great for a first draft. What they can't do is know your users, decide what to cut, or keep 40 screens consistent. Send me what the tool gave you and ==on the first call I show you what I would change and why==." },
  { q: "What if I pay and get something I can't use?", a: `Start with **the ${usd(TRIAL_WEEK)} trial week**: if it is not a fit, ==you get ${TRIAL_REFUND_PCT}% back==. On every project you see the work in your own Figma as it happens, with written updates, and the scope and dates are in writing before you pay.` },
  { q: "Why not hire a full-time designer instead?", a: "If you need design every day for years, **hire one**. A senior hire takes months to find and costs a salary plus overhead. I can start in ==one to two weeks==, fix what is urgent and leave a system your future hire picks up on day one." },
  { q: "Why you and not an agency?", a: "With me you talk to **the person doing the work**, every time. No account manager, no junior on your file. ==A fixed price in writing==, and I can start in one to two weeks." },
  { q: "Why you and not a cheaper freelancer?", a: "You can. The cost shows up later: a redo, developers building from unclear files, users who still drop off. With me you get **a fixed price in writing**, files ==a developer can build without guessing==, and 200+ client reviews at 5.0." },
  { q: "You are one person. What if you get sick or go quiet?", a: "Your work lives in **your own Figma file from day one**, so nothing is ever stuck with me. You get written updates as I go, I take ==one or two projects at a time==, and if anything stops me you hear it the same day, with a new date." },
  { q: "Do you use AI to do my work?", a: "I use AI for the dull parts: research notes, first copy drafts, code scaffolding. **Every layout, flow and decision on your product is mine**, and you watch it happen in Figma. Your product and data stay private, and ==I sign an NDA before we start== if you want it in writing." },
  { q: "How fast can you start?", a: "Usually within ==one to two weeks== of the first call. Small audits and single screens can often start sooner." },
  { q: "What does working with you look like day to day?", a: "You get **a shared Figma file**, short written updates and a review call ==when there is something to decide==. Rather work async? Written updates and Loom walkthroughs cover the rest. I work in Central European Time and overlap with US mornings." },
  { q: "Can you work with our in-house team?", a: "**Yes.** I ==join your existing tools and process== for a sprint or for a few months: your Slack, standups and tickets. I work with your developers and product manager, follow your design system if you have one, and fix the product you have without changing its features." },
  { q: "Who is not a good fit?", a: "**Projects under $5,000**, back-end development and large app builds. For a small budget, start with [a 30-min review from $49](/fix-ai-slop-ui/#options). If I am not the right fit, ==I tell you on the first call==." },
  { q: "What if I only need a few screens?", a: "**That is fine.** One flow or one set of screens is a normal project: you get ==a fixed quote== after the first call and dev-ready files at the end." },
  { q: "What do I get at the end?", a: "Organized Figma files, a component library, exported assets and notes for developers. ==You own all of it.==" },
  { q: "Do you work in US hours?", a: "**Yes.** I am in Central European Time and ==take calls in US business hours==, so my day overlaps with most of the East Coast morning and early afternoon." },
];
