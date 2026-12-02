// Small product screens drawn in code for "how working with me goes" (owner, 30 Nov 2026; DESIGN.md › Surfaces), used by
// How I work on the home page and How it works on every service page. Rebuilt the same evening after the owner's
// reference ("this is the perfect image of how I want people to see what I offer ... improve only the illustrations so
// they see what's happening"): each one is a dark, live-looking product panel where something is happening right now,
// a plan with done, working and waiting steps, a cursor that books a slot, a canvas where a screen is being selected,
// files arriving. Decorative (aria-hidden); the step's own words say the same. Loops wait for the first interaction and
// stop for reduced motion. Styles: the ".hx" block in globals.css.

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

export function Booking() {
  return (
    <span className="hx hx-book" aria-hidden="true">
      <span className="hx-msg"><Face /><span>Tell me about your product. Pick a time, it takes 30 minutes.</span></span>
      <span className="hx-card hx-cal">
        <span className="hx-k">Product strategy call · 30 min</span>
        <span className="hx-days">{["Mon 1", "Tue 2", "Wed 3", "Thu 4"].map((d, k) => <span key={d} className={k === 1 ? "is-on" : undefined}>{d}</span>)}</span>
        <span className="hx-slots"><span>3:00 PM</span><span className="hx-pick">4:00 PM</span><span>5:00 PM</span></span>
        <Cursor cls="hx-cur-book" />
      </span>
      <span className="hx-toast"><Check /><b>Booked: Tue 4:00 PM</b><span>Fixed price in writing after the call</span></span>
    </span>
  );
}

export function Board() {
  return (
    <span className="hx hx-board" aria-hidden="true">
      <span className="hx-msg"><Face /><span>On it. Here is the queue, one request at a time.</span></span>
      <Steps title="Requests · 4" items={[["Dashboard redesign", "done"], ["Pricing page", "done"], ["Onboarding flow", "now"], ["Empty states", "wait"]]} />
      <span className="hx-card hx-loom"><Face /><span><b>Loom update</b><span>Onboarding, first pass · 2:14</span></span><i className="hx-play" /></span>
    </span>
  );
}

export function Figma() {
  return (
    <span className="hx hx-canvas" aria-hidden="true">
      <span className="hx-card hx-board-c">
        <span className="hx-top"><span><b>Onboarding</b><span className="hx-live"><i />Live · 4/6</span></span><span className="hx-chip">Delivered in 46h</span></span>
        <span className="hx-frames">
          {["sprint", "redesign", "doc"].map((k) => (
            <span key={k} className={`hx-frame hx-frame-${k}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/work/hw/${k}-l.webp?v=3`} width="1120" height="700" alt="" loading="lazy" decoding="async" />
            </span>
          ))}
          <span className="hx-sel" data-track=""><i /><i /><i /><i /><em>Screen 2 · 1440</em></span>
          <Cursor cls="hx-cur-sel" />
        </span>
      </span>
    </span>
  );
}

export function Scope() {
  return (
    <span className="hx hx-scope" aria-hidden="true">
      <span className="hx-msg"><Face /><span>Here is the plan. Nothing starts before you say yes.</span></span>
      <Steps title="Scope · 3 phases" items={[["Audit and plan · week 1", "done"], ["Screens and flows · weeks 2 to 3", "now"], ["Prototype and review · week 4", "wait"]]} />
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
