// Article tags (owner, 3 Dec 2026 Loom: "tags as well for the taxonomy is very very important on articles"). Worked out
// from each article's title and description with fixed rules, so a new article gets its tags without extra data. A tag
// links to /writing/?q=<tag>, which opens Insights already filtered. At most four per article, in this order.
const RULES = [
  ["Lovable", /\blovable\b/i],
  ["Cursor", /\bcursor\b/i],
  ["v0", /\bv0\b/i],
  ["Bolt", /\bbolt\b/i],
  ["Claude Code", /claude code/i],
  ["Replit", /\breplit\b/i],
  ["AI slop", /\bai slop\b|generic|ai-generated|look(s)? generated/i],
  ["Vibe coding", /vibe[- ]cod/i],
  ["AI UX", /\bai (product|feature|confidence|loading)|\bai features\b|chat box/i],
  ["Dashboards", /dashboard|data table/i],
  ["SaaS", /\bsaas\b/i],
  ["Accessibility", /accessib|wcag/i],
  ["Checklist", /checklist|\bchecks\b/i],
  ["Pricing", /\bcost\b|\bprice|\brates\b|pay in/i],
  ["Hiring", /\bhire|hiring|agenc|freelance|need a designer/i],
  ["UX audit", /ux audit|audit/i],
  ["Templates", /template|skill\.md|design\.md|replit\.md|\brules\b.*\bfile\b|free file/i],
  ["Statistics", /statistics|measured/i],
  ["Ecommerce", /ecommerce|product page/i],
  ["Websites", /website/i],
];

export function tagsOf(p) {
  const text = `${p.metaTitle || p.title || ""} ${p.title || ""} ${p.description || p.summary || ""}`;
  return RULES.filter(([, re]) => re.test(text)).map(([t]) => t).slice(0, 4);
}
