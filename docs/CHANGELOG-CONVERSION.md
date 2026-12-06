# Conversion changelog

One entry per significant UI, UX, SEO or conversion change: date, what changed, the measured finding behind it (or "assumption"), the expected outcome, and the metric and window that will judge it. Newest first. Evaluate only after enough data (see `.claude/rules/business-intelligence.md`).

## 2026-12-06 Analytics gets page paths and referrers
- Changed: conversion events now carry the page path (no query) and, on the first view of a visit, the referring site host. Read-only summary endpoint and analytics MCP added.
- Finding: assumption. Before this, the data had event types and times only, so no page or source could be judged.
- Expected outcome: per-page booking click rate and traffic sources become readable from 6 Dec 2026 on.
- Judged by: `get_page_performance` and `get_traffic_sources`, after at least 30 days of data.

## 2026-12-06 Admin analytics report view
- Changed: `/admin/analytics/` now opens with the last period in words, a visit to booking funnel and a copy report button. Admin token rotated by Sam in Cloudflare; value is not recorded anywhere.
- Expected outcome: Sam reads the weekly numbers on one page without a terminal.
- Judged by: whether Sam opens the page weekly; no conversion metric is claimed from it.
