import Link from "next/link";
import Crumbs from "../../components/Crumbs";
import CallIcon from "../../components/CallIcon";
import { SERVICES, svcHref } from "../../lib/services";
import { EMAIL } from "../../lib/site";
import { WORK } from "../../lib/work";
import WorkCarousel from "../../components/WorkCarousel";

export const metadata = {
  title: "UI/UX Design Services for Apps, SaaS and AI Products",
  description:
    "UI/UX design services by Sam Vllaco: app and SaaS product design, dashboards, landing pages, design fixes for AI-built apps, design systems, branding and SEO.",
  alternates: { canonical: "/services/" },
};

export default function Services() {
  return (
    <div className="wrap page svc">
      <Crumbs items={[{ name: "Services", href: "/services/" }]} />
      <header className="case-head ph-std">
        <p className="case-eyebrow">Services</p>
        <h1>Design, branding, marketing and SEO</h1>
        <p className="lede">Confusing screens, a brand nobody remembers, a site nobody finds. Whatever's holding your product back, this is where I fix it. Four areas, one goal: a product people understand, remember and can find.</p>
        <div className="btn-row case-cta-row">
          <a className="hero2-btn hero2-btn-primary" href="/book/">Start a project<CallIcon /></a>
        </div>
      </header>
      {/* The work right under the promise (owner, Loom 1 Dec 2026: "we should have more of the work here, only work, work,
          work"): the same carousel as the home page, every project, then the service groups. */}
      <section id="work" className="stack work svc-work" aria-labelledby="svc-work-h">
        <h2 id="svc-work-h">Work <span className="t2">that shipped</span></h2>
        <p className="work-lede">Real products with real users, across every service below.</p>
        <WorkCarousel items={WORK.map((w) => ({ slug: w.slug, title: w.title, sub: w.sub, alt: w.alt, small: w.small }))} />
        <div className="wc-all"><Link prefetch={false} className="hero2-btn hero2-btn-light" href="/work/">View all work</Link></div>
      </section>
      {/* Every second group is a white band (owner, 28 Nov 2026: "each page should have at least one white section") */}
      {SERVICES.map((g, gi) => (
        <section className={`svc-group${gi % 2 ? " band-light" : ""}`} id={g.id} key={g.id} aria-labelledby={`svc-${g.id}`}>
          <div className="svc-head">
            <h2 id={`svc-${g.id}`}>{g.title}</h2>
            <p>{g.blurb}</p>
          </div>
          <ul className="svc-list">
            {g.items.map((it) => (
              <li id={it.id} key={it.id}>
                <Link prefetch={false} href={svcHref(it.id)} className="svc-card">
                  <h3>{it.name}<span className="svc-arr" aria-hidden="true">→</span></h3>
                  <p>{it.text}</p>
                  {it.ex ? <p className="svc-ex"><span>Example</span>{it.ex}</p> : null}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
