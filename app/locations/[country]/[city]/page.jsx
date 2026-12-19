import { Fragment } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import Crumbs from "../../../../components/Crumbs";
import JsonLd from "../../../../components/JsonLd";
import CallIcon from "../../../../components/CallIcon";
import { CITY_GUIDES, cityGuide, market } from "../../../../lib/markets";
import { WORK } from "../../../../lib/work";
import { svcHref } from "../../../../lib/services";
import { SITE } from "../../../../lib/site";
import { share, PERSON_ID } from "../../../../lib/seo";

export const dynamicParams = false;
export function generateStaticParams(){return CITY_GUIDES.map(c=>({country:c.country,city:c.id}));}
export async function generateMetadata({params}){
  const {country,city}=await params;const c=cityGuide(country,city);if(!c)return {};
  const url=`/locations/${country}/${city}/`;
  return {title:c.title,description:c.description,alternates:{canonical:url},...share({title:c.title,description:c.description,url})};
}
// Other city guides at the end (12 Dec 2026, from the 9 Dec internal links plan): city pages had one link in, from their country.
export default async function CityPage({params}){
  const {country,city}=await params;const c=cityGuide(country,city),m=market(country);if(!c||!m)notFound();
  const url=`/locations/${country}/${city}/`,w=WORK.find(w=>w.slug===c.work);
  return <div className="wrap page svc sv">
    <Crumbs items={[{name:"Locations",href:"/locations/"},{name:m.name,href:`/locations/${country}/`},{name:c.name,href:url}]} />
    <JsonLd data={{"@context":"https://schema.org","@type":"Service",name:c.title,description:c.description,serviceType:"Remote UI/UX design",provider:{"@id":PERSON_ID},areaServed:{"@type":"City",name:c.name,containedInPlace:{"@type":"Country",name:m.name}},url:SITE.url+url}} />
    <header className="case-head ph-std"><p className="case-eyebrow">Independent designer · Working remotely</p><h1>{c.title}</h1><p className="lede">{c.intro}</p><div className="btn-row"><Link href="/book/" prefetch={false} className="hero2-btn hero2-btn-primary">Discuss your project<CallIcon /></Link><Link href="/work/" prefetch={false} className="hero2-btn hero2-btn-light">Explore case studies</Link></div></header>
    <section className="sv-sec market-copy" aria-labelledby="city-problem"><h2 id="city-problem">{c.heading}</h2><p>{c.problem}</p><h3>What I would deliver</h3><p>{c.deliverable}</p><p><Link href={svcHref(c.service)} prefetch={false}>Explore the design service</Link></p></section>
    {w?<section className="sv-sec" aria-labelledby="city-work"><h2 id="city-work">A relevant project</h2><p>This example shows the kind of problem I can help solve, not a claim that the project was based in {c.name}.</p><ul className="sv-work"><li><Link href={`/work/${w.slug}/`} prefetch={false}><img src={w.small} width={w.smallW||800} height={Math.round((w.smallW||800)*w.h/w.w)} alt={w.alt} loading="lazy" decoding="async"/><b>{w.title}</b><span>{w.sub}</span></Link></li></ul></section>:null}
    <section className="sv-sec market-copy" aria-labelledby="city-remote"><h2 id="city-remote">Working together from {c.name}</h2><p>{c.schedule}</p><p>I'm an independent remote designer, not a local office. We agree on scope, deliverables and review times before work begins.</p><p><Link href={`/locations/${country}/`} prefetch={false}>Read the {m.name} collaboration guide</Link> · <Link href="/services/" prefetch={false}>Ways to work together</Link></p></section>
    <section className="sv-sec sv-end" aria-labelledby="city-next"><h2 id="city-next">Let's make the next release easier to use.</h2><p>Tell me about the product, the team and where you need help.</p><div className="sv-cta sv-cta-c"><Link href="/book/" prefetch={false} className="hero2-btn hero2-btn-primary">Book an intro call<CallIcon /></Link></div><p>More city guides: {CITY_GUIDES.filter(x=>x!==c).map((x,i)=><Fragment key={`${x.country}-${x.id}`}>{i?", ":""}<Link href={`/locations/${x.country}/${x.id}/`} prefetch={false}>{x.name}</Link></Fragment>)}. <Link href={`/locations/${country}/`} prefetch={false}>Working with {m.name === "United States" ? "the US" : m.name}</Link> · <Link href="/locations/" prefetch={false}>All locations</Link></p></section>
  </div>;
}
