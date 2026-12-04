// Landing page copy for each service: the second half of the headline (shown grey), three pains the visitor
// recognises, and which case studies to show. Facts about Sam stay in lib/site.js and lib/faq.js.
export const PAGES = {
  "saas-product-design": { tail: "people get on the first try", pains: ["New users sign up, click around and never come back.", "Every release adds a screen and the product gets harder to explain.", "Your developers design screens on the fly because nobody else will."], work: ["marketing-dashboard", "freelance-marketplace", "eye-care-web-app"] },
  "dashboard-design": { tail: "that answer a question at a glance", pains: ["Twelve charts on one screen and nobody knows which one matters.", "Customers export everything to a spreadsheet to find the answer.", "Tables that work with 10 rows fall apart at 10,000."], work: ["marketing-dashboard", "eye-care-web-app", "freelance-marketplace"] },
  "ai-product-ux": { tail: "that feels built in, not bolted on", pains: ["The AI feature is a chat box in the corner that few people open.", "Users can't tell whether to trust the answer or how to fix it.", "Loading, errors and empty states were never designed."], work: ["marketing-dashboard", "language-player", "eye-care-web-app"] },
  "mobile-app-design": { tail: "that feels native on every phone", pains: ["The app looks like a website squeezed into a phone.", "People get lost after the third tap and leave.", "iOS and Android each need their own patterns and you have one design."], work: ["mobile-banking", "supplements-store", "trip-planner"] },
  "ai-app-design-fix": { tail: "for apps built with Cursor, Lovable or v0", pains: ["It works, and it still looks like every other AI-built app.", "You prompt \"make it look better\" and get the same purple cards back.", "People sign up, look around and leave without saying why."], work: ["eye-care-web-app", "marketing-dashboard", "freelance-marketplace"] },
  "ux-audit": { tail: "that shows what to fix first", pains: ["You can see the drop-off in analytics but not the reason.", "Everyone on the team has a different opinion on what to change.", "You redesigned once already and the numbers didn't move."], work: ["law-firm-website", "freelance-marketplace", "marketing-dashboard"] },
  "design-systems": { tail: "your team and your AI tools follow", pains: ["Every developer makes buttons a little differently.", "Cursor and Claude generate screens that don't match the rest.", "Small changes take a week because nothing is shared."], work: ["eye-care-web-app", "eye-care-ios-app", "marketing-dashboard"] },
  "prototyping-motion": { tail: "that feels real before it's built", pains: ["Investors and users can't picture the product from static screens.", "Developers guess how an interaction should feel.", "Animations are slow, bouncy or everywhere at once."], work: ["room-editor", "golf-swing-recorder", "language-player"] },
  "website-design": { tail: "that explains the product in one screen", pains: ["Visitors read the hero and still don't know what you sell.", "The site looks like every other template in your space.", "Traffic comes in and the signup button stays quiet."], work: ["eye-care-marketing-site", "law-firm-website", "marketing-dashboard"] },
  "brand-identity": { tail: "that looks like you, everywhere", pains: ["The product, the site and the deck each look like a different company.", "You picked colors and fonts in a hurry before launch.", "Nobody knows which logo file is the right one."], work: ["eye-care-marketing-site", "eye-care-ios-app", "law-firm-website"] },
  "logo-design": { tail: "that works at 16 pixels and on a billboard", pains: ["The logo turns into a blur as an app icon or favicon.", "It was made in an afternoon and it shows.", "There is no version for dark backgrounds."], work: ["eye-care-ios-app", "eye-care-marketing-site", "law-firm-website"] },
  "brand-guidelines": { tail: "in one document anyone can follow", pains: ["The brand lives in one person's head.", "Every new hire and freelancer makes it a little different.", "Posts, decks and screens drift further apart each month."], work: ["eye-care-marketing-site", "eye-care-web-app", "eye-care-ios-app"] },
  "naming-messaging": { tail: "that explains you in one sentence", pains: ["You need a paragraph to explain what the product does.", "Your homepage headline could belong to any company.", "Sales calls go well, the website doesn't."], work: ["eye-care-marketing-site", "law-firm-website", "marketing-dashboard"] },
  "pitch-decks": { tail: "that make the story easy to follow", pains: ["Investors lose the thread by slide six.", "The product looks better in the demo than in the deck.", "Charts and numbers are hard to read on a call."], work: ["marketing-dashboard", "eye-care-web-app", "mobile-banking"] },
  "social-kit": { tail: "so every post looks like one company", pains: ["Every post is designed from scratch at the last minute.", "Your feed looks like five different brands.", "Launch day graphics are always rushed."], work: ["eye-care-marketing-site", "eye-care-ios-app", "supplements-store"] },
  "website-development": { tail: "built fast and built right", pains: ["The design is done and nobody can build it properly.", "The site is slow on phones and nobody knows why.", "Every text change needs a developer."], work: ["eye-care-marketing-site", "law-firm-website", "eye-care-web-app"] },
  "web-app-frontend": { tail: "that matches the design, state by state", pains: ["The built app drifts further from the design every sprint.", "Hover, loading and error states were never built.", "Your backend team is stuck doing CSS."], work: ["eye-care-web-app", "marketing-dashboard", "freelance-marketplace"] },
  "landing-page-build": { tail: "live this week", pains: ["The campaign starts Monday and the page doesn't exist yet.", "Page builders look generic and load slowly.", "Analytics and forms are never connected properly."], work: ["eye-care-marketing-site", "law-firm-website", "marketing-dashboard"] },
  "mvp-build": { tail: "in front of real users, fast", pains: ["You have the idea and the users, but no product to show them.", "An agency quoted months and a budget you don't have.", "The AI-built prototype works, but you can't show it to anyone."], work: ["eye-care-web-app", "golf-swing-recorder", "language-player"] },
  "design-to-code": { tail: "your developers build without guessing", pains: ["Developers message you every hour asking what something should look like.", "Spacing and colors change between Figma and the browser.", "Nobody knows which screen is the latest."], work: ["eye-care-web-app", "eye-care-ios-app", "marketing-dashboard"] },
  "speed-accessibility": { tail: "that loads fast and works for everyone", pains: ["Pages take seconds to load on a phone.", "Some people can't use the site with a keyboard or screen reader.", "Lighthouse is red and you don't know where to start."], work: ["eye-care-marketing-site", "eye-care-web-app", "law-firm-website"] },
  "landing-pages": { tail: "with one message and one action", pains: ["Ads bring clicks and the page loses them.", "The page tries to say everything and says nothing.", "Three buttons compete and nobody presses any."], work: ["law-firm-website", "eye-care-marketing-site", "marketing-dashboard"] },
  "conversion-optimization": { tail: "that turns visits into signups", pains: ["Traffic is up and signups are flat.", "You changed the button color and nothing happened.", "You can't tell which step loses people."], work: ["law-firm-website", "marketing-dashboard", "eye-care-marketing-site"] },
  "ad-creatives": { tail: "with more angles than you can make in house", pains: ["Your ads look like everyone else's in the feed.", "One design, one angle, and it's tired after a week.", "Every size is resized by hand at the last minute."], work: ["eye-care-marketing-site", "supplements-store", "mobile-banking"] },
  "email-design": { tail: "that people read, not just open", pains: ["Opens are fine, clicks are not.", "Emails break in dark mode and on phones.", "Each email is built from scratch in the email tool."], work: ["eye-care-marketing-site", "eye-care-web-app", "supplements-store"] },
  "launch-assets": { tail: "so launch day looks like one campaign", pains: ["The launch is next week and nothing matches.", "Screenshots are raw and don't show the value.", "No video, and launch posts get scrolled past."], work: ["eye-care-ios-app", "eye-care-marketing-site", "marketing-dashboard"] },
  "app-store-assets": { tail: "that show why to install in two frames", pains: ["Your store page shows settings screens instead of the value.", "People land on the listing and don't install.", "Every device size needs its own export."], work: ["eye-care-ios-app", "mobile-banking", "supplements-store"] },
  "seo-audit": { tail: "that shows why you don't rank yet", pains: ["Good product, good content, and still page three.", "Nobody can say which fix would matter most.", "You hear a new SEO rule every week."], work: ["eye-care-marketing-site", "law-firm-website", "eye-care-web-app"] },
  "technical-seo": { tail: "so Google and AI can read every page", pains: ["Pages are missing from Google months after launch.", "The site is slow and Core Web Vitals are red.", "No structured data, so search results look plain."], work: ["eye-care-marketing-site", "law-firm-website", "eye-care-web-app"] },
  "on-page-seo": { tail: "that matches what people search for", pains: ["The page targets a keyword and still doesn't rank.", "Titles and headings were written for the team, not for search.", "Pages compete with each other for the same query."], work: ["law-firm-website", "eye-care-marketing-site", "eye-care-web-app"] },
  "content-strategy": { tail: "built from what people search for", pains: ["You want to publish but don't know which topics are worth it.", "The blog has posts and no readers.", "Content and product pages don't link to each other."], work: ["eye-care-marketing-site", "law-firm-website", "marketing-dashboard"] },
  "ai-search": { tail: "so ChatGPT and Perplexity cite you", pains: ["People ask AI tools about your category and you're not in the answer.", "Competitors get named and you don't.", "Your pages are hard for AI to quote."], work: ["eye-care-marketing-site", "law-firm-website", "marketing-dashboard"] },
  "seo-page-design": { tail: "that rank and still look designed", pains: ["SEO pages look like walls of text next to your product.", "Comparison and tool pages were never designed.", "Pages rank but nobody clicks through to sign up."], work: ["eye-care-marketing-site", "law-firm-website", "marketing-dashboard"] },
};

// Icons for the "What you get" cards, by position.
export const GET_ICONS = [
  "M0 0ZM2.25 6a3 3 0 0 1 3-3h13.5a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3H5.25a3 3 0 0 1-3-3V6Zm18 3H3.75v9a1.5 1.5 0 0 0 1.5 1.5h13.5a1.5 1.5 0 0 0 1.5-1.5V9Zm-15-3.75A.75.75 0 0 0 4.5 6v.008c0 .414.336.75.75.75h.008a.75.75 0 0 0 .75-.75V6a.75.75 0 0 0-.75-.75H5.25Zm1.5.75a.75.75 0 0 1 .75-.75h.008a.75.75 0 0 1 .75.75v.008a.75.75 0 0 1-.75.75H7.5a.75.75 0 0 1-.75-.75V6Zm3-.75A.75.75 0 0 0 9 6v.008c0 .414.336.75.75.75h.008a.75.75 0 0 0 .75-.75V6a.75.75 0 0 0-.75-.75H9.75Z",
  "M0 0ZM9 4.5a.75.75 0 0 1 .721.544l.813 2.846a3.75 3.75 0 0 0 2.576 2.576l2.846.813a.75.75 0 0 1 0 1.442l-2.846.813a3.75 3.75 0 0 0-2.576 2.576l-.813 2.846a.75.75 0 0 1-1.442 0l-.813-2.846a3.75 3.75 0 0 0-2.576-2.576l-2.846-.813a.75.75 0 0 1 0-1.442l2.846-.813A3.75 3.75 0 0 0 7.466 7.89l.813-2.846A.75.75 0 0 1 9 4.5ZM18 1.5a.75.75 0 0 1 .728.568l.258 1.036c.236.94.97 1.674 1.91 1.91l1.036.258a.75.75 0 0 1 0 1.456l-1.036.258c-.94.236-1.674.97-1.91 1.91l-.258 1.036a.75.75 0 0 1-1.456 0l-.258-1.036a2.625 2.625 0 0 0-1.91-1.91l-1.036-.258a.75.75 0 0 1 0-1.456l1.036-.258a2.625 2.625 0 0 0 1.91-1.91l.258-1.036A.75.75 0 0 1 18 1.5ZM16.5 15a.75.75 0 0 1 .712.513l.394 1.183c.15.447.5.799.948.948l1.183.395a.75.75 0 0 1 0 1.422l-1.183.395c-.447.15-.799.5-.948.948l-.395 1.183a.75.75 0 0 1-1.422 0l-.395-1.183a1.5 1.5 0 0 0-.948-.948l-1.183-.395a.75.75 0 0 1 0-1.422l1.183-.395c.447-.15.799-.5.948-.948l.395-1.183A.75.75 0 0 1 16.5 15Z",
  "M0 0ZM1.5 7.125c0-1.036.84-1.875 1.875-1.875h6c1.036 0 1.875.84 1.875 1.875v3.75c0 1.036-.84 1.875-1.875 1.875h-6A1.875 1.875 0 0 1 1.5 10.875v-3.75Zm12 1.5c0-1.036.84-1.875 1.875-1.875h5.25c1.035 0 1.875.84 1.875 1.875v8.25c0 1.035-.84 1.875-1.875 1.875h-5.25a1.875 1.875 0 0 1-1.875-1.875v-8.25ZM3 16.125c0-1.036.84-1.875 1.875-1.875h5.25c1.036 0 1.875.84 1.875 1.875v2.25c0 1.035-.84 1.875-1.875 1.875h-5.25A1.875 1.875 0 0 1 3 18.375v-2.25Z",
  "M0 0ZM12 2.25a.75.75 0 0 1 .75.75v11.69l3.22-3.22a.75.75 0 1 1 1.06 1.06l-4.5 4.5a.75.75 0 0 1-1.06 0l-4.5-4.5a.75.75 0 1 1 1.06-1.06l3.22 3.22V3a.75.75 0 0 1 .75-.75Zm-9 13.5a.75.75 0 0 1 .75.75v2.25a1.5 1.5 0 0 0 1.5 1.5h13.5a1.5 1.5 0 0 0 1.5-1.5V16.5a.75.75 0 0 1 1.5 0v2.25a3 3 0 0 1-3 3H5.25a3 3 0 0 1-3-3V16.5a.75.75 0 0 1 .75-.75Z",
];

// Icons for the pain cards, by position.
export const PAIN_ICONS = [
  "M0 0ZM9.401 3.003c1.155-2 4.043-2 5.197 0l7.355 12.748c1.154 2-.29 4.5-2.599 4.5H4.645c-2.309 0-3.752-2.5-2.598-4.5L9.4 3.003ZM12 8.25a.75.75 0 0 1 .75.75v3.75a.75.75 0 0 1-1.5 0V9a.75.75 0 0 1 .75-.75Zm0 8.25a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Z",
  "M0 0ZM12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25ZM12.75 6a.75.75 0 0 0-1.5 0v6c0 .414.336.75.75.75h4.5a.75.75 0 0 0 0-1.5h-3.75V6Z",
  "M0 0ZM4.5 6.375a4.125 4.125 0 1 1 8.25 0 4.125 4.125 0 0 1-8.25 0ZM14.25 8.625a3.375 3.375 0 1 1 6.75 0 3.375 3.375 0 0 1-6.75 0ZM1.5 19.125a7.125 7.125 0 0 1 14.25 0v.003l-.001.119a.75.75 0 0 1-.363.63 13.067 13.067 0 0 1-6.761 1.873c-2.472 0-4.786-.684-6.76-1.873a.75.75 0 0 1-.364-.63l-.001-.122ZM17.25 19.128l-.001.144a2.25 2.25 0 0 1-.233.96 10.088 10.088 0 0 0 5.06-1.01.75.75 0 0 0 .42-.643 4.875 4.875 0 0 0-6.957-4.611 8.586 8.586 0 0 1 1.71 5.157v.003Z",
];

// Per-service questions on top of the shared ones.
export const SVC_FAQ = [
  { q: "How much does it cost?", a: "Projects start at **$5,000**, or begin with a $1,500 trial week. After the first call you get ==a fixed price and a timeline in writing==, so there are no surprises. Smaller budget? Start with [a 30-min UI/UX review from $49](/fix-ai-slop-ui/#options), or [message me](/book/) and I will find what fits." },
  { q: "How fast can you start?", a: "Usually within **one to two weeks** of the first call. I take 1 or 2 new projects at a time, so ==yours gets my full attention==." },
  { q: "Who will I work with?", a: "**Only me.** I take the call, do the work and hand over the files myself. ==No account managers and no junior handoffs.==" },
  { q: "What do I get at the end?", a: "Organized files, components and notes your team can build from. ==You own all of it.==" },
];

// Search titles, descriptions and two page-specific questions for each service that has its own page (15 Nov 2026).
// The title is what shows in Google, so it uses the words people type. The H1 on the page stays as designed.
// The questions go first in the FAQ, so every page carries its own FAQ instead of the same four.
export const SEO = {
  "saas-product-design": {
    title: "SaaS Product Designer for Web Apps",
    desc: "Hire a SaaS product designer for your web app. Every flow designed end to end, from signup to settings, by one designer. Fixed price after a 30-minute call.",
    alt: "SaaS UI/UX designer",
    faq: [
      { q: "Do you design a SaaS product from scratch, or only redesign one?", a: "Both. A new product starts with the main flows, then every screen and state. An existing one starts with ==what is already built==, so nothing your users rely on is thrown away." },
      { q: "Do you design screens or states?", a: "States first. Before I draw a screen I map what the product can be in: empty, loading, partly filled, failed, waiting on someone else. ==Most bugs users hit live between screens==, so that map is where the design starts. I write the interface copy myself too: every button, error and empty state." },
      { q: "Can you work with my developers?", a: "Yes. They get organized Figma files, components with every state, and notes to build from. If you have no front end developer, I can [build it too](/services/build/#web-app-frontend)." },
    ],
  },
  "dashboard-design": {
    title: "Dashboard Designer for SaaS and Data Products",
    desc: "Dashboard UI design that makes dense data readable: KPIs, charts, tables and filters people understand at a glance. Fixed price after a 30-minute call.",
    alt: "Dashboard UI designer",
    faq: [
      { q: "What do you need from me to design a dashboard?", a: "The questions people open it to answer, and **real sample data**, including the long names, the zeros and the empty rows. ==A dashboard designed on perfect data breaks on day one.==" },
      { q: "Can you redesign a dashboard without rebuilding it?", a: "Usually, yes. Most of the gain comes from hierarchy, grouping and table design, and those fit the components you already have." },
    ],
  },
  "ai-product-ux": {
    title: "AI Product Designer: UX for AI Apps and Assistants",
    desc: "UX design for AI products, assistants and AI features that sit inside the workflow instead of a chat box bolted on. Fixed price after a 30-minute call.",
    alt: "Designer for AI apps",
    faq: [
      { q: "Is an AI feature always a chat box?", a: "No. Chat is one pattern. Often the better design is an AI action inside the screen people already use: a drafted reply, a suggested filter, a summary above the table. ==The feature should save a step, not add a window.==" },
      { q: "My app was built with AI tools and looks generic. Is this the right service?", a: "That is a different job. See the [AI-built app design fix](/services/ai-app-design-fix/), or start with [the 25 fixes I wrote up](/writing/ai-slop-ui-fixes/)." },
    ],
  },
  "mobile-app-design": {
    title: "Mobile App UI/UX Designer for iOS and Android",
    desc: "Hire an app UI/UX designer for your iOS or Android app: native patterns, clear navigation and every screen and state designed. Fixed price after a 30-minute call.",
    alt: "App UI/UX designer",
    faq: [
      { q: "Do you design for both iOS and Android?", a: "Yes. One design, with each platform's own navigation, controls and gestures where they differ, so the app ==feels native on both==." },
      { q: "Can you design the App Store screenshots too?", a: "Yes. [App Store and Play Store assets](/services/marketing-design/#app-store-assets) are a separate service you can add." },
    ],
  },
  "ux-audit": {
    title: "UX Audit and App Redesign: Fix Your App Design",
    desc: "A UX audit that shows what to fix first, then the redesigned screens. For apps and sites that work but feel hard to use. Fixed price after a 30-minute call.",
    alt: "App design fix",
    faq: [
      { q: "What does the UX audit include?", a: "A review of your main flows, a prioritized list of issues with the reason for each, ==redesigned versions of the screens that matter most==, and a short plan for what to fix first." },
      { q: "Do you test with real users?", a: "Yes. I run **recorded user testing sessions and focus groups**, then show you the clips where people stall next to the fix for each. ==You see the problem in their words, not mine.==" },
      { q: "Can you fix the design of an app built with Cursor, Lovable or v0?", a: "Yes. That has its own page: the [AI-built app design fix](/services/ai-app-design-fix/). For a smaller start, a [30-minute UI/UX review](/fix-ai-slop-ui/#options) is from $49." },
    ],
  },
  "design-systems": {
    title: "Design System Designer for Teams and AI Tools",
    desc: "Design systems with tokens, components and written rules that your team and your AI coding tools can follow. Fixed price after a 30-minute call.",
    alt: "Design system designer",
    faq: [
      { q: "Will Cursor or Claude Code follow the design system?", a: "That is what it is built for. The rules come as a **DESIGN.md** file, and the tokens have the same names in Figma and in code, so the tool reads them before it generates a screen." },
      { q: "Can our engineers build the components straight from it?", a: "Yes. Every component is built on **design tokens** with the same names in Figma and in code, with all its states, so an engineer can implement it directly without asking what a value should be." },
      { q: "We already have components. Do we start over?", a: "No. I audit what exists, keep what works and close the gaps. ==Refine, not replace.==" },
    ],
  },
  "website-design": {
    title: "Website Designer for SaaS and AI Products",
    desc: "Website design for SaaS and AI products: a marketing site that explains what you sell in the first screen and looks finished. Fixed price after a 30-minute call.",
    alt: "SaaS website designer",
    faq: [
      { q: "Do you build the website as well as design it?", a: "Yes, on request, in Next.js, Webflow or Framer. See [website development](/services/build/#website-development)." },
      { q: "Do you write the words too?", a: "I shape the headlines and the page structure with you, one message per section. Full [naming and messaging](/services/brand/#naming-messaging) is a separate service." },
    ],
  },
  "prototyping-motion": {
    title: "Prototyping and Motion Design for Apps",
    desc: "Clickable Figma prototypes and interface motion for apps: test an idea, pitch it, or show developers exactly how it should feel. Fixed price after a 30-minute call.",
    alt: "Prototype and motion designer",
    faq: [
      { q: "Is the prototype built in Figma or in code?", a: "A clickable Figma prototype of the main flow by default. It is the fastest way to test an idea or show it to investors." },
      { q: "Can developers build from the motion specs?", a: "Yes. Each animation comes with its timing, easing and order written down, so nobody has to guess how it should feel." },
    ],
  },
  "landing-pages": {
    title: "Landing Page Designer for SaaS and AI Products",
    desc: "Hire a landing page designer for your SaaS or AI product: one page built around one message and one action, for launches, ads and campaigns.",
    alt: "Landing page designer",
    faq: [
      { q: "What makes a landing page convert?", a: "One message and one action. The first screen says what the product does, who it is for and what to do next. ==Everything else on the page supports that one step.==" },
      { q: "Do you build the landing page too?", a: "Yes, on request. See [landing page build](/services/build/#landing-page-build)." },
    ],
  },
  "ai-app-design-fix": {
    title: "Vibe-Coded App Designer: Fix Your AI App Design",
    desc: "A designer for your vibe-coded app. Built it with Cursor, Lovable or v0 and it looks like AI slop? I fix the design and leave rules your AI tool follows.",
    alt: "Designer for vibe-coded apps",
    faq: [
      { q: "Which tools does this work with?", a: "Any app built with Cursor, Claude Code, Lovable, v0, Bolt or Replit. The fixes are design decisions, so they apply ==whatever generated the code==." },
      { q: "Do I have to rebuild my app?", a: "No. The structure stays. What changes is spacing, type, color, states and copy, which is where an AI-built app gives itself away. The reasons are in [the 25 fixes](/writing/ai-slop-ui-fixes/)." },
      { q: "Who can fix the design of my Lovable app?", a: "A product designer who works on the layer people see and leaves the rest alone. That is this service: I fix spacing, type, color, states and copy in the app you already have, then leave a **DESIGN.md** your AI tool follows, so it doesn't drift back. ==Your data, sign-in and logic stay where they are.==" },
      { q: "Can you fix my app's design without breaking it?", a: "Yes. I change one screen at a time, starting with sign up, onboarding and the main screen, and check the app after each one. ==Nothing in the backend changes.==" },
      { q: "Do I need to move my app out of Lovable, Bolt or Cursor?", a: "No. You keep building where you build now. The design rules go into the tool's own instructions, Project settings in Lovable or AGENTS.md and project rules in Cursor, so every new screen follows them." },
      { q: "What don't you fix?", a: "Backend bugs, databases, payments and security reviews. Those need a developer, and I will say so on the first call. ==I fix how the app looks and how people move through it.==" },
    ],
  },
};
