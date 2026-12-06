// Private analytics MCP for samvllaco.com. Read-only: every tool calls the site's aggregate summary and returns a slice of it.
// No emails, IDs or rows, and no admin routes. Two secrets: MCP_TOKEN (who may call this Worker) and ANALYTICS_READ_TOKEN
// (what the site accepts). Streamable HTTP, JSON-RPC over POST, no sessions.
const WINDOW = { type: "object", properties: { days: { type: "integer", enum: [7, 30, 90], description: "Window length in days. Default 30. Compared with the window just before it." } } };
const T = (name, description, schema = WINDOW) => ({ name, description, inputSchema: schema, annotations: { readOnlyHint: true, openWorldHint: false } });
export const TOOLS = [
  T("get_analytics_overview", "All anonymous numbers for a window: events, submissions, pages, sources, change vs the previous window and what is not measured."),
  T("get_conversion_events", "Counts of the 10 conversion events (page views, pricing views, case study opens, offer selected, booking started and submitted, contact, free review, product opened) with % change vs the previous window."),
  T("get_booking_stats", "Booking funnel for a window: booking clicks, submitted bookings, inquiries and free reviews, with rates and change vs the previous window."),
  T("get_page_performance", "Top pages by views with booking clicks and click rate per page, current vs previous window. Pages only exist from page_paths_since."),
  T("get_traffic_sources", "Visits by referring site and direct, current vs previous window. Only from referrers_since; a visit with Do Not Track is not counted."),
  T("get_period_comparison", "The 7, 30 and 90 day windows side by side, each against the period before it.", { type: "object", properties: {} }),
  T("get_data_coverage", "What is measured, since when, and what is NOT measured (revenue, project value, Search Console, Core Web Vitals, sessions). Read this before drawing conclusions.", { type: "object", properties: {} }),
];
const rate = (a, b) => (b ? Math.round((a / b) * 1000) / 10 : null);
const slice = {
  get_analytics_overview: (s) => s,
  get_conversion_events: (s) => ({ days: s.days, windows: s.windows, events: s.events, change_pct: s.change_pct.events, coverage: s.coverage }),
  get_booking_stats: (s) => {
    const f = (w) => ({ page_views: s.events[w].site_page_viewed, booking_clicks: s.events[w].booking_started, booking_submitted: s.events[w].booking_submitted, offer_selected: s.events[w].offer_selected, contact_submitted: s.events[w].contact_submitted, free_review_requested: s.events[w].free_review_requested, booking_click_rate_pct: rate(s.events[w].booking_started, s.events[w].site_page_viewed), booking_submit_per_click_pct: rate(s.events[w].booking_submitted, s.events[w].booking_started), contact_form_submissions: s.submissions[w].contact_inquiries, free_ux_review_submissions: s.submissions[w].free_ux_reviews });
    return { days: s.days, windows: s.windows, current: f("current"), previous: f("previous"), coverage: s.coverage };
  },
  get_page_performance: (s) => ({ days: s.days, windows: s.windows, pages: s.pages, coverage: s.coverage }),
  get_traffic_sources: (s) => ({ days: s.days, windows: s.windows, sources: s.sources, coverage: s.coverage }),
  get_data_coverage: (s) => s.coverage,
};
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function summary(env, days, fetchFn) {
  const r = await fetchFn(`${(env.SITE || "https://samvllaco.com").replace(/\/$/, "")}/api/slop-score/analytics/summary?days=${days}`, { headers: { authorization: `Bearer ${env.ANALYTICS_READ_TOKEN}`, "user-agent": "samvllaco-analytics-mcp/1.0" } });
  if (!r.ok) throw new Error(`site answered ${r.status}`);
  return r.json();
}
export async function callTool(name, args, env, fetchFn = fetch) {
  if (!TOOLS.some((t) => t.name === name)) throw new Error("unknown tool");
  if (name === "get_period_comparison") return Object.fromEntries(await Promise.all([7, 30, 90].map(async (d) => [String(d), await summary(env, d, fetchFn)])));
  const days = [7, 30, 90].includes(Number(args && args.days)) ? Number(args.days) : 30;
  return slice[name](await summary(env, days, fetchFn));
}
const same = (a, b) => { if (!a || a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; };
const rpc = (id, result) => Response.json({ jsonrpc: "2.0", id, result });
const rpcErr = (id, code, message) => Response.json({ jsonrpc: "2.0", id, error: { code, message } });
export async function handle(request, env, fetchFn = fetch) {
  if (!env.MCP_TOKEN || env.MCP_TOKEN.length < 24 || !env.ANALYTICS_READ_TOKEN) return new Response("not configured", { status: 503 });
  if (!same(request.headers.get("authorization") || "", `Bearer ${env.MCP_TOKEN}`)) return new Response("unauthorized", { status: 401 });
  if (request.method !== "POST") return new Response("POST only", { status: 405, headers: { allow: "POST" } });
  const m = await request.json().catch(() => null);
  if (!m || m.jsonrpc !== "2.0") return rpcErr(null, -32600, "invalid request");
  if (m.id === undefined) return new Response(null, { status: 202 }); // a notification such as notifications/initialized
  if (m.method === "initialize") return rpc(m.id, { protocolVersion: (m.params && m.params.protocolVersion) || "2025-03-26", capabilities: { tools: {} }, serverInfo: { name: "samvllaco-analytics", version: "1.0.0" }, instructions: "Anonymous, read-only numbers for samvllaco.com. Call get_data_coverage first. Never invent a figure that a tool does not return; say 'not measured' instead. Small counts are noise." });
  if (m.method === "ping") return rpc(m.id, {});
  if (m.method === "tools/list") return rpc(m.id, { tools: TOOLS });
  if (m.method === "tools/call") {
    try { const data = await callTool(m.params && m.params.name, m.params && m.params.arguments, env, fetchFn); return rpc(m.id, { content: [{ type: "text", text: JSON.stringify(data) }] }); }
    catch (e) { return rpc(m.id, { isError: true, content: [{ type: "text", text: `analytics error: ${String(e.message).slice(0, 120)}` }] }); }
  }
  return rpcErr(m.id, -32601, "method not found");
}
export default { fetch: (request, env) => handle(request, env) };
