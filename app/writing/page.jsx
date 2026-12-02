import InsightsGrid from "../../components/InsightsGrid";
import EndSubscribe from "../../components/EndSubscribe";
import { GIFTS } from "../../lib/gifts";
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
      {/* Newsletter band at the end (owner, 30 Nov 2026), saying what you get (owner, 3 Dec 2026 Loom: "show what they
          get if they subscribe ... offer something for free in order to grab their emails"). */}
      <section className="ig-news" aria-labelledby="ig-news-h">
        <div className="ig-news-t">
          <h2 id="ig-news-h">Get the next story, plus two free tools</h2>
          <ul className="ig-news-get">
            <li><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M0 0ZM1.5 8.67v8.58a3 3 0 0 0 3 3h15a3 3 0 0 0 3-3V8.67l-8.928 5.493a3 3 0 0 1-3.144 0L1.5 8.67Z M22.5 6.908V6.75a3 3 0 0 0-3-3h-15a3 3 0 0 0-3 3v.158l9.714 5.978a1.5 1.5 0 0 0 1.572 0L22.5 6.908Z" /></svg><span><b>One short note per new story</b><span>Practical UX fixes for AI-built apps. No spam, leave any time.</span></span></li>
            {GIFTS.map(([n, , d]) => <li key={n}><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M0 0ZM2.25 12c0-5.385 4.365-9.75 9.75-9.75s9.75 4.365 9.75 9.75-4.365 9.75-9.75 9.75S2.25 17.385 2.25 12Zm13.36-1.814a.75.75 0 1 0-1.22-.872l-3.236 4.53L9.53 12.22a.75.75 0 0 0-1.06 1.06l2.25 2.25a.75.75 0 0 0 1.14-.094l3.75-5.25Z" /></svg><span><b>Free: {n}</b><span>{d}</span></span></li>)}
          </ul>
        </div>
        <div className="ig-news-f"><EndSubscribe lead={false} /></div>
      </section>
    </div>
  );
}
