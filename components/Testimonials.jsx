import Link from "next/link";
import DotGlobe, { TimeStrip } from "./DotGlobe";
import CallIcon from "./CallIcon";
import { TESTIMONIALS } from "../lib/testimonials";

function Stars({ rating }) {
  if (!rating) return null;
  return <span className="proof-stars" role="img" aria-label={`Rated ${rating} out of 5`}>
    {Array.from({length:5}, (_,i) => <svg key={i} viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path fill="currentColor" d="m10 1.6 2.6 5.3 5.8.8-4.2 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8-4.2-4.1 5.8-.8Z"/></svg>)}<b>{rating}</b>
  </span>;
}
function Review({ item, featured = false }) {
  return <figure className={`proof-review${featured ? " proof-featured" : ""}`}>
    <Stars rating={item.rating} />
    <blockquote>“{item.quote}”</blockquote>
    <figcaption><strong>{item.project}</strong><span>Client review · {item.when}</span></figcaption>
    <ul aria-label="Qualities highlighted by the client">{item.tags.map(tag => <li key={tag}>{tag}</li>)}</ul>
  </figure>;
}
export default function Testimonials() {
  const featured = TESTIMONIALS[2];
  const selected = [0, 3, 5, 4].map(i => TESTIMONIALS[i]);
  const remaining = TESTIMONIALS.filter(t => t !== featured && !selected.includes(t));
  return <section className="bx-sec client-proof" id="reviews" aria-labelledby="tm-h" data-bg="#0e0e10">
    <div className="proof-main proof-editorial">
      <header className="proof-heading">
        <p className="proof-kicker">Client feedback</p>
        <h2 id="tm-h">Good work. <span className="t2">Better partnerships.</span></h2>
        <p>What clients say about working with me, from landing pages to complex digital products.</p>
        <div className="proof-actions"><Link prefetch={false} href="/book/" className="hero2-btn hero2-btn-primary">Discuss your project<CallIcon /></Link></div>
      </header>
      <Review item={featured} featured />
      <aside className="proof-reasons" aria-label="How I work">
        <div className="proof-count"><strong>{String(TESTIMONIALS.length).padStart(2,"0")}</strong><span>Selected client reviews</span></div>
        <div><strong>Direct communication</strong><p>Work with the designer, not an account manager.</p></div>
        <div><strong>Clarity before design</strong><p>Agree on scope and priorities before work begins.</p></div>
        <div><strong>Build-ready handover</strong><p>Organized Figma files and clear implementation details.</p></div>
      </aside>
      <div className="proof-world"><div className="proof-world-info"><h3>Working across time zones</h3><TimeStrip /></div><DotGlobe /></div>
    </div>
    <div className="proof-grid">{selected.map(item => <Review item={item} key={item.project} />)}</div>
    <details className="proof-more"><summary>Read all {TESTIMONIALS.length} selected client reviews</summary><div className="proof-grid">{remaining.map(item => <Review item={item} key={item.project} />)}</div></details>
    <div className="proof-close">
      <div className="proof-contact"><h3>Have a product in mind?</h3><p>Tell me what you're building. I'll work out the right next step with you.</p><div className="proof-actions"><Link prefetch={false} href="/book/" className="hero2-btn hero2-btn-primary">Discuss your project<CallIcon /></Link><Link prefetch={false} href="/work/" className="hero2-btn hero2-btn-light">Explore case studies</Link></div></div>
    </div>
  </section>;
}
