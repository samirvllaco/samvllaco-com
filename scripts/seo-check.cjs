// SEO check on the built site (owner, 6 Dec 2026: "make strict rules for seo"). Run after `npm run build`:
//   node scripts/seo-check.cjs            report, exit 1 on any error
//   node scripts/seo-check.cjs --warn     report only
// Rules live in .claude/rules/seo.md. Reads out/ only, no network, no browser.
const fs = require("fs");
const path = require("path");

const OUT = path.join(__dirname, "..", "out");
const SITE = "https://samvllaco.com";
const warnOnly = process.argv.includes("--warn");
if (!fs.existsSync(OUT)) { console.error("out/ not found. Run npm run build first."); process.exit(2); }

const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
const files = walk(OUT);
const htmlFiles = files.filter((f) => f.endsWith(".html"));
const urlOf = (f) => {
  const rel = path.relative(OUT, f).split(path.sep).join("/");
  if (rel === "index.html") return "/";
  if (rel.endsWith("/index.html")) return "/" + rel.slice(0, -"index.html".length);
  return "/" + rel.replace(/\.html$/, "/");
};
const exists = (p) => {
  const clean = p.split("#")[0].split("?")[0];
  if (!clean || clean === "/") return true;
  const rel = clean.replace(/^\//, "");
  return fs.existsSync(path.join(OUT, rel)) || fs.existsSync(path.join(OUT, rel, "index.html")) || fs.existsSync(path.join(OUT, rel.replace(/\/$/, "") + ".html"));
};

const errors = [];
const warns = [];
const err = (u, m) => errors.push(`${u}  ${m}`);
const warn = (u, m) => warns.push(`${u}  ${m}`);

const sitemap = fs.existsSync(path.join(OUT, "sitemap.xml")) ? fs.readFileSync(path.join(OUT, "sitemap.xml"), "utf8") : "";
const llms = fs.existsSync(path.join(OUT, "llms.txt")) ? fs.readFileSync(path.join(OUT, "llms.txt"), "utf8") : "";
const indexable = [];

for (const f of htmlFiles) {
  const url = urlOf(f);
  const html = fs.readFileSync(f, "utf8");
  if (/^\/(404|_not-found|admin|lab)\b/.test(url) || /\/(404|_not-found)\.html$/.test(f)) continue;
  const head = html.slice(0, html.indexOf("</head>") + 7);
  const noindex = /<meta[^>]+name="robots"[^>]+content="[^"]*noindex/i.test(head);
  if (noindex) continue;
  if (/<meta[^>]+http-equiv="refresh"/i.test(head)) continue; // redirect stubs
  indexable.push(url);

  // title and description
  const titles = head.match(/<title[^>]*>([^<]*)<\/title>/g) || [];
  const unent = (t) => t.replace(/&#x27;|&#39;/g, "'").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">");
  const title = titles.length ? unent(titles[0].replace(/<[^>]+>/g, "")) : "";
  if (titles.length !== 1) err(url, `needs exactly one <title>, found ${titles.length}`);
  else if (title.length < 20 || title.length > 65) err(url, `title is ${title.length} chars, keep it 20 to 65: "${title}"`);
  const descRaw = (head.match(/<meta[^>]+name="description"[^>]+content="([^"]*)"/i) || [])[1];
  const desc = descRaw == null ? descRaw : unent(descRaw);
  if (!desc) err(url, "missing meta description");
  else if (desc.length < 70 || desc.length > 165) err(url, `meta description is ${desc.length} chars, keep it 70 to 165`);

  // canonical
  const canon = (head.match(/<link[^>]+rel="canonical"[^>]+href="([^"]*)"/i) || [])[1];
  if (!canon) err(url, "missing canonical");
  else if (canon !== SITE + url) err(url, `canonical is ${canon}, expected ${SITE + url}`);

  // social
  if (!/property="og:image"/.test(head)) err(url, "missing og:image");
  if (!/name="twitter:card"/.test(head)) warn(url, "missing twitter:card");
  if (!/<html[^>]+lang="/.test(html.slice(0, 400))) err(url, "missing <html lang>");

  // body checks
  const body = html.slice(html.indexOf("<body"));
  const visible = body.replace(/<script[\s\S]*?<\/script>/g, "").replace(/<style[\s\S]*?<\/style>/g, "");
  const h1 = (visible.match(/<h1[\s>]/g) || []).length;
  if (h1 !== 1) err(url, `needs exactly one <h1>, found ${h1}`);
  const levels = [...visible.matchAll(/<h([1-6])[\s>]/g)].map((m) => +m[1]);
  for (let i = 1; i < levels.length; i++) if (levels[i] - levels[i - 1] > 1) { warn(url, `heading jumps from h${levels[i - 1]} to h${levels[i]}`); break; }

  // images
  for (const m of visible.matchAll(/<img\b[^>]*>/g)) {
    const t = m[0];
    const src = (t.match(/\bsrc="([^"]*)"/) || [])[1] || "";
    if (!/\balt=/.test(t)) err(url, `image without alt: ${src.slice(0, 60)}`);
    if (!/\bwidth=/.test(t) || !/\bheight=/.test(t)) err(url, `image without width and height: ${src.slice(0, 60)}`);
  }

  // dashes in text people read
  const text = visible.replace(/<[^>]+>/g, " ");
  if (text.includes("—")) err(url, "em dash in page text (owner rule: none)");

  // internal links
  const seen = new Set();
  for (const m of visible.matchAll(/<a\b[^>]*\bhref="(\/[^"#?]*)/g)) {
    const h = m[1];
    if (seen.has(h)) continue;
    seen.add(h);
    if (/^\/(api|cdn-cgi|_next)\b/.test(h)) continue;
    if (!exists(h)) err(url, `broken internal link: ${h}`);
  }

  // JSON-LD
  const ld = [...html.matchAll(/<script[^>]+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)];
  const graphs = [];
  for (const m of ld) {
    try { const j = JSON.parse(m[1]); (Array.isArray(j) ? j : [j]).forEach((x) => graphs.push(...(x["@graph"] || [x]))); } catch { err(url, "JSON-LD does not parse"); }
  }
  const types = graphs.map((g) => g["@type"]);

  // articles
  if (/^\/writing\/[^/]+\/$/.test(url)) {
    const post = graphs.find((g) => g["@type"] === "BlogPosting");
    if (!post) err(url, "article without BlogPosting schema");
    else {
      if (!post.datePublished || !post.dateModified) err(url, "BlogPosting needs datePublished and dateModified");
      else if (post.dateModified < post.datePublished) err(url, "dateModified is before datePublished");
      if (!post.image) err(url, "BlogPosting needs an image");
      if (!post.author) err(url, "BlogPosting needs an author");
    }
    if (!/Last updated/.test(text)) err(url, "article does not show a visible Last updated date");
    if (/<h2[^>]*>\s*Questions/.test(visible) && !types.includes("FAQPage")) err(url, "has a Questions section but no FAQPage schema");
    const slug = url.split("/")[2];
    if (llms && !llms.includes(`/writing/${slug}/`)) err(url, "no line for this article in llms.txt");
    const words = text.split(/\s+/).filter(Boolean).length;
    if (words < 700) warn(url, `only about ${words} words`);
  }
}

// sitemap covers every indexable page
if (sitemap) {
  for (const u of indexable) if (!sitemap.includes(`${SITE}${u}</loc>`) && !sitemap.includes(`${SITE}${u.replace(/\/$/, "")}</loc>`)) err(u, "indexable page missing from sitemap.xml");
} else err("/sitemap.xml", "missing");

console.log(`SEO check: ${indexable.length} indexable pages, ${errors.length} errors, ${warns.length} warnings`);
for (const e of errors.slice(0, 80)) console.log("ERROR  " + e);
if (errors.length > 80) console.log(`... and ${errors.length - 80} more errors`);
for (const w of warns.slice(0, 30)) console.log("warn   " + w);
if (warns.length > 30) console.log(`... and ${warns.length - 30} more warnings`);
process.exit(errors.length && !warnOnly ? 1 : 0);
