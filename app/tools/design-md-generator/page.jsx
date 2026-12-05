import JsonLd from "../../../components/JsonLd";
import FaProof from "../../../components/FaProof";
import { PROOF, LOGOS, WORKSHOTS, WALL_SHOTS } from "../../../lib/proof";
import { PERSON_ID } from "../../../lib/seo";
import PageHead from "../../../components/PageHead";
import ToolCta from "../../../components/tools/ToolCta";
import DesignMdGen from "../../../components/tools/DesignMdGen";

export const metadata = {
  title: "DESIGN.md Generator for Claude Code, Cursor and Lovable",
  description: "Free DESIGN.md generator. Pick your product type, brand color, font and corners, and copy a DESIGN.md your AI coding tool follows on every screen.",
  alternates: { canonical: "/tools/design-md-generator/" },
};

const SCHEMA = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "DESIGN.md Generator",
  url: "https://samvllaco.com/tools/design-md-generator/",
  description: metadata.description,
  applicationCategory: "DesignApplication",
  operatingSystem: "Web",
  offers: { "@type": "Offer", price: 0, priceCurrency: "USD" },
  creator: { "@id": PERSON_ID },
};

export default function Page() {
  return (
    <div className="wrap page pg tl-page ww-split">
      {/* The work wall left of the form (owner, 4 Dec 2026: every page with more than one field). */}
      <FaProof items={PROOF} logos={LOGOS} work={WORKSHOTS} wall={WALL_SHOTS} />
      <JsonLd data={SCHEMA} />
      <PageHead crumb="Free tools" href="/tools/" badge="Free tool, no sign-up" a="DESIGN.md" b="generator" lede="Answer five questions and copy a DESIGN.md that Claude Code, Cursor, Lovable or v0 follows on every screen." />
      <DesignMdGen />
      <section className="tl-how" aria-labelledby="tl-how-h">
        <h2 id="tl-how-h">How it works</h2>
        <p>A DESIGN.md is a file of exact design rules your AI coding tool reads before it builds any screen. It sets one spacing scale, seven type sizes, one accent color, one corner style, and the empty, loading and error states every screen needs. This generator fills in the template I set up on the AI-built apps I fix, with your values. It runs in your browser and nothing is sent anywhere. For what each rule does and where Claude Code, Cursor, Lovable and v0 read the file, see <a href="/writing/design-md-template/">the DESIGN.md guide</a>.</p>
      </section>
      <p className="engagement-note">Need a complete component library, not just a rules file? <a href="/services/design-systems/">Explore design system services</a> or <a href="/book/?offer=system">discuss your system</a>.</p>
      <ToolCta />
    </div>
  );
}
