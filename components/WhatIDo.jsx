import Link from "next/link";
import FollowTag from "./FollowTag";
import CardGo from "./CardGo";
import WorkBadge from "./WorkBadge";
import { WORK } from "../lib/work";

// Home page, after the hero: the verb line, then my work (owner, 2 Dec 2026: "here just put my work instead, so don't
// show services but keep the title"; replaces the three service cards of 28 Nov). The cards are the same work cards as
// a case study's More work, so they share its hover, follow tag and dimming. The first three projects in lib/work.js.
const Ico = ({ d }) => (
  <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{d}</svg>
);
const ICONS = {
  audit: <path d="M0 0ZM10.5 3.75a6.75 6.75 0 1 0 0 13.5 6.75 6.75 0 0 0 0-13.5ZM2.25 10.5a8.25 8.25 0 1 1 14.59 5.28l4.69 4.69a.75.75 0 1 1-1.06 1.06l-4.69-4.69A8.25 8.25 0 0 1 2.25 10.5Z" />,
  design: <path d="M0 0ZM11.644 1.59a.75.75 0 0 1 .712 0l9.75 5.25a.75.75 0 0 1 0 1.32l-9.75 5.25a.75.75 0 0 1-.712 0l-9.75-5.25a.75.75 0 0 1 0-1.32l9.75-5.25ZM3.265 10.602l7.668 4.129a2.25 2.25 0 0 0 2.134 0l7.668-4.13 1.37.739a.75.75 0 0 1 0 1.32l-9.75 5.25a.75.75 0 0 1-.71 0l-9.75-5.25a.75.75 0 0 1 0-1.32l1.37-.738ZM10.933 19.231l-7.668-4.13-1.37.739a.75.75 0 0 0 0 1.32l9.75 5.25c.221.12.489.12.71 0l9.75-5.25a.75.75 0 0 0 0-1.32l-1.37-.738-7.668 4.13a2.25 2.25 0 0 1-2.134-.001Z" />,
  ads: <path d="M0 0ZM16.881 4.345A23.112 23.112 0 0 1 8.25 6H7.5a5.25 5.25 0 0 0-.88 10.427 21.593 21.593 0 0 0 1.378 3.94c.464 1.004 1.674 1.32 2.582.796l.657-.379c.88-.508 1.165-1.593.772-2.468a17.116 17.116 0 0 1-.628-1.607c1.918.258 3.76.75 5.5 1.446A21.727 21.727 0 0 0 18 11.25c0-2.414-.393-4.735-1.119-6.905ZM18.26 3.74a23.22 23.22 0 0 1 1.24 7.51 23.22 23.22 0 0 1-1.41 7.992.75.75 0 1 0 1.409.516 24.555 24.555 0 0 0 1.415-6.43 2.992 2.992 0 0 0 .836-2.078c0-.807-.319-1.54-.836-2.078a24.65 24.65 0 0 0-1.415-6.43.75.75 0 1 0-1.409.516c.059.16.116.321.17.483Z" />,
  research: <path d="M0 0ZM10.5 3.75a6.75 6.75 0 1 0 0 13.5 6.75 6.75 0 0 0 0-13.5ZM2.25 10.5a8.25 8.25 0 1 1 14.59 5.28l4.69 4.69a.75.75 0 1 1-1.06 1.06l-4.69-4.69A8.25 8.25 0 0 1 2.25 10.5Z" />,
  develop: <path d="M0 0ZM14.447 3.026a.75.75 0 0 1 .527.921l-4.5 16.5a.75.75 0 0 1-1.448-.394l4.5-16.5a.75.75 0 0 1 .921-.527ZM16.72 6.22a.75.75 0 0 1 1.06 0l5.25 5.25a.75.75 0 0 1 0 1.06l-5.25 5.25a.75.75 0 1 1-1.06-1.06L21.44 12l-4.72-4.72a.75.75 0 0 1 0-1.06Zm-9.44 0a.75.75 0 0 1 0 1.06L2.56 12l4.72 4.72a.75.75 0 0 1-1.06 1.06L.97 12.53a.75.75 0 0 1 0-1.06l5.25-5.25a.75.75 0 0 1 1.06 0Z" />,
  seo: <path d="M0 0ZM15.22 6.268a.75.75 0 0 1 .968-.431l5.942 2.28a.75.75 0 0 1 .431.97l-2.28 5.94a.75.75 0 1 1-1.4-.537l1.63-4.251-1.086.484a11.2 11.2 0 0 0-5.45 5.173.75.75 0 0 1-1.199.19L9 12.312l-6.22 6.22a.75.75 0 0 1-1.06-1.061l6.75-6.75a.75.75 0 0 1 1.06 0l3.606 3.606a12.695 12.695 0 0 1 5.68-4.974l1.086-.483-4.251-1.632a.75.75 0 0 1-.432-.97Z" />,
};
const Chip = ({ i, children }) => <span className={`wd-chip wd-chip-${i}`}><Ico d={ICONS[i]} />{children}</span>;
const PICKS = WORK.slice(0, 3);

export default function WhatIDo() {
  return (
    <section className="wd" aria-labelledby="wd-h" data-bg="#0e0e10">
      <header className="wd-head">
        {/* data-no-reveal: SplitText would cut the chips apart. */}
        <h2 id="wd-h" className="wd-h" data-no-reveal="">I <span className="wd-nw"><Chip i="research">research</Chip>,</span> <span className="wd-nw"><Chip i="design">design</Chip>,</span> <Chip i="develop">develop</Chip> <span className="t2">and <Chip i="seo">SEO</Chip> your site</span></h2>
      </header>
      <ul className="wd-grid">
        {PICKS.map((o) => (
          <li key={o.slug}>
            <Link prefetch={false} href={`/work/${o.slug}/`} className="work-card">
              <span className="work-media">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={o.small} width={o.smallW} height={Math.round((o.smallW * o.h) / o.w)} alt={o.alt} loading="lazy" />
                <WorkBadge slug={o.slug} />
                <FollowTag />
              </span>
              <span className="work-meta">
                <span className="work-title">{o.title}</span>
                <span className="work-sub">{o.sub}</span>
                <CardGo>See the case study</CardGo>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
