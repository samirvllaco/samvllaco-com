// Services shown in the header mega menu and on /services/. Four steps in the order the work happens (owner, 4 Dec
// 2026: "indicate we do UI/UX, then develop our UI/UX, then SEO and audits, then supporting marketing materials").
// Items marked more: true have their own page and appear on /services/, but stay out of the header menu.
export const SERVICES = [
  {
    id: "design",
    title: "UI/UX design",
    blurb: "Products people understand on the first screen.",
    items: [
      { id: "saas-product-design", name: "SaaS product design", text: "End to end UI and UX for web apps, from first flow to final screen.", ex: "A signup-to-first-report flow for a B2B analytics tool." },
      { id: "dashboard-design", name: "Dashboards and data visualization", text: "Dense data made readable: KPIs, charts, tables and filters.", ex: "A sales dashboard where the one number that matters shows first." },
      { id: "ai-product-ux", name: "AI product and assistant UX", text: "Assistants, prompts and AI features that sit inside the workflow.", ex: "A chat assistant that drafts replies inside a support inbox." },
      { id: "mobile-app-design", name: "Mobile app design", text: "iOS and Android apps with native patterns and clear navigation.", ex: "An iOS habit tracker with a three-tab layout and one-thumb actions." },
      { id: "ux-audit", name: "UX audit and redesign", text: "A prioritized list of what to fix, then the redesigned screens.", ex: "A 20-point list of why trial users drop, fixed in order." },
      { id: "design-systems", name: "Design systems", text: "Tokens, components and rules your team and your AI tools can follow.", ex: "Buttons, inputs and colors your Cursor prompts reuse on every screen." },
      { id: "prototyping-motion", name: "Prototyping and motion", text: "Clickable prototypes and subtle interface animation.", ex: "A Figma prototype investors can click through before a line of code." },
      { id: "website-design", name: "Website design", text: "Marketing sites that explain the product and look finished.", ex: "A homepage that says what you do in one line, above a real screenshot." },
      { more: true, id: "ai-app-design-fix", name: "AI-built app design fix", text: "Your Cursor, Lovable or v0 app redesigned so it looks chosen, not generated.", ex: "A Lovable app with purple gradients and five fonts, made calm and clear." },
    ],
  },
  {
    id: "development",
    title: "Development",
    blurb: "The UI/UX design, built and shipped by the person who drew it.",
    items: [
      { id: "website-development", name: "Website development", text: "Your design built as a fast, responsive site in Next.js, Webflow or Framer.", ex: "Your Figma homepage built responsively in Next.js, with performance checked before launch." },
      { id: "web-app-frontend", name: "Web app front end", text: "Screens built in React with the components and states from the design.", ex: "React screens with loading, empty and error states built in." },
      { id: "landing-page-build", name: "Landing page build", text: "One page, designed and shipped, with analytics and forms connected.", ex: "A waitlist page with the form, analytics and email wired up." },
      { id: "mvp-build", name: "MVP build", text: "A scoped first version of your product with a working front end and agreed integrations.", ex: "A signup flow and one core feature, with backend and payment requirements scoped separately." },
      { id: "design-to-code", name: "Design to code handoff", text: "Tokens, components and specs your developers or AI tools build from.", ex: "Tokens and a component spec your developers build from without guessing." },
      { id: "speed-accessibility", name: "Speed and accessibility", text: "Faster pages, keyboard access and contrast that passes.", ex: "A page with measured performance improvements, keyboard navigation and checked contrast." },
    ],
  },
  {
    id: "seo",
    title: "SEO and audits",
    blurb: "Get found in Google and AI answers, and know what holds the pages back.",
    items: [
      { more: true, id: "seo-audit", name: "SEO audit", text: "Technical, content and structure issues, ranked by impact.", ex: "A ranked list of the 15 issues holding your pages back in Google." },
      { more: true, id: "technical-seo", name: "Technical SEO", text: "Speed, structured data, sitemaps and clean page structure.", ex: "Fixed sitemaps, faster pages and structured data for rich results." },
      { more: true, id: "on-page-seo", name: "On-page SEO", text: "Titles, headings, internal links and content that match search intent.", ex: "Titles and headings rewritten to match what people search." },
      { more: true, id: "ai-search", name: "AI search visibility", text: "Pages structured so AI answers can find and cite them.", ex: "Pages ChatGPT and Perplexity can quote when someone asks about you." },
      { more: true, id: "content-strategy", name: "Content strategy", text: "Topics and page plans built from what people search for.", ex: "A 3-month plan of pages built around real search terms." },
      { more: true, id: "seo-page-design", name: "SEO page design", text: "Templates for blogs, comparison pages and free tools.", ex: "A comparison page template you can reuse for every competitor." },
      { id: "conversion-optimization", name: "Conversion rate optimization", text: "Find where visitors drop off, then test better versions.", ex: "Pricing page tests that find which layout gets more trials." },
    ],
  },
  {
    id: "marketing",
    title: "Marketing materials",
    blurb: "Everything around the launch, in the same look as the product.",
    items: [
      { id: "landing-pages", name: "Landing pages", text: "Focused pages built around one message and one action.", ex: "One page for one ad campaign, with one button." },
      { id: "ad-creatives", name: "Ad creatives", text: "Static and animated ads for Google, Meta, LinkedIn and X.", ex: "Six static and two short video ads for a Meta launch." },
      { id: "email-design", name: "Email design", text: "Onboarding, newsletter and launch emails that get read.", ex: "A five-email onboarding series that brings users back on day 2." },
      { id: "launch-assets", name: "Product launch assets", text: "Screens, videos and visuals for launch day.", ex: "A Product Hunt gallery, demo video and launch-day posts." },
      { id: "app-store-assets", name: "App store screenshots", text: "Store listings that show the value in the first two frames.", ex: "App Store screenshots where the first two frames sell the app." },
      { more: true, id: "social-kit", name: "Social media kit", text: "Templates for posts, covers and launch announcements.", ex: "Ten X and LinkedIn post templates plus a launch announcement." },
      { more: true, id: "pitch-decks", name: "Pitch deck design", text: "Investor and sales decks that keep the story clear.", ex: "A 12-slide seed deck that tells the story in the first three slides." },
      { more: true, id: "brand-identity", name: "Brand identity", text: "Color, type, imagery and the rules that hold them together.", ex: "Two colors, one typeface and a photo style for a new fintech." },
      { more: true, id: "logo-design", name: "Logo design", text: "A mark that works at 16 pixels and on a billboard.", ex: "A wordmark plus a small icon that still reads as a favicon." },
      { more: true, id: "brand-guidelines", name: "Brand guidelines", text: "One document that keeps every screen and post consistent.", ex: "A 12-page guide your team and freelancers all work from." },
      { more: true, id: "naming-messaging", name: "Naming and messaging", text: "A name, a tagline and the words that explain what you do.", ex: "A product name, a one-line tagline and the homepage headline." },
    ],
  },
];


// Group pages (owner, 15 Nov 2026). The eight UI/UX services keep their own page. The other 24 were
// near-identical single pages, so each set now lives on one group page, one section per service.
// Old URLs redirect to the matching section in public/_redirects.
// Public offer: two disciplines. Keep existing service routes and redirects intact.
const OFFER_IDS = { design: ["saas-product-design", "mobile-app-design", "website-design", "ux-audit", "design-systems"], development: ["website-development", "web-app-frontend", "mvp-build"] };
export const PUBLIC_SERVICES = SERVICES.filter(g => g.id in OFFER_IDS).map(g => ({
  ...g, title: g.id === "design" ? "UI/UX design" : "Coding and development",
  blurb: g.id === "design" ? "Clear, consistent apps and websites, from research to final UI." : "Responsive websites and working products, built from the design.",
  items: g.items.filter(it => OFFER_IDS[g.id].includes(it.id)),
}));
export const GROUP_PAGES = {
  brand: {
    name: "Branding",
    tail: "that looks like you, everywhere",
    title: "Brand Identity Design for SaaS and AI Startups",
    description: "Logo, brand identity, guidelines, naming and pitch decks for SaaS and AI products. One designer, one system, every screen and post consistent.",
    lede: "Made for products that look like a different company on every screen. Identity, logo, guidelines, naming, pitch decks and social templates, from one designer.",
    members: ["brand-identity", "logo-design", "brand-guidelines", "naming-messaging", "pitch-decks", "social-kit"],
    work: ["eye-care-marketing-site", "eye-care-ios-app", "law-firm-website"],
  },
  build: {
    name: "Development",
    tail: "built fast and built right",
    title: "Web App and Website Development in Next.js",
    description: "Your design built and shipped: websites, React front ends, landing pages and MVPs, with speed and accessibility checked before launch.",
    lede: "Made for teams with a finished design and nobody to build it properly. Websites, web app front ends, landing pages, MVPs and handoff, built by the designer who drew them.",
    members: ["website-development", "web-app-frontend", "landing-page-build", "mvp-build", "design-to-code", "speed-accessibility"],
    work: ["eye-care-marketing-site", "eye-care-web-app", "law-firm-website"],
  },
  "marketing-design": {
    name: "Marketing design",
    tail: "that turns visits into signups",
    title: "Marketing Design: Ads, Email and Launch Assets",
    description: "Conversion work, ad creatives, email design, app store assets and launch kits for SaaS and AI products, from one designer.",
    lede: "Made for products that get traffic and too few signups. Conversion work, ads, emails, launch assets and app store screenshots.",
    members: ["conversion-optimization", "ad-creatives", "email-design", "launch-assets", "app-store-assets"],
    work: ["law-firm-website", "eye-care-marketing-site", "supplements-store"],
  },
  seo: {
    name: "SEO",
    tail: "so people and AI answers can find you",
    title: "SEO for SaaS and AI Products: Audit and AI Search",
    description: "Technical SEO, on-page work, content strategy and AI search visibility for product companies, run by the designer who builds the pages.",
    lede: "Made for good products stuck on page three. Audits, technical fixes, on-page work, content plans and pages built for search and AI answers.",
    members: ["seo-audit", "technical-seo", "on-page-seo", "content-strategy", "ai-search", "seo-page-design"],
    work: ["eye-care-marketing-site", "law-firm-website", "eye-care-web-app"],
  },
};

const MEMBER_OF = Object.fromEntries(Object.entries(GROUP_PAGES).flatMap(([g, v]) => v.members.map((id) => [id, g])));

// Which group page a service lives on, or undefined when it has its own page.
export const groupOf = (id) => MEMBER_OF[id];

// The link to a service: its own page, or its section on a group page.
export const svcHref = (id) => (MEMBER_OF[id] ? `/services/${MEMBER_OF[id]}/#${id}` : `/services/${id}/`);

// Every URL under /services/ that is a real page.
export const SERVICE_PATHS = [
  ...SERVICES.flatMap((g) => g.items).filter((it) => !MEMBER_OF[it.id]).map((it) => `/services/${it.id}/`),
  ...Object.keys(GROUP_PAGES).map((g) => `/services/${g}/`),
];
