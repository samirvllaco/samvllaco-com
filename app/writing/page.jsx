import InsightsGrid from "../../components/InsightsGrid";
import { ARTICLES, SITE } from "../../lib/site";
import { share, PERSON_ID } from "../../lib/seo";
import JsonLd from "../../components/JsonLd";
import { POSTS } from "../../lib/articles";
import { tagsOf } from "../../lib/tags";

// Date, reading time and tags per story for the cards (server side, so the client bundle carries only these).
const META = Object.fromEntries(Object.entries(POSTS).map(([slug, p]) => [slug, { d: p.published, m: p.minutes, t: tagsOf(p) }]));

export const metadata = {
  title: "Insights: Fixing AI Slop UI, UX and Accessibility",
  description:
    "Articles by Sam Vllaco on fixing AI slop UI, UX fixes you can paste into your AI-built app, and accessibility for vibe-coded products.",
  alternates: { canonical: "/writing/" },
  ...share({ title: "Writing on AI, Design and Building Apps", description: "Stories by Sam Vllaco on AI-built apps and UX fixes you can paste into your product.", url: "/writing/" }),
};

export default function Writing() {
  return (
    <div className="wrap page pg">
      <JsonLd data={{ "@context": "https://schema.org", "@type": "CollectionPage", name: "Insights by Sam Vllaco", url: `${SITE.url}/writing/`, author: { "@id": PERSON_ID },
        mainEntity: { "@type": "ItemList", itemListElement: ARTICLES.map((a, i) => ({ "@type": "ListItem", position: i + 1, item: { "@type": "BlogPosting", headline: a.title, url: a.slug ? `${SITE.url}/writing/${a.slug}/` : a.url, image: `${SITE.url}${a.cover.split("?")[0]}`, description: a.summary, author: { "@id": PERSON_ID } } })) } }} />
      <InsightsGrid meta={META} head={{ left: true, crumb: "Insights", href: "/writing/", a: "Insights", b: "on AI, design and building apps", lede: `${ARTICLES.length} practical stories for founders and designers building with AI: UX fixes, dashboards, pricing and hiring.` }} />
    </div>
  );
}
