# Conversion changelog

## 2026-12-07 Complete public UX audit fixes

- Changed: wait for scan verification and provide a recovery action. Validate generated text and control colors separately, label hex fields, and remove the bottom viewport blur. Put the book offer first on phones, separate accessibility audit and sprint terms, expose distinct review tiers, and move required audit fields up.
- Changed: make the full service catalogue reachable, preserve Work filters across navigation, clarify outcomes on short case studies, compare approved prices, and improve entry points for long articles, glossary terms, dashboard layouts and remote collaboration.
- Finding: observed browser behavior and content hierarchy across 218 public routes. Anonymous conversion counts were unavailable, so expected improvements are hypotheses.
- Evaluate over 30 days using scan completions, free-audit requests, pricing and review-tier clicks, qualified inquiries and confirmed bookings where those events are available.

## 2026-12-07 Clear project filters, counts and signup paths
- Changed: the featured Library UX case study now appears when its tags match the selected work filters, and filter counts include it; the Resources intro explains its 64 free curated picks plus four links to Sam's own tools and resources; the About time card now reflects Tirana; the free audit form labels email as required and uses a shorter focus prompt; removed the second newsletter signup at the bottom of Insights, keeping the in-list signup.
- Finding: these were observed usability and consistency issues during a public page review. Analytics were not available through a connected analytics tool in this session, so no conversion change is claimed.
- Expected outcome: visitors can trust filter counts, understand what is included, complete the audit form with less ambiguity and see one clear newsletter signup.
- Judged by: work-filter matches and counts, free audit completion, and newsletter signups over 30 days after the changes are live. Treat this as an assumption until measured.

One entry per significant UI, UX, SEO or conversion change: date, what changed, the measured finding behind it (or "assumption"), the expected outcome, and the metric and window that will judge it. Newest first. Evaluate only after enough data (see `.claude/rules/business-intelligence.md`).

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
