import Link from "next/link";

// The one "see all" link at the right of a section head (owner, 1 Dec 2026: "make all work consistent like Insights, no
// link"): quiet grey words with a filled arrow that nudges on hover, never a blue underlined link. Style: `.ig-see`.
export default function SeeAll({ href, children }) {
  return (
    <Link prefetch={false} className="ig-see" href={href}>
      {children}
      <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M0 0ZM3.75 12a.75.75 0 0 1 .75-.75h13.19l-5.47-5.47a.75.75 0 1 1 1.06-1.06l6.75 6.75a.75.75 0 0 1 0 1.06l-6.75 6.75a.75.75 0 1 1-1.06-1.06l5.47-5.47H4.5a.75.75 0 0 1-.75-.75Z" /></svg>
    </Link>
  );
}
