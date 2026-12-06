import Engagements from "../../components/Engagements";
import Crumbs from "../../components/Crumbs";

export const metadata = { title: "Monthly UI/UX Design Membership", description: "Work directly with Sam Vllaco, an independent senior product designer, through a monthly UI/UX design membership.", alternates: { canonical: "/pricing/" } };

export default function Pricing() {
  return <div className="wrap page stack-lg membership-page">
    <Crumbs items={[{ name: "Pricing", href: "/pricing/" }]} />
    <header className="case-head ph-std"><h1 id="engagement-h">Design <span className="t2">membership</span></h1></header>
    <Engagements standalone />
  </div>;
}
