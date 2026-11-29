// Service by industry pages at /for/<industry>/<service>/ (29 Nov 2026). One entry per pair an industry lists in `help`
// in lib/industries.js. Each has its own lede, three points and one question, so no page is the same text with a word
// swapped. Never claim a client in an industry the work list does not show; the page shows that industry's real work.
export const SERVICE_SHORT = {
  "saas-product-design": "Product design",
  "dashboard-design": "Dashboard design",
  "ux-audit": "UX audit",
  "design-systems": "Design systems",
  "website-design": "Website design",
  "ai-product-ux": "AI product UX design",
  "ai-app-design-fix": "AI-built app design fix",
  "landing-pages": "Landing page design",
  "mobile-app-design": "Mobile app design",
  "speed-accessibility": "Speed and accessibility",
  "conversion-optimization": "Conversion rate optimization",
  "seo-audit": "SEO audit",
  "brand-identity": "Brand identity",
  "mvp-build": "MVP design and build",
  "pitch-decks": "Pitch deck design",
};

export const COMBOS = {
  "saas/saas-product-design": {
    lede: "Product design for SaaS means one thing first: a new account reaches the moment the product pays off before the trial ends. I design the flows, screens and states that get people there, and the ones that keep them.",
    points: [["Onboarding built around the first result", "The fewest steps from sign up to the thing your product is for, with a first screen that is never empty."], ["Roles and permissions that stay readable", "Admin, member and viewer screens designed together, so adding a role does not add a new product."], ["Settings and billing that do not need support", "Plans, seats, invoices and upgrades people can change without writing in."]],
    faq: { q: "Can you design inside our release cycle?", a: "Yes. I work in the same sprints your team does: one flow at a time, in Figma, with the states your developers need, so design is not the step everyone waits on." },
  },
  "saas/dashboard-design": {
    lede: "Dashboard design for SaaS decides whether customers see the value they pay for. I design the first screen around the question each customer opens it to answer, then the tables and filters behind it.",
    points: [["One headline number per dashboard", "The number a customer would put in a report to their boss, with its change against last period."], ["Tables built for real accounts", "Sorting, filters, saved views and exports that still work for the customer with ten thousand rows."], ["Empty and first-run states", "A new account sees what will appear and one action to bring in data, never a blank chart."]],
    faq: { q: "Our dashboard has grown for years. Do we have to start again?", a: "No. I keep every number customers rely on and change what the first screen shows and in what order. Most of the work is hierarchy and wording, which ships without a rebuild." },
  },
  "saas/ux-audit": {
    lede: "A UX audit for a SaaS product finds where trials stall and where paying customers get stuck. You get a ranked list of problems with the reason for each, and redesigned versions of the screens that cost you most.",
    points: [["Sign up to first result, step by step", "Every field and screen between a new account and the moment the product clicks, with what to cut."], ["The questions support keeps answering", "I read tickets and recordings to find screens that hide what people came for."], ["Ranked by reach and damage", "What every user hits and what stops them comes first. Cosmetic issues come last."]],
    faq: { q: "What do you need from us for the audit?", a: "A test account, read access to analytics or session recordings if you have them, and thirty minutes to hear what you already suspect. I do the rest." },
  },
  "saas/design-systems": {
    lede: "A design system for a SaaS team stops every new feature looking slightly different from the last. I set up the tokens, components and written rules your designers, developers and AI tools all build from.",
    points: [["Tokens that match your code", "Color, type, spacing and radius named the way your front end names them, so nothing is translated twice."], ["Components with every state", "Default, hover, focus, disabled, loading, error and empty, for the dozen parts you use on every screen."], ["Rules in plain words", "When to use a modal, how a table behaves, what a destructive action looks like, written so a new hire can follow them."]],
    faq: { q: "We already have a component library. Is this still useful?", a: "Usually, yes. A library gives you parts. A system adds the rules for using them, and that is what stops drift. I start from the library you have." },
  },
  "saas/website-design": {
    lede: "Website design for a SaaS company has to do what the product cannot: explain it to someone who has never logged in. I design marketing sites that say what the product does in the first screen and show it working.",
    points: [["A first screen that names the user and the job", "Who it is for, what it does and one action, before any scrolling."], ["Real product on the page", "Screenshots and short clips of the actual interface in place of abstract illustrations."], ["Pricing people can compare", "Plans laid out so the difference between them is clear in one look."]],
    faq: { q: "Can the marketing site match the product?", a: "Yes, and it should. I use the same type, color and components on both, so the move from the site into the app feels like one product." },
  },
  "ai-startups/ai-product-ux": {
    lede: "AI product UX for a startup is about the second week, not the demo. I design where the AI shows up in the workflow, how it waits, and how people check and correct what it says, so they keep using it after the novelty wears off.",
    points: [["AI inside the screen people already use", "Inline drafts, summaries and suggested next steps, so nobody has to open a chat box to get value."], ["Waiting that feels like progress", "Streaming, steps and partial results for answers that take twenty seconds."], ["Trust people can verify", "Sources, confidence shown in words and an easy way to edit or undo what the model did."]],
    faq: { q: "Do you need to understand our model to design for it?", a: "I need to know what it is good at, where it fails and how long it takes. The design follows from those three things, and I learn them from your team and from using the product." },
  },
  "ai-startups/ai-app-design-fix": {
    lede: "If your AI startup shipped its first version with Cursor, Lovable or v0, it works and it looks like every other app built that way. I redesign it on real rules without a rebuild, so it looks chosen before investors and customers see it.",
    points: [["One spacing, type and color system", "The app moves to a single scale and one accent color, which is most of what makes it look designed."], ["The states the tools skipped", "Empty, loading and error screens for every list and form."], ["A rules file your AI tool follows", "So the next screen it builds matches the ones I fixed."]],
    faq: { q: "Will we have to stop shipping while you redesign?", a: "No. I work screen by screen in Figma and your team or your AI tool applies each one. The structure, routes and data stay as they are." },
  },
  "ai-startups/saas-product-design": {
    lede: "Product design for an AI startup has two jobs at once: the product around the model and the model's place in it. I design both, from sign up to the first useful output and the screens people return to each day.",
    points: [["A first output in the first session", "Onboarding that asks only what the model needs, then shows a real result."], ["History people can find things in", "Past runs, drafts and results organised so work is not lost in a chat log."], ["Limits and costs made clear", "Usage, credits and plan limits shown before someone hits them."]],
    faq: { q: "We are still changing the product every week. Is it too early for design?", a: "It is the right time for a small amount of it. A flow, a few components and a rules file keep weekly changes from pulling the product apart. A full system can wait." },
  },
  "ai-startups/design-systems": {
    lede: "A design system for an AI startup is a short one: the tokens, a dozen components and a rules file that both your developers and your AI coding tool read. It is what keeps a product built fast from looking built fast.",
    points: [["A DESIGN.md your tools read", "Exact values for spacing, type, color and radius, in the file Cursor or Claude Code loads before UI work."], ["Patterns for AI output", "How streamed text, sources, suggestions and errors look everywhere they appear."], ["Small enough to keep", "Under 150 lines of rules, so people and tools follow all of it."]],
    faq: { q: "Is a design system too heavy for a five-person team?", a: "A full one is. Tokens, about twelve components and one rules file are not, and they pay back the first week two people touch the same screen." },
  },
  "ai-startups/landing-pages": {
    lede: "A landing page for an AI startup has to get past the reader's first thought, which is that this is another wrapper. I design pages that show the product doing a specific job for a specific person, with proof next to the claim.",
    points: [["One sentence on what it does and for whom", "No model names in the headline. The job comes first."], ["The product working, on the page", "A real input and a real output, as a short clip or an interactive example."], ["Proof beside every claim", "A number, a customer or a before and after, so the page does not read as hype."]],
    faq: { q: "Should the page say which model we use?", a: "Lower on the page, for the buyers who ask. The first screen should say what the product does. People buy the result and check the technology afterwards." },
  },
  "fintech/mobile-app-design": {
    lede: "Mobile app design for fintech is trust on a small screen. I design apps where the balance is clear at a glance, every fee shows before the tap, and sign up survives the identity checks.",
    points: [["Onboarding through verification", "Progress, plain wording and saved state, so fewer people give up halfway through the checks."], ["Money movements nobody misreads", "Amount, fee, recipient and arrival time on one confirm screen, before anything is sent."], ["Native patterns on iOS and Android", "Each platform's own navigation, biometrics and system sheets, so the app feels safe because it feels familiar."]],
    faq: { q: "Can you work around our compliance requirements?", a: "I design within them. I cannot change what the rules require, but I can change the order, the wording and how progress is shown, which is where most drop-off comes from." },
  },
  "fintech/dashboard-design": {
    lede: "Dashboard design for fintech puts numbers people act on next to the context that makes them safe to act on. I design views where balances, exposure and transactions read correctly the first time, on a desk and on a phone.",
    points: [["Numbers that line up", "Right-aligned amounts in tabular figures, currencies and signs shown the same way everywhere."], ["Transactions people can search", "Filters, date ranges and exports that match how finance teams reconcile."], ["Status that is never only a color", "Pending, failed and settled shown with words and icons as well."]],
    faq: { q: "How do you handle very dense financial data?", a: "By ranking it. One headline figure, a short set of supporting numbers, then the table. Density is fine in the table as long as the screen says what to look at first." },
  },
  "fintech/ux-audit": {
    lede: "A UX audit for a fintech product looks for the two places money products lose people: sign up with verification, and any screen where a number is unclear. You get a ranked list and redesigned versions of the worst screens.",
    points: [["Drop-off through verification", "Each step of identity and bank linking, with what to reorder, reword or defer."], ["Every fee and total, checked", "Places where the amount changes between screens or the fee appears late."], ["Error messages that say what to do", "Declines, limits and failed transfers rewritten so people can fix the problem."]],
    faq: { q: "Do you need access to production data?", a: "No. A test or sandbox account is enough, plus funnel numbers if you track them. I do not need real customer data to find where the flow breaks." },
  },
  "fintech/design-systems": {
    lede: "A design system for a fintech product makes money look the same everywhere it appears. I set up tokens, components and rules for amounts, statuses and confirmations, so a new feature cannot quietly show a number a different way.",
    points: [["One way to show an amount", "Currency, decimals, sign and alignment defined once and used by every component."], ["Confirmation and risk patterns", "The same confirm screen, the same warning and the same success state across every money movement."], ["Accessible by default", "Contrast, focus and labels built into the components, which regulated products need anyway."]],
    faq: { q: "Can the system cover web and mobile together?", a: "Yes. The tokens are shared and the components follow each platform's patterns, so the brand and the numbers match while the navigation stays native." },
  },
  "fintech/website-design": {
    lede: "Website design for a fintech company has to make a stranger comfortable handing over their money or their data. I design sites that say plainly what the product does, what it costs and who stands behind it.",
    points: [["Fees stated, not hidden", "Pricing and limits on the page, in plain numbers."], ["Proof of who you are", "Licences, partners, security practices and real people, placed where doubt appears."], ["A sign up that sets expectations", "What you will be asked for and how long it takes, before the first field."]],
    faq: { q: "How do you make a financial site look trustworthy without looking like a bank?", a: "Restraint and specifics. One accent color, clear type, real numbers and real names. Trust comes from saying exact things, and that works in any visual style." },
  },
  "healthcare/mobile-app-design": {
    lede: "Mobile app design for healthcare is for people who are tired, worried or in a hurry. I design apps that are calm, that ask for one thing at a time and that work for small screens, large text and screen readers.",
    points: [["One task per screen", "Log, book or read a result without choosing between five things."], ["Large text and one-hand use", "Layouts that hold when the system font size is turned up, with actions in reach of a thumb."], ["Reminders people keep on", "Useful, specific and easy to adjust, so they are not switched off in week one."]],
    faq: { q: "Have you designed a health app before?", a: "Yes. I designed and run my own eye care app for iPhone and the web, with a daily log, short exercises and reminders." },
  },
  "healthcare/website-design": {
    lede: "Website design for healthcare has one test: can a patient find how to book, or the answer they came for, in a few seconds on a phone. I design sites that are clear, calm and readable by everyone.",
    points: [["Booking on the first screen", "The main action visible at once, with a phone number that dials when tapped."], ["Plain language", "Conditions, services and next steps written the way patients say them."], ["Readable by everyone", "Contrast, text size and structure that work with screen readers and tired eyes."]],
    faq: { q: "Do you write the medical content?", a: "No. I structure the pages and write the headings, navigation and calls to action. Clinical content comes from your team and is reviewed by them." },
  },
  "healthcare/ux-audit": {
    lede: "A UX audit for a healthcare product checks whether patients and staff can finish what they came to do, including people using a keyboard or a screen reader. You get a ranked list and redesigned screens for the worst problems.",
    points: [["Booking and forms, field by field", "Where people stop, and which questions can be cut or asked later."], ["Accessibility checked properly", "Keyboard, VoiceOver, NVDA and contrast, against WCAG 2.2 AA."], ["Words patients understand", "Labels, errors and instructions rewritten in plain language."]],
    faq: { q: "Does the audit cover accessibility law?", a: "It tests against WCAG 2.2 AA, which is the standard most accessibility laws point to. I am a designer, not a lawyer, so your legal obligations are for your counsel to confirm." },
  },
  "healthcare/speed-accessibility": {
    lede: "Speed and accessibility work for a healthcare site makes it usable by the people who need it most: on an old phone, on a slow connection, with a screen reader or with low vision. I find what is slow or blocked and fix it.",
    points: [["Fast on a mid-range phone", "Images sized properly, scripts trimmed and the first screen painting quickly on mobile data."], ["Keyboard and screen reader access", "Every menu, form and booking step reachable and announced correctly."], ["Contrast and text size", "Text that passes 4.5 to 1 and still fits when the font size is increased."]],
    faq: { q: "Can you fix the issues, or only report them?", a: "Both. I test with VoiceOver and NVDA, write up what fails, and I can make the front-end fixes myself or hand your developers exact changes." },
  },
  "healthcare/saas-product-design": {
    lede: "Product design for healthcare software serves two users with opposite needs: staff who use it all day and want speed, and patients who use it rarely and need guidance. I design each side for the person in front of it.",
    points: [["Fast paths for staff", "Dense screens, keyboard use and few clicks for the tasks done fifty times a day."], ["Guided paths for patients", "One step at a time, with plain words and clear confirmation."], ["Sensitive data handled visibly", "Who can see what, shown in the interface, so people trust it with their information."]],
    faq: { q: "Can you work with our clinical and compliance teams?", a: "Yes. I bring flows and screens to them early, in a form they can react to, so requirements shape the design before it is built." },
  },
  "law-firms/website-design": {
    lede: "Website design for a law firm has one job: get a person who needs a lawyer to call or send their case. I design firm sites with a short headline, the attorney, proof and two clear actions on the first screen.",
    points: [["A first screen built for the call", "Who you help, a real portrait, a review rating and a phone number that dials on tap."], ["Practice areas people can find", "One card and one page per area, in the words clients search with."], ["A short intake form", "Name, phone and what happened. The rest comes on the call."]],
    faq: { q: "Can you show a law firm site you designed?", a: "Yes. I redesigned the homepage of a personal injury firm in South Texas. [The case study](/work/law-firm-website/) shows the old and new versions side by side." },
  },
  "law-firms/landing-pages": {
    lede: "A landing page for a law firm is where paid clicks either become cases or become cost. I design one page per practice area and campaign, with the same promise the ad made and one action.",
    points: [["One page per practice area", "A car accident ad lands on a car accident page, not the home page."], ["The ad's words in the headline", "So the visitor knows at once they are in the right place."], ["Call and form above the fold", "On a phone, both actions visible before any scrolling."]],
    faq: { q: "Can you design pages for our existing ad campaigns?", a: "Yes. Send me the ads and the keywords and I design a page for each group, matched to what the ad says." },
  },
  "law-firms/conversion-optimization": {
    lede: "Conversion rate optimization for a law firm means more signed cases from the visitors you already pay for. I find where people leave your site and intake form, and design better versions to test.",
    points: [["Where visitors leave", "The pages and form fields with the highest drop-off, from your analytics."], ["Intake that gets finished", "Fewer fields, clearer labels and a visible phone option beside the form."], ["Tests with one change each", "A new headline or a shorter form, measured against the current one."]],
    faq: { q: "How much traffic do we need to test?", a: "Enough to see a difference, which for most firms means testing large changes on the busiest pages. On low traffic I fix the obvious problems first and measure calls and forms before and after." },
  },
  "law-firms/speed-accessibility": {
    lede: "Speed and accessibility for a law firm site decide whether someone on a phone, often in a stressful moment, can reach you at all. I make the site load fast on mobile and work with a keyboard and a screen reader.",
    points: [["A first screen that loads fast", "Hero videos and oversized images are the usual cause, and both can be fixed."], ["Forms everyone can complete", "Labelled fields, clear errors and buttons that work with a keyboard."], ["Readable text", "Contrast of 4.5 to 1 and body text of 16 pixels or more."]],
    faq: { q: "Is website accessibility a legal issue for law firms?", a: "It can be, and the rules depend on where you practise. I test against WCAG 2.2 AA and fix what fails. Whether a law applies to your firm is a question for your own counsel." },
  },
  "law-firms/seo-audit": {
    lede: "An SEO audit for a law firm finds why directories outrank your own site for your own practice areas. You get a ranked list of technical, content and structure problems, with the page changes that fix them.",
    points: [["One page per practice area and place", "People search for the problem and the city. Each pair needs a real page."], ["Technical basics", "Speed, mobile layout, titles, structured data and pages Google cannot reach."], ["Proof Google can read", "Attorney pages, reviews and office details marked up properly."]],
    faq: { q: "Do you do link building?", a: "No. I audit the site and design and write the page structure that earns rankings. Outreach and link campaigns are a different service." },
  },
  "ecommerce/website-design": {
    lede: "Website design for an e-commerce brand has to make a product feel worth its price and easy to buy on a phone. I design home, category and product pages that load fast and answer the buyer's questions before they ask.",
    points: [["Category pages people can scan", "Consistent photos, clear prices and filters that match how customers shop."], ["Product pages that answer doubts", "Price, options, delivery and returns above the buy button."], ["A brand that is not a template", "Type, color and photography rules that make the store yours."]],
    faq: { q: "Can you design for Shopify or our current platform?", a: "Yes. I design within what your platform's theme system can build, or hand over designs for a custom front end if you are moving." },
  },
  "ecommerce/conversion-optimization": {
    lede: "Conversion rate optimization for e-commerce is finding the step where carts are abandoned and fixing it. I look at product page, cart and checkout, and design versions that remove the surprise or the friction.",
    points: [["No surprises on price", "Delivery cost and time shown on the product page, with every line itemised in the cart."], ["A checkout with fewer fields", "Guest checkout, address lookup and wallet payments first."], ["One change per test", "So you know what moved the number."]],
    faq: { q: "Where do most stores lose the sale?", a: "It differs by store, which is why I start from your funnel numbers. Common places are a total that grows in the cart, a forced account and a buy button that scrolls out of reach on phones." },
  },
  "ecommerce/landing-pages": {
    lede: "A landing page for an e-commerce brand turns an ad click into a first order. I design one page per campaign or product, with the offer from the ad, the product in use and a buy button that stays in reach.",
    points: [["The ad's offer in the first screen", "Same product, same price, same words."], ["The product in use", "Photos and short clips that show scale and result."], ["Buy without leaving the page", "Options, price and add to cart on the page, with a sticky bar on phones."]],
    faq: { q: "Should ads go to a landing page or the product page?", a: "A landing page when the visitor needs convincing, such as a new brand or a higher price. The product page when they already know what they want." },
  },
  "ecommerce/mobile-app-design": {
    lede: "Mobile app design for an e-commerce brand has to give people a reason to keep the app after the first order. I design stores that are fast to reorder from and that make subscriptions and delivery clear.",
    points: [["Reorder in two taps", "Past orders and saved items on the first screen."], ["Subscribe or buy once, side by side", "Both options with real prices, so nobody feels tricked into a plan."], ["After the order", "Tracking, reminders and a reason to open the app again."]],
    faq: { q: "Do we need an app, or is a mobile site enough?", a: "A fast mobile site is enough for most stores. An app earns its place when customers buy often: subscriptions, refills or a loyalty programme." },
  },
  "ecommerce/brand-identity": {
    lede: "Brand identity for an e-commerce brand is what makes a product recognisable in a feed, on a shelf and in a cart. I design the color, type, photography direction and rules that hold together across the store, the packaging and the ads.",
    points: [["A palette and type that survive small sizes", "Clear on a phone screen and on a label."], ["Photography rules", "Background, light and crop, so every product looks like part of one set."], ["A short guide", "Enough rules for a freelancer or an agency to stay on brand."]],
    faq: { q: "Do you design packaging?", a: "I design the identity and how it applies to packaging. Production files for print are best finished with your packaging supplier's specifications." },
  },
  "funded-startups/saas-product-design": {
    lede: "Product design for a funded startup is about the next milestone. I design the flow that proves the product works, to the standard your next customers and investors expect, at the pace your runway allows.",
    points: [["The core flow first", "From sign up to the one job the product does, finished, before anything else."], ["Every state, not only the happy path", "Empty, loading and error screens, which is where early products feel unfinished."], ["Files your team can build from tomorrow", "Components and specs in Figma, with a rules file for AI tools."]],
    faq: { q: "Can you start this week?", a: "Often within one to two weeks of the first call. A trial week on one flow is the fastest way to begin." },
  },
  "funded-startups/mvp-build": {
    lede: "An MVP for a funded startup should be small and finished. I design the one flow that proves the idea and build the first working version, so you can put a real product in front of users.",
    points: [["One job, done properly", "Five to eight screens on the core flow, with every state."], ["Design and front end together", "What you approve in Figma is what ships."], ["Built to be extended", "Tokens and components your next hire can pick up."]],
    faq: { q: "How long does an MVP take?", a: "Two to four weeks of design for one flow, with the build alongside or after it. If a plan needs much longer, the scope is no longer an MVP." },
  },
  "funded-startups/design-systems": {
    lede: "A design system for a funded startup is the smallest one that works: tokens, the components you use every day and a rules file. It is what lets a team of three ship like a team of ten without the product falling apart.",
    points: [["Set up in a week", "Tokens and about twelve components, from the screens you already have."], ["Made for hiring", "A new designer or developer can follow it on day one."], ["Read by your AI tools", "The same rules in a file Cursor or Claude Code loads before UI work."]],
    faq: { q: "When is the right time to start one?", a: "When a second person starts building screens, or when your AI tool does. Before that, a short rules file is enough." },
  },
  "funded-startups/website-design": {
    lede: "Website design for a funded startup has three readers: customers, candidates and investors. I design a site that tells each of them what you do in the first screen and looks like a company that will be here next year.",
    points: [["A clear first screen", "What the product does, for whom, and one action."], ["Proof you can show today", "Early customers, numbers, the team and the product itself."], ["Easy to change", "Built so you can update the story after every milestone."]],
    faq: { q: "We are pre-launch. What should the site show?", a: "The problem, the product as it works today, who is behind it and one action, usually a waitlist or a demo request. It does not need more than that." },
  },
  "funded-startups/pitch-decks": {
    lede: "Pitch deck design for a funded startup makes the story easy to follow in the three minutes an investor gives it. I design decks where each slide makes one point and the numbers can be read from the back of a room.",
    points: [["One point per slide", "The headline says the conclusion. The slide proves it."], ["Charts people can read", "One series highlighted, axes labelled, no decoration."], ["Product shown, not described", "Real screens, at a size where they can be seen."]],
    faq: { q: "Do you write the deck as well?", a: "I structure it and edit the headlines with you. The numbers and the strategy are yours. I make them clear." },
  },
};
