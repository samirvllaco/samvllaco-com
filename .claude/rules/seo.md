# Strict SEO and answer engine rules (owner, 6 Dec 2026)

Owner: "add last updated, update pages frequently or create scheduled tasks to update SEO, make strict rules for SEO, make mobile 100 speed". The AEO steps come from the video summary he pasted the same day. These rules load by themselves when a matching file is opened. `scripts/seo-check.cjs` runs after every `npm run build` (`postbuild`) and fails the build on any error; `npm run lint:seo` runs it alone. Errors are never silenced: fix the page.

## What the check enforces (errors)
- Every indexable page: one `<title>` of 20 to 65 characters (the " | Sam Vllaco" suffix counts, so write 52 or fewer), a meta description of 70 to 165, a canonical equal to `https://samvllaco.com` plus the path, `og:image`, `<html lang>`, exactly one `<h1>`.
- Every image has `alt` and `width` and `height`.
- No em dash in page text. No broken internal link. JSON-LD must parse.
- Every page that is not `noindex` is in `sitemap.xml`.
- Every article (`/writing/<slug>/`): a `BlogPosting` with `datePublished`, `dateModified` (not before the published date), image and author; a visible "Last updated" date; a `FAQPage` when it has a "Questions people ask" section; a line in `public/llms.txt`.
- Warnings: skipped heading levels, an article under 700 words, no `twitter:card`.

## Last updated and freshness
- The byline of every article shows "Last updated <date>" (from `modified` in `lib/articles.js`), and "Published <date>" beside it when they differ. The sitemap `lastmod` and `dateModified` use the same date.
- Only change `modified` when the content really changed: a fact re-checked and corrected, a price updated from `lib/plans.js`, a section added. Never bump a date alone. Google and AI answers read the date against the text, and a date with no change is a spam signal.
- Re-check cadence: comparison and price articles (design subscriptions, Designjoy, agencies, cost) every month; other articles every quarter. The weekly scheduled task does this (see below).
- A fact about another company comes from its own page, read that day, and the article says "read on <date>". If the page cannot be read, say so in the article, never fill the gap from memory.

## Answer engines (ChatGPT, Claude, Perplexity, Google AI Overviews)
- Answer first (BLUF): every article opens with an italic lede that gives the answer, and each h2 section opens with its answer in the first sentence.
- Use structured forms: numbered lists for "best" and "alternatives" articles, comparison tables, a "Questions people ask" section with the question as an h3 and a 1 to 3 sentence answer.
- `robots.txt` (`app/robots.js`) allows GPTBot, OAI-SearchBot, ChatGPT-User, ClaudeBot, Claude-SearchBot, Claude-User, PerplexityBot, Perplexity-User, Google-Extended and Applebot-Extended. Never block them. `public/llms.txt` has one line per article and tool; `public/llms-full.txt` is generated.
- Measure: the anonymous events already record the referring site on the first view of a visit, so chatgpt.com, perplexity.ai, claude.ai and google.com show in the analytics referrers. No URL parameters are collected (privacy rule in `lib/conversion.js`). The Send message form asks "How did you hear about me?" (optional), and the answer is in the email and the saved message. Read both before changing content strategy.
- Off-site mentions drive AI visibility more than on-page edits (Quora, Reddit, YouTube, editorial sites). Those are Sam's accounts: Claude drafts, never posts without him.

## Titles, links and structure
- One main keyword per page. No two pages target the same query; an article that overlaps another links to it instead of repeating it.
- Every new article links to at least two other articles and one service or tool page, uses plain words, "I" and "me", and has a disclosure when it compares companies Sam competes with.
- New pages go in the sitemap, `llms.txt` and the IndexNow ping (`sh scripts/indexnow.sh`) after the deploy. Record each significant SEO change in `docs/CHANGELOG-CONVERSION.md`.

## Weekly refresh task
- A scheduled task ("samvllaco.com weekly SEO refresh") re-reads the prices and terms the comparison articles quote, checks `lib/plans.js` against the text, runs `npm run build` (which runs the SEO check), fixes what fails, updates `modified` only for pages it really changed, and publishes with the normal deploy checks. It ends with the SEO report (stats, risks, potential, gaps, trends, Google changes) and says plainly when analytics were unreadable.
