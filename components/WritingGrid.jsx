import { SITE, ARTICLES, articleLink } from "../lib/site";
import { coverSet } from "../lib/cover";
import FollowTag from "./FollowTag";

// Article cards that link to Medium. Used on the Writing page.
export default function WritingGrid() {
  return (
      <section className="stack home-writing">
        <div className="blog-head">
          <h2>Latest stories</h2>
          <a className="blog-all" href={SITE.links.medium} target="_blank" rel="me noopener noreferrer">All posts <span aria-hidden="true">→</span></a>
        </div>
        <div className={`blog-grid${ARTICLES.length === 1 ? " is-one" : ""}`}>
          {ARTICLES.map((a, i) => {
            const l = articleLink(a);
            return (
            <a className="blog-card" key={a.url} href={l.href} {...(l.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
              <span className="blog-media">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={a.cover} srcSet={coverSet(a.cover)} sizes="(max-width: 760px) 92vw, 420px" width="1400" height="788" alt={a.coverAlt} loading={i < 2 ? "eager" : "lazy"} fetchPriority={i === 0 ? "high" : undefined} />
                <FollowTag label={l.label} />
              </span>
              {/* Same as the work cards (owner, 30 Nov 2026: "it should follow the thumbnail, read the story, learn the taste from all
                  other"): the label follows the cursor on the picture, so the meta row no longer repeats it. */}
              <span className="blog-meta"><span>{a.category}</span></span>
              <span className="blog-title">{a.short}</span>{l.external ? <span className="sr-only"> (opens in a new tab)</span> : null}
            </a>
            );
          })}
        </div>
        {/* The Medium "back room" panel is hidden (owner, 27 Nov 2026: "hide those") */}
      </section>
  );
}
