# UI, UX and organic growth — 6 Dec 2026

Goal: premium independent senior product design, with a measurable path to 100 Google Search organic clicks per rolling 28 days. Reddit referrals are a separate acquisition metric. No baseline Search Console data is available in this audit, so targets below are hypotheses, not forecasts.

## Release evidence and priorities

- Prior successful main UX run 47601259764: 84 page/viewport observations, 0 reported findings, 42 computed design-system observations with 0 problems. Automated results are not a WCAG certification or a manual visual inspection.
- PR 19 run 47601993865: preflight, accessibility and computed design system passed; Chromium/WebKit motion regression identified mobile AI activation failures and 56px outcome-tab height changes. PR 20 reconciles changes with main and addresses those failures. Verify fresh CI and deployment before calling fixed.
- P0: mobile chat must occupy visual viewport, not focus composer until explicit tap, restore focus, retain draft and close cleanly; no horizontal scroll or overlapping bento cards. P0: stable outcome-tab layout. Do not disable checks.
- P1: review screenshots at 320, 390, 768, 1024, 1440, 1920, 2560; physical iOS Safari and Android Chrome, landscape, 200% zoom, keyboard and touch. Test boundaries 560/561, 719/720, 767/768, 1099/1100/1101 and 1280. Audit all major templates (home, services, service detail, work, case detail, pricing, about, tools, article/list, resource directory, book). Evaluate every interactive state, not only initial state.
- P1: normal text >=4.5:1, large text >=3:1, required UI boundaries >=3:1, 44px design target for touch; WCAG 2.2 AA 24px minimum with exceptions. Check inactive text, placeholder, focus, chrome controls, on-light sections and all overlays. Never claim full compliance from automated checks.
- P1: one primary CTA per section; keep service CTA specific, disclose scope/starting price near it, route offer intent to /book/. Preserve real proof, label reported outcomes and measurement basis. Reduce duplicated proof or unrelated decoration only after reviewing screenshots.
- P1: one animation focal point per viewport; retain GSAP, stop loops off-screen, reduced motion static, pause controls for auto-updating content, no text behind masks or transforms that obstruct taps. No claims of verified animation timing on real devices.
- P2: illustration system: real annotated case screenshots first; graphite interactive diagrams for process, monochrome near-black glass for tool thumbnails; no generic decorative 3D on case details. Maintain 4pt grid, semantic tokens, consistent filled icons and typography.

## Productized positioning and conversion

Preserve current hero positioning (senior product design partner) and existing prices. Offer ladder is free review -> $1,500 trial week -> fixed scope from $5,000 -> fractional support from $3,500/month, sourced from lib/plans.js. Do not add unapproved prices, fake urgency or guarantees. For each offer show fit, concrete deliverables, what is excluded, process and next step. Use real projects as proof linked to relevant service. Suggested journey: practical resource -> tool -> specific service -> case study -> scope call. Add concise proof on service pages only when the testimonial/project is genuinely relevant. Track qualified inquiries separately from raw clicks with Claude's existing measurement; no invented uplift.

## Search and interlinking

Existing writing hub has 41 stories; resource directory has 64 curated external resources plus four owned entries. Improve existing pages before adding more near-duplicates. Links should be contextual and use descriptive anchor text. Proposed clusters and monthly click allocation (not volume estimates):
1. 45 AI-built UI: AI slop examples, Lovable/v0 fixes, DESIGN.md template and generator, Slop Score -> AI app design fix and free review.
2. 25 dashboard design: dashboard guide, dashboard UX mistakes, data table design -> marketing dashboard case study and dashboard design service.
3. 20 UX review/accessibility: UX audit checklist, UI design mistakes, accessibility guide -> contrast checker and free review.
4. 10 hiring/pricing: product designer cost, hire guide, freelancer vs agency -> pricing and project booking.

100 clicks at 2% CTR needs 5,000 impressions; at 4% CTR needs 2,500 impressions. Use GSC 28-day click/impression/CTR by query and page; compare equal periods and segment brand/nonbrand. Start with indexed pages with meaningful impressions and weak CTR, then pages with positions roughly 8–20. Validate indexing/canonical and search intent before rewriting. Weekly: improve two existing pages with genuine before/after evidence and unique examples, add contextual reciprocal links and measure. Do not promise ranking or 100 clicks by a fixed date. Technical SEO, performance and analytics remain Claude's responsibility.

## Reddit distribution (separate from Google organic clicks)

Relevant discussions: https://www.reddit.com/r/vibecoding/comments/1xjcaib/i_paid_100_for_a_15_min_ux_audit_of_my_vibecoded/ ; https://www.reddit.com/r/vibecoding/comments/1uwajeo/how_do_you_make_aigenerated_ui_not_look_like_ai/ ; https://www.reddit.com/r/UXDesign/comments/1y149dn/vibecoded_ai_slop_examples/ ; https://www.reddit.com/r/vibecoding/comments/1vd53gf/does_my_landing_page_look_like_ai_slop_honest/ . These are examples of demand, not invitations to post unsolicited ads. Check current subreddit rules before commenting, disclose ownership when linking, provide complete useful answers without a required click, do not mass-post, buy links, or use fake accounts. Prioritize current discussions; use before/after with permission. Track referrals separately from GSC. No posts have been published.

References: https://www.nngroup.com/articles/ten-usability-heuristics/ ; https://www.w3.org/TR/WCAG22/ ; https://developers.google.com/search/docs/crawling-indexing/links-crawlable ; https://developers.google.com/search/docs/fundamentals/creating-helpful-content ; https://support.google.com/webmasters/answer/10268906 ; https://support.reddithelp.com/hc/en-us/articles/360043504051-Spam .

## Release checkpoint, 6 Dec 2026

- P0 PR #30: opaque full-width footer, About metallic marker treatment, AI hover/focus states and square comparison handle. Candidate cb2ff709 passed preflight, Chromium/WebKit motion, inquiry/click regressions and computed design system (0 issues); strict audit found nine Cal.com iframe findings only. Candidate b03e59dc reconciles the new article table changes; verification pending. Production and PR heads must be checked again before merge.
- Provider blocker: Cal.com unnamed buttons, text contrast around 1.05:1 and visible labels not matching accessible names. Existing message/email/direct calendar alternatives preserved. Do not suppress provider checks or rewrite the booking integration without resolving the provider's accessibility problem.
- P1 staged separately: explicit outcome rotation pause/resume, manual choice stops rotation, accurate fractional review stars, neutral About portrait reveal, corrected membership link. Actual About H1 is provided by PageHead; mobile pricing title inherits the shared left-alignment rule at <=640px. No duplicate fixes. Physical devices, zoom and complete screenshot review remain pending.

- P1 comparison preview: use the same 224px maximum as the Design instrument, remove redundant outer depth, keep the endpoint focus ring inside the image, cancel the one-time demonstration on keyboard focus or pointer interaction and stop off-screen/hidden/reduced-motion changes. Browser regressions added; validation pending.

- Release coordination: PR #30 merged into main at `95178d0`; PR #31 retargeted to main and requires fresh preflight and browser verification against the updated base. Keep all production gates intact.

## Conversion checkpoint: 6 Dec 2026
- Shared fractional rating renderer in hero, testimonials, service detail and inquiry proof. Hero proof links to selected reviews (external review URL is not documented). Existing aggregate numbers remain owner-reported, not independently verified.
- Separate the booking proof project's example from testimonial selection to avoid implying a client relationship; no unapproved logos, projects, testimonials or outcomes.
- Centralize the bento client and experience figures for the visible counter and canvas, replace hardcoded availability with availability on request.
- Clarify the intro call and compact membership positioning without adding another price or a second primary CTA.
- Pending: owner-approved project publication, review platform source links, outcome measurement details, membership workflow demo, conversion analytics baseline. Do not expose hidden or link-only projects automatically.
