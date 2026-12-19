# SEO package: /pricing/ and the thin-page cluster (19 Dec 2026)

Measured on the build of 19 Dec 2026 (226 indexable pages). Analytics are **not** in this report: the
`ANALYTICS_READ_TOKEN` was not available in this session and `ADMIN_TOKEN` is never used for this, so every ranking,
traffic and conversion figure below is absent rather than estimated. Read `/admin/analytics/` before acting on the
priorities, per `business-intelligence.md`.

## The headline, before anything else

**/pricing/ is not a thin page.** 1,366 words, 8 FAQs in valid `FAQPage` schema, `BreadcrumbList`, `Person`,
`ProfessionalService`, a canonical and a title inside the length rule. It has two real gaps (below), not a depth
problem.

**The thin pages are the glossary.** Measured across all 45 entries:

| | |
|---|---|
| Pages | 45, all indexed and all in the sitemap |
| Median main-content words | 228 |
| Under 250 words | 39 of 45 |
| 6-word phrases identical on *every* page | 65 |
| Phrasing shared with half the cluster | about 30% of each page |

So each entry carries roughly 160 words of its own. Forty-five near-templated pages at that depth is the shape
Google's site-quality systems discount, and the cost is not limited to those URLs: thin clusters drag the whole
domain's quality signal. They are also 20% of the indexable site (45 of 226).

Site-wide, 65 pages sit under 300 main-content words against a median of 578.

---

## A. Strategy

### 1. Keywords

**/pricing/ primary:** `ui ux design pricing` (the page's commercial head term).
Current title targets "monthly UI/UX design membership", which is the *narrower* of the two things the page now
sells. Since 17 Dec the page carries both the sprint week and the membership, so the title describes half of it.

Secondary, already earned by the copy and safe to keep: `design subscription cost`, `ux designer hourly rate`,
`design retainer pricing`.

**Glossary:** each entry owns one definitional term (`what is a toast notification`, `what is a type scale`). That is
correct and should not change. The problem is depth, not targeting.

### 2. Intent and SERP notes

`ui ux design pricing` is commercial-investigational: the searcher is price-anchoring across freelancers, agencies
and subscription studios before contacting anyone. Pages that win it publish real numbers and the arithmetic behind
them. The page already does this, which is its main asset.

Glossary terms are informational with a strong AI-answer overlap: these are exactly the queries ChatGPT and AI
Overviews answer inline. A 228-word definition is both too thin to rank and too thin to be worth citing.

### 3. Differentiated angle

Published, specific numbers with the reasoning shown. Most competitors publish a single "from" price or a contact
form. This page already states the hourly rate, the week, the month, and that four sprint weeks cost more than the
month. That arithmetic *is* the angle and nothing else needs inventing.

The honest second angle: a one-person studio stating what is **not** included and who it is **not** for. Both
sections already exist on the page. Keep them; they are trust signals and they feed AI answers well.

### 4. Success metrics

Track, in this order, and judge no sooner than 30 days:

1. `/pricing/` conversion events (booking + contact) as a share of its own views
2. Referrers from `chatgpt.com`, `perplexity.ai`, `claude.ai` on first view of a visit
3. Impressions and average position for `ui ux design pricing` in Search Console (not measured on site)
4. For the glossary: indexed-vs-submitted count, and whether entries earn any impressions at all

Record the change and its expected outcome in `docs/CHANGELOG-CONVERSION.md`.

---

## B. Page brief: /pricing/

### 1. Title and H1

Current H1 is "Design membership", which names one of the two offers.

- **H1:** `UI/UX design pricing` with the existing sub-line kept underneath it.
- **Title:** `UI/UX Design Pricing: Hourly, Weekly, Monthly` (44 characters plus the " | Sam Vllaco" suffix, inside
  the 20 to 65 rule in `seo.md`).

This widens the page to what it actually sells and stops the title from promising only a membership. Keep
"membership" as the one keyword of the *monthly* section, not of the page, so nothing else on the site has to move.

### 2. Outline

The current order (Weekly sprint, Monthly membership, Buy more time, How the pricing works, Questions) is sound.
Two additions, no removals:

- **H2 "What a week of design actually buys"** after the two offer cards. The hours figure is already on the cards;
  this section says what lands in those hours (screens, states, the Figma file, the Loom). It answers the question
  the price raises and it is the section AI engines will quote.
- **H3 "Sprint week or monthly, which one"** inside "How the pricing works". A two-line decision rule, not a table.

Every H2 opens with its answer in the first sentence, per the AEO rule in `seo.md`.

### 3. Questions to answer (not already on the page)

The 8 existing FAQs cover cost, trial, contents, pause/cancel, project vs sprint week, hourly, exclusions and fit.
Missing, and all genuinely asked at this price point:

- How many hours a week is a sprint week?
- What happens if I need more than one week?
- Do unused hours roll over?
- How do you handle revisions, and are they extra?
- Can I start with one sprint and move to monthly?
- Who owns the files and the design system?
- How quickly can you start?
- Do you work in my time zone?

### 4. Internal link targets

From /pricing/, outward (it currently under-links for a commercial page):

- `/work/` and two deep case studies, as evidence for the price
- `/services/ux-audit/` and `/services/website-design/`, the two services most often bought as a sprint
- `/free-audit/` as the no-risk entry
- the design cost calculator in `/tools/`

Inward, to /pricing/: every service page's "Ways to start" block, the cost calculator result, and the cost FAQ in
articles. Check these exist before adding more.

### 5. Proof and data needed

- Nothing invented. Every price is read from `lib/plans.js`; never typed into the page.
- The hours figures must stay derived (`SPRINT_WEEK / HOURLY`, `TIERS[0]`) so the card and the ladder cannot drift.
- A screenshot of a real delivered Figma file would strengthen "what a week buys". Only if a real one can be shown
  without a client's brand, per the NDA rule.

### 6. Meta

- **Meta title:** `UI/UX Design Pricing: Hourly, Weekly, Monthly | Sam Vllaco`
- **Meta description:** `What UI/UX design costs with me: an hourly rate, a sprint week, and a monthly membership
  with the hours each one buys. Prices and what is not included, in writing.` (158 characters, inside the 70 to 165
  rule.)

Only change `modified` in `lib/articles.js` if the content really changes. A date bump alone is a spam signal.

---

## C. Comparison / alternative page

**Skipped.** The goal is fixing published pages, not shipping a comparison. The Designjoy and agency comparison
articles already exist and are covered by the weekly refresh task.

---

## D. FAQ and schema

### 1. FAQ pairs to add

Eight new pairs, 40 to 80 words each, none duplicating the existing eight. Written in first person, no em dashes.
Prices are shown as tokens, to be read from `lib/plans.js` at build time and never typed.

1. **How many hours is a sprint week?**
   A sprint week is `SPRINT_WEEK / HOURLY` hours of design time, which works out to a three day week at my base
   rate. It is time committed to your work that week, not a timesheet I bill you against. If a week turns out to
   need less, I tell you rather than filling the hours.

2. **What happens if I need more than one week?**
   You book the next one off the same board, or move to the monthly membership. There is nothing to renegotiate and
   no scope to re-sign. Most people who start with a sprint week and keep going move to monthly, because four single
   weeks cost more than the month does.

3. **Do unused hours roll over?**
   No. Hours are time I hold in my calendar for you that month, so an unused hour is a week I could not sell to
   anyone else. If you know a quiet month is coming, drop to a sprint week for it and move back up afterwards. That
   flexibility is why the month can be paused.

4. **Are revisions extra?**
   No. Revisions are the work, not an add-on. A sprint week and a monthly membership both include revising what I
   designed until it is right. The only thing that costs more is changing what we agreed the work is, and I will say
   so before I start rather than after.

5. **Can I start small and move up?**
   Yes, and most people do. The trial week is the same price as a sprint week with `TRIAL_REFUND_PCT` back if it is
   not a fit, so the cheapest way to find out whether we work well together is also the lowest risk one. Moving to
   monthly afterwards takes a message.

6. **Who owns the files?**
   You do, from day one. I work in your Figma rather than mine, so the file, the components and the design system
   are yours while the work is happening, not handed over at the end. If we stop, nothing has to be transferred and
   nothing is held back.

7. **How quickly can you start?**
   Usually one to two weeks, because I take one or two projects at a time. If you need something sooner, say so when
   you book the call: sprint weeks are easier to slot in than a monthly commitment. I will tell you a real date
   rather than an optimistic one.

8. **Do you work in my time zone?**
   I am in Tirana and I work with clients across the US, Canada, Australia, the UK and the UAE. Most of the work is
   async, with written updates and a Loom rather than standing calls, so the overlap matters less than it sounds.
   The time zone card on my site shows my hours in yours.

### 2. JSON-LD sketch

The page already emits a valid `FAQPage`. Extend the existing `mainEntity` array rather than adding a second block:
two `FAQPage` blocks on one URL is a validation error.

```json
{
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {
      "@type": "Question",
      "name": "How many hours is a sprint week?",
      "acceptedAnswer": { "@type": "Answer", "text": "{{ SPRINT_WEEK / HOURLY }} hours of design time..." }
    }
  ]
}
```

### 3. Other schema to consider

The real gap. A pricing page with no price in its structured data is invisible to the engines that read structured
data for prices.

- **`Service` with an `OfferCatalog`**, one `Offer` per engagement, each with a `PriceSpecification` carrying the
  value and `priceCurrency: "USD"`. Values read from `lib/plans.js`, never typed.
- **`Organization`** / keep the existing `ProfessionalService`, with `priceRange`.
- Skip `SoftwareApplication` and `HowTo`: neither describes this page, and wrong schema is worse than none.

```json
{
  "@type": "Service",
  "serviceType": "UI/UX design",
  "provider": { "@type": "Person", "name": "Sam Vllaco" },
  "hasOfferCatalog": {
    "@type": "OfferCatalog",
    "itemListElement": [
      { "@type": "Offer", "name": "Sprint week",
        "priceSpecification": { "@type": "PriceSpecification", "price": "{{ SPRINT_WEEK }}", "priceCurrency": "USD" } }
    ]
  }
}
```

### 4. On-page formatting checklist

- [ ] Answer first: an italic lede that gives the price range before any explanation
- [ ] Every H2 opens with its answer in the first sentence
- [ ] FAQ questions as `h3`, answers 1 to 3 sentences
- [ ] One main keyword for the page; "membership" stays scoped to its own section
- [ ] Prices read from `lib/plans.js`, hours derived, nothing typed
- [ ] `/pricing/` added to `public/llms.txt` (**currently missing**, and this is a page AI engines are asked about
      constantly)
- [ ] `sh scripts/indexnow.sh` after the deploy
- [ ] No em dashes, first person throughout
- [ ] `npm run build` passes `scripts/seo-check.cjs`

---

## The glossary: the actual thin-page decision

This needs the owner's call, because all three options are defensible and two of them remove pages:

1. **Deepen the top ones.** Pick the 10 entries with real search demand, take them to 700+ words with an example,
   a screenshot and a "common mistakes" section. Leave the other 35 as they are. Most upside, most work.
2. **Consolidate.** Merge the 45 entries into a handful of hub pages by theme (states, layout, type, accessibility),
   301 the old URLs to the right anchor. Removes the thin cluster in one move and concentrates the links.
3. **Noindex the shallow ones.** Keep them for readers and internal linking, drop them out of the index and the
   sitemap. Cheapest, and it protects the domain's quality signal immediately.

My recommendation is 3 now and 1 over time: noindex the 39 entries under 250 words this week, then deepen them back
into the index one at a time as each earns it. That way nothing is deleted, no links break, and the site stops
carrying 39 near-duplicate pages while the deepening happens.

What I did **not** do: none of this is implemented. The glossary options change what is indexed, which is not a
reversible afternoon's work, so it waits for a decision.
