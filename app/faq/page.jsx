import Link from "next/link";
import Crumbs from "../../components/Crumbs";
import Faq from "../../components/Faq";
import CallIcon from "../../components/CallIcon";
import CopyEmailInline from "../../components/HirePanelCopy";
import SkyPhoto from "../../components/SkyPhoto";
import { FAQ } from "../../lib/faq";

// Every question, on its own page (owner, 19 Dec 2026: "not fan of how everything is laid out"). The home page carried
// all 17 as collapsed rows, 1,823px and the tallest block on it; five stay there and the rest live here, so nothing
// is lost to search or to a reader who wants the long answer. This page carries the full FAQPage schema; the home
// page's covers only the five it shows.
//
// The /faq 301 to /#faq in public/_redirects was removed the same day: this is a real page now.

export const metadata = {
  title: "Questions about working with me",
  description:
    "Every question founders ask before hiring me: cost, how fast I can start, working with your team, AI-built apps, what you get at the end and who I am not a fit for.",
  alternates: { canonical: "/faq/" },
};

export default function FaqPage() {
  return (
    <div className="wrap page stack-lg">
      <Crumbs items={[{ name: "Questions", href: "/faq/" }]} />
      <header className="ph">
        <h1>Questions about working with me</h1>
        <p>
          The {FAQ.length} questions I am asked most, answered the way I would answer them on a call. If yours is not
          here, <Link prefetch={false} href="/book/">ask me directly</Link> and I will tell you honestly whether I am
          the right fit.
        </p>
      </header>
      <Faq items={FAQ} light firstOpen a="Questions" b="founders ask first">
        <SkyPhoto className="faq-photo" />
        <p className="faq-go"><a className="hero2-btn hero2-btn-primary" href="/book/">Discuss your project<CallIcon /></a></p>
        <div className="faq-mail"><CopyEmailInline icon /></div>
      </Faq>
    </div>
  );
}
