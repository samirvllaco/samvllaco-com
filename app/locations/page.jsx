import { Fragment } from "react";
import Link from "next/link";
import Crumbs from "../../components/Crumbs";
import CallIcon from "../../components/CallIcon";
import { MARKETS, CITY_GUIDES } from "../../lib/markets";
import { share } from "../../lib/seo";

const title = "Remote UI/UX and product design by country";
const description = "Work directly with Sam Vllaco on your SaaS, app or website. Find design collaboration guidance for the US, Canada, Australia, UK and Europe.";
export const metadata = { title, description, alternates:{canonical:"/locations/"}, ...share({title,description,url:"/locations/"}) };

export default function Locations() {
  return <div className="wrap page svc sv">
    <Crumbs items={[{name:"Locations",href:"/locations/"}]} />
    <header className="case-head ph-std">
      <h1>Work with me, <span className="t2">wherever you are.</span></h1>
      <p className="lede">I'm an independent product designer working remotely with international teams. Find out how we can collaborate across time zones, what I can help with and how to get started.</p>
      <div className="btn-row"><Link className="hero2-btn hero2-btn-primary" href="/book/" prefetch={false}>Discuss your project<CallIcon /></Link></div>
    </header>
    <section className="sv-sec" aria-labelledby="markets-heading">
      <h2 id="markets-heading">Where your team is based</h2>
      <ul className="rs-grid">{MARKETS.map(m=><li key={m.id}><Link href={`/locations/${m.id}/`} prefetch={false}><span><b>{m.name}</b><em>{m.schedule}</em></span><svg className="rs-go" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg></Link></li>)}</ul>
      <p>City guides: {CITY_GUIDES.map((c,i)=><Fragment key={`${c.country}-${c.id}`}>{i?", ":""}<Link href={`/locations/${c.country}/${c.id}/`} prefetch={false}>{c.name}</Link></Fragment>)}.</p>
    </section>
    <section className="sv-sec sv-end" aria-labelledby="remote-heading">
      <h2 id="remote-heading">Not on the list?</h2>
      <p>I work remotely. Tell me where your team is based and what you're building, and we can see whether the timing and scope fit.</p>
      <div className="sv-cta sv-cta-c"><Link className="hero2-btn hero2-btn-light" href="/services/" prefetch={false}>Explore design services</Link></div>
    </section>
  </div>;
}
