import Link from "next/link";
import Crumbs from "../../components/Crumbs";
import CallIcon from "../../components/CallIcon";
import { GROUP_PAGES, PUBLIC_SERVICES as SERVICES, SERVICE_PATHS, SERVICES as SERVICE_CATALOG, svcHref } from "../../lib/services";
import { EMAIL } from "../../lib/site";
import { WORK } from "../../lib/work";
import WorkCarousel from "../../components/WorkCarousel";
import Solutions from "../../components/Solutions";

export const metadata = {
  title: { absolute: "UI/UX Design and Development Services" },
  description:
    "UI/UX design and development for apps, SaaS and websites, from research and design systems to responsive code.",
  alternates: { canonical: "/services/" },
};

// One glass object per group (owner, 4 Dec 2026), made from Sam's glass ring image: panes for design, a slab for
// development, a lens for SEO and audits, cards for marketing. Clear backgrounds, so they sit on dark and white bands.
const GLASS = { design: "glass-panes", development: "glass-slab", seo: "glass-lens", marketing: "glass-cards" };

// Deliverables describe the existing services, not new pricing or guaranteed results.
const OFFER = {
  design: { fit: "You have an idea, or a product that needs to work better.", outcome: "Clear flows, finished UI and organized Figma files." },
  development: { fit: "You have a design and want to turn it into a working product.", outcome: "Responsive implementation, reusable components and a handover." },
};
const DELIVERABLES = {
  "saas-product-design": "User flows, UI screens and a clickable prototype",
  "mobile-app-design": "Native app flows, screens and interaction states",
  "website-design": "Responsive page designs and reusable sections",
  "ux-audit": "Prioritized findings and proposed screen improvements",
  "design-systems": "Design tokens, reusable components and usage guidelines",
  "website-development": "A responsive site built from the approved design",
  "web-app-frontend": "Working React screens, components and interface states",
  "mvp-build": "A scoped front-end MVP with agreed integrations",
};

const coreRoutes = new Set(SERVICES.flatMap((group) => group.items.map((item) => svcHref(item.id).split("#")[0])));
const serviceNames = Object.fromEntries(SERVICE_CATALOG.flatMap((group) => group.items.map((item) => [item.id, item.name])));
const specialistRoutes = SERVICE_PATHS.filter((href) => !coreRoutes.has(href)).map((href) => {
  const id = href.split("/")[2];
  return { href, name: GROUP_PAGES[id]?.name ?? serviceNames[id] };
});

export default function Services() {
  return (
    <div className="wrap page svc">
      <Crumbs items={[{ name: "Services", href: "/services/" }]} />
      {/* The order of the work (owner, 4 Dec 2026: "use your design but better ux and keywords ui ux", after the
          before/after artifact; Koto, Büro, Vucko, metic and basement.studio on Mobbin): UI/UX design, then development,
          then SEO and audits, then marketing materials, as four numbered steps that jump to their group. */}
      <header className="case-head ph-std">
        <p className="case-eyebrow">UI/UX design services</p>
        <h1>Product UI/UX design. <span className="t2">Development when you need it.</span></h1>
        <p className="lede">Redesign an existing product, design a new app or website, or bring finished designs into production. Work directly with me, with a clear scope and fixed quote before work begins.</p>
        <div className="btn-row case-cta-row">
          <a className="hero2-btn hero2-btn-primary" href="/book/">Discuss your project<CallIcon /></a>
          <Link prefetch={false} className="hero2-btn hero2-btn-light" href="/free-audit/">Get a free UX review</Link>
        </div>
        <p className="fa-small"><Link prefetch={false} href="#service-directory">Browse all services</Link> · <Link prefetch={false} href="/#reviews">Read client reviews</Link> · <Link prefetch={false} href="/pricing/">Explore design membership</Link> · <Link prefetch={false} href="/locations/">International collaboration</Link></p>
      </header>
      {/* The category cards below already use the glass panes and slab, so these two take tool pictures (a picture is never shown twice on one page, owner 6 Dec 2026). */}
      <Solutions art={{ "saas-product-design": "/tools/thumb/contrast-checker-spectral.svg?v=1", "website-development": "/tools/thumb/slop-score-spectral.svg?v=1" }} />
      <ol className="sv-steps" aria-label="How the work runs">
        {SERVICES.map((g, gi) => (
          <li key={g.id}>
            <a className="sv-step" href={`#${g.id}`}>
              <span className="sv-step-n">{String(gi + 1).padStart(2, "0")}</span>
              <span className="sv-step-t">{g.title}</span>
              <span className="sv-step-p">{OFFER[g.id]?.fit || g.blurb}</span>
              {OFFER[g.id] ? <span className="sv-step-outcome"><b>What you get</b>{OFFER[g.id].outcome}</span> : null}
              <span className="sv-step-c">{g.items.length} services<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 5v14M6 13l6 6 6-6" /></svg></span>
            </a>
          </li>
        ))}
      </ol>
      {/* The work right under the promise (owner, Loom 1 Dec 2026: "we should have more of the work here, only work, work,
          work"): the same carousel as the home page, every project, then the service groups. */}
      <section id="work" className="stack work svc-work" aria-labelledby="svc-work-h">
        <h2 id="svc-work-h">Selected <span className="t2">work</span></h2>
        <p className="work-lede">See how I approach real product problems, from the first screen to the finished interface.</p>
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
            {GLASS[g.id] ? <img className="svc-glass" src={`/media/${GLASS[g.id]}-spectral.svg?v=1`} width="800" height="500" alt="" loading="lazy" decoding="async" /> : null}
          </div>
          <ul className="svc-list">
            {g.items.map((it) => (
              <li id={it.id} key={it.id}>
                <Link prefetch={false} href={svcHref(it.id)} className="svc-card">
                  <h3>{it.name}<span className="svc-arr" aria-hidden="true">→</span></h3>
                  <p>{it.text}</p>
                  {DELIVERABLES[it.id] ? <p className="svc-deliver"><span>What you get</span>{DELIVERABLES[it.id]}</p> : null}
                  {it.ex ? <p className="svc-ex"><span>Example scope</span>{it.ex}</p> : null}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <section className="sv-sec svc-directory" id="service-directory" aria-labelledby="svc-directory-h">
        <h2 id="svc-directory-h">Browse all <span className="t2">services</span></h2>
        <p>Start with a core service or explore a specialist option for your project.</p>
        <ul className="case-services">
          {SERVICES.flatMap((group) => group.items).map((item) => <li key={item.id}><Link prefetch={false} href={svcHref(item.id)}>{item.name}</Link></li>)}
          {specialistRoutes.map((item) => <li key={item.href}><Link prefetch={false} href={item.href}>{item.name}</Link></li>)}
        </ul>
      </section>
      <section className="svc-start" aria-labelledby="svc-start-h">
        <div>
          <h2 id="svc-start-h">Not sure what to start with?</h2>
          <p>Show me where your product feels stuck. I can point to the first problem to solve before you commit to a full project.</p>
        </div>
        <div className="btn-row">
          <Link prefetch={false} className="hero2-btn hero2-btn-primary" href="/free-audit/">Get a free UX review</Link>
          <Link prefetch={false} className="hero2-btn hero2-btn-light" href="/book/">Discuss your project</Link>
        </div>
      </section>
    </div>
  );
}
