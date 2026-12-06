import Engagements from "../../components/Engagements";
import Crumbs from "../../components/Crumbs";

export const metadata = { title: "Monthly UI/UX Design Membership", description: "Work directly with Sam Vllaco, an independent senior product designer, through a monthly UI/UX design membership.", alternates: { canonical: "/pricing/" } };

export default function Pricing() {
  return <div className="wrap page stack-lg membership-page">
    <Crumbs items={[{ name: "Pricing", href: "/pricing/" }]} />
    <header className="case-head ph-std"><h1 id="engagement-h">Your designer, <span className="t2">month to month.</span></h1><p className="lede">Ongoing product design without the commitment of a full-time hire.</p></header>
    <Engagements standalone />
  </div>;
}
