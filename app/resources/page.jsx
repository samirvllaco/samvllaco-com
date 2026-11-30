import Link from "next/link";
import Crumbs from "../../components/Crumbs";
import CallIcon from "../../components/CallIcon";
import JsonLd from "../../components/JsonLd";
import { ARTICLES, SITE, articleLink } from "../../lib/site";
import { RESOURCES } from "../../lib/resources";
import { share, PERSON_ID } from "../../lib/seo";
import DirGrid from "../../components/DirGrid";
import DirSuggest from "../../components/DirSuggest";
import { DIR, DIR_CATS } from "../../lib/directory";

const description = `${DIR.length} free design resources picked by a product designer: Figma plugins, tools, icons, illustrations, design systems and inspiration, plus my own prompts and ebook.`;

export const metadata = {
  title: `Best Free UI/UX Design Resources (2026): ${DIR.length} Tools, Plugins and Kits`,
  description,
  alternates: { canonical: "/resources/" },
  ...share({ title: "Resources | Sam Vllaco", description, url: "/resources/" }),
};

const schema = {
  "@context": "https://schema.org",
  "@type": "CollectionPage",
  name: "Resources",
  description,
  url: `${SITE.url}/resources/`,
  author: { "@id": PERSON_ID },
  hasPart: [...RESOURCES.map((r) => ({ "@type": "WebPage", name: r.title, url: `${SITE.url}${r.href}` })), ...DIR_CATS.map((c) => ({ "@type": "WebPage", name: c.title, url: `${SITE.url}/resources/${c.id}/` }))],
};

export default function Resources() {
  return (
    <div className="wrap page svc sv rs">
      <Crumbs items={[{ name: "Resources", href: "/resources/" }]} />
      <JsonLd data={schema} />

      {/* Hero is the directory itself (owner, 30 Nov 2026: "resources should not have this", the book hero): a centred
          title and the search right under it. The book stays in the list further down. */}
      <header className="sv-hero dir-hero dir-hero-c">
        <div className="sv-hero-copy">
          <p className="case-eyebrow">Resources</p>
          <h1>{DIR.length} free design resources <span className="t2">I actually use</span></h1>
          <p className="sv-lede">Figma plugins, tools, icons, illustrations, design systems and inspiration. Picked by hand, grouped so you find the right one fast.</p>
        </div>
      </header>

      {/* Design resource directory (owner, 30 Nov 2026: "resources can be like this so that we earn from SEO"). */}
      <section className="sv-sec dir-sec" aria-label="Design resources">
        <DirGrid />
        <DirSuggest />
      </section>

      <section className="sv-sec" aria-labelledby="rs-all-h">
        <h2 id="rs-all-h">Everything <span className="t2">in one place</span></h2>
        <ul className="rs-grid">
          {RESOURCES.map((r) => (
            <li key={r.href}>
              <Link prefetch={false} href={r.href}>
                <i className="tg-ico sv-ico" aria-hidden="true"><svg viewBox="0 0 24 24"><path d={r.icon} /></svg></i>
                <span><b>{r.title}{r.tag ? <span className="mega-pdf mega-gold">{r.tag}</span> : null}</b><em>{r.text}</em></span>
                <svg className="rs-go" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6" /></svg>
              </Link>
            </li>
          ))}
        </ul>
        <p className="ax-also">Reference pages: the <Link prefetch={false} href="/glossary/">UI/UX design glossary</Link> and <Link prefetch={false} href="/dashboards/">dashboard design by type</Link>.</p>
      </section>

      <section className="sv-sec band-light" aria-labelledby="rs-posts-h">
        <h2 id="rs-posts-h">Latest <span className="t2">stories</span></h2>
        <ul className="sv-work">
          {ARTICLES.slice(0, 3).map((a) => (
            <li key={a.url}>
              <a href={articleLink(a).href} {...(articleLink(a).external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={a.cover} width="1400" height="788" alt="" loading="lazy" decoding="async" />
                <b>{a.short || a.title}</b><span>{a.category}, {articleLink(a).label.toLowerCase()}{articleLink(a).external ? <span className="sr-only"> (opens in a new tab)</span> : null}</span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section className="sv-sec sv-end" aria-labelledby="rs-end-h">
        <h2 id="rs-end-h">Rather have me <span className="t2">fix it for you?</span></h2>
        <p>30 minutes, just you and me. You leave with a plan for your product and a fixed price.</p>
        <div className="sv-cta sv-cta-c"><a className="hero2-btn hero2-btn-primary" href="/book/">Start a project<CallIcon /></a></div>
      </section>
    </div>
  );
}
