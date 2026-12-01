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
  // A real heatmap from a store redesign (owner, 1 Dec 2026: "for heatmap we can beautifully show this screen, boxed"),
  // cropped to the hero and the category grid so no brand name shows.
  // eslint-disable-next-line @next/next/no-img-element
  Heatmaps: () => <img className="ft-shot" src="/work/heatmap-576.webp?v=1" width="576" height="276" alt="" loading="lazy" decoding="async" />,
  // Real redesign work (owner, 1 Dec 2026: "you can use some of this as well"): the live app next to the redesign, and
  // an annotated audit of what changed and why.
  // eslint-disable-next-line @next/next/no-img-element
  "A/B tests": () => <img className="ft-shot is-light" src="/work/tip-ab-576.webp?v=1" width="576" height="281" alt="" loading="lazy" decoding="async" />,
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
  // eslint-disable-next-line @next/next/no-img-element
  "UI audit": () => <img className="ft-shot is-light" src="/work/tip-audit-576.webp?v=1" width="576" height="280" alt="" loading="lazy" decoding="async" />,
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
          ["surface/card", "--white", "--gray-900"],
          ["text/primary", "--gray-900", "--gray-50"],
          ["action/primary", "--blue-500", "--blue-300"],
          ["border/subtle", "--gray-200", "--gray-700"],
        ].map(([n, ca, cb]) => (
          <span key={n} className="ft-vr"><b>{n}</b><em><i style={{ background: `var(${ca})` }} /></em><em><i style={{ background: `var(${cb})` }} /></em></span>
        ))}
      </span>
      <span className="ft-modes">
        {["light", "dark"].map((m) => (
          <span key={m} className={`ft-mode is-${m}`}>
            <span className="ft-mc"><i className="ft-av" /><span className="ft-l w60" /><span className="ft-btn">Continue</span></span>
          </span>
        ))}
      </span>
    </span>
  ),
};

export const FIX_TIPS = {
  Heatmaps: "I see where people click, stall and stop scrolling.",
  "A/B tests": "I test the live version against the redesign and keep the one that wins.",
  "Funnel data": "I find the step where most people leave, and fix that one first.",
  "Usability tests": "I watch real people try a task and note where they get stuck.",
  "Drop-off data": "I track where new users leave their first session.",
  "5-second tests": "I show the page for five seconds, then ask what you do.",
  "UI audit": "I mark what changes on every screen, and which UX rule it follows.",
  "Component library": "Every part your team builds with, with all its states, in one place.",
  "Design tokens": "Colours, type and spacing as named values, in light and dark.",
};

export function TipScreen({ label }) {
  const C = UI[label];
  return C ? <C /> : null;
}
