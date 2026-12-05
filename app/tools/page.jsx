import Link from "next/link";
import CardGo from "../../components/CardGo";
import PageHead from "../../components/PageHead";
import { TOOLS } from "../../lib/tools";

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
            <Link prefetch={false} href={t.href || `/tools/${t.slug}/`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <span className="tl-thumb"><img src={`/tools/thumb/${t.slug}-spectral.svg?v=1`} width="800" height="500" alt="" loading="lazy" decoding="async" /></span>
              <span className="tl-body"><b>{t.name}</b><em>{t.text}</em><CardGo>Open the tool</CardGo></span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
