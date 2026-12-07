import Link from "next/link";
import PageHead from "../../components/PageHead";
import CallIcon from "../../components/CallIcon";
import JsonLd from "../../components/JsonLd";
import Faq from "../../components/Faq";
import { GLOSSARY } from "../../lib/glossary";
import { SITE } from "../../lib/site";
import { share } from "../../lib/seo";

// Glossary hub (29 Nov 2026): every term with its one-line definition.
const TITLE = "UI/UX Design Glossary: Terms in Plain Words";
const DESC = `${GLOSSARY.length} UI/UX design terms explained in plain words, each with an example and the rule I use: empty states, design tokens, spacing scale, contrast ratio and more.`;
export const metadata = { title: TITLE, description: DESC, alternates: { canonical: "/glossary/" }, ...share({ title: `${TITLE} | Sam Vllaco`, description: DESC, url: "/glossary/" }) };
const FAQ = [
  { q: "Who is this glossary for?", a: "Founders and developers who build products, often with AI tools, and want the design words explained without jargon. Each term has an example and one rule you can apply today." },
  { q: "Where should I start?", a: "With [spacing scale](/glossary/spacing-scale/), [type scale](/glossary/type-scale/), [primary button](/glossary/primary-button/) and [empty state](/glossary/empty-state/). Those four fix most of what makes a product look unfinished." },
  { q: "Can I check my own product against these?", a: "Yes. The free [AI slop checker](/ai-slop-checker/) measures several of them on a live page, and the [UX audit checklist](/writing/ux-audit-checklist/) covers the rest." },
];
export default function Page() {
  const sorted = [...GLOSSARY].sort((x, y) => x.term.localeCompare(y.term));
  const groups = [
    ["a-f", "A to F", /^[A-F]/i],
    ["g-l", "G to L", /^[G-L]/i],
    ["m-r", "M to R", /^[M-R]/i],
    ["s-z", "S to Z", /^[S-Z]/i],
  ].map(([id, name, pattern]) => ({ id, name, terms: sorted.filter((term) => pattern.test(term.term)) }));
  const schema = { "@context": "https://schema.org", "@type": "DefinedTermSet", name: "UI/UX design glossary", url: `${SITE.url}/glossary/`, hasDefinedTerm: sorted.map((t) => ({ "@type": "DefinedTerm", name: t.term, url: `${SITE.url}/glossary/${t.id}/` })) };
  return (
    <div className="wrap page pg ax-page tp-page">
      <JsonLd data={schema} />
      <PageHead crumb="Glossary" href="/glossary/" a="UI/UX design glossary," b="in plain words" lede={`${GLOSSARY.length} design terms, each with a definition, an example and the rule I use on real products.`} />
      <section className="sv-sec" aria-labelledby="gl-all-h">
        <h2 id="gl-all-h">All <span className="t2">terms</span></h2>
        <nav className="term-jumps" aria-label="Browse by letter">
          {groups.map((group) => <a key={group.id} href={`#terms-${group.id}`}>{group.name}</a>)}
        </nav>
        {groups.map((group) => <div className="term-group" key={group.id} id={`terms-${group.id}`}>
          <h3>{group.name}</h3>
          <ul className="sv-get cb-3 tp-list">
            {group.terms.map((t) => <li key={t.id}><b><Link prefetch={false} href={`/glossary/${t.id}/`}>{t.term}</Link></b><p>{t.def}</p></li>)}
          </ul>
        </div>)}

      </section>
      <div className="sv-sec sv-faqwrap">
        <Faq items={FAQ} a="Questions" b="about the glossary" bg="#0e0e10">
          <p className="faq-go"><a className="hero2-btn hero2-btn-primary" href="/free-audit/">Get a free UX audit<CallIcon /></a></p>
        </Faq>
      </div>
    </div>
  );
}
