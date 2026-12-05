import Link from "next/link";
import DotGlobe, { TimeStrip } from "./DotGlobe";
import CallIcon from "./CallIcon";
import { TESTIMONIALS } from "../lib/testimonials";

function Review({ item, featured = false }) {
  return <figure className={`proof-review${featured ? " proof-featured" : ""}`}>
    <figcaption><span>{featured ? "Featured client feedback" : "Client feedback"}</span><strong>{item.project}</strong><span>{item.when}{item.rating ? ` · Rated ${item.rating}/5` : ""}</span></figcaption>
    <blockquote>“{item.quote}”</blockquote>
    <ul aria-label="Qualities highlighted by the client">{item.tags.map(tag => <li key={tag}>{tag}</li>)}</ul>
  </figure>;
}
export default function Testimonials() {
  const featured = TESTIMONIALS[2];
  const selected = [0, 3, 5, 6].map(i => TESTIMONIALS[i]);
  const remaining = TESTIMONIALS.filter(t => t !== featured && !selected.includes(t));
  return <section className="bx-sec client-proof" id="reviews" aria-labelledby="tm-h" data-bg="#0e0e10">
    <header className="proof-heading">
      <p className="proof-kicker">Client feedback</p>
      <h2 id="tm-h">Good work. <span className="t2">Better partnerships.</span></h2>
      <p>What clients say about working with me, from landing pages to complex digital products.</p>
    </header>
    <div className="proof-main">
      <Review item={featured} featured />
      <aside className="proof-reasons" aria-label="How I work">
        <h3>What you can expect</h3>
        <div><strong>Direct communication</strong><p>Work with the designer, not an account manager.</p></div>
        <div><strong>Clarity before design</strong><p>Agree on scope and priorities before work begins.</p></div>
        <div><strong>Build-ready handover</strong><p>Organized Figma files and clear implementation details.</p></div>
      </aside>
    </div>
    <div className="proof-grid">{selected.map(item => <Review item={item} key={item.project} />)}</div>
    <details className="proof-more"><summary>Read all {TESTIMONIALS.length} selected client reviews</summary><div className="proof-grid">{remaining.map(item => <Review item={item} key={item.project} />)}</div></details>
    <div className="proof-close">
      <div className="proof-contact"><h3>Have a product in mind?</h3><p>Tell me what you're building. We'll work out the right next step together.</p><div className="proof-actions"><Link prefetch={false} href="/book/" className="hero2-btn hero2-btn-primary">Start a project<CallIcon /></Link><Link prefetch={false} href="/work/" className="hero2-btn hero2-btn-light">Explore case studies</Link></div></div>
      <div className="proof-world"><div className="proof-world-info"><h3>Working across time zones</h3><TimeStrip /></div><DotGlobe /></div>
    </div>
  </section>;
}
