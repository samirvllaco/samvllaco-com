import PageHead from "../../components/PageHead";
import WorkGrid from "../../components/WorkGrid";
import { STUDIES } from "../../lib/work-studies";

export const metadata = {
  title: "UI/UX Design Portfolio: App and SaaS Case Studies",
  description: "UI/UX case studies by Sam Vllaco: SaaS dashboards, web apps, mobile apps and marketing sites across law firms, fintech, health, AI and e-commerce.",
  alternates: { canonical: "/work/" },
};

export default function Work() {
  return (
    <div className="wrap page pg pg-work">
      <PageHead left crumb="Work" href="/work/" a="Work" b="that shipped" lede="SaaS, law firms, fintech, health and mobile apps. Open a project to see the problem and how I solved it." />
      {/* One featured case study first (owner, 4 Dec 2026: "do the after version", after Mews, Handshake and Kajabi on
          Mobbin): the headline is the case study's key decision; Outcome, Constraint and My role come from its glance.
          Featured: the Library UX audit (owner, 4 Dec 2026: "feature it on /work as main big one"); was Marketing dashboard. */}
      <section className="work"><WorkGrid feat={{ slug: "library-ux-audit", img: true, head: "One row of filters, and Continue in reach on every screen", glance: STUDIES["library-ux-audit"].glance.filter((g) => g.label !== "Key decision") }} /></section>
    </div>
  );
}
