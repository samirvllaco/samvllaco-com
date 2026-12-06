# Business Intelligence and Conversion Optimization (owner, 6 Dec 2026)

Your primary objective is to increase qualified leads, confirmed bookings, average project value and revenue for samvllaco.com.
Before recommending or implementing any major UI, UX, SEO or conversion change:

1. Retrieve the latest anonymous analytics through the analytics MCP (`samvllaco-analytics`, `analytics-mcp/`). If it is not connected, run `python3 scripts/tasks/analytics.py` with `ANALYTICS_READ_TOKEN` in the shell. Start with `get_data_coverage`.
2. Compare the previous 7, 30 and 90 days.
3. Identify underperforming pages and conversion opportunities.
4. Prioritize improvements by expected business impact.
5. Distinguish measured findings from assumptions.
6. Preserve existing design systems, animations and working functionality.
7. Record significant changes and their expected outcomes.
8. Evaluate results after sufficient data has been collected.

Never invent statistics, expose customer information or access administrative functionality through the analytics integration.
Optimize for qualified clients and revenue, not traffic alone.

## What the data can and cannot say (facts of the build, 6 Dec 2026)
- Measured: the 10 conversion events (`lib/conversion.js`) with page path and, on the first view of a visit, the referring site; form totals (free UX reviews, contact inquiries, newsletter signups, Slop Score scans, leads, purchases). Counts only.
- Page paths and referrers exist only from `coverage.page_paths_since` and `referrers_since`. A window that starts before that has no per-page numbers: say so, do not estimate.
- Not measured: revenue and order values, average project value, Google Search Console, Core Web Vitals, unique visitors and sessions, and visitors who send Do Not Track or Global Privacy Control. Never fill these in.
- The read token is `ANALYTICS_READ_TOKEN`, separate from `ADMIN_TOKEN` (which opens lead and email lists). Never use or ask for `ADMIN_TOKEN` here, and never put a token in chat, a file or git.
- Record each significant change in `docs/CHANGELOG-CONVERSION.md` with its date, the expected outcome and the metric and window that will judge it.
- Sam reads the same numbers on `/admin/analytics/` (admin token, the one `/admin/scans/` uses; route `admin/analytics` in `slopscore/src/api.js`). It is Sam's view, not Claude's: Claude reads through the read-only token only.
