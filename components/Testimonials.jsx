import RatingStars from "./RatingStars";
import { TESTIMONIALS } from "../lib/testimonials";

// Client reviews (rewritten 19 Dec 2026, owner: "not fan of how everything is laid out").
//
// This was a carousel: one quote at a time in a 760px column, 332px tall, auto-advancing every 6.5s with previous,
// pause and next controls. 200+ reviews at 5.0 is the strongest thing on the site and a visitor saw exactly one of
// them, with no way to tell there were two hundred more. ChatGPT, given only the measurements: "Your 200+ reviews are
// one of your strongest competitive advantages. Stop hiding them." Mobbin agrees: Instrument
// (mobbin.com/sites/sections/12b4d254-6b1d-4f8f-89be-df8eb77ca9c0) and YLLW
// (.../58d18fcd-9872-4a0b-b900-42ce4b1aa10c) both show every quote at once rather than rotating, and Complex Law
// (.../d10bbac5-ee67-4351-be93-f74762ca67d6) pairs the aggregate score with the individual reviews.
//
// Six real quotes, all of them shown, with the aggregate stated once beside the title. Quotes, projects and years come
// from lib/testimonials.js word for word (owner, 30 Nov 2026: client proof keeps full quotes, never trimmed).
//
// It is also a server component again: the carousel's state, timer, IntersectionObserver and visibility listeners are
// gone, which takes client JS off the home page rather than adding it (.claude/rules/speed.md).
//
// The time zone card used to hang off the foot of this section. It moved into the ongoing-support section that closes
// the page, where "will our hours overlap" is a question someone is actually asking (components/Engagements.jsx).

// `rating` is a string in lib/testimonials.js ("5.0"), not a number, so this compares the value and not the type.
// Six of the nine are 5.0; the rest keep their own ratings and are not shown here.
const SHOWN = TESTIMONIALS.filter((t) => Number(t.rating) === 5).slice(0, 6);

export default function Testimonials() {
  return (
    <section className="rv" id="reviews" aria-labelledby="tm-h" data-bg="#0e0e10">
      <header className="rv-head">
        <h2 id="tm-h">What clients <span className="t2">say</span></h2>
        <p className="rv-agg"><RatingStars rating={5} /><span><b>5.0</b> average from 200+ reviews worldwide</span></p>
      </header>
      <ul className="rv-grid" data-drag>
        {SHOWN.map((t) => (
          <li className="rv-card" key={t.project}>
            <RatingStars rating={t.rating} />
            <blockquote>&ldquo;{t.quote}&rdquo;</blockquote>
            <p className="rv-by">{t.project} · Client review · {t.when}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
