import Link from "next/link";
import CardGo from "../../components/CardGo";
import PageHead from "../../components/PageHead";
import { TOOLS, toolHref, toolThumb } from "../../lib/tools";

export const metadata = {
  title: "Free UI/UX Design Tools",
  description: "Free design tools, no sign-up: an AI slop checker for live sites, a WCAG color contrast checker, a DESIGN.md generator and a design cost calculator.",
  alternates: { canonical: "/tools/" },
};

export default function Tools() {
  return (
    <div className="wrap page pg tl-page">
      <PageHead crumb="Free tools" href="/tools/" a="Free design tools." b="No sign-up" lede="Small tools I use on client work, free to use on yours." />
      <ul className="tl-list">
        {TOOLS.map((t) => (
          <li key={t.slug}>
            <Link prefetch={false} href={toolHref(t)}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <span className="tl-thumb"><img src={toolThumb(t)} width="800" height="500" alt="" loading="lazy" decoding="async" /></span>
              <span className="tl-body"><b>{t.name}</b><em>{t.text}</em><CardGo>Open the tool</CardGo></span>
            </Link>
          </li>
        ))}
      </ul>
      <section className="stack"><h2>Want help applying the fixes?</h2><p>Get a personal review of your product or use the book to improve it yourself.</p><div className="btn-row"><Link prefetch={false} href="/free-audit/" className="hero2-btn hero2-btn-primary">Request a free UX review</Link><Link prefetch={false} href="/products/" className="hero2-btn hero2-btn-light">Explore paid resources</Link></div></section>
    </div>
  );
}
