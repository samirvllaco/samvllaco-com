import Link from "next/link";
import { MAIN_NAV, NAV_CTA } from "../lib/nav";

// Visible breadcrumb plus BreadcrumbList schema for search results.
// Hovering or focusing the home pill opens a compact menu of the main pages.
// Jump to: Home, the main nav items and the call, from the one nav list (lib/nav.js), so it always matches the header.
const QUICK = [
  ["/", "Home", "M0 0ZM11.47 3.841a.75.75 0 0 1 1.06 0l8.69 8.69a.75.75 0 1 0 1.06-1.061l-8.689-8.69a2.25 2.25 0 0 0-3.182 0l-8.69 8.69a.75.75 0 1 0 1.061 1.06l8.69-8.689ZM12 5.432l8.159 8.159c.03.03.06.058.091.086v6.198c0 1.035-.84 1.875-1.875 1.875H15a.75.75 0 0 1-.75-.75v-4.5a.75.75 0 0 0-.75-.75h-3a.75.75 0 0 0-.75.75V21a.75.75 0 0 1-.75.75H5.625a1.875 1.875 0 0 1-1.875-1.875v-6.198a2.29 2.29 0 0 0 .091-.086L12 5.432Z"],
  ...MAIN_NAV.map((n) => [n.href, n.label, n.icon]),
  [NAV_CTA.href, NAV_CTA.label, NAV_CTA.icon],
];
export default function Crumbs({ items }) {
  const all = [{ name: "Home", href: "/" }, ...items];
  // The section the page sits in is lit in Jump to (senior designer's Loom, 30 Nov 2026: "highlight Insights so it's
  // clear where we are").
  const here = (href) => href !== "/" && (items[0]?.href || "").startsWith(href);
  const schema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: all.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.name,
      item: `https://samvllaco.com${c.href}`,
    })),
  };
  return (
    <>
      <nav className="crumbs" aria-label="Breadcrumb">
        {all.map((c, i) => (
          <span key={c.href} className="crumb">
            {i > 0 && <svg className="crumb-sep" viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="m9 6 6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>}
            {i < all.length - 1 ? (
              i === 0 ? (
                <span className="crumb-home">
                  <Link prefetch={false} href="/" aria-label="Home">
                    <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M0 0ZM11.47 3.841a.75.75 0 0 1 1.06 0l8.69 8.69a.75.75 0 1 0 1.06-1.061l-8.689-8.69a2.25 2.25 0 0 0-3.182 0l-8.69 8.69a.75.75 0 1 0 1.061 1.06l8.69-8.689ZM12 5.432l8.159 8.159c.03.03.06.058.091.086v6.198c0 1.035-.84 1.875-1.875 1.875H15a.75.75 0 0 1-.75-.75v-4.5a.75.75 0 0 0-.75-.75h-3a.75.75 0 0 0-.75.75V21a.75.75 0 0 1-.75.75H5.625a1.875 1.875 0 0 1-1.875-1.875v-6.198a2.29 2.29 0 0 0 .091-.086L12 5.432Z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" /></svg>
                  </Link>
                  <span className="crumb-pop" role="group" aria-label="Go to">
                    <span className="crumb-pop-k">Jump to</span>
                    {QUICK.map(([href, t, d, tag], j) => (
                      <Link prefetch={false} key={href} href={href} style={{ "--j": j }} className={here(href) ? "is-here" : undefined} aria-current={here(href) ? "true" : undefined}>
                        <i className="tg-ico" aria-hidden="true"><svg viewBox="0 0 24 24"><path d={d} /></svg></i>{t}{tag ? <span className="mega-pdf mega-gold">{tag}</span> : null}{here(href) ? <span className="crumb-here">You are here</span> : null}
                      </Link>
                    ))}
                  </span>
                </span>
              ) : (
                <Link prefetch={false} href={c.href}>{c.name}</Link>
              )
            ) : <span aria-current="page">{c.name}</span>}
          </span>
        ))}
      </nav>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
    </>
  );
}
