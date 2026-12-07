import PageHead from "../../components/PageHead";
import WorkGrid from "../../components/WorkGrid";
import { STUDIES } from "../../lib/work-studies";

export const metadata = {
  title: "Product Design Portfolio: SaaS & UI/UX Case Studies",
  description: "Explore senior product design case studies by Sam Vllaco, including SaaS redesigns, dashboards, mobile apps and conversion-focused websites.",
  alternates: { canonical: "/work/" },
};

export default function Work() {
  return (
    <div className="wrap page pg pg-work">
      <PageHead left crumb="Work" href="/work/" a="Selected" b="work" lede="Explore real product design and redesign projects across SaaS, fintech, healthcare and digital businesses. See the business challenges, design decisions and outcomes behind the work." />
      {/* One featured case study first (owner, 4 Dec 2026: "do the after version", after Mews, Handshake and Kajabi on
          Mobbin): the headline is the case study's key decision; Outcome, Constraint and My role come from its glance.
          The Library UX audit (Grow) is hidden from the portfolio for now (owner, 7 Dec 2026: "hide grow from portfolio for now"):
          it was the featured card on 4 Dec; the Marketing dashboard is featured again. The study page stays link-only and noindex. */}
      <section className="work"><WorkGrid feat={{ slug: "marketing-dashboard", head: "Two numbers first, the AI beside the chart", glance: STUDIES["marketing-dashboard"].glance.filter((g) => g.label !== "Key decision") }} /></section>
    </div>
  );
}
