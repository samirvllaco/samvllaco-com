import { Fragment } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import Crumbs from "../../../components/Crumbs";
import CallIcon from "../../../components/CallIcon";
import JsonLd from "../../../components/JsonLd";
import { MARKETS, CITY_GUIDES, market } from "../../../lib/markets";
import { WORK } from "../../../lib/work";
import { svcHref } from "../../../lib/services";
import { SITE } from "../../../lib/site";
import { share, PERSON_ID } from "../../../lib/seo";

export const dynamicParams = false;
export function generateStaticParams(){return MARKETS.map(m=>({country:m.id}));}
export async function generateMetadata({params}){
  const m=market((await params).country); if(!m)return {};
  const url=`/locations/${m.id}/`;
  return {title:m.title,description:m.desc,alternates:{canonical:url},...share({title:m.title,description:m.desc,url})};
}
const SERVICES = [
  ["SaaS product design","Clarify the flow, design the states and prepare the Figma file for development.","saas-product-design"],
  ["Mobile app design","Make core tasks easier to complete on smaller screens.","mobile-app-design"],
  ["UX review and redesign","Find the points where users struggle and prioritize what to change.","ux-audit"],
  ["Design systems","Give your team reusable components and documented design decisions.","design-systems"],
  ["Website design","Make the value, trust signals and next step clearer.","website-design"],
  ["Frontend development","Turn agreed designs into responsive web interfaces.","web-app-frontend"]
];
// Sibling links at the end (12 Dec 2026, from the 9 Dec internal links plan): every location page had fewer than 3 links in.
export default async function CountryPage({params}){
  const m=market((await params).country); if(!m)notFound();
  const url=`/locations/${m.id}/`;
  const work=m.work.map(id=>WORK.find(w=>w.slug===id)).filter(Boolean);
  const schema={"@context":"https://schema.org","@type":"Service",name:m.title,description:m.desc,serviceType:"Remote product and UI/UX design",provider:{"@id":PERSON_ID},areaServed:{"@type":"Country",name:m.name},url:SITE.url+url};
  return <div className="wrap page svc sv">
    <Crumbs items={[{name:"Locations",href:"/locations/"},{name:m.name,href:url}]} />
    <JsonLd data={schema} />
    <header className="case-head ph-std">
      <p className="case-eyebrow">Independent designer · Remote collaboration</p>
      <h1>{m.title}</h1><p className="lede">{m.intro}</p>
      <div className="btn-row"><Link className="hero2-btn hero2-btn-primary" href="/book/" prefetch={false}>Discuss your project<CallIcon /></Link><a className="hero2-btn hero2-btn-light" href="#market-work">See relevant work</a></div>
    </header>
    <section className="sv-sec" aria-labelledby="market-help"><h2 id="market-help">Where I can help</h2><p>{m.focus}</p><ul className="rs-grid">{SERVICES.map(([name,copy,id])=><li key={id}><Link href={svcHref(id)} prefetch={false}><span><b>{name}</b><em>{copy}</em></span><svg className="rs-go" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg></Link></li>)}</ul></section>
    <section className="sv-sec" aria-labelledby="market-work"><h2 id="market-work">Relevant <span className="t2">design work</span></h2><p>{m.proof}</p><ul className="sv-work">{work.map(w=><li key={w.slug}><Link href={`/work/${w.slug}/`} prefetch={false}><img src={w.small} width={w.smallW || 800} height={Math.round((w.smallW || 800)*w.h/w.w)} alt={w.alt} loading="lazy" decoding="async"/><b>{w.title}</b><span>{w.sub}</span></Link></li>)}</ul></section>
    <section className="sv-sec" aria-labelledby="market-cities"><h2 id="market-cities">Working across {m.name === "United States" ? "the US" : m.name}</h2><p>These are examples of the types of product work we can discuss in different cities. I'm not claiming an office or a client in each location.</p><ul className="market-city-grid">{m.cities.map(c=><li key={c.name}><h3>{c.name}</h3><p>{c.topic}</p><p>{c.advice}</p>{CITY_GUIDES.find(g=>g.country===m.id && g.name===c.name)?<Link prefetch={false} href={`/locations/${m.id}/${CITY_GUIDES.find(g=>g.country===m.id && g.name===c.name).id}/`}>Read the {c.name} guide</Link>:null}</li>)}</ul></section>
    <section className="sv-sec" aria-labelledby="market-process"><h2 id="market-process">How remote collaboration works</h2><div className="market-copy"><h3>Reviews and time zones</h3><p>{m.schedule}</p><h3>Scope and budgeting</h3><p>{m.buying}</p><h3>Files and handover</h3><p>We agree on the next milestone, work in a shared design file, review the decisions and hand over the agreed deliverables. You can ask questions directly rather than waiting for an account manager.</p><p><Link href="/pricing/" prefetch={false}>Compare engagement options</Link> · <Link href="/about/" prefetch={false}>Get to know me</Link></p></div></section>
    <section className="sv-sec sv-end" aria-labelledby="market-next"><h2 id="market-next">Tell me what you're building.</h2><p>Start with a short description of your product and the problem you want to solve.</p><div className="sv-cta sv-cta-c"><Link href="/book/" className="hero2-btn hero2-btn-primary" prefetch={false}>Book a free intro call<CallIcon /></Link></div><p>Also working with teams in {MARKETS.filter(x=>x.id!==m.id).map((x,i,a)=><Fragment key={x.id}>{i?(i===a.length-1?" and ":", "):""}<Link href={`/locations/${x.id}/`} prefetch={false}>{x.name}</Link></Fragment>)}. <Link href="/locations/" prefetch={false}>All locations</Link></p></section>
  </div>;
}
