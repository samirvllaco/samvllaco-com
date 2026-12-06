import CallIcon from "./CallIcon";
import HowIWorkMotion from "./HowIWorkMotion";
import { Booking, Board, Figma } from "./HowMocks";

// Home: what Sam does for product teams, said plainly (owner, 25 Nov 2026: audits, UI/UX sprints, fixing gaps,
// improving the product, redesigning from zero or picking up an existing app; "design agency, me style").
// The steps every engagement follows on the left, one screen per step on the right.
// Desktop (26 Nov 2026, after grafit.agency): heading, steps and the call button stay pinned on the left while the cards
// scroll on the right, and the steps light up one by one as you scroll (CSS scroll timeline, no JS).
// Server component, no JS.
// The right column shows the work, not paragraphs (owner, 27 Nov 2026: "too much content, I want the design to do
// the talk"), one screen at a time (owner, same day: "for each scroll show only one screen, animated, not multiple"):
// each step has its screen; on desktop they swap in a pinned frame as the steps light up (same scroll timeline).
// Phones and browsers without scroll timelines get a row you swipe, one screen per view.
// Three buying steps (owner, 30 Nov 2026, after designjoy.co: "turn How I work into three buying steps: book a call,
// send your requests, get screens in 48h" and "show the working setup: a board where requests queue up, Loom updates,
// files in their own Figma"). Each step's screen is drawn in code: the booking, the request board with a Loom update,
// and the delivered screens in the client's own Figma. The old five steps (Audit to Hand over) were replaced at the
// owner's request; their screen images stay in public/work/hw/.
const STEPS = [
  ["Book a call", "15 minutes on your product. You get a fixed price in writing."],
  ["Send your requests", "Add them to the shared board: a Loom, a doc or a sketch is enough."],
  ["Review your screens", "Most small design requests are ready within 48 hours, with a Loom walkthrough."],
];

const WORK = [
  { k: "book", t: "Book a call", d: "Pick a time that suits you", href: "/book/", Shot: Booking },
  { k: "board", t: "Send your requests", d: "One shared board, updates on Loom", href: "/services/", Shot: Board },
  { k: "figma", t: "Review your screens", d: "In your own Figma from day one", href: "/work/", Shot: Figma },
];

export default function HowIWork() {
  return (
    <section className="hw band-light" id="how" aria-labelledby="hw-h" data-bg="#0e0e10">
      {/* Desktop: this column stays pinned while the cards on the right scroll past (owner, 26 Nov 2026). */}
      <div className="hw-side">
        <header className="hw-head">
          <h2 id="hw-h">From your first request <span className="t2">to finished screens</span></h2>
          <p>Whether users get stuck in your existing app or you&apos;re starting from an idea, I agree the problem, the scope and the next deliverable with you before work begins. You work directly with me.</p>
        </header>

        <ol className="hw-steps" aria-label="How working with me runs">
          {STEPS.map(([t, d], i) => (
            <li key={t}><span className="hw-n" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span><b id={`hw-title-${i}`}>{t}</b><span id={`hw-desc-${i}`}>{d}</span><button className="hw-step-trigger" type="button" aria-labelledby={`hw-title-${i} hw-desc-${i}`} /></li>
          ))}
        </ol>

        {/* What every step comes with (owner, 3 Dec 2026: "apply all", after Function's tick lists on Mobbin): one row
            of ticks above the button, so the steps keep their height while the pinned column scrolls. */}
        <ul className="hw-gets" aria-label="Every step comes with">
          {["Fixed price in writing", "Your own Figma from day one", "A Loom with every delivery"].map((t) => (
            <li key={t}><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>{t}</li>
          ))}
        </ul>

        <div className="hw-go">
          <span className="hw-btnw"><a className="hero2-btn hero2-btn-primary" href="/book/">Discuss your project<CallIcon /></a></span>
          <p>You get a plan and a fixed price before any work starts.</p>
        </div>
      </div>

      <div className="hw-main">
        <ul className="hw-stage" aria-label="The three steps, shown">
          {WORK.map((w) => (
            <li key={w.k}>
              <a href={w.href}>
                <span className="hw-shot"><w.Shot /></span>
                <span className="hw-cap"><span className="hw-tt">{w.t}</span><span className="hw-td">{w.d}</span></span>
              </a>
            </li>
          ))}
        </ul>
      </div>
      <HowIWorkMotion />
    </section>
  );
}
