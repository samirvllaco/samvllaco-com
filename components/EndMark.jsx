import EndSubscribe from "./EndSubscribe";
import Verified from "./Verified";

// End of a single article or case study (owner, 28 Nov 2026: "we should know when the article ends", "mark end of
// single work and single article"): a hairline with "End of article" (or "End of case study") in its middle, then a short
// sign-off with Sam's face, who wrote it and when, and a newsletter sign-up (owner, 28 Nov 2026: "add thanks for reading,
// subscribe to newsletter, remove go to top"; Back to top is gone).
// A case study of a live product adds "Check live" (owner, 28 Nov 2026: "add check live button here and add ocufuse.com"),
// set by the work item's `live` address.
// Case studies end with a sign-off instead (owner, 30 Nov 2026: "end of case study should be like this, don't mention
// end of case study"): a hairline with Sam's photo in its middle, his name, one line, and Check live for a live product
// (owner, 30 Nov 2026: no Start a project here, the case CTA block below already has it). No "End of case study" label and no newsletter.
function CaseEnd({ live }) {
  return (
    <div className="end-mark end-case">
      <div className="ec-rule">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/sam-face-144.webp?v=1" width="96" height="96" alt="" loading="lazy" decoding="async" />
      </div>
      <p className="ec-name">Sam Vllaco<Verified /></p>
      <p className="ec-line">Like this work? Tell me what you are building.</p>
      {live ? (
      <div className="btn-row ec-btns">
          <a className="hero2-btn hero2-btn-light" href={live} target="_blank" rel="noopener">
            Check live
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M7 17 17 7M8 7h9v9" /></svg>
          </a>
      </div>
      ) : null}
    </div>
  );
}

// Articles end the same way as case studies (owner, 30 Nov 2026: "end of article should be like end of single work for
// consistency"): the hairline with Sam's photo, his name, one line with the date and reading time, then the sign-up.
function ArticleEnd({ date, minutes }) {
  const facts = [date ? `Published ${date}` : "", minutes ? `${minutes} min read` : ""].filter(Boolean).join(" · ");
  return (
    <div className="end-mark end-case">
      <div className="ec-rule">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/sam-face-144.webp?v=1" width="96" height="96" alt="" loading="lazy" decoding="async" />
      </div>
      <p className="ec-name">Sam Vllaco<Verified /></p>
      <p className="ec-line">Thanks for reading.{facts ? ` ${facts}.` : ""}</p>
      <div className="ec-sub"><EndSubscribe /></div>
    </div>
  );
}

export default function EndMark({ kind = "article", date, minutes, live }) {
  if (kind === "case study") return <CaseEnd live={live} />;
  if (kind === "article") return <ArticleEnd date={date} minutes={minutes} />;
  const host = live ? live.replace(/^https?:\/\//, "").replace(/\/$/, "") : "";
  const facts = [date ? `Published ${date}` : "", minutes ? `${minutes} min read` : ""].filter(Boolean).join(" · ");
  return (
    <div className="end-mark">
      <p className="end-rule"><span>End of {kind}</span></p>
      <div className="end-card">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/sam-face-144.webp?v=1" width="48" height="48" alt="" loading="lazy" decoding="async" />
        <div className="end-txt">
          <p className="end-h">Thanks for reading</p>
          <p className="end-p">{kind === "article" ? "Written" : "Designed and written"} by Sam Vllaco, UI/UX and product designer.{facts ? ` ${facts}.` : ""}{host ? <> Live at <a href={live} target="_blank" rel="noopener">{host}</a>.</> : null}</p>
          <EndSubscribe />
        </div>
        {live ? (
        <div className="btn-row end-btns">
          {live ? (
            <a className="hero2-btn hero2-btn-primary" href={live} target="_blank" rel="noopener">
              Check live
              <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M7 17 17 7M8 7h9v9" /></svg>
            </a>
          ) : null}
        </div>
        ) : null}
      </div>
    </div>
  );
}
