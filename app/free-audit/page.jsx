import FreeAuditForm from "../../components/FreeAuditForm";
import FaProof from "../../components/FaProof";
import { share } from "../../lib/seo";
import { TESTIMONIALS } from "../../lib/testimonials";
import fs from "node:fs";
import path from "node:path";

// The proof panel on the right: three real reviews (short ones read best) and the logos the home page uses.
const PROOF = [1, 0, 7].map((k) => TESTIMONIALS[k]).map(({ quote, project, when, rating }) => ({ quote, project, when, rating: rating || null }));
const LOGOS = [["netflix", "Netflix"], ["google", "Google"], ["youtube", "YouTube"], ["linkedin", "LinkedIn"]].map(([id, name]) => [id, name, fs.readFileSync(path.join(process.cwd(), "public", "social", `${id}.svg`), "utf8")]);

const TITLE = "Free UX audit of your product";
const DESC = "Send a link to your website, web app or mobile app. Sam records a short Loom showing what to fix first in your UX and conversion, and how he would fix it.";

export const metadata = {
  title: TITLE,
  description: DESC,
  alternates: { canonical: "/free-audit/" },
  ...share({ title: TITLE, description: DESC, url: "/free-audit/" }),
};

// Free audit (owner, 27 Nov 2026: "create free audit so people land and take free audits on our site, I audit them
// personally and send a Loom and offer fixes"; his reference was only for the idea, not the look).
export default function FreeAudit() {
  return (
    <div className="wrap page pg fa-split">
    <div className="fa">
      <header className="fa-head">
        <p className="fa-badge"><i aria-hidden="true" />Free, reviewed by me, not a bot</p>
        <h1>I&apos;ll find what&apos;s holding your product back. <span className="t2">For free.</span></h1>
        <p className="fa-lede">Send a link to your website, web app or mobile app. I record a 2 to 3 minute Loom showing what to fix first in your UX and conversion, and how I would fix it.</p>
      </header>
      <FreeAuditForm />
      <ol className="fa-steps" aria-label="How it works">
        <li><b>1</b><span><strong>Send the link</strong><small>Your product and what bothers you about it.</small></span></li>
        <li><b>2</b><span><strong>I go through it</strong><small>Myself, like a new user would, with a designer&apos;s eye.</small></span></li>
        <li><b>3</b><span><strong>You get a Loom</strong><small>What to fix first, and how. Keep it and use it.</small></span></li>
      </ol>
    </div>
    <FaProof items={PROOF} logos={LOGOS} />
    </div>
  );
}
