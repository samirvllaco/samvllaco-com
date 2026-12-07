# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Founders and product leads at SaaS and AI startups who have a product that needs better UX and are deciding whether to hire one senior designer. Confirmed 7 Dec 2026.

## Product Purpose
samvllaco.com is the portfolio and sales site of Sam Vllaco, a senior UI/UX designer. It exists to turn visitors into qualified leads: a free UX audit, a trial week, a project quote or a monthly design partnership. Success is booked calls and qualified inquiries, not traffic alone.

## Positioning
One senior designer, working directly with the client: design and front-end from the same person, a clear scope and a fixed quote before work begins, no account managers. Confirmed 7 Dec 2026.

## Operating Context
Static Next.js site on Cloudflare Pages. Visitors arrive from search, answer engines (ChatGPT, Claude, Perplexity), X and referrals, and move to the free audit, the tools, the pricing page or the booking page. Rules live in `CLAUDE.md`, `DESIGN.md` and `.claude/rules/`.

## Capabilities and Constraints
- Prices, trial terms and plan names are read from `lib/plans.js`, never typed into copy.
- Every page keeps PageSpeed 95 to 100 (Performance, Accessibility, Best Practices, SEO). Confirmed 7 Dec 2026.
- Sam speaks as I, me and my, never we, our or us. Confirmed 7 Dec 2026.
- Design tokens only, no raw colours; the build fails on new raw colours and off-scale corners.
- Strict SEO rules run on every build (`scripts/seo-check.cjs`).

## Brand Commitments
First person voice. The existing design system in `DESIGN.md` (Spectral Chrome material, dark theme with light bands) is the incumbent and is preserved by refinement work.

## Evidence on Hand
Real client reviews and case studies are on the site and in `lib/`. Client work under NDA must not show client names, logos or brand colors. Never invent reviews, counts, results or prices.

## Product Principles
- One senior designer, direct: the site shows that, not a studio.
- Real numbers only, each traceable to code or data.
- The next step is always one clear action: audit, trial week or book a call.
- Fast on a phone before anything else.
