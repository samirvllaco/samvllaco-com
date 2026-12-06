export const dynamic = "force-static";

// AI search and answer crawlers are allowed on purpose (owner, 6 Dec 2026, answer engine optimization): being quoted in
// ChatGPT, Claude, Perplexity and Google AI answers is part of how people find the site. A group with its own name replaces
// the wildcard group, so the same two disallows are repeated. Do not block these without the owner.
const AI_BOTS = ["GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "Claude-SearchBot", "Claude-User", "PerplexityBot", "Perplexity-User", "Google-Extended", "Applebot-Extended"];
const DISALLOW = ["/cdn-cgi/", "/admin/"];

export default function robots() {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: DISALLOW },
      { userAgent: AI_BOTS, allow: "/", disallow: DISALLOW },
    ],
    sitemap: "https://samvllaco.com/sitemap.xml",
  };
}
