// Small product screens drawn in code for "how working with me goes" (owner, 30 Nov 2026; DESIGN.md › Surfaces), used by
// How I work on the home page and How it works on every service page. Rebuilt the same evening after the owner's
// reference ("this is the perfect image of how I want people to see what I offer ... improve only the illustrations so
// they see what's happening"): each one is a dark, live-looking product panel where something is happening right now,
// a plan with done, working and waiting steps, a cursor that books a slot, a canvas where a screen is being selected,
// files arriving. Decorative (aria-hidden); the step's own words say the same. Loops wait for the first interaction and
// stop for reduced motion. Styles: the ".hx" block in globals.css.

import BoardLive from "./BoardLive";

const Check = () => <i className="hx-ok" />;
const Spin = () => <i className="hx-spin" />;
const Wait = () => <i className="hx-wait" />;
const Face = () => <span className="hx-face" />;
const Cursor = ({ cls = "" }) => (
  <svg className={`hx-cur ${cls}`} viewBox="0 0 24 24" width="20" height="20"><path d="M4.5 3.5 19.5 10l-6.6 2.1-2.7 6.4L4.5 3.5Z" /></svg>
);
const Steps = ({ title, items }) => (
  <span className="hx-card hx-plan">
    <span className="hx-k">{title}</span>
    {items.map(([t, s]) => (
      <span key={t} className={`hx-row${s === "now" ? " is-now" : ""}${s === "wait" ? " is-wait" : ""}`}>
        {s === "done" ? <Check /> : s === "now" ? <Spin /> : <Wait />}<b>{t}</b>
      </span>
    ))}
  </span>
);

// One workflow told across the three How I work screens (owner, 3 Dec 2026: "all cards on scroll appear as story
// telling ... it should feel like we are demonstrating the same workflow", "more interactive, easy to understand",
// "use empirical data"): you book Tue 4:00 PM, "Onboarding flow" is the request in progress on the board, and the same
// flow lands in your Figma 46 hours after it was sent (the promise is 48). Each scene plays its story once when it
// comes on screen ([data-on], set by HowIWorkMotion on the pinned stage and by HxPlay elsewhere); its parts can be
// clicked (data-hx): pick another day or time, move the queue, select another screen. Clicks stay inside the picture.
// The booking scene shows Sam's real free times from Cal.com in the visitor's own time zone (HxPlay); the toast books
// the time picked on /book/ (owner, 3 Dec 2026: "maybe even cal.com embed to make it real interactive").
export function Booking() {
  return (
    <span className="hx hx-book" aria-hidden="true">
      <span className="hx-msg"><Face /><span>Tell me about your product. Pick a time, it takes 15 minutes.</span></span>
      <span className="hx-card hx-cal">
        <span className="hx-k">Product strategy call · 15 min · <span data-hx-out="tz">your time</span></span>
        <span className="hx-days">{["Mon 1", "Tue 2", "Wed 3", "Thu 4"].map((d, k) => <span key={d} data-hx="day" className={k === 1 ? "is-on" : undefined}>{d}</span>)}</span>
        <span className="hx-slots">{["3:00 PM", "4:00 PM", "5:00 PM"].map((t, k) => <span key={t} data-hx="slot" className={k === 1 ? "hx-pick is-on" : undefined}>{t}</span>)}</span>
        <Cursor cls="hx-cur-book" />
      </span>
      <span className="hx-toast" data-hx="book"><Check /><b><span data-hx-out="when">Tue 4:00 PM</span> is free</b><span>Click to book it · fixed price in writing after the call</span><i className="hx-go" /></span>
    </span>
  );
}

// The request board is live: see BoardLive.jsx (the queue moves on, a new Loom update arrives).
export function Board() {
  return <BoardLive />;
}

export function Figma() {
  return (
    <span className="hx hx-canvas" aria-hidden="true">
      <span className="hx-msg"><Face /><span>Onboarding flow is in your Figma, with a Loom.</span></span>
      <span className="hx-card hx-board-c">
        <span className="hx-top"><span><b>Onboarding flow</b><span className="hx-live"><i />Your Figma · 3 screens</span></span><span className="hx-chip">Delivered in <b data-hx-out="hours">46</b>h</span></span>
        <span className="hx-frames">
          {["sprint", "redesign", "doc"].map((k) => (
            <span key={k} data-hx="frame" className={`hx-frame hx-frame-${k}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/work/hw/${k}-l.webp?v=3`} width="1120" height="700" alt="" loading="lazy" decoding="async" />
            </span>
          ))}
          <span className="hx-sel" data-track=""><i /><i /><i /><i /><em>Screen <span data-hx-out="screen">2</span> · 1440</em></span>
          <Cursor cls="hx-cur-sel" />
        </span>
        <span className="hx-sla"><span className="hx-sla-k">Request sent</span><span className="hx-sla-bar"><i /></span><span className="hx-sla-k">46h of 48h</span></span>
      </span>
    </span>
  );
}

export function Scope() {
  return (
    <span className="hx hx-scope" aria-hidden="true">
      <span className="hx-msg"><Face /><span>Here is the plan. Nothing starts before you say yes.</span></span>
      <Steps title="Example scope · 3 phases" items={[["Audit and plan · week 1", "done"], ["Screens and flows · weeks 2 to 3", "now"], ["Prototype and review · week 4", "wait"]]} />
      <span className="hx-toast"><Check /><b>Fixed price and timeline</b><span>In writing, before any work starts</span></span>
    </span>
  );
}

export function Handover() {
  return (
    <span className="hx hx-hand" aria-hidden="true">
      <Steps title="Handover · 4 files" items={[["Components", "done"], ["Colour and type tokens", "done"], ["Specs for developers", "done"], ["Clickable prototype", "now"]]} />
      <span className="hx-card hx-loom"><Face /><span><b>Loom walkthrough</b><span>How to build from the files · 6:40</span></span><i className="hx-play" /></span>
    </span>
  );
}
