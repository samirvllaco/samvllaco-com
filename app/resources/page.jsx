import Link from "next/link";
import PageHead from "../../components/PageHead";
import CallIcon from "../../components/CallIcon";
import JsonLd from "../../components/JsonLd";
import { ARTICLES, SITE, articleLink } from "../../lib/site";
import { RESOURCES, RESOURCE_MENU } from "../../lib/resources";
import { share, PERSON_ID } from "../../lib/seo";
import DirGrid from "../../components/DirGrid";
import DirSuggest from "../../components/DirSuggest";
import { DIR, DIR_CATS } from "../../lib/directory";

const description = `${DIR.length} free design resources picked by a product designer: Figma plugins, tools, icons, illustrations, design systems and inspiration, plus my own prompts and ebook.`;

export const metadata = {
  title: { absolute: `Best Free UI/UX Design Resources (2026): ${DIR.length} Picks` },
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
      <JsonLd data={schema} />
      {/* Same head and search panel as Insights (owner, 3 Dec 2026: "insights hero and search looks great, make sure
          resources does the same, currently it clips things"): PageHead left, then the directory's bar as the panel. */}
      <PageHead left crumb="Resources" href="/resources/" a={`${DIR.length} free design resources`} b="I use on client work" lede={`The library has ${DIR.length} curated picks and ${RESOURCE_MENU.length} resources I make myself. Browse by category or search by name.`}>
        <p className="fa-small"><Link prefetch={false} href="#resource-library">Browse the resource library</Link> · <Link prefetch={false} href="/tools/">Run a free design tool</Link></p>
      </PageHead>

      {/* Design resource directory (owner, 30 Nov 2026: "resources can be like this so that we earn from SEO"). */}
      <section className="sv-sec dir-sec rs-dir" id="resource-library" aria-label="Design resources">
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
        <p>15 minutes, just you and me. You leave with a plan for your product and a fixed price.</p>
        <div className="sv-cta sv-cta-c"><a className="hero2-btn hero2-btn-primary" href="/book/">Start a project<CallIcon /></a></div>
      </section>
    </div>
  );
}
