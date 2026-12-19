import GlassArt from "../../components/GlassArt";
import GlassHover from "../../components/GlassHover";
import Link from "next/link";
import CardGo from "../../components/CardGo";
import PageHead from "../../components/PageHead";
import { TOOLS, toolHref, toolThumb } from "../../lib/tools";

export const metadata = {
  title: "Free UI/UX Design Tools",
  description: "Free UI/UX tools, no sign-up: a free UX audit, an AI slop checker for live sites, a WCAG color contrast checker, a DESIGN.md generator and a cost calculator.",
  alternates: { canonical: "/tools/" },
};

export default function Tools() {
  return (
    <div className="wrap page pg tl-page">
      <PageHead crumb="Free tools" href="/tools/" a="Free design tools." b="No sign-up" lede="Small tools I use on client work. Check your interface, generate design rules or estimate a project without creating an account." />
      <ul className="tl-list">
        {TOOLS.map((t) => (
          <li key={t.slug}>
            <Link prefetch={false} href={toolHref(t)} data-ga-card="">
              <span className="tl-thumb"><GlassArt src={toolThumb(t)} k="t" /></span>
              <span className="tl-body"><b>{t.name}</b><em>{t.text}</em><CardGo>Open the tool</CardGo></span>
            </Link>
          </li>
        ))}
      </ul>
      <GlassHover />
      <section className="stack"><h2>Learn how to improve your results</h2><p>Start with the <Link prefetch={false} href="/writing/ux-audit-checklist/">UX audit checklist</Link>, fix <Link prefetch={false} href="/writing/ai-slop-ui-examples/">common AI-generated UI patterns</Link>, or turn your design decisions into a <Link prefetch={false} href="/writing/design-md-template/">reusable DESIGN.md template</Link>. For budget planning, read the <Link prefetch={false} href="/writing/product-designer-cost/">product design pricing guide</Link>.</p></section>
      <section className="stack"><h2>Want help applying the fixes?</h2><p>Get a personal review of your product or use the book to improve it yourself.</p><div className="btn-row"><Link prefetch={false} href="/free-audit/" className="hero2-btn hero2-btn-primary">Request a free UX review</Link><Link prefetch={false} href="/products/" className="hero2-btn hero2-btn-light">Explore paid resources</Link></div></section>
    </div>
  );
}
