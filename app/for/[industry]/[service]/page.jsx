import CopyEmailInline from "../../../../components/HirePanelCopy";
import Link from "next/link";
import { notFound } from "next/navigation";
import Crumbs from "../../../../components/Crumbs";
import CallIcon from "../../../../components/CallIcon";
import JsonLd from "../../../../components/JsonLd";
import Faq from "../../../../components/Faq";
import SkyPhoto from "../../../../components/SkyPhoto";
import { SERVICES, svcHref } from "../../../../lib/services";
import { DETAILS, PROCESS } from "../../../../lib/service-details";
import { GET_ICONS, SVC_FAQ } from "../../../../lib/service-pages";
import { INDUSTRIES, industry } from "../../../../lib/industries";
import { COMBOS, SERVICE_SHORT } from "../../../../lib/combos";
import { workFor } from "../../../../lib/work";
import { SITE } from "../../../../lib/site";
import { share, PERSON_ID } from "../../../../lib/seo";

// One page per service an industry lists (29 Nov 2026), on the industry page layout. The words that differ per pair
// live in lib/combos.js; a pair without an entry there has no page.
const ITEMS = SERVICES.flatMap((g) => g.items);
const STEP_ICONS = ["M4 5h16v11H9l-5 4z", "M0 0ZM5.625 1.5c-1.036 0-1.875.84-1.875 1.875v17.25c0 1.035.84 1.875 1.875 1.875h12.75c1.035 0 1.875-.84 1.875-1.875V12.75A3.75 3.75 0 0 0 16.5 9h-1.875a1.875 1.875 0 0 1-1.875-1.875V5.25A3.75 3.75 0 0 0 9 1.5H5.625ZM7.5 15a.75.75 0 0 1 .75-.75h7.5a.75.75 0 0 1 0 1.5h-7.5A.75.75 0 0 1 7.5 15Zm.75 2.25a.75.75 0 0 0 0 1.5H12a.75.75 0 0 0 0-1.5H8.25ZM12.971 1.816A5.23 5.23 0 0 1 14.25 5.25v1.875c0 .207.168.375.375.375H16.5a5.23 5.23 0 0 1 3.434 1.279 9.768 9.768 0 0 0-6.963-6.963Z", "M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z", "M0 0ZM12 2.25a.75.75 0 0 1 .75.75v11.69l3.22-3.22a.75.75 0 1 1 1.06 1.06l-4.5 4.5a.75.75 0 0 1-1.06 0l-4.5-4.5a.75.75 0 1 1 1.06-1.06l3.22 3.22V3a.75.75 0 0 1 .75-.75Zm-9 13.5a.75.75 0 0 1 .75.75v2.25a1.5 1.5 0 0 0 1.5 1.5h13.5a1.5 1.5 0 0 0 1.5-1.5V16.5a.75.75 0 0 1 1.5 0v2.25a3 3 0 0 1-3 3H5.25a3 3 0 0 1-3-3V16.5a.75.75 0 0 1 .75-.75Z"];
const CHECK = "M5 12.5l4.5 4.5L19 7.5";
const Ico = ({ d, cls = "tg-ico" }) => <i className={cls} aria-hidden="true"><svg viewBox="0 0 24 24"><path d={d} /></svg></i>;
const pairs = () => INDUSTRIES.flatMap((x) => x.help.filter((s) => COMBOS[`${x.id}/${s}`]).map((s) => ({ industry: x.id, service: s })));
const lower = (t) => t.charAt(0).toLowerCase() + t.slice(1);

export const dynamicParams = false;
export function generateStaticParams() {
  return pairs();
}
export async function generateMetadata({ params }) {
  const { industry: id, service: sid } = await params;
  const x = industry(id), c = COMBOS[`${id}/${sid}`];
  if (!x || !c) return {};
  const title = `${SERVICE_SHORT[sid]} ${x.tail}`;
  const description = c.lede.length > 158 ? `${c.lede.slice(0, c.lede.lastIndexOf(" ", 155))}.`.replace(/[,;:]\.$/, ".") : c.lede;
  const url = `/for/${id}/${sid}/`;
  return { title, description, alternates: { canonical: url }, ...share({ title: `${title} | Sam Vllaco`, description, url }) };
}

export default async function ComboPage({ params }) {
  const { industry: id, service: sid } = await params;
  const x = industry(id), c = COMBOS[`${id}/${sid}`], svc = ITEMS.find((it) => it.id === sid), det = DETAILS[sid];
  if (!x || !c || !svc) notFound();
  const name = SERVICE_SHORT[sid];
  const work = workFor(x.work);
  const hero = work[0];
  const url = `/for/${id}/${sid}/`;
  const schema = { "@context": "https://schema.org", "@type": "Service", name: `${name} ${x.tail}`, description: c.lede, serviceType: svc.name, audience: { "@type": "Audience", audienceType: x.name }, provider: { "@id": PERSON_ID }, url: `${SITE.url}${url}` };
  const same = x.help.filter((s) => s !== sid && COMBOS[`${id}/${s}`]);
  const others = INDUSTRIES.filter((o) => o.id !== id && COMBOS[`${o.id}/${sid}`]);

  return (
    <div className="wrap page svc sv">
      <Crumbs items={[{ name: x.name, href: `/for/${id}/` }, { name, href: url }]} />
      <JsonLd data={schema} />

      <header className="sv-hero">
        <div className="sv-hero-copy">
          <p className="case-eyebrow">{x.eyebrow}</p>
          <h1>{name} <span className="t2">{x.tail}</span></h1>
          <p className="sv-lede">{c.lede}</p>
          <p className="fa-small"><a href="#cb-what-h">See how I approach {lower(c.points[0][0])}</a></p>
          <div className="sv-cta">
            <a className="hero2-btn hero2-btn-primary" href="/book/">Start a project<CallIcon /></a>
            {hero ? <Link prefetch={false} className="hero2-btn hero2-btn-light" href={`/work/${hero.slug}/`}>See the featured case</Link> : null}
          </div>
        </div>
        {hero ? (
          <Link prefetch={false} className="sv-hero-art" href={`/work/${hero.slug}/`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={hero.small} width="800" height="600" alt={hero.alt || `${hero.title} screens designed by Sam Vllaco`} loading="eager" fetchPriority="high" />
            <span className="sv-art-tag"><b>{hero.title}</b><span>Case study</span></span>
          </Link>
        ) : null}
      </header>

      <section className="sv-sec" aria-labelledby="cb-what-h">
        <h2 id="cb-what-h">What it means <span className="t2">{x.tail}</span></h2>
        <ul className="sv-get cb-3">
          {c.points.map(([b, t], i) => (
            <li key={b}><Ico d={GET_ICONS[i % GET_ICONS.length]} cls="tg-ico sv-ico" /><span className="sv-n">{String(i + 1).padStart(2, "0")}</span><b>{b}</b><p>{t}</p></li>
          ))}
        </ul>
      </section>

      {det ? (
        <section className="sv-sec" aria-labelledby="cb-get-h">
          <h2 id="cb-get-h">What <span className="t2">you get</span></h2>
          <ul className="ax-checks">
            {det.get.map((t) => <li key={t}><Ico d={CHECK} cls="tg-ico sv-ico" /><b>{t}</b></li>)}
          </ul>
          <p className="ax-also sv-for">The full service: <Link prefetch={false} href={svcHref(sid)}>{svc.name}</Link>. Everything I do <Link prefetch={false} href={`/for/${id}/`}>{x.tail}</Link>.</p>
        </section>
      ) : null}

      <section className="sv-sec" aria-labelledby="sv-how-h">
        <h2 id="sv-how-h">How it <span className="t2">works</span></h2>
        <ol className="sv-how">
          {PROCESS.map((st, i) => <li key={st.t}><Ico d={STEP_ICONS[i]} cls="tg-ico sv-ico" /><span className="sv-n">Step {i + 1}</span><b>{st.t}</b><p>{st.d}</p></li>)}
        </ol>
      </section>

      {work.length ? (
        <section className="sv-sec" id="sv-work" aria-labelledby="sv-work-h">
          <h2 id="sv-work-h">Work <span className="t2">like this</span></h2>
          <ul className="sv-work">
            {work.map((w) => (
              <li key={w.slug}>
                <Link prefetch={false} href={`/work/${w.slug}/`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={w.small} width="800" height="600" alt="" loading="lazy" />
                  <b>{w.title}</b><span>{w.sub}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <div className="sv-sec sv-faqwrap">
        <Faq items={[c.faq, ...x.faq, ...SVC_FAQ]} a="Questions" b="before you book" bg="#0e0e10">
          <SkyPhoto className="faq-photo" />
          <p className="faq-go"><a className="hero2-btn hero2-btn-primary" href="/book/">Start a project<CallIcon /></a></p>
          <div className="faq-mail"><CopyEmailInline icon /></div>
        </Faq>
      </div>

      <section className="sv-sec sv-end" aria-labelledby="sv-end-h">
        <h2 id="sv-end-h">Tell me what <span className="t2">you&rsquo;re building</span></h2>
        <p>15 minutes, just you and me. You leave with a scope, a timeline and a fixed price.</p>
        <div className="sv-cta sv-cta-c"><a className="hero2-btn hero2-btn-primary" href="/book/">Start a project<CallIcon /></a></div>
      </section>

      {same.length ? (
        <nav className="sv-sec sv-more" aria-label={`More ${x.tail}`}>
          <p className="mx-k">More {x.tail}</p>
          <ul>{same.map((s) => <li key={s}><Link prefetch={false} href={`/for/${id}/${s}/`}>{SERVICE_SHORT[s]}</Link></li>)}</ul>
        </nav>
      ) : null}
      {others.length ? (
        <nav className="sv-sec sv-more" aria-label={`${name} in other industries`}>
          <p className="mx-k">{name} for</p>
          <ul>{others.map((o) => <li key={o.id}><Link prefetch={false} href={`/for/${o.id}/${sid}/`}>{o.name}</Link></li>)}</ul>
        </nav>
      ) : null}
    </div>
  );
}
