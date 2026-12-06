# samvllaco-analytics-mcp

Private, read-only MCP server so Claude can read the site's anonymous analytics. It holds no data: each tool calls
`/api/slop-score/analytics/summary` on the site and returns a slice (counts, pages, referrer hosts, form totals, change against
the previous period). No emails, IDs, rows or admin routes. Tools: `get_analytics_overview`, `get_conversion_events`,
`get_booking_stats`, `get_page_performance`, `get_traffic_sources`, `get_period_comparison`, `get_data_coverage`.

Not measured, so not offered as tools: revenue and project value, Google Search Console, Core Web Vitals, sessions.

## Setup (once, by Sam; the tokens never go in chat, a file or git)
1. Make two random tokens in Terminal: `openssl rand -hex 32` (run it twice). One is `ANALYTICS_READ_TOKEN`, the other `MCP_TOKEN`.
2. Site secret: Cloudflare dashboard > Workers & Pages > samvllaco-com > Settings > Variables and Secrets > Production > Add > type Secret, name `ANALYTICS_READ_TOKEN`. It applies from the next deploy.
3. Worker: `cd analytics-mcp && npx wrangler login && npx wrangler secret put MCP_TOKEN && npx wrangler secret put ANALYTICS_READ_TOKEN && npx wrangler deploy`. Paste each token when asked.
4. Claude Code: `claude mcp add --transport http samvllaco-analytics https://samvllaco-analytics-mcp.<your-subdomain>.workers.dev --header "Authorization: Bearer <MCP_TOKEN>"` (the URL is printed by `wrangler deploy`).
5. Without the Worker, from the repo root: `ANALYTICS_READ_TOKEN=... python3 scripts/tasks/analytics.py --days 30`.

Test: `node analytics-mcp/test.mjs`.
