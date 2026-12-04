import JsonLd from "../../../components/JsonLd";
import FaProof from "../../../components/FaProof";
import { PROOF, LOGOS, WORKSHOTS, WALL_SHOTS } from "../../../lib/proof";
import { PERSON_ID } from "../../../lib/seo";
import PageHead from "../../../components/PageHead";
import ToolCta from "../../../components/tools/ToolCta";
import ContrastChecker from "../../../components/tools/ContrastChecker";

export const metadata = {
  title: "Color Contrast Checker (WCAG 2.2 AA and AAA)",
  description: "Free color contrast checker. Test text and background colors against WCAG 2.2 AA and AAA and get the closest passing color.",
  alternates: { canonical: "/tools/contrast-checker/" },
};

const SCHEMA = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "Color Contrast Checker",
  url: "https://samvllaco.com/tools/contrast-checker/",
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
      <PageHead crumb="Free tools" href="/tools/" badge="Free tool, no sign-up" a="Color contrast" b="checker." lede="Check if your text is readable for everyone, and get a passing color in one click." />
      <ContrastChecker />
      <section className="tl-how" aria-labelledby="tl-how-h">
        <h2 id="tl-how-h">How it works</h2>
        <p>Paste two hex colors. The checker works out the contrast ratio with the WCAG 2.2 formula: normal text needs 4.5:1 for AA and 7:1 for AAA, large text and icons need 3:1. If a pair fails, it nudges your text color toward black or white until it passes, so you keep your brand feel. Everything runs in your browser.</p>
        <p className="ax-also">Checking for the law, not only for readability? Read the <a href="/writing/european-accessibility-act-checklist/">European Accessibility Act checklist</a> and the <a href="/writing/vibe-coding-accessibility-wcag-22-aa/">12 accessibility fixes for AI-built apps</a>, or see my <a href="/eaa-audit/">one-week EAA audit</a>.</p>
      </section>
      <ToolCta />
    </div>
  );
}
