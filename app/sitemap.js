export const dynamic = "force-static";
import { DIR_CATS } from "../lib/directory";

import { INDUSTRIES } from "../lib/industries";
import { WORK } from "../lib/work";
import { SERVICE_PATHS } from "../lib/services";
import { POSTS } from "../lib/articles";
import { COMBOS } from "../lib/combos";
import { DASHBOARDS } from "../lib/dashboards";
import { GLOSSARY, indexed } from "../lib/glossary";
import { HIRE_TOOLS } from "../lib/hire-tools";
import { MARKET_PATHS } from "../lib/markets";

const base = "https://samvllaco.com";
const paths = ["/", "/work/", "/writing/", "/services/", "/pricing/", "/privacy/", "/book/", "/free-audit/", "/products/", "/tools/", "/slop-score/", "/tools/contrast-checker/", "/tools/design-cost-calculator/", "/tools/design-md-generator/", "/ai-slop-checker/", "/resources/", ...DIR_CATS.map((c) => `/resources/${c.id}/`), "/fix-ai-slop-ui/", "/about/", "/eaa-audit/", "/accessibility/", ...WORK.map((w) => `/work/${w.slug}/`), ...SERVICE_PATHS, ...INDUSTRIES.map((x) => `/for/${x.id}/`), ...INDUSTRIES.flatMap((x) => x.help.filter((h) => COMBOS[`${x.id}/${h}`]).map((h) => `/for/${x.id}/${h}/`)), ...Object.keys(POSTS).map((s) => `/writing/${s}/`), "/dashboards/", ...DASHBOARDS.map((d) => `/dashboards/${d.id}/`), "/glossary/", ...GLOSSARY.filter(indexed).map((t) => `/glossary/${t.id}/`), ...HIRE_TOOLS.map((t) => `/hire/${t.id}/`), ...MARKET_PATHS];

export default function sitemap() {
  // Articles carry their own modified date, so the date means something to crawlers (28 Nov 2026).
  const postDate = (p) => { const m = p.match(/^\/writing\/([^/]+)\/$/); return m && POSTS[m[1]] ? new Date(`${POSTS[m[1]].modified}T00:00:00Z`) : null; };
  return [...new Set(paths)].map((p) => ({
    url: `${base}${p}`,
    ...(postDate(p) ? { lastModified: postDate(p) } : {}),
    changeFrequency: "weekly",
    priority: p === "/" ? 1 : ["/fix-ai-slop-ui/", "/book/", "/work/", "/services/", "/about/"].includes(p) ? 0.9 : 0.7,
  }));
}
