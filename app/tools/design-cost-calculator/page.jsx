import JsonLd from "../../../components/JsonLd";
import { PERSON_ID } from "../../../lib/seo";
import PageHead from "../../../components/PageHead";
import ToolCta from "../../../components/tools/ToolCta";
import CostCalc from "../../../components/tools/CostCalc";

export const metadata = {
  title: "Website and App Design Cost Calculator",
  description: "Free design cost calculator. Estimate what your website, app, landing page or brand design costs and how many weeks it takes, from real rates.",
  alternates: { canonical: "/tools/design-cost-calculator/" },
};

const SCHEMA = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "Website and App Design Cost Calculator",
  url: "https://samvllaco.com/tools/design-cost-calculator/",
  description: metadata.description,
  applicationCategory: "BusinessApplication",
  operatingSystem: "Web",
  offers: { "@type": "Offer", price: 0, priceCurrency: "USD" },
  creator: { "@id": PERSON_ID },
};

// "How it works" and the closing call are hidden on this page (owner, 2 Dec 2026: "hide those"); the code stays.
const SHOW_MORE = false;

export default function Page() {
  return (
    <div className="wrap page pg tl-page">
      <JsonLd data={SCHEMA} />
      <PageHead crumb="Free tools" href="/tools/" badge="Free tool, no sign-up" a="Design cost" b="calculator" lede="Pick what you are building and get a price range and timeline in seconds, based on real rates." />
      <CostCalc />
      <p className="engagement-note">This is an estimate, not a quote. <a href="/pricing/">Compare actual engagement options</a> or <a href="/book/?offer=project">request a fixed quote</a>.</p>
      {SHOW_MORE ? (<>
      <section className="tl-how" aria-labelledby="tl-how-h">
        <h2 id="tl-how-h">How it works</h2>
        <p>The estimate uses my real pricing: projects start at $3,500 and a week of project work is about $2,500. That is more than the $1,500 weekly sprint on my pricing page, and on purpose: a sprint week is booked week by week with nothing scoped, while a project week carries the scoping, the revisions until it is right and a price fixed in writing before I start. A marketing page takes about a day, an app screen a bit less once the system is set, a brand identity adds about a week and building the front end adds most of the design time again. You see a range, because every product is different. After a short call you get a fixed price in writing.</p>
        <p className="ax-also">For the reasoning behind the numbers, read <a href="/writing/product-designer-cost/">what a product designer costs</a>, <a href="/writing/dashboard-design-cost/">what dashboard design costs</a> and <a href="/writing/freelance-designer-vs-agency/">freelance designer or agency</a>.</p>
      </section>
      <ToolCta />
      </>) : null}
    </div>
  );
}
