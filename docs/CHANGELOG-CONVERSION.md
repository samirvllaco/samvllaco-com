# Conversion changelog

One entry per significant UI, UX, SEO or conversion change: date, what changed, the measured finding behind it (or "assumption"), the expected outcome, and the metric and window that will judge it. Newest first. Evaluate only after enough data (see `.claude/rules/business-intelligence.md`).


## 2026-12-12 Waiting titles, location links and fact checks
- Changed: six search titles and descriptions proposed between 28 Nov and 8 Dec and never shipped: the information architecture glossary page ("Information Architecture in UX: Definition, Example"), "Does My Website Look AI-Generated? Free Checker", "AI Slop UI Examples: 12 Patterns and Fixes", "MVP UX Design: What to Design First and Cost", "Lovable App Redesign and Refactor, No Rebuild" (with a new FAQ answer on redesign versus refactor, `modified` 2026-12-12) and "Anti AI Slop UI Skill: Free SKILL.md and Rules". The customer acquisition and inventory proposals were replaced by today's titles. Every /locations/ page now links to its siblings (countries to countries, city guides to city guides, the index to the city guides), so each has 6 to 8 internal links in, up from 1 or 2. The Google AI Studio, Google Stitch and Rork articles get links from sibling tool articles (5 or 6 in each). Fact checks against the vendors' pages: Rork's .rork/DESIGN.md is written when you press Build, and building needs Rork Max from $20 a month; Stitch's six section names come from Google's design-md skill, the YAML frontmatter from the open DESIGN.md format. The Black Friday article gets no new links because its deals have ended.
- Finding (measured, Search Console, 3 months to 10 Dec): "information architecture" 216 impressions at position 7.1 and 0 clicks; "mvp ux design" 17 at 28.8; "lovable app refactoring" 14 at 57.2; "website ai slop checker" 5 at 46.4. The live site check flagged the 12 /locations/ pages and three new articles with fewer than 3 internal links.
- Analytics: not read, `ANALYTICS_READ_TOKEN` is not set in the task environment. No numbers.
- Expected outcome: clicks on the information architecture page and the five articles; location pages and new articles crawled and ranked sooner.
- Judged by: Search Console clicks, CTR and position per page over 28 days from 13 Dec; the live site check's inbound link counts. No uplift is claimed.

## 2026-12-12 Clicks that convert: proof and offers on the pages search visitors land on
- Changed: in AI-built apps articles the note from Sam carries one real 5-star review and three steps of the offer ladder (free Slop Score, the Loom review from $49, the AI-built app design fix) in place of the call and the free audit. The mobile banking, freelance marketplace, marketing dashboard and law firm case studies get search titles and descriptions worded like the searches ("mobile banking app case study"), and seven case studies name their service and the project price under the close. The inventory dashboard title says "design". The customer acquisition dashboard article gets a real example section with two Kestrel screens, linking the case study and dashboard design, and the title "Customer Acquisition Dashboard Example: Metrics and Layout"; `modified` set to 2026-12-12. The law firm article title is "Law Firm Website Design: A Texas Before and After". TL;DR boxes on the 8 articles published today.
- Finding (measured, Search Console, 3 months to 10 Dec): AI-built apps articles have 12 of the site's 29 clicks (41%) from 553 impressions; the dashboard gallery has 1,222 impressions and 0 clicks ("inventory dashboard design" at 11.1, "customer acquisition dashboard examples" at 9.3); case studies 302 impressions and 0 clicks ("mobile banking app case study" at 29.6, "freelance marketplace case study" at 17.7); law firm searches name Texas cities. On the site, the nine client reviews appeared on 7 pages, none of them a page search visitors land on.
- Analytics: not read, `ANALYTICS_READ_TOKEN` is not set in the task environment. No numbers.
- Expected outcome: more search clicks on the case studies and the two dashboard pages, and more Slop Score runs, Loom orders and booking starts from AI-built apps articles.
- Judged by: Search Console clicks and CTR per page over 28 days from 13 Dec; Slop Score runs, Loom checkouts and /book/ starts with an article as referrer over 30 days, once analytics are readable. No uplift is claimed.

## 2026-12-12 Motion loops on four case studies
- Changed: the Mobile banking, Marketing dashboard, Freelance marketplace and 3D room editor case studies show a 4:5 product loop (the X posts of the same day, cut for the web: 720x900, 60fps, VP9 and H.264 with a WebP poster, 1.2 to 1.7 MB each) beside the Motion text. It loads only near the screen, plays while on screen, has a pause button, and keeps the poster for reduced motion, data saver and failed files. The room editor gets its own Motion section after Key decisions. The supplements store and trip planner have their clips ready but stay hidden.
- Finding: owner request ("place all in portfolio as additional screens so they see animation playable"). Analytics not read in this session; assumption only.
- Expected outcome: visitors see the products working, not only still screens, and spend longer on the case studies.
- Judged by: case study page views that lead to a booking or message event over 30 days, against the 30 days before. No uplift is claimed.

## 2026-12-12 Weekly SEO refresh: Penji billing detail in two comparison articles
- Changed: `designjoy-alternatives` and `best-design-subscriptions-for-saas` now say that Penji's pricing page, read on 12 December 2026, shows $995, $1,995 and $4,500 as monthly prices and headlines $796, $1,596 and $3,600 a month when billed yearly. `modified` set to 2026-12-12 on both. Nothing else changed.
- Finding (measured): I read Designjoy, Superside, Eleken, Duck.design, Penji and the ManyPixels blog on 12 December. Designjoy ($4,995, one request at a time, 75% back in week one), Superside (Pro from $499, Teams from $6,000 month to month), Eleken ($4,599, $6,599, $11,999, two-month minimum, three-day trial), Duck.design ($1,199, $1,899, $1,999, 7-day guarantee) and ManyPixels ($699) match the articles. Only Penji's yearly-billing prices were new. Sam's own prices in `lib/plans.js` match the article text. Build SEO check: 217 pages, 0 errors.
- Lighthouse (local mobile, container reads 10 to 25 points below PageSpeed): home 53, services 72 to 74, article 73; Accessibility 100 and SEO 100 on all three. Best Practices 96 only because `npx serve` has no `/api/slop-score/event` function (console 404). Services fell against the 6 Dec log (88). Same-container A/B on services: commit 51df9b5 scored 71 to 77 (FCP 2.0 s, TBT 470 to 740 ms) and the current build 72 to 74 (FCP 1.0 s, TBT 810 to 940 ms), so the critical CSS change halved first paint and raised blocking time with the score unchanged. Open item: style and layout work is 1.4 s on services after the full stylesheet loads.
- Analytics: not read, `ANALYTICS_READ_TOKEN` is not set in the task environment and the analytics MCP is not connected. No numbers.
- Expected outcome: the Penji line stays accurate for readers and AI answers.
- Judged by: next weekly refresh re-reading the Penji page (monthly cadence for price articles); AI referrers over 30 and 90 days once analytics are readable. No uplift is claimed.

## 2026-12-06 Strict SEO rules, last updated dates, AI crawler access and home load time
- Changed: article bylines show "Last updated" (from `modified`) with "Published" beside it when they differ; `scripts/seo-check.cjs` runs after every build and fails it on SEO errors (titles, descriptions, canonicals, h1, alt and size on images, JSON-LD, sitemap, article schema, `llms.txt`); page titles over the length limit were shortened; `robots.txt` names GPTBot, OAI-SearchBot, ChatGPT-User, ClaudeBot, Claude-SearchBot, Claude-User, PerplexityBot, Perplexity-User, Google-Extended and Applebot-Extended as allowed; the Send message form has an optional "How did you hear about me?" row, saved with the message and in the email; rules are in `.claude/rules/seo.md`. Home load: header height is measured once per frame and only written when it changes, header scroll reads come before writes, home entrance marks read all positions before writing, the work row and the dotted globe set up when they near the screen, and the pinned How I work section loads GSAP only on wide screens.
- Finding: measured on a local build with throttled Lighthouse (mobile): home total blocking time 2,550 ms before, 660 to 1,280 ms after across runs (score 50 before, 56 to 64 after); services 88 and an article 80 (was 89 and 76). The container reads 10 to 25 points below PageSpeed. Not yet fixed: a 965 KB stylesheet (177 KB gzip) that blocks first paint, about 270 KB of JavaScript, and a 423 KB home document. No analytics were read for this change; there is no measured traffic or conversion effect to report.
- Expected outcome: pages stay current and valid for search and AI answers, AI crawlers can read every page, and the first screen on a phone becomes interactive sooner.
- Judged by: the weekly SEO refresh report (build SEO check, Lighthouse on home, services and one article); AI referrers (chatgpt.com, perplexity.ai, claude.ai, google.com) and the "How did you hear about me?" answers over 30 and 90 days. No uplift is claimed.

## 2026-12-06 Branded monthly membership
- Changed: simplified the pricing heading and gave the single monthly offer a compact branded pattern, neutral availability-on-request badge, clearer starting price and existing membership inquiry CTA.
- Finding: owner-directed visual refinement; anonymous analytics were not accessible in this session. No available slot count was supplied.
- Expected outcome: improve offer recognition and reduce redundant visual hierarchy without changing scope, rates, contract terms or booking behavior.
- Judged by: source and browser geometry checks, then pricing-page contact and booking events over 30 days where measured by Claude. No measured uplift is claimed.

## 2026-12-06 Portfolio recovery and strict design consistency
- Changed: portfolio empty filter results explain why no matches appear and provide a clear reset; category tabs support Home and End; the featured responsive image uses a valid width. Separate native AI button from circular artwork and restore balanced service card internal padding; display existing review dates; preserve case-study slider keyboard behavior and reduced-motion gauge controls.
- Finding: strict design system check on production revision 0aceb051 reported one raw button, three circular button sizes and five uneven service card padding findings. Source inspection identified a misleading empty filter message and invalid featured image width descriptor. Anonymous conversion analytics were unavailable.
- Expected outcome: easier project discovery, consistent component styling, and no unintended navigation during comparison.
- Judged by: strict design system and browser regression checks, including filter recovery, gauge controls and case comparison. Evaluate downstream inquiry/booking trends over 30 days with Claude. No conversion improvement has been measured.

## 2026-12-06 Inquiry and coordinated release safeguards
- Changed: required message precedes optional project scope; validate URL offer intent before enabling contact tabs and keep keyboard focus from scrolling the page. Restore the shared release preflight and agent coordination rules.
- Finding: source inspection and reconciliation of the earlier release-safety branch against the verified production revision. No measured conversion improvement is claimed.
- Judged by: source contracts, inquiry browser regression and verified production revision; submission counts over 30 days, evaluated by Claude.

## 2026-12-06 Offer presentation and navigation consistency
- Changed: shared pricing and solution card typography and full-width actions, clearer booking and bento copy, accessible solution action names, free audit submission protection, and keyboard/reduced-motion navigation for comparisons and case studies.
- Finding: source inspection identified inconsistent card body typography and navigation behavior; no anonymous analytics were available.
- Expected outcome: easier comparison of offers and fewer accidental submissions or navigation barriers.
- Judged by: browser and design system checks, and directional contact, booking and free review submission counts after at least 30 days. No measured conversion lift claimed.

## 2026-12-06 Contact and interaction reliability
- Changed: preserve the visible offer context on desktop, guard against concurrent inquiry submissions, support Home/End and arrow navigation between contact tabs, make the bento AI sphere a keyboard-accessible button, and focus the chat input after the chat becomes available.
- Finding: the browser integration test timed out on the hidden selected offer at 1440px; the other improvements follow source inspection, not measured conversion data. Anonymous analytics were unavailable in this session.
- Expected outcome: fewer accidental duplicate inquiries and less friction for visitors using the keyboard or switching between booking and messaging.
- Judged by: browser regression checks at 390px and 1440px, and directional trends in contact_submitted and booking_submitted after at least 30 days. No conversion lift is claimed.

## 2026-12-06 Analytics gets page paths and referrers
- Changed: conversion events now carry the page path (no query) and, on the first view of a visit, the referring site host. Read-only summary endpoint and analytics MCP added.
- Finding: assumption. Before this, the data had event types and times only, so no page or source could be judged.
- Expected outcome: per-page booking click rate and traffic sources become readable from 6 Dec 2026 on.
- Judged by: `get_page_performance` and `get_traffic_sources`, after at least 30 days of data.

## 2026-12-06 Admin analytics report view
- Changed: `/admin/analytics/` now opens with the last period in words, a visit to booking funnel and a copy report button. Admin token rotated by Sam in Cloudflare; value is not recorded anywhere.
- Expected outcome: Sam reads the weekly numbers on one page without a terminal.
- Judged by: whether Sam opens the page weekly; no conversion metric is claimed from it.

## 2026-12-06 Four bottom-of-funnel articles around Designjoy and design subscriptions
- Changed: four new articles in Hiring, each with comparison tables, a "Questions people ask" FAQ (FAQPage schema), a disclosure that Sam sells a design plan, sourced competitor facts only and links to each other and to the subscriptions list: "7 best Designjoy alternatives in 2026" (`/writing/designjoy-alternatives/`), "Designjoy vs Superside in 2026" (`/writing/designjoy-vs-superside/`), "Designjoy review (2026)" (`/writing/designjoy-review/`) and "7 steps to switch from a design subscription to a product designer" (`/writing/switch-from-design-subscription/`). Each has a topic cover, a second photo, a share image, a TL;DR and a line in `llms.txt` (the subscriptions article got its line too).
- Finding: assumption. Anonymous analytics were not readable in this session (no read token or analytics MCP), and there is no search-volume data, so the keyword map and the "vs" title order are my guess, not measured. Facts about Designjoy, Superside, Eleken, magier, Duck.design, ManyPixels and Penji come from their own pages read on 6 Dec 2026; the roughly 11 requests a month and about $450 per request figures are my arithmetic from Designjoy's published numbers, and the articles say so. Designjoy's public review evidence is thin (two Trustpilot reviews), and the review says that and that I have not bought it.
- Expected outcome: pick up searches from people comparing or leaving a design subscription and route them to the monthly plan from $3,500 a month and the trial week.
- Judged by: `booking_clicked` and `contact_submitted` with these four page paths, and referrers from search, at 30 and 90 days, once `page_paths_since` covers the window. Search impressions and rankings are not measured here (no Search Console data), so no ranking claim is made.

## 2026-12-06 SEO pass: comparison tables and a design subscription article
- Changed: articles can render tables (scrollable, keyboard reachable). Four high-intent articles (5 best agencies, freelance vs agency, designer vs vibe coding, fix an AI-built app) now carry real comparison tables instead of bullet lists. New numbered article "7 best design subscriptions for SaaS (2026)" with prices checked on 6 Dec 2026 from vendor pages, vendor comparison pages marked as such.
- Finding: measured, from the build. No article had a table and FAQs existed on 39 of 41. Assumption: tables and a clear "best for / look elsewhere if" structure are easier for search and AI answers to quote. Analytics could not be read in this session (no read token, no analytics MCP), so no page performance is claimed.
- Keyword map: "design subscription for SaaS" belongs to the new article; "UI/UX design agency" to best-ui-ux-design-agencies; "freelancer vs agency" to freelance-designer-vs-agency. No other article targets these.
- Expected outcome: more impressions and clicks on the three comparison terms, and booking clicks from /writing/ pages.
- Judged by: Search Console impressions and clicks for these pages (Sam reads it), plus `get_page_performance` booking clicks for the four edited articles and the new one, 30 and 90 days after 6 Dec 2026.

## 2026-12-06 Monthly plan from $3,500 a month (was $5,000)
- Changed: `MONTHLY_FROM` in `lib/plans.js` is now 3500 (owner request, to be more competitive). The pricing page, the offer ladder, the Ask Sam's AI facts and two articles read the new price. Project and trial week prices are unchanged.
- Finding: assumption. The $5,000 plan sat above Designjoy at $4,995 and the same level as Eleken's full-time plan; $3,500 sits under both. No measured data on monthly plan interest was readable in this session.
- Expected outcome: more clicks on `/book/?offer=monthly` and more monthly plan inquiries.
- Judged by: `booking_clicked` and `contact_submitted` events from pages that link to the monthly offer, 30 and 90 days after 6 Dec 2026. Revenue is not measured, so average project value cannot be judged.

## 2026-12-06 Phone carousels on home and one picture per card
- Change: on phones the home "What do you need to solve?" cards and the "Free tools to improve your product" cards are one swipeable row (next card peeks in) instead of a long stack. The "Fix confusing UX" card now uses the glass lens picture, because the free audit picture was shown twice on the home page.
- Expected outcome: less scrolling before the tools and the contact steps on phones, and more taps on the second and third card.
- Judged by: `tool_open`, `audit_start` and `cta_click` page counts for `/` on phones, compared over 30 days after 6 Dec 2026. Per-device numbers are not measured, so the whole-page counts are the only read. No result yet.

## 2026-12-07 Home adapt pass: 44px touch targets
- Change: four home controls smaller than 44px on touch screens got a 44px hit area (hero reviews link, 3D room edit link, one demo tab bar, reel pause). Looks are unchanged. No sideways overflow found at 9 widths from 320 to 1920.
- Expected outcome: fewer missed taps on phones; no change to desktop.
- Judged by: not measurable with the anonymous events (no per-device data). Checked by script only.

## 2026-12-07 Menu project carousel and spacing consistency
- Change: the phone menu shows a swipe row of 8 UX case studies with an "All work" link. Spacing on all pages now matches the layout check (card gaps 16px, title to text 8px, location pages, case study closing panel, tools, services).
- Expected outcome: more case study views from the menu on phones; no change to desktop navigation.
- Judged by: page counts for `/work/<slug>/` pages in the 30 days after 7 Dec 2026, against the 30 days before. Per-device and menu-source numbers are not measured, so this is an estimate only. No result yet.

## 2026-12-07 Menu carousel made compact and self-moving
- Change: cards in the phone menu strip are half the size and drift sideways on their own; touch stops them.
- Expected outcome: more of the strip visible at once, so more case study views from the menu. Same metric and window as the entry above. No result yet.

## 2026-12-07 Before and after slider handle made smaller
- Change: the drag handle on the compare slider (home bento, case study pages) is a small see-through circle instead of a 44px block. Touch area unchanged.
- Expected outcome: the card behind the handle stays readable, so more visitors drag the slider. No event measures slider use, so no result can be read.

## 2026-12-07 Design cell builds the card from atoms
- Change: the home Design cell plays icon button, field, card, then shows the spacing (16px between fields, 24px before the button). The card has a password field now, so the cell is 46px taller on desktop.
- Expected outcome: shows the spacing and hierarchy thinking at a glance. No event measures it; judged by eye only.

## 2026-12-07 Home bento: Code cell replaces Before & after, Clients removed
- Change: the Before & after slider cell is now a Code cell with the Design card as a real form (states, measured gaps, spec line). The Clients cell is gone and Next step spans both rows on desktop.
- Expected outcome: shows that the design ships as working code. Judged by `booking_started` and `contact_submitted` counts relative to `site_page_viewed` on the home page over 30 days after deploy against the 30 days before; the analytics window covers only the days since page paths were recorded, so a per-page comparison may not be possible.

## 9 Dec 2026: CX and UX audit, five small fixes
- Free audit and contact forms: a field the server rejects takes focus, shows the 2px marker and its message under the field (the note under the button stays for screen readers). Expected outcome: fewer abandoned sends after one error. Metric: `free_review_requested` and `contact_submitted` against form starts, 30 days. Not measurable before page paths exist for form errors, so judged by the count of both events per day.
- Bottom blur is 16px on screens under 700px tall (was 56px), so the first button is not blurred on small phones.
- Toolbox names and footer column headings 12px (were 9 and 11); "Work directly with the designer" in sentence case; footer link targets 44px wide.
- Waiting for the owner's pick: one name per action, booking page paths, dim headline tone, body tracking, home length, motion switch, header strip.

## 9 Dec 2026: CX and UX audit, the 12 waiting items
- One name per action (Discuss your project, Free UX audit) on 25 files; booking page keeps one "Prefer to write" line; Ask AI email form after the second answer (was after the first). Expected: more Ask AI chats reach a second question; fewer leads from the form before it. Metric: `ask_lead` count against Ask AI chats started, 30 days; judged with `site_page_viewed` counts.
- Home: header button holds while the hero button is on screen. Expected: the hero button gets the clicks on `/`. Metric: `booking_started` from `/` by source, 30 days (page paths exist only after the analytics coverage date).
- Phones: header top note rides off while scrolling down; work filters collapse; running text at 0 tracking; lighter dim headline tone; Stop motion switch. Judged by reading time and `booking_started` per `site_page_viewed`, not by a single number.
- Not done: shortening the home page (D2). The standing rule is to refine, not remove, sections.

## 9 Dec 2026: fields never zoom the page
- The Insights and Resources search fields were 15px, so iOS zoomed the page into them on focus and left it shifted. Now 16px with search attributes (no AutoFill bar), a 16px floor on touch for the home Code card, and a scroll margin clear of the header. Guard: build check plus `scripts/field-size.cjs` over all 217 pages. Expected: no sideways shift on focus. Metric: none in the analytics (focus is not measured); judged by checking on a phone.

## 10 Dec 2026: home hero rolled back
- The device stage (clay, then dark mockups, a dashed grid, a Desktop / Mobile switch and a GSAP reveal) was live from 9 Dec 23:37 to 10 Dec 01:40 local time and is reverted at the owner's request. The hero is the work window again. Live for about two hours, so there is nothing to judge it by.

## 10 Dec 2026: home hero plays the showreel
- Owner request ("use sound version on hero"). The hero work window now plays the 30 s showreel (four products, with sound behind a speaker button) instead of a clip per project. The still is the film's closing grid, so the first paint shows four products at once.
- Expected: more visitors go from the hero to a case study or to all work. Judge by `/work/` and case study page views that follow a home view, 14 days from 10 Dec 2026 against the 14 days before. This is a hypothesis, not a measured result.
- Baseline not read: `ANALYTICS_READ_TOKEN` was not available in this session, so there are no before numbers here.
- Speed, local Lighthouse on the same server before and after: mobile LCP 12.5 s and 12.6 s, desktop 2.2 s both times, CLS 0 both times. The film (7.4 MB) is never requested before the first interaction.

## 10 Dec 2026: home bento as a pipeline, glass pictures and step scenes move on hover
- What: from 1100px the bento is three columns by two rows (Design, ball, Code; Experience, Toolbox, Next step) with a light travelling Design to ball to Code. The four glass pictures on "What do you need to solve?" act part by part on hover. The How I work scenes replay on mouse enter.
- Why: owner request ("I want all of this 3D illustrations animated in hover ... bento i want reimagined again").
- Expected: more clicks from the bento to /book/ and /free-audit/ (Next step is now in the first two rows on desktop) and from the four cards to their service pages.
- Judge by: the conversion events on / for the bento CTAs and the solution cards, 30 days after against the 30 before.
- Analytics before the change: not read. ANALYTICS_READ_TOKEN was not available in this session, so no baseline number is recorded here.

## 10 Dec 2026: the clicked problem is remembered and carried into the form and the booking
- What: the solution card a visitor clicks is kept for the visit and prefilled on /book/ (interest line, matching need ticked, message text, calendar notes). All nine glass pictures move on hover. Bento rings light on every width; phones read Design, ball, Code.
- Why: owner request.
- Expected: more messages and bookings that say what the visitor needs, so the first reply can be specific.
- Judge by: share of saved messages and bookings that carry an "Interested in" line, 30 days.
- Analytics before the change: not read (no read token in this session).

## 10 Dec 2026: hero showreel re-rendered from polished screen copies
- What: the eight screens in the reel were fixed on detached copies in Figma (section "Showreel copies · polish 10 Dec 2026", originals untouched): gaps and paddings on the 4pt grid, explicit line heights, two font weights, concentric corners. The reel and its poster were rendered again from those copies (?v=3).
- Expected: no change in behaviour; the same 30 s film, cleaner type and spacing.


## 11 Dec 2026: home page main thread on phones
- Measured first (local Lighthouse, mobile, same server): home Performance 57, Total Blocking Time 5,610 ms, Speed Index 8.9 s, Time to Interactive 10.7 s. /work/ 92, /services/ 79, /book/ 88. A trace showed the cause: about 2.8 s of restyling in 68 passes while the page loaded.
- What: (1) one shared read-then-write frame for load-time measuring (`lib/frame.js`; the tool row, the section choreography and the section colours use it), (2) CSS defaults for `--head-h` and `--sec-bg` so scripts no longer write on `<html>` at load, (3) the white bands take their first state with no fade, because their inherited colour tokens restyled about 700 elements a frame for 0.9 s, (4) the header height is measured once fonts are ready, not twice.
- After, same test: home Performance 73, Total Blocking Time 890 ms, Speed Index 4.6 s, Time to Interactive 5.8 s. Restyling in the trace 2.8 s to 2.1 s, long tasks 18 to 11. One run each, on a 2-core machine, so read the direction, not the exact numbers.
- Still open: home is under the 95 target on phones. What is left is hydration of about 2,860 elements against a 983 KB stylesheet, two late stylesheet insertions and one repeating restyle of about 1,100 elements that is not traced yet.
- /book/ copy: "we'll discuss" is now "I'll suggest" (Sam speaks as I).
- Analytics before the change: not read (no read token in this session). Expected: lower bounce on phones from the home page; judge by home page views that lead to a second page, 30 days after against 30 before.

## 11 Dec 2026: critical CSS on every page except home
- What: each page carries the CSS it can use at load inline (about 197 KB raw, about 35 KB more compressed HTML) and the 983 KB stylesheet no longer blocks the first paint. Home is left out (it got slower in the main-thread test).
- Measured locally, phone Lighthouse: first paint 2.0 s to about 1.0 s on /work/, /services/, /book/, /writing/. Main-thread blocking went up by roughly 100 ms in a 4x-throttled test, because the full sheet is applied once more. Performance scores moved inside the noise of this machine (79 to 92 before, 81 to 91 after).
- Expected: faster first paint on slow connections. Judge by field data (Search Console Core Web Vitals, LCP and INP on phones) 28 days after; not readable from this session.

## 17 Dec 2026: monthly to $4,500, weekly sprint published at $1,500
- What: `MONTHLY_FROM` $3,500 to $4,500 and a new `SPRINT_WEEK` of $1,500, published as a second card on `/pricing/`
  beside the month. The month's card now carries the arithmetic: four sprint weeks are $6,000, the month is $4,500.
  Updated in the six comparison articles that quote the monthly price, with their `modified` dates. `PROJECT_FROM`
  stays $3,500 and the market ranges quoted in those articles are untouched, because they are about other companies.
- Why: at $3,500 a month there was no coherent weekly price. A week at $1,500 meant four weeks cost $6,000 against a
  $3,500 month, so either the week was unsellable or the month was underpriced. $4,500 is three sprint weeks, which
  gives the month a reason a buyer can check on the page.
- Expected: higher average value per client, and a cheaper first step for people not ready to commit to a month.
  Judge by the booking mix (`/book/?offer=trial` against `/book/?offer=monthly` lead events) over the next 90 days,
  against the 90 days before today. The analytics measure counts only, so revenue per client is not readable here.

## 17 Dec 2026: the two week rates are named, and the scroll stops measuring itself
- What: added `PROJECT_WEEK` ($2,500, what the cost calculator estimates with) beside `SPRINT_WEEK` ($1,500, what the
  pricing page sells), and said which week is meant on the calculator, its page and the two articles that quoted a
  week rate. No rate changed. Separately: removed the smooth-scroll library, guarded the title reveal's writes and
  stopped re-measuring every section on every scroll frame.
- Why: the calculator and the pricing page quoted different prices for "a week" with nothing to explain the gap, and
  one article priced "one or two sprint weeks" at $2,500 to $5,000, which the new sprint price made wrong.
  On motion: style recalcs during a 4 second scroll went from about 750 to 267, measured on the built site, with the
  section measuring the largest part of it because every frame forced a layout flush.
- Expected: fewer "why are there two prices" questions on calls, and a page that keeps up with the scroll on slower
  machines. Judge the first on call notes, the second on Search Console INP for phones 28 days from today.

## 2026-12-18 Liquid metal on the Sam wordmark
Owner asked for the Framer LiquidMetal look on the first-visit intro mark and the header mark. Built on the Apache-2.0
Paper Design shader (the Framer reference is all rights reserved and is not used); the intro runs while on screen, the
header only on pointer enter. Settings picked by measured luminance inside the glyphs so the letters stay bright on
near-black. Expected outcome: none on conversion, it is a brand moment. Metric: none; judged by eye.

## 2026-12-19 Every design service price off the site
Owner: "remove all pricing i switch to uxsub for pricing stuff dont mention here this should be sharable and more act
like portfolio and serives about me blogs etc". He confirmed the scope the same day: design service pricing and the
accessibility prices come off; the Slop Score $5 report and the Whop products ($12.99 book, $49 and $99 Loom reviews)
stay, because those are products with a checkout rather than design engagements. No link to the other brand from here.
- What changed: `/pricing/` and `/tools/design-cost-calculator/` are deleted and redirect to `/services/` and `/tools/`.
  `lib/plans.js` keeps only `BUDGETS`, the Slop Score price and refund, `PRICED`, `MONTHLY_TERMS`, `usd` and `LADDER`;
  the ten service price tokens are gone and a source contract in `scripts/ux-consistency.test.cjs` fails the build if
  any of them comes back or a page imports one. Prices came out of the home engagement section, the service pages' two
  offer cards (the first is now the free UX audit), the case study close, the EAA audit and managed accessibility pages
  and their Offer schema, the hire-a-tool pages, the booking band, the contact form's offer terms, the Slop Score
  result offer, the FAQ, the article TL;DRs and 44 lines across 19 articles. Competitors' published prices stay as they
  were, with their read-on dates. The chat facts now carry an explicit instruction never to state, estimate or guess a
  figure, with its own test. `modified` bumped on the 19 articles whose text really changed.
- Why: the subscription and its public prices moved to a separate brand, and this site is the portfolio, the services,
  the about page and the writing. A price list on it now competes with that brand and dates faster than the work does.
- Expected: more inquiries that start with scope instead of a number, and fewer self-disqualifying visitors who read
  "from $3,500" and leave. Judge on the contact and free-audit form counts in the anonymous analytics, 30 days from
  today, against the previous 30. Risk to watch: the cost articles were a real share of search traffic and they now
  answer "what does it cost" with a process instead of a figure, so watch their impressions in Search Console too.

## 2026-12-19 Home page laid out around the proof
Owner: "use chat gpt and mobbin to improve ui and ux not fan of how everything is laid out", then "do all". Measured
at 1440px before touching anything: explaining sections 4,652px against 1,449px of proof, nine body CTAs, 37 to 43
per cent viewport fill through the middle. ChatGPT ranked the fixes from those numbers alone; Mobbin supplied
precedent per move (OFF+BRAND, basement.studio and Runway for work under the hero; Instrument, YLLW and Complex Law
for the reviews; metic., Analogue Agency, Agentmail and Fiasco for FAQ length).
- What changed: order now hero, work, reviews, services, fixes, bento, How I work, free tools, FAQ, ongoing support;
  the first project card at y=1,202 instead of about 2,400. Reviews 332px to 637px, six real quotes at once with the
  5.0 and 200+ aggregate, and the component is server-rendered again. FAQ 1,823px to 845px with /faq/ answering all
  seventeen. How I work 1,748px to 1,208px, all of it pin runway, no content lost. Four repeated service-card buttons
  gone. The ongoing-support section closes the page with the time zone card in the half that was empty. Page 12,362px
  to 10,932px.
- Why: a portfolio that spends three times more space explaining than showing asks a founder to read before they can
  judge. The reviews were the clearest case: 200+ at 5.0, shown one at a time in 332px.
- Expected: more people reaching the work and the reviews, and more contact and free-audit submissions. Judge on the
  conversion events for /  in the anonymous analytics 30 days from today against the previous 30, and watch scroll
  depth if it is ever measured. Risk to watch: the three keyword paragraphs moved below the work rather than going,
  so the home page keeps its word count; confirm in Search Console that home impressions hold.
