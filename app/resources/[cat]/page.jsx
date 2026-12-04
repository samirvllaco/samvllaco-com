import Link from "next/link";
import Crumbs from "../../../components/Crumbs";
import JsonLd from "../../../components/JsonLd";
import DirGrid from "../../../components/DirGrid";
import DirSuggest from "../../../components/DirSuggest";
import { DIR, DIR_CATS } from "../../../lib/directory";
import { SITE } from "../../../lib/site";
import { share, PERSON_ID } from "../../../lib/seo";

// One page per directory category (owner, 30 Nov 2026: "so that we earn from SEO"): a numbered "8 best ..." list title,
// the category's cards, links to the other categories and the suggest band.
export const dynamicParams = false;
export function generateStaticParams() { return DIR_CATS.map((c) => ({ cat: c.id })); }

const year = 2026;
export async function generateMetadata({ params }) {
  const { cat } = await params;
  const c = DIR_CATS.find((x) => x.id === cat);
  const title = `${c.title} (${year})`;
  const description = c.desc.length < 110 ? `${c.desc} Picked by Sam Vllaco, with what each one is good for.` : c.desc;
  return { title, description, alternates: { canonical: `/resources/${c.id}/` }, ...share({ title: `${title} | Sam Vllaco`, description, url: `/resources/${c.id}/` }) };
}

export default async function DirCat({ params }) {
  const { cat } = await params;
  const c = DIR_CATS.find((x) => x.id === cat);
  const items = DIR.filter((d) => d.cat === c.id);
  const schema = {
    "@context": "https://schema.org", "@type": "ItemList", name: c.title, description: c.desc, url: `${SITE.url}/resources/${c.id}/`, author: { "@id": PERSON_ID },
    numberOfItems: items.length, itemListElement: items.map((d, i) => ({ "@type": "ListItem", position: i + 1, name: d.name, url: d.url })),
  };
  return (
    <div className="wrap page svc sv rs">
      <Crumbs items={[{ name: "Resources", href: "/resources/" }, { name: c.name, href: `/resources/${c.id}/` }]} />
      <JsonLd data={schema} />
      <header className="sv-hero dir-hero">
        <div className="sv-hero-copy">
          <p className="case-eyebrow">Resources, {c.name.toLowerCase()}</p>
          <h1>{c.title} <span className="t2">in {year}</span></h1>
          <p className="sv-lede">{c.desc} Each one is free to try, and I picked every {c.one} myself.</p>
        </div>
      </header>
      <section className="sv-sec" aria-label={c.title}>
        <DirGrid cat={c.id} />
      </section>
      <section className="sv-sec" aria-labelledby="dir-other-h">
        <h2 id="dir-other-h">More lists</h2>
        <ul className="dir-other">
          {DIR_CATS.filter((x) => x.id !== c.id).map((x) => <li key={x.id}><Link prefetch={false} href={`/resources/${x.id}/`}>{x.title}</Link></li>)}
          <li><Link prefetch={false} href="/resources/">All design resources</Link></li>
        </ul>
      </section>
      <section className="sv-sec"><DirSuggest /></section>
    </div>
  );
}
