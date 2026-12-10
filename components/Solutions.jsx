import Link from "next/link";
import { svcHref } from "../lib/services";
import { GLASS_INLINE } from "../lib/glass-inline";
import GlassHover from "./GlassHover";

const SOLUTIONS = [
  { title: "Fix confusing UX", problem: "Users get stuck before they see the value.", deliver: "Prioritized findings, redesigned flows and a clear action plan.", id: "ux-audit", offer: "audit", art: "/tools/thumb/free-audit-spectral.svg?v=1" },
  { title: "Design your next feature", problem: "You need to ship a product or feature without guessing what works.", deliver: "User flows, finished UI, prototype and developer handover.", id: "saas-product-design", offer: "sprint", art: "/media/glass-panes-spectral.svg?v=1" },
  { title: "Make your UI consistent", problem: "Every new screen looks different and takes longer to build.", deliver: "Tokens, components and documented rules for your team.", id: "design-systems", offer: "system", art: "/tools/thumb/design-md-generator-spectral.svg?v=1" },
  { title: "Go from design to launch", problem: "Your approved designs need to become a working front end.", deliver: "Responsive implementation, interface states and handover.", id: "website-development", offer: "build", art: "/media/glass-slab-spectral.svg?v=1" },
];

// `art` swaps a card's picture by service id: the home page has the audit picture in its free tools row right below, so the first card
// uses the glass lens there (a picture is never shown twice on one page; owner question 6 Dec 2026: "are these duplicates?").
// A picture with an inline copy (lib/glass-inline.js) is drawn inline so its parts can move on hover (GlassHover); any other stays an <img>.
const inline = (src) => { const svg = GLASS_INLINE[src.split("?")[0]];
  return svg ? <span className="solution-art" aria-hidden="true" dangerouslySetInnerHTML={{ __html: svg }} />
    : <span className="solution-art" aria-hidden="true"><img src={src} width="800" height="500" alt="" loading="lazy" decoding="async" /></span>; };

export default function Solutions({ light = false, art = {} }) {
  return <section className={`hres solutions${light ? " band-light" : ""}`} data-bg={light ? "#ffffff" : undefined} aria-labelledby="solutions-h">
    <header className="hres-head"><h2 id="solutions-h">What do you need <span className="t2">to solve?</span></h2><p>Start with the problem. I agree the right scope and price with you before you commit.</p></header>
    <ul className="solutions-grid" data-drag>
      {SOLUTIONS.map(s => <li className="engagement-card" key={s.id}>
        {inline(art[s.id] || s.art)}
        <h3><Link href={svcHref(s.id)} prefetch={false}>{s.title}</Link></h3><p className="engagement-fit">{s.problem}</p><p>{s.deliver}</p>
        <Link className="hero2-btn hero2-btn-light" href={`/book/?offer=${s.offer}`} prefetch={false} aria-label={`Discuss scope: ${s.title}`}>Discuss scope</Link>
      </li>)}
    </ul>
    <GlassHover />
    <p className="engagement-note"><Link prefetch={false} href="/services/">Explore all services</Link></p>
  </section>;
}
