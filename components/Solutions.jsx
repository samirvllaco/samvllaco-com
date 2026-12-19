import Link from "next/link";
import { svcHref } from "../lib/services";
import GlassHover from "./GlassHover";
import GlassArt from "./GlassArt";
import IntentKeep from "./IntentKeep";
import CallIcon from "./CallIcon";

const SOLUTIONS = [
  { title: "Fix confusing UX", problem: "Users get stuck before they see the value.", deliver: "Prioritized findings, redesigned flows and a clear action plan.", id: "ux-audit", offer: "audit", art: "/tools/thumb/free-audit-spectral.svg?v=1" },
  { title: "Design your next feature", problem: "You need to ship a product or feature without guessing what works.", deliver: "User flows, finished UI, prototype and developer handover.", id: "saas-product-design", offer: "sprint", art: "/media/glass-panes-spectral.svg?v=1" },
  { title: "Make your UI consistent", problem: "Every new screen looks different and takes longer to build.", deliver: "Tokens, components and documented rules for your team.", id: "design-systems", offer: "system", art: "/tools/thumb/design-md-generator-spectral.svg?v=1" },
  { title: "Go from design to launch", problem: "Your approved designs need to become a working front end.", deliver: "Responsive implementation, interface states and handover.", id: "website-development", offer: "build", art: "/media/glass-slab-spectral.svg?v=1" },
];

// `art` swaps a card's picture by service id: the home page has the audit picture in its free tools row right below, so the first card
// uses the glass lens there (a picture is never shown twice on one page; owner question 6 Dec 2026: "are these duplicates?").
// A picture with an inline copy (lib/glass-inline.js) is drawn inline so its parts can move on hover (GlassHover); any other stays an <img>.
const inline = (src) => <span className="solution-art" aria-hidden="true"><GlassArt src={src} k="s" /></span>;

// `more` (review round 9, 19 Dec 2026): on /services/ itself the "Explore all services" link pointed at the page you were on.
export default function Solutions({ light = false, art = {}, more = true }) {
  return <section className={`hres solutions${light ? " band-light" : ""}`} data-bg={light ? "#ffffff" : undefined} aria-labelledby="solutions-h">
    <header className="hres-head"><h2 id="solutions-h">What do you need <span className="t2">to solve?</span></h2><p>Start with the problem. I agree the right scope and price with you before you commit.</p></header>
    {/* Each card used to end in its own "Discuss scope" button, so four identical dark buttons sat in one row and the
        page asked for the same thing nine times (owner, 19 Dec 2026: "not fan of how everything is laid out"). The whole
        card is the link now, through the title's stretched hit area, and the row carries one action under it. IntentKeep
        still records which card was clicked, because it listens to any link inside a [data-intent] card. */}
    <ul className="solutions-grid" data-drag>
      {SOLUTIONS.map(s => <li className="engagement-card is-linked" key={s.id} data-intent={s.offer}>
        {inline(art[s.id] || s.art)}
        <h3><Link href={svcHref(s.id)} prefetch={false}>{s.title}</Link></h3><p className="engagement-fit">{s.problem}</p><p>{s.deliver}</p>
      </li>)}
    </ul>
    <GlassHover /><IntentKeep />
    <div className="solutions-go btn-row">
      <Link className="hero2-btn hero2-btn-primary" href="/book/" prefetch={false}>Discuss your project<CallIcon /></Link>
      {more ? <Link className="hero2-btn hero2-btn-light" prefetch={false} href="/services/">Explore all services</Link> : null}
    </div>
  </section>;
}
