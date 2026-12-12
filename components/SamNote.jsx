// A short note from Sam inside an article (senior designer's Loom, 30 Nov 2026: "inside articles use a lot of
// interlinking ... add my profile picture: I help you define your project, or if you don't know your idea yet, let's
// figure it out together, based on my 10 years"). One per article, placed before the middle section, so a reader who
// found the piece from search can reach Sam without leaving to look for another designer. Words by category.
import Verified from "./Verified";
import { LADDER } from "../lib/plans";
import { TESTIMONIALS } from "../lib/testimonials";

const SAY = {
  Hiring: "Still working out who to hire and what to ask for? Tell me about your product and I'll help you shape the brief, the scope and a fair budget.",
  Pricing: "Want a real number for your product, not a range? Tell me what you're building and you get a fixed price and timeline in writing after one call.",
  Dashboards: "Is your dashboard getting hard to read? Send it over. I'll show you what I'd cut, what I'd move up, and why.",
  "AI-built apps": "Built your app with AI and it still looks generated? Score it free in about a minute, or send it to me for a Loom review: I record what I'd fix first, screen by screen.",
  "AI product UX": "Designing an AI feature and not sure how it should feel? Tell me what it does and let's work out the flow together.",
};
// AI-built apps (owner, 12 Dec 2026: "do all", from the clicks-that-convert plan): 41% of Google clicks land on these
// articles, so their note carries one real review and the offer ladder's first steps (free Slop Score, the Loom review,
// then the fix) instead of the call and the free audit. Price and review come from lib/plans.js and lib/testimonials.js.
const LOOM = LADDER.find((l) => l.name === "Loom review");
const PROOF = TESTIMONIALS.find((t) => t.project === "Product redesign in Figma");
const AI_LINKS = [["/slop-score/", "Score my app free"], ["/fix-ai-slop-ui/#options", `Get a Loom review from ${LOOM.price.split(" or ")[0]}`], ["/services/ai-app-design-fix/", "Fix it with me"]];
const DEFAULT = "Not sure where to start? Tell me what you're building. If it's still an idea, let's figure it out together; if it's live, I'll show you what to fix first.";

export default function SamNote({ cat }) {
  return (
    <aside className="sam-note" aria-label="A note from Sam">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/sam-face-144.webp?v=1" width="56" height="56" alt="" loading="lazy" decoding="async" />
      <div>
        <p className="sam-note-who"><b>Sam Vllaco</b><Verified /><span>10+ years designing products</span></p>
        <p className="sam-note-t">{SAY[cat] || DEFAULT}</p>
        {cat === "AI-built apps" && PROOF ? <p className="sam-note-q">&ldquo;{PROOF.quote.split(/(?<=[.!?])\s/)[0]}&rdquo; <span>{PROOF.rating} client review, {PROOF.project.charAt(0).toLowerCase() + PROOF.project.slice(1)}, {PROOF.when}</span></p> : null}
        {cat === "AI-built apps" ? (
          <p className="sam-note-go">{AI_LINKS.map(([href, label]) => <a key={href} href={href}>{label}</a>)}</p>
        ) : (
          <p className="sam-note-go"><a href="/book/">Talk it through with me</a><a href="/free-audit/">Or get a free UX audit</a></p>
        )}
      </div>
    </aside>
  );
}
