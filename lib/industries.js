// Industry landing pages at /for/<id>/ and the "Who I work with" column of the Services menu (owner, 27 Nov 2026:
// "target law firms, healthcare, SaaS, fintech, companies that won Y Combinator ... make all feel heard").
// Pains are written the way founders and partners say them on calls. Work lists only real case studies from lib/work.js.
// Never claim a client in an industry that the work list doesn't show.
export const INDUSTRIES = [
  {
    id: "saas",
    name: "SaaS and B2B",
    icon: "M0 0ZM2.25 5.25a3 3 0 0 1 3-3h13.5a3 3 0 0 1 3 3V15a3 3 0 0 1-3 3h-3v.257c0 .597.237 1.17.659 1.591l.621.622a.75.75 0 0 1-.53 1.28h-9a.75.75 0 0 1-.53-1.28l.621-.622a2.25 2.25 0 0 0 .659-1.59V18h-3a3 3 0 0 1-3-3V5.25Zm1.5 0v7.5a1.5 1.5 0 0 0 1.5 1.5h13.5a1.5 1.5 0 0 0 1.5-1.5v-7.5a1.5 1.5 0 0 0-1.5-1.5H5.25a1.5 1.5 0 0 0-1.5 1.5Z",
    tail: "for SaaS and B2B teams",
    eyebrow: "SaaS and B2B",
    lede: "You have a product that works and customers who pay. The screens just make it harder than it should be: trials stall, support answers the same questions, and every release adds clutter.",
    pains: ["Trials sign up and never get to the moment it clicks.", "Customers ask support for numbers that are already on screen.", "Every new feature makes the app a little messier.", "The demo looks dated next to the competitor you lose deals to."],
    help: ["saas-product-design", "dashboard-design", "ux-audit", "design-systems", "website-design"],
    work: ["marketing-dashboard", "freelance-marketplace", "room-editor"],
    faq: [
      { q: "Can you work inside our existing design system?", a: "Yes. I start from your components and tokens, and only add or change what the new screens need. If there is no system yet, I set one up as part of the work." },
      { q: "Do we need to rebuild to fix the UX?", a: "Usually not. Most of what slows people down is layout, wording and states, which your developers can change screen by screen without a rebuild." },
    ],
  },
  {
    id: "ai-startups",
    name: "AI startups",
    icon: "M0 0ZM9 4.5a.75.75 0 0 1 .721.544l.813 2.846a3.75 3.75 0 0 0 2.576 2.576l2.846.813a.75.75 0 0 1 0 1.442l-2.846.813a3.75 3.75 0 0 0-2.576 2.576l-.813 2.846a.75.75 0 0 1-1.442 0l-.813-2.846a3.75 3.75 0 0 0-2.576-2.576l-2.846-.813a.75.75 0 0 1 0-1.442l2.846-.813A3.75 3.75 0 0 0 7.466 7.89l.813-2.846A.75.75 0 0 1 9 4.5ZM18 1.5a.75.75 0 0 1 .728.568l.258 1.036c.236.94.97 1.674 1.91 1.91l1.036.258a.75.75 0 0 1 0 1.456l-1.036.258c-.94.236-1.674.97-1.91 1.91l-.258 1.036a.75.75 0 0 1-1.456 0l-.258-1.036a2.625 2.625 0 0 0-1.91-1.91l-1.036-.258a.75.75 0 0 1 0-1.456l1.036-.258a2.625 2.625 0 0 0 1.91-1.91l.258-1.036A.75.75 0 0 1 18 1.5ZM16.5 15a.75.75 0 0 1 .712.513l.394 1.183c.15.447.5.799.948.948l1.183.395a.75.75 0 0 1 0 1.422l-1.183.395c-.447.15-.799.5-.948.948l-.395 1.183a.75.75 0 0 1-1.422 0l-.395-1.183a1.5 1.5 0 0 0-.948-.948l-1.183-.395a.75.75 0 0 1 0-1.422l1.183-.395c.447-.15.799-.5.948-.948l.395-1.183A.75.75 0 0 1 16.5 15Z",
    tail: "for AI startups",
    eyebrow: "AI products",
    lede: "The model is good. People still try it once and drift back to how they worked before. That gap is usually design: where the AI shows up, how it waits, and whether people can trust what it says.",
    pains: ["Usage spiked at launch, then dropped within a month.", "The AI lives in a chat box that most people never open.", "Users don't trust the answers, so they check everything twice.", "We built it fast with Cursor or Lovable, and it looks like every other AI app."],
    help: ["ai-product-ux", "ai-app-design-fix", "saas-product-design", "design-systems", "landing-pages"],
    work: ["marketing-dashboard", "freelance-marketplace", "eye-care-web-app"],
    faq: [
      { q: "Do you only design chat interfaces?", a: "No. Chat is one pattern of many. I often move the AI into the screen people already use: inline drafts, summaries, suggested next steps and quiet automation." },
      { q: "Our app was built with AI tools. Can you work with that?", a: "Yes. I redesign what is there and write the rules into a file your AI tools read, so new screens keep the same look." },
    ],
  },
  {
    id: "fintech",
    name: "Fintech",
    icon: "M0 0ZM4.5 3.75a3 3 0 0 0-3 3v.75h21v-.75a3 3 0 0 0-3-3h-15ZM22.5 9.75h-21v7.5a3 3 0 0 0 3 3h15a3 3 0 0 0 3-3v-7.5Zm-18 3.75a.75.75 0 0 1 .75-.75h6a.75.75 0 0 1 0 1.5h-6a.75.75 0 0 1-.75-.75Zm.75 2.25a.75.75 0 0 0 0 1.5h3a.75.75 0 0 0 0-1.5h-3Z",
    tail: "for fintech and payments products",
    eyebrow: "Fintech and payments",
    lede: "Money products live or die on trust. People need to feel safe on the first screen, understand every number, and finish sign-up without giving up halfway through the checks. I've designed a payments product that went live, so I plan the money states first: pending, failed and reversed, not only the happy path.",
    pains: ["People drop off in the middle of sign-up and verification.", "A payment sits in pending and nobody can tell the user why.", "Linking a bank account or adding a card feels risky, so people stop.", "It looks like a template, not something you'd hand your money to."],
    help: ["mobile-app-design", "dashboard-design", "ux-audit", "design-systems", "website-design"],
    work: ["mobile-banking", "marketing-dashboard"],
    faq: [
      { q: "Have you designed a payments product that went live?", a: "Yes. I've designed money movement and card screens for a product in production, so I design the states between screens too: the transfer that's still pending, the card that's frozen, the link that failed." },
      { q: "How do you design card screens inside PCI scope?", a: "The full card number is never drawn by your app. It stays in the card provider's secure fields or view, and your screens show the last four digits and the card's state. I design around that boundary from the first sketch, so nothing has to be redone in review." },
      { q: "Can you design around compliance steps like KYC?", a: "Yes. I can't change what the rules require, but I can design the order, wording and progress so fewer people give up halfway." },
      { q: "Do you design for iOS and Android?", a: "Yes, with the native patterns of each, plus the web app or dashboard that goes with them." },
    ],
  },
  {
    id: "healthcare",
    name: "Healthcare",
    icon: "M0 0Zm11.645 20.91-.007-.003-.022-.012a15.247 15.247 0 0 1-.383-.218 25.18 25.18 0 0 1-4.244-3.17C4.688 15.36 2.25 12.174 2.25 8.25 2.25 5.322 4.714 3 7.688 3A5.5 5.5 0 0 1 12 5.052 5.5 5.5 0 0 1 16.313 3c2.973 0 5.437 2.322 5.437 5.25 0 3.925-2.438 7.111-4.739 9.256a25.175 25.175 0 0 1-4.244 3.17 15.247 15.247 0 0 1-.383.219l-.022.012-.007.004-.003.001a.752.752 0 0 1-.704 0l-.003-.001Z",
    tail: "for healthcare and HIPAA products",
    eyebrow: "Healthcare and health tech",
    lede: "Patients and clinicians are busy, stressed or both. The product has to be calm, clear and usable by everyone, including people on a small phone, with tired eyes or a screen reader. I've designed under HIPAA, where the rules on health data decide what a screen can show, what a notification can say and what an email can carry.",
    pains: ["Patients can't find how to book, so they call instead.", "Forms are long and feel like paperwork.", "The site doesn't feel trustworthy enough for health decisions.", "We aren't sure how accessible the product really is."],
    help: ["mobile-app-design", "website-design", "ux-audit", "speed-accessibility", "saas-product-design"],
    work: ["eye-care-web-app", "eye-care-ios-app", "eye-care-marketing-site"],
    faq: [
      { q: "Have you designed under HIPAA?", a: "Yes. Health data rules changed real decisions in my work: a lock-screen notification says \"You have a new message\" instead of the drug name, and an email links to the secure app instead of carrying the details. I design those limits in from the start. I don't give legal advice; your compliance team signs off." },
      { q: "Do you design for accessibility?", a: "Yes. I design for contrast, text size, keyboard use and screen readers, and I test with VoiceOver and NVDA. I don't give legal advice on compliance." },
      { q: "Have you built health products yourself?", a: "Yes. I design and run my own eye care app on web and iPhone, so I know the trade-off between a calm screen and one that says enough." },
    ],
  },
  {
    id: "law-firms",
    name: "Law firms",
    icon: "M0 0ZM12 2.25a.75.75 0 0 1 .75.75v.756a49.106 49.106 0 0 1 9.152 1 .75.75 0 0 1-.152 1.485h-1.918l2.474 10.124a.75.75 0 0 1-.375.84A6.723 6.723 0 0 1 18.75 18a6.723 6.723 0 0 1-3.181-.795.75.75 0 0 1-.375-.84l2.474-10.124H12.75v13.28c1.293.076 2.534.343 3.697.776a.75.75 0 0 1-.262 1.453h-8.37a.75.75 0 0 1-.262-1.453c1.162-.433 2.404-.7 3.697-.775V6.24H6.332l2.474 10.124a.75.75 0 0 1-.375.84A6.723 6.723 0 0 1 5.25 18a6.723 6.723 0 0 1-3.181-.795.75.75 0 0 1-.375-.84L4.168 6.241H2.25a.75.75 0 0 1-.152-1.485 49.105 49.105 0 0 1 9.152-1V3a.75.75 0 0 1 .75-.75Zm4.878 13.543 1.872-7.662 1.872 7.662h-3.744Zm-9.756 0L5.25 8.131l-1.872 7.662h3.744Z",
    tail: "for law firms",
    eyebrow: "Law firms",
    lede: "Someone just had the worst week of their year and is comparing three firms on their phone. Your site has a few seconds to look credible, make the case and get them to call.",
    pains: ["Our site looks like every other firm's.", "Most calls come from directories, not from our own site.", "People start the intake form and never finish it.", "On a phone, the number and the next step are hard to find."],
    help: ["website-design", "landing-pages", "conversion-optimization", "speed-accessibility", "seo-audit"],
    work: ["law-firm-website", "revenue-attribution"],
    faq: [
      { q: "Do you write the copy too?", a: "I write the structure and the key lines: the headline, the case for the firm and the calls to action. Practice area pages can come from you or your writer." },
      { q: "Can you work with our current website platform?", a: "Yes. I design for what you have, or build it in Next.js or Webflow if you are moving." },
    ],
  },
  {
    id: "ecommerce",
    name: "E-commerce",
    icon: "M0 0ZM2.25 2.25a.75.75 0 0 0 0 1.5h1.386c.17 0 .318.114.362.278l2.558 9.592a3.752 3.752 0 0 0-2.806 3.63c0 .414.336.75.75.75h15.75a.75.75 0 0 0 0-1.5H5.378A2.25 2.25 0 0 1 7.5 15h11.218a.75.75 0 0 0 .674-.421 60.358 60.358 0 0 0 2.96-7.228.75.75 0 0 0-.525-.965A60.864 60.864 0 0 0 5.68 4.509l-.232-.867A1.875 1.875 0 0 0 3.636 2.25H2.25ZM3.75 20.25a1.5 1.5 0 1 1 3 0 1.5 1.5 0 0 1-3 0ZM16.5 20.25a1.5 1.5 0 1 1 3 0 1.5 1.5 0 0 1-3 0Z",
    tail: "for e-commerce brands",
    eyebrow: "E-commerce",
    lede: "Traffic is expensive. When people add to cart and leave, or bounce from a product page with unanswered questions, you pay for it twice.",
    pains: ["Visitors add to cart and leave.", "Product pages don't answer the questions people ask before buying.", "Checkout takes too many steps on a phone.", "The brand looks cheaper than the product really is."],
    help: ["website-design", "conversion-optimization", "landing-pages", "mobile-app-design", "brand-identity"],
    work: ["supplements-store"],
    faq: [
      { q: "Do you work on Shopify stores?", a: "Yes. I design the store and the key templates, and your developer or theme partner builds them. I can also build landing pages myself." },
      { q: "Where do you start?", a: "With your numbers: where people drop off between the product page, the cart and checkout. I fix the biggest leak first." },
    ],
  },
  {
    id: "funded-startups",
    name: "YC and funded startups",
    icon: "M0 0ZM9.315 7.584C12.195 3.883 16.695 1.5 21.75 1.5a.75.75 0 0 1 .75.75c0 5.056-2.383 9.555-6.084 12.436A6.75 6.75 0 0 1 9.75 22.5a.75.75 0 0 1-.75-.75v-4.131A15.838 15.838 0 0 1 6.382 15H2.25a.75.75 0 0 1-.75-.75 6.75 6.75 0 0 1 7.815-6.666ZM15 6.75a2.25 2.25 0 1 0 0 4.5 2.25 2.25 0 0 0 0-4.5ZM5.26 17.242a.75.75 0 1 0-.897-1.203 5.243 5.243 0 0 0-2.05 5.022.75.75 0 0 0 .625.627 5.243 5.243 0 0 0 5.022-2.051.75.75 0 1 0-1.202-.897 3.744 3.744 0 0 1-3.008 1.51c0-1.23.592-2.323 1.51-3.008Z",
    tail: "for YC and funded startups",
    eyebrow: "Startups after a raise",
    lede: "You just raised, from Y Combinator or a seed round, and the product now has to look like the company in the pitch. You need senior design fast, without hiring a full team first.",
    pains: ["We raised, and the product still looks like the first prototype.", "Engineers are designing screens between other work.", "New users and future hires judge us in the first five seconds.", "We need to ship fast and can't wait months for an agency."],
    help: ["saas-product-design", "mvp-build", "design-systems", "website-design", "pitch-decks"],
    work: ["marketing-dashboard", "mobile-banking", "eye-care-web-app"],
    faq: [
      { q: "Have you worked with Y Combinator startups?", a: "Yes. I've designed for YC-backed teams, so I know the pace: ship something real every week and keep the design system tidy enough that engineers can carry on without me." },
      { q: "Can you start this week?", a: "Often, yes. I take one or two projects at a time, so book a call and I'll tell you the exact start date." },
      { q: "Can you set us up so our engineers keep the design consistent?", a: "Yes. I hand over a design system and the rules in a file your team and your AI tools follow, so you don't need me for every screen." },
    ],
  },
];

export const industry = (id) => INDUSTRIES.find((x) => x.id === id);

// Services menu columns (owner, 27 Nov 2026, after grafit.agency): what I do, grouped the way buyers think.
export const MENU_COLS = [
  { k: "Product design", ids: ["saas-product-design", "dashboard-design", "ai-product-ux", "mobile-app-design", "ux-audit", "design-systems"] },
  { k: "Websites", ids: ["website-design", "landing-pages", "website-development", "web-app-frontend", "mvp-build", "speed-accessibility"] },
  { k: "Growth and brand", ids: ["conversion-optimization", "seo-audit", "ai-search", "brand-identity", "pitch-decks", "ad-creatives"] },
];

// Articles each industry page links to under its work (interlinking, 28 Nov 2026). [path, link text].
export const INDUSTRY_READS = {
  saas: [["/writing/saas-dashboard-design-guide/", "SaaS dashboard design guide"], ["/writing/saas-dashboard-redesign/", "SaaS dashboard redesign"], ["/writing/saas-executive-dashboard/", "SaaS executive dashboard"]],
  "ai-startups": [["/writing/ai-product-ux-design-guide/", "AI product UX design guide"], ["/writing/ai-features-beyond-chat/", "AI features beyond chat"], ["/writing/how-to-fix-ai-built-app-design/", "How to fix the design of an AI-built app"]],
  fintech: [["/writing/data-table-design/", "Data table design"], ["/writing/ux-audit-checklist/", "UX audit checklist"]],
  healthcare: [["/writing/european-accessibility-act-checklist/", "European Accessibility Act checklist"], ["/writing/vibe-coding-accessibility-wcag-22-aa/", "12 accessibility fixes for AI-built apps"]],
  "law-firms": [["/writing/law-firm-website-design/", "Law firm website design"], ["/writing/website-redesign-cost/", "Website redesign cost"]],
  ecommerce: [["/writing/ecommerce-product-page-design/", "Ecommerce product page design"], ["/writing/ux-audit-checklist/", "UX audit checklist"]],
  "funded-startups": [["/writing/mvp-ui-ux-design/", "MVP UI/UX design"], ["/writing/how-to-hire-a-product-designer/", "How to hire a product designer"], ["/writing/product-designer-cost/", "What a product designer costs"]],
};
