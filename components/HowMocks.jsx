// Small product screens drawn in code for "how working with me goes" (owner, 30 Nov 2026; DESIGN.md › Surfaces): the
// booking, the written scope, the shared request board with a Loom update, the screens delivered in the client's own
// Figma and the handover. Used by How I work on the home page and How it works on every service page. Decorative:
// aria-hidden, the step's own words say the same. Styles: the ".hm" block in globals.css.
export function Booking() {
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

export function Board() {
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

export function Figma() {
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


export function Scope() {
  const rows = [["Audit and plan", "Week 1"], ["Screens and flows", "Weeks 2 to 3"], ["Prototype and review", "Week 4"]];
  return (
    <span className="hm hm-scope" aria-hidden="true">
      <span className="hm-bar"><b>Scope</b><span>Shared after the call</span></span>
      <span className="hm-rows">{rows.map(([t, w]) => <span key={t}><b>{t}</b><i>{w}</i></span>)}</span>
      <span className="hm-ok"><i /> Fixed price and timeline, in writing. Nothing starts before you say yes.</span>
    </span>
  );
}

export function Handover() {
  const files = ["Components", "Colour and type tokens", "Specs for developers", "Clickable prototype"];
  return (
    <span className="hm hm-hand" aria-hidden="true">
      <span className="hm-bar"><b>Handover</b><span>Your Figma and docs</span></span>
      <span className="hm-files">{files.map((f) => <span key={f}><i />{f}</span>)}</span>
      <span className="hm-loom"><span className="hm-face" /><span><b>Loom walkthrough</b><span>How to build from the files</span></span><span className="hm-play" /></span>
    </span>
  );
}
