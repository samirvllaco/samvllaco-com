import DsPlay from "../../../components/DsPlay";
import CopyEmailInline from "../../../components/HirePanelCopy";
import Link from "next/link";
import { notFound } from "next/navigation";
import Crumbs from "../../../components/Crumbs";
import CallIcon from "../../../components/CallIcon";
import JsonLd from "../../../components/JsonLd";
import Faq from "../../../components/Faq";
import SkyPhoto from "../../../components/SkyPhoto";
import { SERVICES, GROUP_PAGES, groupOf, svcHref } from "../../../lib/services";
import ServiceGroup from "../../../components/ServiceGroup";
import IntentKeep from "../../../components/IntentKeep";
import { DETAILS, PROCESS } from "../../../lib/service-details";
import { PAGES, GET_ICONS, PAIN_ICONS, SVC_FAQ, SEO } from "../../../lib/service-pages";
import { WORK, workFor } from "../../../lib/work";
import RatingStars from "../../../components/RatingStars";
import { reviewForService } from "../../../lib/testimonials";
import { SITE } from "../../../lib/site";
import { POSTS } from "../../../lib/articles";
import { GUIDES } from "../../../lib/service-guides";
import { share, PERSON_ID } from "../../../lib/seo";
import { INDUSTRIES } from "../../../lib/industries";
import { Booking, Scope, Figma, Handover } from "../../../components/HowMocks";
import PhoneApps from "../../../components/PhoneApps";

// How it works, one small product screen per step (owner, 30 Nov 2026; DESIGN.md › Surfaces), in PROCESS order.
const HOW_SHOTS = [Booking, Scope, Figma, Handover];

const ALL = SERVICES.flatMap((g) => g.items.map((it) => ({ ...it, group: g }))).filter((it) => !groupOf(it.id));
const STEP_ICONS = ["M4 5h16v11H9l-5 4z", "M0 0ZM5.625 1.5c-1.036 0-1.875.84-1.875 1.875v17.25c0 1.035.84 1.875 1.875 1.875h12.75c1.035 0 1.875-.84 1.875-1.875V12.75A3.75 3.75 0 0 0 16.5 9h-1.875a1.875 1.875 0 0 1-1.875-1.875V5.25A3.75 3.75 0 0 0 9 1.5H5.625ZM7.5 15a.75.75 0 0 1 .75-.75h7.5a.75.75 0 0 1 0 1.5h-7.5A.75.75 0 0 1 7.5 15Zm.75 2.25a.75.75 0 0 0 0 1.5H12a.75.75 0 0 0 0-1.5H8.25ZM12.971 1.816A5.23 5.23 0 0 1 14.25 5.25v1.875c0 .207.168.375.375.375H16.5a5.23 5.23 0 0 1 3.434 1.279 9.768 9.768 0 0 0-6.963-6.963Z", "M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z", "M0 0ZM12 2.25a.75.75 0 0 1 .75.75v11.69l3.22-3.22a.75.75 0 1 1 1.06 1.06l-4.5 4.5a.75.75 0 0 1-1.06 0l-4.5-4.5a.75.75 0 1 1 1.06-1.06l3.22 3.22V3a.75.75 0 0 1 .75-.75Zm-9 13.5a.75.75 0 0 1 .75.75v2.25a1.5 1.5 0 0 0 1.5 1.5h13.5a1.5 1.5 0 0 0 1.5-1.5V16.5a.75.75 0 0 1 1.5 0v2.25a3 3 0 0 1-3 3H5.25a3 3 0 0 1-3-3V16.5a.75.75 0 0 1 .75-.75Z"];

export function generateStaticParams() {
  return [...ALL.map((s) => ({ id: s.id })), ...Object.keys(GROUP_PAGES).map((id) => ({ id }))];
}
export const dynamicParams = false;

export async function generateMetadata({ params }) {
  const { id } = await params;
  const grp = GROUP_PAGES[id];
  if (grp) {
    const description = grp.description;
    return {
      title: grp.title,
      description,
      alternates: { canonical: `/services/${id}/` },
      ...share({ title: `${grp.name} ${grp.tail} | Sam Vllaco`, description, url: `/services/${id}/` }),
    };
  }
  const s = ALL.find((x) => x.id === id);
  if (!s) return {};
  const p = PAGES[id];
  const title = `${s.name} ${p ? p.tail : "for SaaS and AI teams"}`;
  const seo = SEO[id];
  const description = seo ? seo.desc : `${s.text} By Sam Vllaco, product designer for SaaS and AI products. Fixed price after a 15-minute call.`;
  return {
    title: seo ? seo.title : `${s.name} for SaaS and AI teams`,
    description,
    alternates: { canonical: `/services/${id}/` },
    ...share({ title: `${title} | Sam Vllaco`, description, url: `/services/${id}/` }),
  };
}

const Ico = ({ d, cls = "tg-ico" }) => <i className={cls} aria-hidden="true"><svg viewBox="0 0 24 24"><path d={d} /></svg></i>;

export default async function ServicePage({ params }) {
  const { id } = await params;
  if (GROUP_PAGES[id]) return <ServiceGroup id={id} />;
  const s = ALL.find((x) => x.id === id);
  if (!s) notFound();
  const d = DETAILS[id] || { for: "", get: [] };
  const p = PAGES[id] || { tail: "for SaaS and AI teams", pains: [], work: [] };
  const work = workFor(p.work);
  const hero = work[0];
  const quote = reviewForService(id);
  // A click on "Discuss your project" here starts the booking notes with this service, the same way a "What do you
  // need to solve?" card does (lib/intent.js). The calendar stays the default tab (review round 10, 19 Dec 2026).
  const intent = { "ux-audit": "audit", "saas-product-design": "sprint", "design-systems": "system" }[id];
  const related = [...ALL.filter((x) => x.id !== id).map((x) => ({ id: x.id, name: x.name, href: svcHref(x.id) })), ...Object.entries(GROUP_PAGES).map(([k, v]) => ({ id: k, name: v.name, href: `/services/${k}/` }))];
  const guides = (GUIDES[id] || []).filter((slug) => POSTS[slug]).map((slug) => ({ slug, name: POSTS[slug].metaTitle || POSTS[slug].title }));
  const first = s.name.split(" ")[0];
  const lower = /[A-Z].*[A-Z]/.test(first) ? s.name : s.name.charAt(0).toLowerCase() + s.name.slice(1);

  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "Service", name: s.name, description: `${s.text} ${d.for}`.trim(), serviceType: s.name, ...(SEO[id] ? { alternateName: SEO[id].alt } : {}), category: s.group.title, provider: { "@id": PERSON_ID }, areaServed: ["United States", "Europe", "Canada", "Australia", "United Arab Emirates"], url: `${SITE.url}/services/${id}/` },
    ],
  };

  return (
    <div className="wrap page svc sv">
      <Crumbs items={[{ name: "Services", href: "/services/" }, { name: s.name, href: `/services/${id}/` }]} />
      <JsonLd data={schema} />

      <header className="sv-hero">
        <div className="sv-hero-copy">
          <p className="case-eyebrow">{s.group.title}</p>
          <h1>{s.name} <span className="t2">{p.tail}</span></h1>
          <p className="sv-lede">{d.for ? `Made for ${d.for.charAt(0).toLowerCase()}${d.for.slice(1)}` : s.text}</p>
          <div className="sv-cta">
            <a className="hero2-btn hero2-btn-primary" href="/book/" data-intent={intent}>Discuss your project<CallIcon /></a>
            {work.length ? <a className="hero2-btn hero2-btn-light" href="#sv-work">See the work</a> : <a className="hero2-btn hero2-btn-light" href="#sv-start">See ways to start</a>}
          </div>
          <ul className="sv-proof">
            <li><b>10</b> years</li>
            <li><b>573</b> clients</li>
            <li><b>10,000+</b> screens</li>
          </ul>
        </div>
        {hero ? (
          <Link prefetch={false} className="sv-hero-art" href={`/work/${hero.slug}/`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={hero.small} width="800" height="600" alt={hero.alt || `${hero.title} screens designed by Sam Vllaco`} loading="eager" fetchPriority="high" />
            <span className="sv-art-tag"><b>{hero.title}</b><span>Case study</span></span>
          </Link>
        ) : null}
      </header>

      {p.pains.length ? (
        <section className="sv-sec" aria-labelledby="sv-pain-h">
          <h2 id="sv-pain-h">Sound <span className="t2">familiar?</span></h2>
          <ul className="sv-pains">
            {p.pains.map((t, i) => <li key={t}><Ico d={PAIN_ICONS[i % PAIN_ICONS.length]} cls="tg-ico sv-ico" /><b>{t}</b></li>)}
          </ul>
          <p className="sv-story">That's normal. It usually isn't the product, it's how it's shown. <em className="scr">That part I can fix.</em></p>
        </section>
      ) : null}

      {/* The written answer to the query this page is for (owner, 18 Dec 2026: "use more content on sections ... full
          keywords"). Before this, a service page carried almost no prose: /services/ux-audit/ had no paragraph over
          25 words at all, so Google and the answer engines had nothing to read on a page meant to sell the service.
          Copy lives in lib/service-pages.js next to the rest of the page's words. One main keyword per page (seo.md). */}
      {p.prose ? (
        <section className="sv-sec sv-prose" aria-labelledby="sv-prose-h">
          <h2 id="sv-prose-h">{p.prose.title}</h2>
          {p.prose.paras.map((t) => <p key={t.slice(0, 40)}>{t}</p>)}
        </section>
      ) : null}

      {d.get.length ? (
        <section className="sv-sec" aria-labelledby="sv-get-h">
          <h2 id="sv-get-h">What <span className="t2">you get</span></h2>
          <ul className="sv-get">
            {d.get.map((g, i) => <li key={g}><Ico d={GET_ICONS[i % GET_ICONS.length]} cls="tg-ico sv-ico" /><span className="sv-n">{String(i + 1).padStart(2, "0")}</span><b>{g}</b></li>)}
          </ul>
        </section>
      ) : null}

      {id === "design-systems" ? (
        <section className="sv-sec" aria-label="Works with your design system">
          <DsPlay />
        </section>
      ) : null}

      <section className="sv-sec" aria-labelledby="sv-how-h">
        <h2 id="sv-how-h">How it <span className="t2">works</span></h2>
        <ol className="sv-how">
          {PROCESS.map((st, i) => { const Shot = HOW_SHOTS[i]; return <li key={st.t}><span className="sv-how-shot">{Shot ? <Shot /> : <Ico d={STEP_ICONS[i]} cls="tg-ico sv-ico" />}</span><span className="sv-n">Step {i + 1}</span><b>{st.t}</b><p>{st.d}</p></li>; })}
        </ol>
      </section>

      {work.length ? (
        <section className="sv-sec" id="sv-work" aria-labelledby="sv-work-h">
          <h2 id="sv-work-h">Work <span className="t2">like this</span></h2>
          {/* The work as the same swipe cards as /work/ (owner, 30 Nov 2026: "tied and productized"; DESIGN.md › Surfaces). */}
          {work.some((w) => w.platform !== "mobile") ? <PhoneApps items={work.filter((w) => w.platform !== "mobile")} desk /> : null}
          {work.some((w) => w.platform === "mobile") ? <PhoneApps items={work.filter((w) => w.platform === "mobile")} /> : null}
        </section>
      ) : null}

      {/* Ways to start, so each service page works on its own as a landing page (owner, 27 Nov 2026, after
          grafit.agency/solutions/ads): the two ways in, then the free audit for people not ready to talk. Both cards
          carried a price until 19 Dec 2026, when every service price came off the site; they now say how the work is
          agreed instead of what it costs. */}
      <section className="sv-sec ax-get" id="sv-start" aria-labelledby="sv-start-h">
        <h2 id="sv-start-h">Ways <span className="t2">to start</span></h2>
        <ul className="pr-plans pr-two">
          {[
            { k: "Free UX audit", offer: "audit", price: "Free", per: "no commitment", lead: "I go through your product myself and record what I would fix.", cta: "Get a free UX audit", items: ["A Loom walking through your real screens, not a template", "The problems ranked, worst first", "What I would change and why", "No call needed to get it"] },
            { k: "Full project", offer: "project", price: "One fixed price", per: "agreed in writing", hot: true, lead: "Scoped with you on a 15-minute call.", cta: "Discuss your project", items: ["A scope, a timeline and the price in writing before any work starts", "Every screen and state the project needs", "Figma files and a build-ready handoff", "I work with your developer or AI builder"] },
          ].map((o) => (
            <li key={o.k} className={`pr-plan${o.hot ? " is-hot" : ""}`}>
              <p className="pr-k">{o.k}</p>
              <p className="pr-price">{o.price}<span>{o.per}</span></p>
              <p className="pr-lead">{o.lead}</p>
              <ul className="pr-items">{o.items.map((t) => <li key={t}>{t}</li>)}</ul>
              <a className={`hero2-btn ${o.hot ? "hero2-btn-primary" : "hero2-btn-light"}`} href={o.offer === "audit" ? "/free-audit/" : `/book/?offer=${o.offer}`}>{o.cta}<CallIcon /></a>
            </li>
          ))}
        </ul>
        <p className="ax-banner">Want to see the work first? <Link prefetch={false} href="/work/">Case studies</Link></p>
        {INDUSTRIES.some((x) => x.help.includes(id)) ? (
          <p className="ax-also sv-for">Who I do this for: {INDUSTRIES.filter((x) => x.help.includes(id)).map((x, i) => <span key={x.id}>{i ? ", " : ""}<Link prefetch={false} href={`/for/${x.id}/`}>{x.name}</Link></span>)}</p>
        ) : null}
      </section>

      {quote ? (
        <section className="sv-sec sv-quote" aria-label="Client review">
          {quote.rating ? <RatingStars className="sv-stars" rating={quote.rating} /> : null}
          <blockquote>“{quote.quote}”</blockquote>
          <p className="sv-quote-by">{quote.project}, client review · {quote.when}</p>
        </section>
      ) : null}

      <div className="sv-sec sv-faqwrap">
        <Faq items={[...((SEO[id] || {}).faq || []), ...SVC_FAQ]} a="Questions" b="before you book" bg="#0e0e10">
          <SkyPhoto className="faq-photo" />
          <p className="faq-go"><a className="hero2-btn hero2-btn-primary" href="/book/" data-intent={intent}>Discuss your project<CallIcon /></a></p>
          <div className="faq-mail"><CopyEmailInline icon /></div>
        </Faq>
      </div>

      <section className="sv-sec sv-end" aria-labelledby="sv-end-h">
        <h2 id="sv-end-h">Tell me about your <span className="t2">{lower} project</span></h2>
        <p>15 minutes, just you and me. You leave with a scope, a timeline and a fixed price.</p>
        <div className="sv-cta sv-cta-c"><a className="hero2-btn hero2-btn-primary" href="/book/" data-intent={intent}>Discuss your project<CallIcon /></a></div>{intent ? <IntentKeep /> : null}
      </section>

      {guides.length ? (
        <nav className="sv-sec sv-more" aria-label="Guides">
          <p className="mx-k">Guides</p>
          <ul>{guides.map((g) => <li key={g.slug}><Link prefetch={false} href={`/writing/${g.slug}/`}>{g.name}</Link></li>)}</ul>
        </nav>
      ) : null}

      {related.length ? (
        <nav className="sv-sec sv-more" aria-label="More services">
          <p className="mx-k">More services</p>
          <ul>{related.map((r) => <li key={r.id}><Link prefetch={false} href={r.href}>{r.name}</Link></li>)}</ul>
        </nav>
      ) : null}
    </div>
  );
}
