// Long-form case study content, keyed by project slug. Projects without an entry show the short layout.
// Keep every claim true: describe the design and the decisions, never invent client results.
export const STUDIES = {
  "library-ux-audit": {
    kind: "UX audit and redesign",
    problemTitle: "UX audit: what I found",
    glance: [
      { label: "Outcome", text: "Downloads, filters and Continue all sit on the first screen, and every state says what to do next." },
      { label: "Constraint", text: "One Library for everything bought, downloaded and saved, used on a phone with one thumb." },
      { label: "Key decision", text: "One row of filters instead of tabs inside tabs, and Continue in reach on every screen." },
      { label: "My role", text: "UX audit, product design and mobile UI for iOS and Android, 25 screens." },
    ],
    tradeoffs: [
      { title: "One row of filters over tabs and sheets", why: "One row with counts is faster to scan than tabs inside tabs, and it says what each filter holds.", cost: "The row scrolls sideways when more filters exist than fit on a small phone." },
      { title: "A list view next to the covers", why: "Covers sell a series, but a list shows format, size and progress at a glance, with one menu per item, swipe for quick actions and select for many.", cost: "Two views to design and keep in step, with a switch to pick one." },
      { title: "Search at the bottom", why: "It sits in thumb reach, next to the Continue button people already use.", cost: "It moves away from the top, where some people look for it first." },
    ],
    year: "2026",
    industry: "Education",
    services: ["UX audit", "Mobile app design", "UX and UI design", "Interaction design"],
    facts: [
      { value: "4", label: "User complaints, each with a fix" },
      { value: "3", label: "Problems found in the live screens" },
      { value: "6", label: "Small decisions on the Library home" },
      { value: "25", label: "Screens designed for iOS and Android" },
    ],
    about: [
      "A UX audit and redesign of the Library in a Bible study and theology app for iOS and Android.",
      "The Library held everything a person bought, downloaded or saved, in one feed. I audited the live screens against the complaints people kept making, then redesigned the Library so it is clear what is on the phone and what you are in the middle of.",
    ],
    problem: {
      intro: "I started with the live app and the four complaints people kept making about it. Walking through it screen by screen, seven problems came out.",
      points: [
        { title: "Two big cards take half the screen", text: "The first view is mostly two covers, so very little of the Library fits." },
        { title: "Three areas in one screen", text: "A grey top with its own tabs, a white sheet with more tabs and a black tab bar." },
        { title: "Downloads hide behind a tab", text: "Nothing says what is on the phone, so downloads seem to vanish." },
        { title: "Everything is mixed together", text: "Bought, downloaded and saved items share one feed, with one menu for four kinds of media." },
        { title: "Too little fits on screen", text: "Covers only, with no list view and no format, size or progress on an item." },
        { title: "Hard to pick up where you left off", text: "One Continue button, with no lesson name and no time left." },
        { title: "Saving only works one way", text: "An article could be shared, but not added to the Library." },
      ],
    },
    approach: [
      { title: "Say where you are", text: "Library is the page title, not a tab in a switcher, with one row of filters and their counts under it." },
      { title: "Show what is on the phone", text: "Downloads becomes a filter with a storage summary, a live progress bar and a clear state on every row." },
      { title: "Keep the next step in reach", text: "What you played last sits in the bar on every screen, and search moved down to the thumb." },
    ],
    chapters: [
      {
        id: "walkthrough",
        title: "The walkthrough, step by step",
        text: "How I presented the Library home: the live app first, then one decision per slide, each with my notes on why.",
        parts: [],
        shots: [{"src": "/work/library-ux-audit-o01.webp?v=1", "m": "/work/library-ux-audit-o01-m.webp?v=1", "fw": 2560, "w": 1600, "h": 900, "alt": "Annotated slide from my Figma file: Before, The Library today", "cap": "Before: The Library today."}, {"src": "/work/library-ux-audit-o02.webp?v=1", "m": "/work/library-ux-audit-o02-m.webp?v=1", "fw": 2560, "w": 1600, "h": 900, "alt": "Annotated slide from my Figma file: Step 1 of 8, One clear title", "cap": "Step 1 of 8: One clear title."}, {"src": "/work/library-ux-audit-o03.webp?v=1", "m": "/work/library-ux-audit-o03-m.webp?v=1", "fw": 2560, "w": 1600, "h": 900, "alt": "Annotated slide from my Figma file: Step 2 of 8, Add from here", "cap": "Step 2 of 8: Add from here."}, {"src": "/work/library-ux-audit-o04.webp?v=1", "m": "/work/library-ux-audit-o04-m.webp?v=1", "fw": 2560, "w": 1600, "h": 900, "alt": "Annotated slide from my Figma file: Step 3 of 8, One row of filters", "cap": "Step 3 of 8: One row of filters."}, {"src": "/work/library-ux-audit-o05.webp?v=1", "m": "/work/library-ux-audit-o05-m.webp?v=1", "fw": 2560, "w": 1600, "h": 900, "alt": "Annotated slide from my Figma file: Step 4 of 8, Continue in the bar", "cap": "Step 4 of 8: Continue in the bar."}, {"src": "/work/library-ux-audit-o06.webp?v=1", "m": "/work/library-ux-audit-o06-m.webp?v=1", "fw": 2560, "w": 1600, "h": 900, "alt": "Annotated slide from my Figma file: Step 5 of 8, Filter, sort and view", "cap": "Step 5 of 8: Filter, sort and view."}, {"src": "/work/library-ux-audit-o07.webp?v=1", "m": "/work/library-ux-audit-o07-m.webp?v=1", "fw": 2560, "w": 1600, "h": 900, "alt": "Annotated slide from my Figma file: Step 6 of 8, Search in thumb reach", "cap": "Step 6 of 8: Search in thumb reach."}, {"src": "/work/library-ux-audit-o08.webp?v=1", "m": "/work/library-ux-audit-o08-m.webp?v=1", "fw": 2560, "w": 1600, "h": 900, "alt": "Annotated slide from my Figma file: Step 7 of 8, Before and after", "cap": "Step 7 of 8: Before and after."}, {"src": "/work/library-ux-audit-o09.webp?v=1", "m": "/work/library-ux-audit-o09-m.webp?v=1", "fw": 2560, "w": 1600, "h": 900, "alt": "Annotated slide from my Figma file: Step 8 of 8, After, annotated", "cap": "Step 8 of 8: After, annotated."}, {"src": "/work/library-ux-audit-o10.webp?v=1", "m": "/work/library-ux-audit-o10-m.webp?v=1", "fw": 2560, "w": 1600, "h": 900, "alt": "Annotated slide from my Figma file: Decision, One page color", "cap": "Decision: One page color."}],
      },
      {
        id: "home",
        title: "Choosing what to see first",
        text: "What the home shows today, the sort and filter row with my notes, the sort decisions, and two options I weighed for progress on covers.",
        parts: [],
        shots: [{"src": "/work/library-ux-audit-o11.webp?v=1", "m": "/work/library-ux-audit-o11-m.webp?v=1", "fw": 2560, "w": 1600, "h": 900, "alt": "Annotated slide from my Figma file: Intro, Choosing what to see today", "cap": "Intro: Choosing what to see today."}, {"src": "/work/library-ux-audit-o12.webp?v=1", "m": "/work/library-ux-audit-o12-m.webp?v=1", "fw": 2560, "w": 1600, "h": 900, "alt": "Annotated slide from my Figma file: Library home, sort and filter, annotated", "cap": "Library home: sort and filter, annotated."}, {"src": "/work/library-ux-audit-o13.webp?v=1", "m": "/work/library-ux-audit-o13-m.webp?v=1", "fw": 2560, "w": 1600, "h": 900, "alt": "Annotated slide from my Figma file: Sort, UX decisions", "cap": "Sort: UX decisions."}, {"src": "/work/library-ux-audit-o14.webp?v=1", "m": "/work/library-ux-audit-o14-m.webp?v=1", "fw": 2560, "w": 1600, "h": 900, "alt": "Annotated slide from my Figma file: Progress on thumbnails, 2 options", "cap": "Progress on thumbnails: 2 options."}],
      },
      {
        id: "continue",
        title: "Continue where you stopped",
        text: "The series header says how far you are, the button names the lesson and the time left, and the list marks where to continue.",
        parts: [],
        shots: [{"src": "/work/library-ux-audit-o15.webp?v=1", "m": "/work/library-ux-audit-o15-m.webp?v=1", "fw": 2560, "w": 1600, "h": 900, "alt": "Annotated slide from my Figma file: Intro, A series today", "cap": "Intro: A series today."}, {"src": "/work/library-ux-audit-o16.webp?v=1", "m": "/work/library-ux-audit-o16-m.webp?v=1", "fw": 2560, "w": 1600, "h": 900, "alt": "Annotated slide from my Figma file: Continue", "cap": "Continue."}, {"src": "/work/library-ux-audit-o17.webp?v=1", "m": "/work/library-ux-audit-o17-m.webp?v=1", "fw": 2560, "w": 1600, "h": 900, "alt": "Annotated slide from my Figma file: Continue, UX decisions", "cap": "Continue: UX decisions."}],
      },
      {
        id: "downloads",
        title: "Downloads you can see",
        text: "The complaint that came up most: downloads seem to vanish. Downloads is a filter now, with a storage summary, a live progress bar and a named state on every row, plus one place to manage what is on the phone.",
        parts: [],
        shots: [{"src": "/work/library-ux-audit-o18.webp?v=1", "m": "/work/library-ux-audit-o18-m.webp?v=1", "fw": 2560, "w": 1600, "h": 900, "alt": "Annotated slide from my Figma file: Intro, Downloads today", "cap": "Intro: Downloads today."}, {"src": "/work/library-ux-audit-o19.webp?v=1", "m": "/work/library-ux-audit-o19-m.webp?v=1", "fw": 2560, "w": 1600, "h": 900, "alt": "Annotated slide from my Figma file: Downloads", "cap": "Downloads."}, {"src": "/work/library-ux-audit-o20.webp?v=1", "m": "/work/library-ux-audit-o20-m.webp?v=1", "fw": 2560, "w": 1600, "h": 900, "alt": "Annotated slide from my Figma file: Downloads, UX decisions", "cap": "Downloads: UX decisions."}, {"src": "/work/library-ux-audit-o21.webp?v=1", "m": "/work/library-ux-audit-o21-m.webp?v=1", "fw": 2560, "w": 1600, "h": 900, "alt": "Annotated slide from my Figma file: Manage downloads, UX decisions", "cap": "Manage downloads: UX decisions."}],
      },
      {
        id: "actions",
        title: "Item actions",
        text: "One menu per item, with the reasoning behind each action, then swipe for quick actions and select to act on many items at once.",
        parts: [],
        shots: [{"src": "/work/library-ux-audit-o22.webp?v=1", "m": "/work/library-ux-audit-o22-m.webp?v=1", "fw": 2560, "w": 1600, "h": 900, "alt": "Annotated slide from my Figma file: Item menu", "cap": "Item menu."}, {"src": "/work/library-ux-audit-o23.webp?v=1", "m": "/work/library-ux-audit-o23-m.webp?v=1", "fw": 2560, "w": 1600, "h": 900, "alt": "Annotated slide from my Figma file: Item menu, UX decisions", "cap": "Item menu: UX decisions."}, {"src": "/work/library-ux-audit-o24.webp?v=1", "m": "/work/library-ux-audit-o24-m.webp?v=1", "fw": 2560, "w": 1600, "h": 900, "alt": "Annotated slide from my Figma file: Item actions, swipe and select", "cap": "Item actions: swipe and select."}],
      },
      {
        id: "filters",
        title: "Sort and filter in one sheet",
        text: "Format, progress and sort order live in one sheet, with a live count on its button. Purchased, Saved and In progress each show only what they promise.",
        parts: [],
        shots: [{"src": "/work/library-ux-audit-o25.webp?v=1", "m": "/work/library-ux-audit-o25-m.webp?v=1", "fw": 2560, "w": 1600, "h": 900, "alt": "Annotated slide from my Figma file: Intro, Sort and filter today", "cap": "Intro: Sort and filter today."}, {"src": "/work/library-ux-audit-o26.webp?v=1", "m": "/work/library-ux-audit-o26-m.webp?v=1", "fw": 2560, "w": 1600, "h": 900, "alt": "Annotated slide from my Figma file: Sort and filter", "cap": "Sort and filter."}, {"src": "/work/library-ux-audit-o27.webp?v=1", "m": "/work/library-ux-audit-o27-m.webp?v=1", "fw": 2560, "w": 1600, "h": 900, "alt": "Annotated slide from my Figma file: Sort, close button decision", "cap": "Sort: close button decision."}, {"src": "/work/library-ux-audit-o28.webp?v=1", "m": "/work/library-ux-audit-o28-m.webp?v=1", "fw": 2560, "w": 1600, "h": 900, "alt": "Annotated slide from my Figma file: Sort and filter, UX decisions", "cap": "Sort and filter: UX decisions."}, {"src": "/work/library-ux-audit-o29.webp?v=1", "m": "/work/library-ux-audit-o29-m.webp?v=1", "fw": 2560, "w": 1600, "h": 900, "alt": "Annotated slide from my Figma file: Purchased filter, UX decisions", "cap": "Purchased filter: UX decisions."}, {"src": "/work/library-ux-audit-o30.webp?v=1", "m": "/work/library-ux-audit-o30-m.webp?v=1", "fw": 2560, "w": 1600, "h": 900, "alt": "Annotated slide from my Figma file: Saved filter", "cap": "Saved filter."}, {"src": "/work/library-ux-audit-o31.webp?v=1", "m": "/work/library-ux-audit-o31-m.webp?v=1", "fw": 2560, "w": 1600, "h": 900, "alt": "Annotated slide from my Figma file: In progress filter, UX decisions", "cap": "In progress filter: UX decisions."}],
      },
      {
        id: "states",
        title: "Every state, and saving from anywhere",
        text: "Empty, loading, no results, offline, undo and remove each say what happened and what to do next. Saving works from any item now: Save sits next to Share, and the item lands in Saved.",
        parts: [],
        shots: [{"src": "/work/library-ux-audit-o32.webp?v=1", "m": "/work/library-ux-audit-o32-m.webp?v=1", "fw": 2560, "w": 1600, "h": 900, "alt": "Annotated slide from my Figma file: Intro, An empty Library today", "cap": "Intro: An empty Library today."}, {"src": "/work/library-ux-audit-o33.webp?v=1", "m": "/work/library-ux-audit-o33-m.webp?v=1", "fw": 2560, "w": 1600, "h": 900, "alt": "Annotated slide from my Figma file: Empty state", "cap": "Empty state."}, {"src": "/work/library-ux-audit-o34.webp?v=1", "m": "/work/library-ux-audit-o34-m.webp?v=1", "fw": 2560, "w": 1600, "h": 900, "alt": "Annotated slide from my Figma file: Empty state, UX decisions", "cap": "Empty state: UX decisions."}, {"src": "/work/library-ux-audit-o35.webp?v=1", "m": "/work/library-ux-audit-o35-m.webp?v=1", "fw": 2560, "w": 1600, "h": 900, "alt": "Annotated slide from my Figma file: Loading, Library home and Downloads", "cap": "Loading: Library home and Downloads."}, {"src": "/work/library-ux-audit-o36.webp?v=1", "m": "/work/library-ux-audit-o36-m.webp?v=1", "fw": 2560, "w": 1600, "h": 900, "alt": "Annotated slide from my Figma file: No results in a filter, UX decisions", "cap": "No results in a filter: UX decisions."}, {"src": "/work/library-ux-audit-o37.webp?v=1", "m": "/work/library-ux-audit-o37-m.webp?v=1", "fw": 2560, "w": 1600, "h": 900, "alt": "Annotated slide from my Figma file: Offline, UX decisions", "cap": "Offline: UX decisions."}, {"src": "/work/library-ux-audit-o38.webp?v=1", "m": "/work/library-ux-audit-o38-m.webp?v=1", "fw": 2560, "w": 1600, "h": 900, "alt": "Annotated slide from my Figma file: Feedback and undo, UX decisions", "cap": "Feedback and undo: UX decisions."}, {"src": "/work/library-ux-audit-o39.webp?v=1", "m": "/work/library-ux-audit-o39-m.webp?v=1", "fw": 2560, "w": 1600, "h": 900, "alt": "Annotated slide from my Figma file: Remove flow, what Remove does", "cap": "Remove flow: what Remove does."}, {"src": "/work/library-ux-audit-o40.webp?v=1", "m": "/work/library-ux-audit-o40-m.webp?v=1", "fw": 2560, "w": 1600, "h": 900, "alt": "Annotated slide from my Figma file: Intro, Adding today", "cap": "Intro: Adding today."}, {"src": "/work/library-ux-audit-o41.webp?v=1", "m": "/work/library-ux-audit-o41-m.webp?v=1", "fw": 2560, "w": 1600, "h": 900, "alt": "Annotated slide from my Figma file: Save to Library", "cap": "Save to Library."}],
      },
    ],
    system: {
      text: "The redesign keeps the app's own look, so it can ship without a new brand.",
      points: [
        { title: "Color", text: "Warm paper tones, with the app's green kept for actions and progress." },
        { title: "Type", text: "A serif for titles, as in the app, and a clean sans-serif for labels and data." },
        { title: "Covers", text: "The covers carry the color, and the interface stays quiet around them." },
        { title: "Components", text: "Filter chips, list rows, download states, sheets and empty states repeat across all 25 screens." },
      ],
    },
    cta: { title: "Want an audit like this of your app?", text: "I go through your product screen by screen, name what slows people down, and design the fix." },
  },
  "marketing-dashboard": {
    kind: "Product design",
    glance: [
      { label: "Outcome", text: "Six key numbers read without scrolling, and the chart reads without a legend." },
      { label: "Constraint", text: "A small team checks it once a day, in under a minute, on one screen." },
      { label: "Key decision", text: "Two big numbers first, one color for all data, the AI beside the chart." },
      { label: "My role", text: "Product, UX and UI design, data visualization and motion, end to end." },
    ],
    tradeoffs: [
      { title: "One color over a color per channel", why: "Tints of one purple let the chart read in one look, without a legend.", cost: "Close shades are harder to tell apart, so the chart stays at three channels." },
      { title: "AI beside the chart over a chat page", why: "People ask about the data while they look at it, so the answer sits next to it.", cost: "The panel takes width from the chart, so it shows ten days, not thirty." },
      { title: "Saved views over a filter builder", why: "Hot this week, no reply in seven days and big deals cover the daily questions in one tap.", cost: "A rare question needs the sort and search instead of a custom filter." },
    ],
    year: "2026",
    industry: "Marketing SaaS",
    services: ["Product design", "UX and UI design", "Data visualization", "Motion design", "Component system"],
    facts: [
      { value: "2", label: "Core screens: dashboard and contacts" },
      { value: "6", label: "Key numbers visible without scrolling" },
      { value: "1", label: "Accent color carries all the data" },
      { value: "8s", label: "Animated walkthrough of the dashboard" },
    ],
    about: [
      "Kestrel is a marketing and lead dashboard, made for small teams that run ads on a few channels and need to know what is working today.",
      "I designed it to answer one question fast: where are my leads coming from, and what should I do next? Everything on the screen either shows a number that matters or helps you act on it.",
    ],
    problem: {
      intro: "Most marketing dashboards show everything at the same volume. These are the five problems I designed against.",
      points: [
        { title: "Every number looks equally important", text: "When twelve cards share one size, nothing reads first." },
        { title: "Charts need decoding", text: "Too many colors and a legend you have to look up for every bar." },
        { title: "AI lives in a separate chat", text: "You leave the data to ask about the data, then lose your place." },
        { title: "Tables are hard to scan", text: "Dense rows, weak alignment and status that hides in plain text." },
        { title: "Leads and performance are split", text: "You see that leads went up, but not who they are or who needs a reply." },
      ],
    },
    approach: [
      { title: "Numbers first", text: "Revenue and deals won get the largest cards. Supporting metrics sit beside them at half the size, each with its change against last month." },
      { title: "One color for data", text: "Purple is used only for data and primary actions. Lighter tints separate channels, so the chart reads without a rainbow." },
      { title: "AI next to the work", text: "The assistant sits beside the chart it explains. It opens with findings, not an empty prompt." },
    ],
    chapters: [
      {
        id: "dashboard",
        title: "The dashboard",
        text: "One screen for the daily check. The layout follows the order people ask questions: how much, from where, what now, and which campaign.",
        image: { src: "/work/marketing-dashboard-full.webp", w: 1800, h: 1012, alt: "The full Kestrel dashboard with KPI cards, a leads chart, the AI assistant panel and a top campaigns table" },
        parts: [
          { title: "KPI cards with a clear order", text: "Two large cards for revenue and deals won, four compact ones for cost per lead, ad spend, visits and return on ad spend. Green and red are used only for the change, never for decoration.", image: { src: "/work/kestrel-kpis.webp", w: 1400, h: 210, alt: "Six KPI cards: revenue, deals won, cost per lead, ad spend, visits and return on ad spend" } },
          { title: "A chart that reads in one look", text: "Stacked bars show leads by channel in three tints of one color. A single dark line adds revenue on the second axis. The current day is the only bold label.", image: { src: "/work/kestrel-chart.webp", w: 1284, h: 596, alt: "A stacked bar chart of leads by channel across ten days with a revenue line on top" } },
          { title: "An assistant that starts with answers", text: "The panel leads with what changed: hot leads waiting, progress to the monthly goal, the top channel. Suggested questions sit above the input, so nobody faces a blank box.", image: { src: "/work/kestrel-ai.webp", w: 652, h: 596, alt: "The Kestrel AI panel listing four findings, two suggested questions and a prompt field" } },
          { title: "A table built for scanning", text: "Numbers are right aligned, the sorted column is marked, and status is a small dot with a label. Each row ends with one menu for every action.", image: { src: "/work/kestrel-table.webp", w: 1400, h: 357, alt: "The top campaigns table with channel, spend, leads, ROAS, last lead and status columns" } },
        ],
      },
      {
        id: "contacts",
        title: "Contacts",
        text: "The second screen connects performance to people. It shows who the leads are, where each one stands and who is waiting for a reply.",
        image: { src: "/work/marketing-dashboard-contacts.webp", w: 1800, h: 1211, alt: "The Kestrel contacts screen with a pipeline bar, a people table and a contact detail panel" },
        parts: [
          { title: "The pipeline as one bar", text: "Four stages share a single bar, so the proportions are visible before you read a number. Counts and weekly change sit directly under each stage.", image: { src: "/work/kestrel-pipeline.webp", w: 1046, h: 192, alt: "A pipeline bar split into new, contacted, qualified and won, with counts under each stage" } },
          { title: "Saved views instead of filters", text: "The lists people need most are one tap away: hot this week, no reply in seven days, big deals. The table is sorted by lead score by default.", image: { src: "/work/kestrel-people.webp", w: 1046, h: 894, alt: "The people table with saved views, lead scores, deal values and status for fifteen contacts" } },
          { title: "A detail panel that suggests the next step", text: "Selecting a person opens their details beside the list. The assistant explains why now is a good moment and offers to draft the reply.", image: { src: "/work/kestrel-detail.webp", w: 482, h: 894, alt: "A contact detail panel with message, call and meeting actions, an AI suggestion and recent activity" } },
        ],
      },
    ],
    motion: {
      text: "Motion is used to explain, not to decorate. When the dashboard loads, cards fade in from top to bottom, numbers count up to their value, bars rise in order and the revenue line draws across them. The assistant panel gets a soft glow, the only element that asks for attention.",
      points: ["Cards fade in, nothing slides or bounces", "Numbers count up in under a second", "Bars rise left to right, then the line draws", "Everything is skipped for people who prefer reduced motion"],
    },
    system: {
      text: "A small set of rules keeps both screens consistent and makes new screens fast to design.",
      image: { src: "/work/marketing-dashboard-cover.webp", w: 1600, h: 1200, alt: "The dashboard and contacts screens layered on a purple background" },
      points: [
        { title: "Color", text: "A near-black sidebar, white cards on a light gray canvas, and one purple for data and primary actions." },
        { title: "Type", text: "Geologica throughout. Large bold figures for money, small medium labels for everything that explains them." },
        { title: "Surfaces", text: "Soft 12 to 16 pixel corners and thin borders. Depth comes from layering, not heavy shadows." },
        { title: "Components", text: "Cards, chips, table rows and buttons are shared by both screens, so they feel like one product." },
      ],
    },
    cta: { title: "Have a dashboard that needs this?", text: "I design SaaS products, dashboards and AI features that people understand on the first screen." },
  },
  "freelance-marketplace": {
    kind: "Product design",
    glance: [
      { label: "Outcome", text: "Approve and pay is the one filled button, and paid, held and not funded always add up to the total." },
      { label: "Constraint", text: "A client has to check the work and release money without leaving the conversation." },
      { label: "Key decision", text: "The chat, the milestone under review and the money held for it on one screen." },
      { label: "My role", text: "Product, UX and UI design for payments, escrow and trust, end to end." },
    ],
    tradeoffs: [
      { title: "Money in the thread over a billing page", why: "The decision to pay happens while reading the delivery, so the budget sits beside it.", cost: "The messages screen gets denser, so its panel shows only the budget and files; the full history lives on the project page." },
      { title: "Platform-only trust over all ratings", why: "Work paid through the platform can't be faked by friends or work done elsewhere.", cost: "New designers start low, so Discover also ranks by match to the brief." },
      { title: "One filled button over equal choices", why: "Approve and pay is the step the screen exists for.", cost: "Request changes is quieter, so it sits right beside it as a visible second button, never in a menu." },
    ],
    year: "2026",
    industry: "Freelance marketplace",
    services: ["Product design", "UX and UI design", "Payments and escrow UX", "Trust design", "Component system"],
    facts: [
      { value: "4", label: "Core screens: discover, messages, project and release" },
      { value: "3", label: "Promises that protect the client on every project" },
      { value: "3", label: "Money states that always add up: paid, held, not funded" },
      { value: "6", label: "UX decisions annotated on the messages screen" },
    ],
    about: [
      "Veyra is a freelance marketplace where clients hire designers and pay per milestone, with the money held in escrow until the client approves the work.",
      "I designed the moments where most freelance projects go wrong: choosing who to hire, reviewing a delivery and releasing money. Each one is answered on the screen where the decision happens.",
    ],
    problem: {
      intro: "Hiring on a marketplace often feels like a leap of faith. These are the five problems I designed against.",
      points: [
        { title: "Updates and payments live apart", text: "The work arrives in a chat, the money sits on a billing page, and nobody connects the two." },
        { title: "Escrow is a black box", text: "Clients can't see what is paid, what is held and what still needs funding." },
        { title: "Trust scores can be gamed", text: "Ratings from work done off the platform, or written by friends, say very little." },
        { title: "Approving is guesswork", text: "A client is asked to pay without seeing what changed since the last delivery." },
        { title: "Choosing means twenty open tabs", text: "Profiles are hard to compare side by side against one brief." },
      ],
    },
    approach: [
      { title: "Decide in the thread", text: "The chat, the milestone under review and the money held for it sit on one screen, so a client can read, check and approve without leaving the conversation." },
      { title: "Money is always explained", text: "Every budget splits into paid, held and not funded yet, and the three always add up to the total." },
      { title: "Trust is earned, not claimed", text: "The trust score only counts work paid through the platform, and the screen says how it is weighted." },
    ],
    chapters: [
      {
        id: "messages",
        title: "Messages",
        text: "The screen where the work and the money meet. The conversation list says what needs attention, the chat holds the delivery, and the side panel shows the project budget and the files.",
        image: { src: "/work/freelance-marketplace-01.webp", w: 1600, h: 900, alt: "The Veyra messages screen with a conversation list, a chat with a milestone review card, and a project panel with budget and files" },
        parts: [
          { title: "A review card that shows what changed", text: "The delivery lists every item to review and how many the client has opened, the changes since the last milestone with the designer's notes, and how long is left to review. Inside the card, approve and pay is the only filled button.", image: { src: "/work/freelance-marketplace-08.webp", w: 1600, h: 1200, alt: "The milestone review card with four items to review, what changed since milestone 1, a progress ring and the approve and pay button" } },
          { title: "Release with a receipt", text: "Before any money moves, a short confirmation shows what is held, the fee, what the designer receives and what the client is approving. Funding the next milestone is one switch, and the window to report a problem is stated.", image: { src: "/work/freelance-marketplace-07.webp", w: 1600, h: 900, alt: "A release confirmation dialog for $1,200 with the amount held, the fee, the approved items and a switch to fund the next milestone" } },
          { title: "Every decision on one page", text: "Six decisions behind the screen, annotated. The preview says what is needed and the payment decision lives in the chat. Money is held, not gone. Trust is one number with proof, time zones show at a glance and every file sits in one list.", image: { src: "/work/freelance-marketplace-04.webp", w: 1600, h: 1200, alt: "The messages screen with six numbered UX decisions explained beside it" } },
        ],
      },
      {
        id: "discover",
        title: "Discover",
        text: "Finding a designer starts from the client's brief, not a search box. Designers are ranked by match to the brief, and each card shows the trust score with its proof. A shortlist on the right puts three side by side to compare. A short panel explains what the trust score counts and that it can't be bought or self-reported.",
        image: { src: "/work/freelance-marketplace-05.webp", w: 1600, h: 900, alt: "The Veyra discover screen with brief filters, designer cards ranked by match with trust scores, a shortlist and an explanation of the trust score" },
        parts: [],
      },
      {
        id: "project",
        title: "Project",
        text: "One engagement on one page. A progress ring and a single budget bar show where the project stands. Milestones read top to bottom with the one under review opened up, and the next one can be funded with one tap. Three short promises at the foot say what protects the client.",
        image: { src: "/work/freelance-marketplace-06.webp", w: 1600, h: 900, alt: "The Veyra project screen with a progress ring, a budget bar, four milestones, an activity feed and files" },
        parts: [],
      },
    ],
    motion: {
      text: "Motion shows the order of a conversation. The frame and panels fade in first, the messages then arrive one by one, and the milestone card comes last, so the eye ends on the decision.",
      points: ["Panels fade in, nothing slides or bounces", "Messages appear in the order they were sent", "The milestone card arrives last", "Everything is skipped for people who prefer reduced motion"],
    },
    system: {
      text: "A small set of rules keeps four screens consistent and makes the money states readable at a glance.",
      image: { src: "/work/freelance-marketplace-03.webp", w: 1600, h: 1200, alt: "The Veyra messages screen on an orange background" },
      points: [
        { title: "Color", text: "White cards on a light gray canvas. One warm orange for primary actions and money held, green for paid, gray for not funded." },
        { title: "Type", text: "One rounded sans-serif. Bold figures for money, small medium labels for everything that explains them." },
        { title: "Surfaces", text: "Soft corners and thin borders. The card under review gets the only colored border on the screen." },
        { title: "Components", text: "Milestone cards, budget rows, trust panels and file lists are shared by every screen, so the product feels like one place." },
      ],
    },
    cta: { title: "Building a product where money changes hands?", text: "I design marketplaces, payments and approval flows that people trust on the first screen." },
  },
  "mobile-banking": {
    kind: "Product design",
    glance: [
      { label: "Outcome", text: "Four main actions in the thumb zone, and the rate and fee shown before you convert." },
      { label: "Constraint", text: "Money in more than one currency, checked on the go with one thumb." },
      { label: "Key decision", text: "One balance card first, spending against a budget, sending from recent people." },
      { label: "My role", text: "Mobile app design, UX and UI, data visualization and motion, end to end." },
    ],
    tradeoffs: [
      { title: "One total over a card per account", why: "The first question is how much do I have, so one number answers it.", cost: "A total needs one home currency, so each currency and its share sit right under it." },
      { title: "Budget progress over a free spending chart", why: "Spending against a budget tells you if you are on track, not just that money moved.", cost: "The view means less until a budget exists." },
      { title: "Fees up front over a clean convert screen", why: "A surprise fee after converting is the moment people stop trusting a bank.", cost: "The convert screen carries more numbers: the live rate, the fee and what a typical bank would charge." },
    ],
    year: "2026",
    industry: "Fintech",
    services: ["Mobile app design", "UX and UI design", "Data visualization", "Motion design", "Component system"],
    facts: [
      { value: "6", label: "Screens: home, spending, send, cards, convert and receipt" },
      { value: "2", label: "Currencies on one balance card" },
      { value: "4", label: "Main actions in the thumb zone" },
      { value: "6", label: "UX decisions annotated on home and spending" },
    ],
    about: [
      "Orra is a mobile banking app for people who earn or spend in more than one currency.",
      "I designed it around the three things people open a banking app for: how much do I have, where did it go, and how do I send it. Each has one screen, and each screen leads with that answer.",
    ],
    problem: {
      intro: "Banking apps often bury the answer people came for. These are the problems I designed against.",
      points: [
        { title: "The balance hides behind menus", text: "Several accounts and currencies, and no single number to start from." },
        { title: "Charts without a point", text: "A spending graph that shows movement but not whether you are on track." },
        { title: "Sending money feels like a form", text: "Account numbers to recall and fields to fill for someone you pay every week." },
        { title: "Currency fees are a surprise", text: "The rate and the fee show up after you convert, not before." },
        { title: "No proof when it's done", text: "A small toast instead of a receipt you can share or come back to." },
      ],
    },
    approach: [
      { title: "The balance is the hero", text: "One bright card on a dark screen holds the total, with each currency and its share right under it." },
      { title: "What is left, not what is gone", text: "Spending is shown against the budget you set, so the month reads as progress." },
      { title: "Faces instead of forms", text: "Recent people sit one tap away, and sending is a number pad with quick amounts and the balance after sending." },
    ],
    chapters: [
      {
        id: "everyday",
        title: "Home, spending and sending",
        text: "The three screens people use every day, each answering one question first.",
        image: { src: "/work/mobile-banking-01.webp", w: 1600, h: 900, alt: "Three Orra screens: home with the balance card, spending with a budget bar and daily chart, and send money with a number pad" },
        parts: [
          { title: "A balance card you read in one look", text: "The total is the largest number on the screen. Under it, dollars and euros each show their amount and share of the total, with this month's change and a way into the account details.", image: { src: "/work/mobile-banking-07.webp", w: 1600, h: 1200, alt: "The Orra balance card with the total balance, USD and EUR amounts with their share, and the change this month" } },
          { title: "Six decisions, annotated", text: "The balance is the hero, a total you can trust. Actions sit in the thumb zone, faces replace forms, it shows what is left instead of what is gone, and one day on the chart stands out.", image: { src: "/work/mobile-banking-04.webp", w: 1600, h: 1200, alt: "The home and spending screens with six numbered UX decisions explained beside them" } },
        ],
      },
      {
        id: "cards",
        title: "Cards, converting and the receipt",
        text: "The card screen puts freeze, details, limits and wallet one tap away, with spending against the card limit. Converting shows the live rate, the fee and what a typical bank would charge before you confirm. When money is sent, a full receipt shows who got it, from which account, the fee, the note and the balance left, with send again one tap away.",
        image: { src: "/work/mobile-banking-05.webp", w: 1600, h: 900, alt: "Three Orra screens: a card with controls and card payments, a currency conversion with the rate and fee, and a payment receipt" },
        parts: [],
      },
    ],
    motion: {
      text: "Motion follows how the eye reads each screen. The phones fade in, then each screen fills from the top: the greeting and balance card first, then the accounts, actions and the list below.",
      points: ["Screens fill top to bottom", "The balance card is the first thing to appear", "No bounces or slides on money", "Everything is skipped for people who prefer reduced motion"],
    },
    system: {
      text: "A dark interface with one bright accent keeps the attention on money and the next action.",
      image: { src: "/work/mobile-banking-03.webp", w: 1600, h: 1200, alt: "The Orra home, spending and send money screens on a cover background" },
      points: [
        { title: "Color", text: "Near-black surfaces with one lime accent for the balance card, the main action and the focus point on charts." },
        { title: "Type", text: "One geometric sans-serif. Large bold figures for amounts, small labels for currencies and dates." },
        { title: "Surfaces", text: "Rounded cards stacked on the dark canvas. Depth comes from layering, not shadows." },
        { title: "Components", text: "Balance cards, account tiles, action buttons and list rows repeat across every screen." },
      ],
    },
    cta: { title: "Designing a fintech or mobile app?", text: "I design mobile products where the number people came for is the first thing they see." },
  },
};


// Compact gallery summaries describe what the design shows. They do not imply measured outcomes.
export const GALLERY_SUMMARIES = {
  "room-editor": [
    ["Challenge", "Keep the room visible while people choose and edit furniture."],
    ["Design decision", "Put material and sizing controls in the inspector beside the selected object."],
    ["Design outcome", "A planner with in-place editing, a shopping list and a VR handoff."],
  ],
  "language-player": [
    ["Challenge", "Help viewers understand a word without losing their place in the video."],
    ["Design decision", "A subtitle tap pauses playback and opens the meaning beside the word."],
    ["Design outcome", "Viewers can look up and save vocabulary inside the player."],
  ],
  "law-firm-website": [
    ["Challenge", "Help a potential client understand the firm and decide how to get in touch."],
    ["Design decision", "Paired a short headline and attorney portrait with reviews and a clear choice of contact method."],
    ["Design outcome", "A redesigned homepage with contact options and proof visible before the practice-area list."],
  ],
  "revenue-attribution": [
    ["Challenge", "Explain how a technical product traces an ad click through to a signed case."],
    ["Design decision", "Put the revenue outcome and dashboard preview before the integrations and pricing."],
    ["Design outcome", "A responsive landing page with one story from campaign activity to revenue."],
  ],
  "social-media-posts": [
    ["Challenge", "Make launches, offers, events and recruiting posts feel related in a busy feed."],
    ["Design decision", "Use a shared hierarchy within each brand’s series while changing the message for each post."],
    ["Design outcome", "A gallery of coordinated series for several brands and campaign types."],
  ],
  "mining-news-portal": [
    ["Challenge", "Give readers a clear route through breaking news, market data, events and video."],
    ["Design decision", "Give lead stories the main space and group market and event information beside them."],
    ["Design outcome", "A redesigned homepage, article layouts, events and a video hub, with mobile layouts."],
  ],
  "golf-swing-recorder": [
    ["Challenge", "Let a golfer record practice during a call and revisit the right moment afterward."],
    ["Design decision", "Keep recording controls over the camera and split clips into phases for review."],
    ["Design outcome", "One flow from recording to side-by-side swing review and coach notes."],
  ],
};
