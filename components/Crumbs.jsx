import Link from "next/link";
import { MAIN_NAV, NAV_CTA } from "../lib/nav";

// Visible breadcrumb plus BreadcrumbList schema for search results.
// Hovering or focusing the home pill opens a compact menu of the main pages.
// Jump to: Home, the main nav items and the call, from the one nav list (lib/nav.js), so it always matches the header.
const QUICK = [
  ["/", "Home", "M4 11.2 12 4l8 7.2V20a1 1 0 0 1-1 1h-4.5v-6h-5v6H5a1 1 0 0 1-1-1z"],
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
                    <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M4 11.200 12 4l8 7.200V20a1 1 0 0 1-1 1h-4.500v-6h-5v6H5a1 1 0 0 1-1-1v-8.800Z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" /></svg>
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
