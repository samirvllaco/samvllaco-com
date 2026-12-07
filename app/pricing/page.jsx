import Engagements from "../../components/Engagements";
import Link from "next/link";
import { LADDER } from "../../lib/plans";
import Crumbs from "../../components/Crumbs";

export const metadata = { title: "Product Design Pricing and Membership", description: "Compare Sam Vllaco’s trial week, fixed-scope product design and monthly design membership. Work directly with an independent senior designer.", alternates: { canonical: "/pricing/" } };

const OPTIONS = [
  ["trial", "Start with a trial week"],
  ["project", "Discuss a fixed-scope project"],
  ["monthly", "See membership details", "#engagements"],
].map(([key, label, target]) => {
  const plan = LADDER.find((item) => item.href === `/book/?offer=${key}`);
  return { ...plan, label, href: target ?? plan.href };
});

export default function Pricing() {
  return <div className="wrap page stack-lg membership-page">
    <Crumbs items={[{ name: "Pricing", href: "/pricing/" }]} />
    <header className="case-head ph-std"><h1>Design pricing <span className="t2">and membership</span></h1>
      <p className="lede">Pick the scope that fits. I confirm the deliverables and price in writing before work starts.</p>
    </header>
    <section className="stack pricing-ways" aria-labelledby="pricing-ways">
      <h2 id="pricing-ways">Ways to work with me</h2>
      <ul className="pr-plans">
        {OPTIONS.map((item) => <li key={item.name} className="pr-plan">
          <h3 className="pr-k">{item.name}</h3><p className="pr-price">{item.price}</p><p className="pr-lead">{item.who}</p>
          <Link prefetch={false} className="hero2-btn hero2-btn-light" href={item.href}>{item.label}</Link>
        </li>)}
      </ul>
    </section>
    <Engagements standalone />
  </div>;
}
