import fs from "node:fs";
import SeeAll from "../../../components/SeeAll";
import path from "node:path";
import Link from "next/link";
import { notFound } from "next/navigation";
import { preload } from "react-dom";
import Crumbs from "../../../components/Crumbs";
import CaseAside from "../../../components/CaseAside";
import JsonLd from "../../../components/JsonLd";
import ArticleBody from "../../../components/ArticleBody";
import { INLINE_PHOTOS } from "../../../lib/inlinePhotos";
import { POSTS } from "../../../lib/articles";
import { TLDR } from "../../../lib/tldr";
import ArticleTools from "../../../components/ArticleTools";
import FollowTag from "../../../components/FollowTag";
import ArticleView from "../../../components/ArticleView";
import EndMark from "../../../components/EndMark";
import ReadLine from "../../../components/ReadLine";
import { parseMd } from "../../../lib/md";
import { SITE, ARTICLES, articleLink } from "../../../lib/site";
import { share, PERSON_ID } from "../../../lib/seo";
import { tagsOf } from "../../../lib/tags";

export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(POSTS).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const p = POSTS[slug];
  if (!p) return {};
  return {
    // Long titles drop the "| Sam Vllaco" suffix so Google shows them whole (docs/UX_WRITING.md rule 98).
    title: p.metaTitle.length > 56 ? { absolute: p.metaTitle } : p.metaTitle,
    description: p.description,
    alternates: { canonical: `/writing/${slug}/` },
    ...share({ title: `${p.metaTitle} | Sam Vllaco`, description: p.description, url: `/writing/${slug}/`, image: p.og, alt: p.cover.alt }),
  };
}

const fmt = (d) => new Date(`${d}T00:00:00Z`).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });

export default async function Article({ params }) {
  const { slug } = await params;
  const p = POSTS[slug];
  if (!p) notFound();
  const blocks = parseMd(fs.readFileSync(path.join(process.cwd(), "content", "writing", `${slug}.md`), "utf8"));
  const lede = blocks[0].t === "p" ? blocks[0].text.replace(/^_|_$/g, "") : p.description;
  const body = blocks[0].t === "p" ? blocks.slice(1) : blocks;
  const words = body.reduce((n, b) => n + (b.text || (b.items || []).join(" ") || (b.rows ? [b.head, ...b.rows].flat().join(" ") : "")).split(/\s+/).length, 0);
  // FAQPage schema from the article's own "Questions people ask" section (28 Nov 2026): each h3 question with the
  // paragraphs under it, links and marks stripped, so the schema always matches the visible text.
  const plain = (s) => s.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/\*\*|`/g, "").replace(/(^|\s)_([^_]+)_/g, "$1$2");
  const faq = [];
  const fi = body.findIndex((b) => b.t === "h2" && /^questions/i.test(b.text));
  if (fi >= 0) for (let i = fi + 1; i < body.length && body[i].t !== "h2"; i++) {
    if (body[i].t === "h3") faq.push({ q: plain(body[i].text), a: "" });
    else if (faq.length && (body[i].t === "p" || body[i].t === "ul" || body[i].t === "ol")) faq[faq.length - 1].a = `${faq[faq.length - 1].a} ${plain(body[i].text || body[i].items.join(" "))}`.trim();
  }
  // One note from Sam before the middle section (senior designer's Loom, 30 Nov 2026), never inside the questions.
  const h2s = body.map((b, i) => (b.t === "h2" && !/^questions/i.test(b.text) ? i : -1)).filter((i) => i > 0);
  const at = h2s.length > 2 ? h2s[Math.floor(h2s.length / 2)] : -1;
  // Second image per story (owner's Loom, 3 Dec 2026): one photo before the second section, never where the note sits;
  // stories that already carry their own pictures keep them instead.
  const pAt = INLINE_PHOTOS[slug] && !body.some((b) => b.t === "img") && h2s.length ? (h2s.length > 3 ? h2s[1] : h2s[0]) : -1;
  const shown = body.flatMap((b, i) => [...(i === pAt ? [{ t: "photo", src: `/writing/${slug}-2.webp?v=2`, alt: INLINE_PHOTOS[slug] }] : []), ...(i === at ? [{ t: "note" }] : []), b]);
  const toc = [{ id: "intro", label: "Intro" }, ...body.filter((b) => b.t === "h2").map((b) => ({ id: b.id, label: b.text.replace(/\*\*/g, "") }))];
  // Related articles (owner, 28 Nov 2026: "add other related articles"): the same category first, then the newest.
  const others = ARTICLES.filter((a) => a.slug && a.slug !== slug);
  const more = [...others.filter((a) => a.category === p.category), ...others.filter((a) => a.category !== p.category)].slice(0, 3);
  preload(p.cover.src, { as: "image", fetchPriority: "high" });
  const tags = tagsOf(p);
  // One outside link from the stories about hiring and cost (owner, 3 Dec 2026 Loom: "interlink ... spinaton.com, but
  // not mention that it's my agency, an indirect way"): a plain related link to a small studio, never "my agency".
  const outside = ["Hiring", "Hiring a designer", "Pricing"].includes(p.category) ? [["https://spinaton.com/", "A small UI/UX studio for SaaS teams"]] : [];

  return (
    <div className="wrap page case-wrap art-wrap">
      <ReadLine pct />
      <article className="case art">
        {faq.length ? <JsonLd data={{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }} /> : null}
        <JsonLd data={{ "@context": "https://schema.org", "@type": "BlogPosting", headline: p.title, description: p.description, url: `${SITE.url}/writing/${slug}/`, mainEntityOfPage: `${SITE.url}/writing/${slug}/`, image: `${SITE.url}${p.og}`, datePublished: p.published, dateModified: p.modified, wordCount: words, articleSection: p.category, keywords: [p.category, ...tags].join(", "), inLanguage: "en", author: { "@id": PERSON_ID }, publisher: { "@id": PERSON_ID } }} />
        <Crumbs items={[{ name: "Insights", href: "/writing/" }, { name: p.metaTitle, href: `/writing/${slug}/` }]} />

        <header className="case-head art-head" id="intro">
          <h1>{p.title}</h1>
          <p className="lede">{lede}</p>
          {toc.length > 1 ? <details className="art-jump">
            <summary>On this page</summary>
            <ul>{toc.slice(1).map(({ id, label }) => <li key={id}><a href={`#${id}`}>{label}</a></li>)}</ul>
          </details> : null}
        {TLDR[slug] ? (
          <aside className="art-tldr" aria-labelledby="tldr-h">
            <p className="art-tldr-h" id="tldr-h"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M0 0ZM2.625 6.75a1.125 1.125 0 1 1 2.25 0 1.125 1.125 0 0 1-2.25 0Zm4.875 0A.75.75 0 0 1 8.25 6h12a.75.75 0 0 1 0 1.5h-12a.75.75 0 0 1-.75-.75ZM2.625 12a1.125 1.125 0 1 1 2.25 0 1.125 1.125 0 0 1-2.25 0ZM7.5 12a.75.75 0 0 1 .75-.75h12a.75.75 0 0 1 0 1.5h-12A.75.75 0 0 1 7.5 12Zm-4.875 5.25a1.125 1.125 0 1 1 2.25 0 1.125 1.125 0 0 1-2.25 0Zm4.875 0a.75.75 0 0 1 .75-.75h12a.75.75 0 0 1 0 1.5h-12a.75.75 0 0 1-.75-.75Z" /></svg>Key takeaways</p>
            <ul>{TLDR[slug].map((t) => <li key={t}>{t}</li>)}</ul>
          </aside>
        ) : null}
          {/* Tags (owner, 3 Dec 2026 Loom: "tags as well for the taxonomy"): each opens Insights searched for it. */}
          <ul className="art-tags" aria-label="Tags">
            <li><Link prefetch={false} href={`/writing/?q=${encodeURIComponent(p.category)}`}>{p.category}</Link></li>
            {tags.filter((t) => t !== p.category).map((t) => <li key={t}><Link prefetch={false} href={`/writing/?q=${encodeURIComponent(t)}`}>#{t}</Link></li>)}
          </ul>
          <div className="art-bar">
            {/* Byline with Sam's photo and icons (owner, 28 Nov 2026: "add my image + icons and improve hierarchy") */}
            <div className="art-by">
              <Link prefetch={false} className="art-by-me" href="/about/">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/sam-face-144.webp?v=1" width="40" height="40" alt="" />
                <span><b>Sam Vllaco</b><span>UI/UX and product designer</span></span>
              </Link>
              <p className="art-by-facts">
                <span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M0 0ZM6.75 2.25A.75.75 0 0 1 7.5 3v1.5h9V3A.75.75 0 0 1 18 3v1.5h.75a3 3 0 0 1 3 3v11.25a3 3 0 0 1-3 3H5.25a3 3 0 0 1-3-3V7.5a3 3 0 0 1 3-3H6V3a.75.75 0 0 1 .75-.75Zm13.5 9a1.5 1.5 0 0 0-1.5-1.5H5.25a1.5 1.5 0 0 0-1.5 1.5v7.5a1.5 1.5 0 0 0 1.5 1.5h13.5a1.5 1.5 0 0 0 1.5-1.5v-7.5Z" /></svg>Last updated <time dateTime={p.modified || p.published}>{fmt(p.modified || p.published)}</time></span>
                {p.modified && p.modified !== p.published ? <span className="art-upd">Published <time dateTime={p.published}>{fmt(p.published)}</time></span> : null}
                <span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M0 0ZM12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25ZM12.75 6a.75.75 0 0 0-1.5 0v6c0 .414.336.75.75.75h4.5a.75.75 0 0 0 0-1.5h-3.75V6Z" /></svg>{p.minutes} min read</span>
              </p>
            </div>
          </div>
        </header>



        <div className="case-hero art-cover">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={p.cover.src} width={p.cover.w} height={p.cover.h} alt={p.cover.alt} loading="eager" fetchPriority="high" />
        </div>

        <div className="art-body">
          <ArticleBody blocks={shown} post={p} />
        </div>
        <div className="art-bar"><ArticleTools title={p.title} url={`${SITE.url}/writing/${slug}/`} /></div>
        <ArticleView slug={slug} />
        <EndMark kind="article" date={fmt(p.published)} minutes={p.minutes} />

        {/* Related pages sit right under the article, above More articles (senior designer's Loom, 30 Nov 2026). */}
        <nav className="sv-more art-related" aria-label="Related pages">
          <p className="mx-k">Related</p>
          <ul>{p.related.map(([href, name]) => <li key={href}><Link prefetch={false} href={href}>{name}</Link></li>)}{outside.map(([href, name]) => <li key={href}><a href={href} target="_blank" rel="noopener">{name}</a></li>)}</ul>
        </nav>

        <section className="case-section art-more" id="more" aria-labelledby="more-h">
          <div className="case-more-head">
            <h2 id="more-h">More articles</h2>
            <SeeAll href="/writing/">See all stories</SeeAll>
          </div>
          <div className="blog-grid art-more-grid">
            {more.map((a) => {
              const l = articleLink(a);
              return (
                <Link prefetch={false} className="blog-card" key={a.slug} href={l.href}>
                  <span className="blog-media">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={a.cover} width="1400" height="788" alt="" loading="lazy" decoding="async" />
                    <FollowTag label={l.label} />
                  </span>
                  <span className="blog-meta"><span>{a.category}</span></span>
                  <span className="blog-title">{a.short}</span>
                </Link>
              );
            })}
          </div>
        </section>


      </article>
      <CaseAside items={toc} hire={false} />
    </div>
  );
}
