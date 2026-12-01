// What each "measured with" tag on the Fixes panel means, shown as a small real screen of the method in a tooltip
// (senior designer's Loom, 1 Dec 2026: "this one can open a beautiful tooltip showing more information ... when you show
// the design tokens, show the real screens of how a design token can look: variables with colors, tokens, light mode,
// dark mode, different screens, styles ... real, simple illustrations that grab attention"). Drawn in code with the site's
// tokens, so it stays sharp at any size. No figures: the screens show the method, never an invented result.
const Page = ({ children, className = "" }) => (
  <span className={`ft-page ${className}`}>
    <span className="ft-bar"><i /><i /><i /></span>
    {children}
  </span>
);

const UI = {
  Heatmaps: () => (
    <Page className="ft-heat">
      <span className="ft-l w60" /><span className="ft-l w40" /><span className="ft-btn">Get started</span>
      <span className="ft-card" /><span className="ft-fold">Fold</span>
      <i className="ft-hot h1" /><i className="ft-hot h2" /><i className="ft-hot h3" />
    </Page>
  ),
  "A/B tests": () => (
    <span className="ft-ab">
      {["A", "B"].map((v) => (
        <span key={v} className={`ft-var${v === "B" ? " is-win" : ""}`}>
          <b>Version {v}</b>
          <Page><span className="ft-l w60" />{v === "A" ? <span className="ft-l w40" /> : null}<span className={`ft-btn${v === "B" ? " is-big" : ""}`}>{v === "A" ? "Learn more" : "Start free"}</span></Page>
          <span className="ft-meter"><i style={{ "--w": v === "A" ? "46%" : "78%" }} /></span>
          {v === "B" ? <em>Kept</em> : <em>Dropped</em>}
        </span>
      ))}
    </span>
  ),
  "Funnel data": () => (
    <span className="ft-funnel">
      {[["Visit", 100], ["Sign-up", 64], ["Onboarding", 30], ["Paid", 22]].map(([l, w], k) => (
        <span key={l} className={k === 2 ? "is-drop" : undefined}><b>{l}</b><i style={{ "--w": `${w}%` }} />{k === 2 ? <em>Biggest drop</em> : null}</span>
      ))}
    </span>
  ),
  "Usability tests": () => (
    <span className="ft-video">
      <Page><span className="ft-l w60" /><span className="ft-field" /><span className="ft-btn">Invite</span><i className="ft-cur" /></Page>
      <span className="ft-task">Task: invite a teammate</span>
      <span className="ft-track"><i className="m1" /><i className="m2" /><i className="m3" /></span>
      <span className="ft-note"><b>Stuck</b> looked for Invite in Settings</span>
    </span>
  ),
  "Drop-off data": () => (
    <span className="ft-steps">
      {["Account", "Profile", "Connect data", "First report", "Invite"].map((l, k) => (
        <span key={l} className={k === 2 ? "is-drop" : undefined} style={{ "--h": [96, 84, 44, 38, 34][k] }}><i /><b>{k + 1}</b><em>{l}</em></span>
      ))}
    </span>
  ),
  "5-second tests": () => (
    <span className="ft-five">
      <Page><span className="ft-l w60" /><span className="ft-l w40" /><span className="ft-btn">Book a demo</span></Page>
      <span className="ft-q">
        <span className="ft-ring"><svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="15" /><circle className="on" cx="18" cy="18" r="15" /></svg><b>5s</b></span>
        <span><b>What does this company do?</b><em>Asked right after the page hides</em></span>
      </span>
    </span>
  ),
  "UI audit": () => (
    <span className="ft-audit">
      <Page><span className="ft-l w60" /><span className="ft-l w40" /><span className="ft-card" /><span className="ft-btn">Continue</span>
        <i className="ft-pin p1">1</i><i className="ft-pin p2">2</i><i className="ft-pin p3">3</i></Page>
      <span className="ft-list"><span><i>1</i>Two type sizes for one heading</span><span><i>2</i>Gap off the 4px grid</span><span><i>3</i>Button text fails contrast</span></span>
    </span>
  ),
  "Component library": () => (
    <span className="ft-lib">
      <span className="ft-row"><em>Button</em><span className="ft-btn">Default</span><span className="ft-btn is-hover">Hover</span><span className="ft-btn is-off">Disabled</span></span>
      <span className="ft-row"><em>Input</em><span className="ft-field">Email</span><span className="ft-field is-focus">sam@</span></span>
      <span className="ft-row"><em>Toggle</em><span className="ft-tog" /><span className="ft-tog is-on" /><em>Chip</em><span className="ft-chip">Active</span></span>
    </span>
  ),
  "Design tokens": () => (
    <span className="ft-tok">
      <span className="ft-vars">
        <span className="ft-vh"><b>Color</b><em>Light</em><em>Dark</em></span>
        {[
          ["surface/page", "gray-50", "gray-950", "--gray-50", "--gray-950"],
          ["surface/card", "white", "gray-900", "--white", "--gray-900"],
          ["text/primary", "gray-900", "gray-50", "--gray-900", "--gray-50"],
          ["text/muted", "gray-500", "gray-400", "--gray-500", "--gray-400"],
          ["action/primary", "blue-500", "blue-300", "--blue-500", "--blue-300"],
        ].map(([n, a, b, ca, cb]) => (
          <span key={n} className="ft-vr"><b>{n}</b><em><i style={{ background: `var(${ca})` }} />{a}</em><em><i style={{ background: `var(${cb})` }} />{b}</em></span>
        ))}
      </span>
      <span className="ft-modes">
        {["light", "dark"].map((m) => (
          <span key={m} className={`ft-mode is-${m}`}>
            <span className="ft-mc"><i className="ft-av" /><span className="ft-l w60" /><span className="ft-l w40" /><span className="ft-btn">Continue</span></span>
            <em>{m === "light" ? "Light" : "Dark"}</em>
          </span>
        ))}
      </span>
      <span className="ft-styles"><i>space/4 to 48</i><i>radius/8</i><i>text/body 16/24</i></span>
    </span>
  ),
};

export const FIX_TIPS = {
  Heatmaps: "I see where people click, stall and stop scrolling.",
  "A/B tests": "I ship two versions to the same traffic and keep the one that wins.",
  "Funnel data": "I find the step where most people leave, and fix that one first.",
  "Usability tests": "I watch real people try a task and note where they get stuck.",
  "Drop-off data": "I track where new users leave their first session.",
  "5-second tests": "I show the page for five seconds, then ask what the company does.",
  "UI audit": "I mark every spacing, type and contrast break across your screens.",
  "Component library": "Every part your team builds with, with all its states, in one place.",
  "Design tokens": "Colours, type, spacing and radius as named variables, with light and dark modes, so code and design use the same values.",
};

export function TipScreen({ label }) {
  const C = UI[label];
  return C ? <C /> : null;
}
