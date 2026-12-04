import Link from "next/link";
import Crumbs from "../../components/Crumbs";
import CallIcon from "../../components/CallIcon";
import { SERVICES, svcHref } from "../../lib/services";
import { EMAIL } from "../../lib/site";
import { WORK } from "../../lib/work";
import WorkCarousel from "../../components/WorkCarousel";

export const metadata = {
  title: "UI/UX Design Services: Design, Development, SEO and Marketing",
  description:
    "UI/UX design services by Sam Vllaco, in the order the work happens: UI/UX design for apps, SaaS and dashboards, then front-end development, then SEO and UX audits, then marketing materials.",
  alternates: { canonical: "/services/" },
};

// One glass object per group (owner, 4 Dec 2026), made from Sam's glass ring image: panes for design, a slab for
// development, a lens for SEO and audits, cards for marketing. Clear backgrounds, so they sit on dark and white bands.
const GLASS = { design: ["glass-panes", 440, 344], development: ["glass-slab", 440, 321], seo: ["glass-lens", 440, 372], marketing: ["glass-cards", 440, 288] };

export default function Services() {
  return (
    <div className="wrap page svc">
      <Crumbs items={[{ name: "Services", href: "/services/" }]} />
      {/* The order of the work (owner, 4 Dec 2026: "use your design but better ux and keywords ui ux", after the
          before/after artifact; Koto, Büro, Vucko, metic and basement.studio on Mobbin): UI/UX design, then development,
          then SEO and audits, then marketing materials, as four numbered steps that jump to their group. */}
      <header className="case-head ph-std">
        <p className="case-eyebrow">UI/UX design services</p>
        <h1>UI/UX design, <span className="t2">then built, found and marketed</span></h1>
        <p className="lede">I design the UI/UX of your app or site first, then build the front end, then get it found with SEO and audits, then make the marketing materials around it. One person from the first screen to the launch.</p>
        <div className="btn-row case-cta-row">
          <a className="hero2-btn hero2-btn-primary" href="/book/">Start a project<CallIcon /></a>
        </div>
      </header>
      <ol className="sv-steps" aria-label="How the work runs">
        {SERVICES.map((g, gi) => (
          <li key={g.id}>
            <a className="sv-step" href={`#${g.id}`}>
              <span className="sv-step-n">{String(gi + 1).padStart(2, "0")}</span>
              <span className="sv-step-t">{g.title}</span>
              <span className="sv-step-p">{g.blurb}</span>
              <span className="sv-step-c">{g.items.length} services<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 5v14M6 13l6 6 6-6" /></svg></span>
            </a>
          </li>
        ))}
      </ol>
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
            <span className="sv-n" aria-hidden="true">{String(gi + 1).padStart(2, "0")}</span>
            <h2 id={`svc-${g.id}`}>{g.title}</h2>
            <p>{g.blurb}</p>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {GLASS[g.id] ? <img className="svc-glass" src={`/media/${GLASS[g.id][0]}.webp?v=1`} width={GLASS[g.id][1]} height={GLASS[g.id][2]} alt="" loading="lazy" decoding="async" /> : null}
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
