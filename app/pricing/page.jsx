import Engagements from "../../components/Engagements";
import Crumbs from "../../components/Crumbs";
import { EMAIL } from "../../lib/site";
import { TRIAL_REFUND_PCT } from "../../lib/plans";

export const metadata = { title: "UI/UX Design Pricing and Ways to Work Together", description: "Compare a trial week, fixed-scope design projects and ongoing monthly product design support.", alternates: { canonical: "/pricing/" } };

export default function Pricing() {
  return <div className="wrap page stack-lg">
    <Crumbs items={[{ name: "Pricing", href: "/pricing/" }]} />
    <header className="case-head ph-std"><h1 id="engagement-h">Design pricing, <span className="t2">without guesswork</span></h1><p className="lede">Start with a trial week, plan a fixed-scope project or get ongoing senior design support. All prices are in USD. Scope, deliverables and timing are agreed before work begins.</p></header>
    <Engagements standalone />
    <section className="stack" aria-labelledby="terms-h"><h2 id="terms-h">Before I start</h2>
      <div className="grid">
        <article className="card"><h3>Scope and timing</h3><p>I agree the problem, deliverables, dependencies and timeline with you in writing. New scope is discussed before additional work begins.</p></article>
        <article className="card"><h3>Trial and monthly terms</h3><p>The trial includes {TRIAL_REFUND_PCT}% back if it is not a fit. Monthly plans can be paused or cancelled. Confirm the refund process, billing and notice terms in your written agreement before paying.</p></article>
        <article className="card"><h3>Revisions and handover</h3><p>Revisions within the agreed scope are included. I confirm final deliverables, ownership, third-party licenses and handover in writing.</p></article>
        <article className="card"><h3>Development scope</h3><p>I build websites and front ends. Backend services, complex integrations, hosting and third-party costs are scoped separately if needed.</p></article>
      </div>
      <p>Questions before you commit? <a href={`mailto:${EMAIL}`}>Email me</a> or <a href="/book/">book a free discovery call</a>.</p>
    </section>
  </div>;
}
