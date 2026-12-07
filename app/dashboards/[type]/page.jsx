import { notFound } from "next/navigation";
import TopicPage from "../../../components/TopicPage";
import { DASHBOARDS, dashboard, dashPrompt } from "../../../lib/dashboards";
import { SITE } from "../../../lib/site";
import { share, PERSON_ID } from "../../../lib/seo";

// One page per dashboard type (29 Nov 2026). Data in lib/dashboards.js.
export const dynamicParams = false;
export function generateStaticParams() {
  return DASHBOARDS.map((d) => ({ type: d.id }));
}
export async function generateMetadata({ params }) {
  const { type: id } = await params;
  const d = dashboard(id);
  if (!d) return {};
  const title = `${d.name}: Metrics and Layout`;
  const description = `${d.name} design: the six metrics to show, a three-row layout that works and a copy-paste prompt to build it.`;
  const url = `/dashboards/${id}/`;
  return { title, description, alternates: { canonical: url }, ...share({ title: `${title} | Sam Vllaco`, description, url }) };
}

export default async function DashPage({ params }) {
  const { type: id } = await params;
  const d = dashboard(id);
  if (!d) notFound();
  const url = `/dashboards/${id}/`;
  const [w1, ...rest] = d.name.split(" ");
  const schema = { "@context": "https://schema.org", "@type": "Article", headline: `${d.name} design: metrics, layout and a prompt`, description: d.lede, author: { "@id": PERSON_ID }, mainEntityOfPage: `${SITE.url}${url}` };
  return (
    <TopicPage
      crumbs={[{ name: "Dashboards", href: "/dashboards/" }, { name: d.name, href: url }]}
      a={`${w1} ${rest.slice(0, -1).join(" ")}`.trim()} b="dashboard design" lede={d.lede} schema={schema}
      example={<figure className="dashboard-preview">
        <figcaption>Example layout for a {d.name.toLowerCase()}</figcaption>
        <ol>{d.layout.map((row) => <li key={row.t}>{row.t}</li>)}</ol>
      </figure>}
      primary={{ href: "#tp-steps-h", label: "See how to lay it out" }} secondary={{ href: "/work/marketing-dashboard/", label: "See a dashboard I designed" }}
      points={{ a: "The six metrics", b: "to show", items: d.metrics }}
      steps={{ a: "The layout,", b: "row by row", items: d.layout }}
      prompt={{ a: "Build it", b: "with an AI tool", note: "Paste this into Cursor, Claude Code or Lovable, then replace the sample numbers with your own data.", text: dashPrompt(d) }}
      faq={[...d.faq, { q: "Can you design this dashboard for my product?", a: "Yes. I design dashboards for SaaS and data products, with your real data, every state and the phone layout. See [dashboard design](/services/dashboard-design/)." }]}
      faqB={`about ${d.name.toLowerCase()} design`}
      end={{ a: "Want yours", b: "designed with you?", p: "15 minutes, just you and me. You leave with a scope, a timeline and a fixed price.", links: [["/writing/saas-dashboard-design-guide/", "SaaS dashboard design guide"], ["/writing/dashboard-ux-mistakes/", "9 dashboard UX mistakes"], ["/writing/data-table-design/", "Data table design"], ["/services/dashboard-design/", "Dashboard design"]], cta: { href: "/book/", label: "Start a project" } }}
      more={{ label: "Other dashboard types", items: [["/dashboards/", "All dashboards"], ...DASHBOARDS.filter((o) => o.id !== id).map((o) => [`/dashboards/${o.id}/`, o.name])] }}
    />
  );
}
