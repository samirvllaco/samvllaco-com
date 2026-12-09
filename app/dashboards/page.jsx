import Link from "next/link";
import PageHead from "../../components/PageHead";
import CallIcon from "../../components/CallIcon";
import Faq from "../../components/Faq";
import { DASHBOARDS } from "../../lib/dashboards";
import { share } from "../../lib/seo";

// Dashboards hub (29 Nov 2026): every dashboard type page plus the dashboard articles.
const TITLE = "Dashboard Design by Type: Metrics and Layouts";
const DESC = "Dashboard design by type: sales, marketing, product, finance, customer success and more. The metrics to show, a layout and a prompt for each.";
export const metadata = { title: TITLE, description: DESC, alternates: { canonical: "/dashboards/" }, ...share({ title: `${TITLE} | Sam Vllaco`, description: DESC, url: "/dashboards/" }) };
const GUIDES = [
  ["/writing/saas-executive-dashboard/", "SaaS executive dashboard", "The six numbers a founder or board needs on one screen."],
  ["/writing/customer-acquisition-dashboard/", "Customer acquisition dashboard", "New customers, what they cost and which channels bring them."],
  ["/writing/saas-support-dashboard/", "SaaS support dashboard", "Seven rules for a dashboard agents keep open all day."],
  ["/writing/saas-dashboard-design-guide/", "SaaS dashboard design guide", "Hierarchy, charts and tables for any dashboard."],
  ["/writing/saas-dashboard-redesign/", "SaaS dashboard redesign", "When you need one and how to do it without a rebuild."],
  ["/writing/dashboard-design-cost/", "What dashboard design costs", "What moves the price and how to scope yours."],
];
const FAQ = [
  { q: "What makes a dashboard design good?", a: "It answers the question its reader opens it for, on the first screen, without scrolling or asking someone. That means one headline number, a few supporting ones and the detail below." },
  { q: "How many metrics should a dashboard show?", a: "Five to seven on the first screen. More than that and people stop reading. The rest belongs in tables or one click down." },
  { q: "Can you design a dashboard for my product?", a: "Yes. I design dashboards for SaaS and data products with real data, every state and the phone layout. See [dashboard design](/services/dashboard-design/)." },
];
export default function Page() {
  return (
    <div className="wrap page pg ax-page tp-page">
      <PageHead crumb="Dashboards" href="/dashboards/" a="Dashboard design," b="by type" lede="Pick the dashboard you are building. Each page has the metrics to show, a three-row layout and a prompt you can paste into an AI tool." />
      <section className="sv-sec" aria-labelledby="db-all-h">
        <h2 id="db-all-h">By <span className="t2">type</span></h2>
        <ul className="sv-get cb-3 tp-list">
          {DASHBOARDS.map((d) => (
            <li key={d.id}><b><Link prefetch={false} href={`/dashboards/${d.id}/`}>{d.name}</Link></b><p>For {d.reader}: {d.metrics.slice(0, 2).map((m) => m[0].toLowerCase()).join(", ")} and {d.metrics[2][0].toLowerCase()}{d.metrics.length > 3 ? `, plus ${d.metrics.length - 3} more metrics` : ""}.</p></li>
          ))}
        </ul>
      </section>
      <section className="sv-sec" aria-labelledby="db-guides-h">
        <h2 id="db-guides-h">Longer <span className="t2">guides</span></h2>
        <ul className="sv-get cb-3 tp-list">
          {GUIDES.map(([href, t, d]) => <li key={href}><b><Link prefetch={false} href={href}>{t}</Link></b><p>{d}</p></li>)}
        </ul>
      </section>
      <div className="sv-sec sv-faqwrap">
        <Faq items={FAQ} a="Questions" b="about dashboard design" bg="#0e0e10">
          <p className="faq-go"><a className="hero2-btn hero2-btn-primary" href="/book/">Discuss your project<CallIcon /></a></p>
        </Faq>
      </div>
    </div>
  );
}
