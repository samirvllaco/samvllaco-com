import { notFound } from "next/navigation";
import TopicPage from "../../../components/TopicPage";
import { GLOSSARY, TERM_SEO, term, indexed } from "../../../lib/glossary";
import { SITE } from "../../../lib/site";
import { share, PERSON_ID } from "../../../lib/seo";

// One page per UI/UX term (29 Nov 2026). Data in lib/glossary.js.
export const dynamicParams = false;
export function generateStaticParams() {
  return GLOSSARY.map((t) => ({ term: t.id }));
}
const short = (s) => (s.length > 158 ? `${s.slice(0, s.lastIndexOf(" ", 155))}.` : s);
export async function generateMetadata({ params }) {
  const { term: id } = await params;
  const t = term(id);
  if (!t) return {};
  const [seoTitle, seoDesc] = TERM_SEO[id] || [];
  const title = seoTitle || `${t.term}: Definition and Example`;
  const description = seoDesc || short(t.def + " " + t.rule);
  const url = `/glossary/${id}/`;
  // Thin terms stay readable and crawlable but out of the index until they are written out (see lib/glossary.js).
  const robots = indexed(t) ? {} : { robots: { index: false, follow: true, googleBot: { index: false, follow: true } } };
  return { title, description, alternates: { canonical: url }, ...robots, ...share({ title: `${title} | Sam Vllaco`, description, url }) };
}

export default async function TermPage({ params }) {
  const { term: id } = await params;
  const t = term(id);
  if (!t) notFound();
  const url = `/glossary/${id}/`;
  const low = /^[A-Z]{2,}/.test(t.term) ? t.term : t.term.toLowerCase();
  const i = GLOSSARY.findIndex((x) => x.id === id);
  const near = [1, 2, 3, 4, 5, 6].map((n) => GLOSSARY[(i + n) % GLOSSARY.length]);
  const schema = { "@context": "https://schema.org", "@type": "DefinedTerm", name: t.term, description: t.def, url: `${SITE.url}${url}`, inDefinedTermSet: { "@type": "DefinedTermSet", name: "UI/UX design glossary", url: `${SITE.url}/glossary/` }, creator: { "@id": PERSON_ID } };
  return (
    <TopicPage
      crumbs={[{ name: "Glossary", href: "/glossary/" }, { name: t.term, href: url }]}
      a={t.term} b="in UI/UX design" lede={t.def} schema={schema}
      primary={{ href: "/free-audit/", label: "Free UX audit", call: true }} secondary={{ href: "/glossary/", label: "All terms" }}
      points={{ a: "What it is", b: "and how to use it", items: [["Why it matters", t.why], ["An example", t.example], ["The rule I use", t.rule]] }}
      faq={[
        { q: `What does ${low} mean?`, a: `${t.def} ${t.why}` },
        { q: `Where can I learn more about ${low}?`, a: `${t.links.map(([h, n]) => `[${n}](${h})`).join(" and ")} ${t.links.length > 1 ? "go" : "goes"} deeper. The [full glossary](/glossary/) has ${GLOSSARY.length} more terms.` },
      ]}
      faqB={`about ${low}`}
      end={{ a: "Not sure your product", b: "gets this right?", p: "Send me your site or app. I look at it myself and reply with a Loom of what I would change first.", links: t.links, cta: { href: "/free-audit/", label: "Free UX audit" } }}
      more={{ label: "More terms", items: [["/glossary/", "All terms"], ...near.map((o) => [`/glossary/${o.id}/`, o.term])] }}
    />
  );
}
