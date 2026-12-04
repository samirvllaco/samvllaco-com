import Link from "next/link";
import DotGlobe, { TimeStrip } from "./DotGlobe";
import { TESTIMONIALS } from "../lib/testimonials";
import TagTip from "./TagTip";
import TmNav from "./TmNav";

const Star = () => <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path fill="currentColor" d="m10 1.600 2.600 5.300 5.800.800-4.200 4.100 1 5.800L10 14.900l-5.200 2.700 1-5.800L1.600 7.700l5.800-.800L10 1.600Z" /></svg>;

// Client reviews on bordered cards: five stars, the quote, what the client endorsed and the project.
export default function Testimonials() {
  return (
    <section className="bx-sec" id="reviews" aria-labelledby="tm-h" data-bg="#0e0e10">
      <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true"><defs><linearGradient id="tm-star" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style={{ stopColor: "var(--star-hi)" }} /><stop offset=".55" style={{ stopColor: "var(--star)" }} /><stop offset="1" style={{ stopColor: "var(--star-lo)" }} /></linearGradient></defs></svg>
      <h2 id="tm-h">What clients say <span className="t2">after handover</span></h2>
      <p className="bx-lede">Don't just take my word for it. Here's what a few clients wrote, word for word.</p>
      {/* The score anchors the section (owner, 3 Dec 2026: "apply all", after Klarna, Glide and Zendesk on Mobbin), with
          arrows to move the rows (Klarna, Front). The globe card no longer repeats it (each fact shows once). */}
      <div className="tm-bar">
        <p className="tm-score"><span className="tm-stars" aria-hidden="true"><Star /><Star /><Star /><Star /><Star /></span><b>5.0</b><span>from 200+ client reviews</span></p>
        <TmNav />
      </div>
      <div className="tm-wrap">
      {/* Two rows that slide sideways as you scroll, so the reviews take two rows of height (owner, 27 Nov 2026: "make
          this a scroll animation while the user scrolls so it doesn't grab much height"). Without scroll timelines or
          with reduced motion, each row is a strip you swipe. */}
      <div className="tm-rows">
        {[TESTIMONIALS.slice(0, Math.ceil(TESTIMONIALS.length / 2)), TESTIMONIALS.slice(Math.ceil(TESTIMONIALS.length / 2))].map((row, r) => (
          <div className={`tm-row tm-row-${r ? "b" : "a"}`} key={r}>
            <div className="tm-track">
              {row.map((t, k) => { const i = r ? Math.ceil(TESTIMONIALS.length / 2) + k : k; return (
                <figure className="bx-card tm-card dark-island" key={i}>
                  <figcaption className="tm-top"><b>{t.project}</b><i><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path fill="#3b9bff" d="M12 1.800l2.500 1.800 3.100-.100 1 2.900 2.500 1.800-1 2.900 1 2.900-2.500 1.800-1 2.900-3.100-.100L12 21.400l-2.500-1.800-3.100.100-1-2.900L2.900 15l1-2.900-1-2.900 2.500-1.800 1-2.900 3.100.100L12 1.800Z" /><path fill="none" stroke="#fff" strokeWidth="2.200" strokeLinecap="round" strokeLinejoin="round" d="m8.300 12.200 2.500 2.500 4.900-5.200" /></svg>Verified review</i></figcaption>
                  <span className="tm-stars" role="img" aria-label={`Rated ${t.rating || "5.0"} out of 5`}><Star /><Star /><Star /><Star /><Star /><b>{t.rating || "5.0"}</b></span>
                  <blockquote>“{t.quote}”</blockquote>
                  <ul className="tm-tags" aria-label="Endorsed by the client">{t.tags.map((g, j) => <TagTip key={g} label={g} id={`tg-${i}-${j}`} />)}</ul>
                </figure>
              ); })}
            </div>
          </div>
        ))}
      </div>
      <Link prefetch={false} href="/book/" className="tm-world">
        <span className="tm-world-in">
          <b className="tm-world-t">Clients <span className="t2">worldwide</span></b>
          <TimeStrip />
        </span>
        <DotGlobe />
      </Link>
      </div>
    </section>
  );
}
