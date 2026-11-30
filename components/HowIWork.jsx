import CallIcon from "./CallIcon";
import HowIWorkMotion from "./HowIWorkMotion";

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
  ["Book a call", "30 minutes on your product. You get a fixed price in writing."],
  ["Send your requests", "Add them to the shared board: a Loom, a doc or a sketch is enough."],
  ["Get screens in 48h", "Most requests land in your own Figma within 48 hours, with a Loom."],
];

function Booking() {
  const days = [["Mon", 1], ["Tue", 2], ["Wed", 3], ["Thu", 4], ["Fri", 5]];
  return (
    <span className="hm hm-book" aria-hidden="true">
      <span className="hm-bar"><b>Product strategy call</b><span>30 min · Google Meet</span></span>
      <span className="hm-days">{days.map(([d, n]) => <span key={d} className={n === 2 ? "is-on" : undefined}><i>{d}</i><b>{n}</b></span>)}</span>
      <span className="hm-slots"><span>3:00 PM</span><span className="is-on">4:00 PM</span><span>5:00 PM</span><span>6:00 PM</span></span>
      <span className="hm-ok"><i /> Booked for Tue 4:00 PM. Fixed price in writing after the call.</span>
    </span>
  );
}

function Board() {
  const cols = [["Up next", ["Pricing page", "Empty states"]], ["In progress", ["Onboarding flow"]], ["Delivered", ["Dashboard redesign", "Settings"]]];
  return (
    <span className="hm hm-board" aria-hidden="true">
      <span className="hm-bar"><b>Requests</b><span>Shared board</span></span>
      <span className="hm-cols">
        {cols.map(([h, cards], k) => (
          <span key={h} className="hm-col"><i>{h} <em>{cards.length}</em></i>{cards.map((c) => <span key={c} className={`hm-card${k === 1 ? " is-now" : ""}${k === 2 ? " is-done" : ""}`}>{c}</span>)}</span>
        ))}
      </span>
      <span className="hm-loom"><span className="hm-face" /><span><b>Loom update</b><span>Onboarding, first pass · 2:14</span></span><span className="hm-play" /></span>
    </span>
  );
}

function Figma() {
  return (
    <span className="hm hm-figma" aria-hidden="true">
      <span className="hm-bar"><b>Your Figma</b><span>Onboarding flow</span><span className="hm-chip">Delivered in 46h</span></span>
      <span className="hm-frames">
        {["sprint", "redesign", "doc"].map((k, i) => (
          <span key={k} className="hm-frame"><i>Screen {i + 1}</i>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/work/hw/${k}-l.webp?v=3`} width="1120" height="700" alt="" loading="lazy" decoding="async" />
          </span>
        ))}
      </span>
    </span>
  );
}

const WORK = [
  { k: "book", t: "Book a call", d: "Pick a time that suits you", href: "/book/", Shot: Booking },
  { k: "board", t: "Send your requests", d: "One shared board, updates on Loom", href: "/services/", Shot: Board },
  { k: "figma", t: "Get screens in 48h", d: "In your own Figma from day one", href: "/work/", Shot: Figma },
];

export default function HowIWork() {
  return (
    <section className="hw band-light" id="how" aria-labelledby="hw-h" data-bg="#0e0e10">
      {/* Desktop: this column stays pinned while the cards on the right scroll past (owner, 26 Nov 2026). */}
      <div className="hw-side">
        <header className="hw-head">
          <h2 id="hw-h">UX audits, sprints and redesigns <span className="t2">for product teams</span></h2>
          <p>I find the gaps in your product&apos;s UI and UX and fix them, whether you have an app already or are starting from zero. You get the process of a design agency, with one senior designer doing every part of it.</p>
        </header>

        <ol className="hw-steps" aria-label="How working with me runs">
          {STEPS.map(([t, d], i) => (
            <li key={t}><span className="hw-n" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span><b>{t}</b><span>{d}</span></li>
          ))}
        </ol>

        <div className="hw-go">
          <span className="hw-btnw"><a className="hero2-btn hero2-btn-primary" href="/book/">Start a project<CallIcon /></a></span>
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
