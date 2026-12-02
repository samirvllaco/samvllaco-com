// What each "measured with" tag on the Fixes panel means, shown as a small real screen of the method in a tooltip.
// (senior designer's Loom, 1 Dec 2026: "this one can open a beautiful tooltip showing more information ... when you show
// the design tokens, show the real screens of how a design token can look: variables with colors, tokens, light mode,
// dark mode, different screens, styles ... real, simple illustrations that grab attention"). Every screen is a crop of
// real portfolio work (2 Dec 2026), never a drawing made up for the tip.
const UI = {
  // A real heatmap from a store redesign (owner, 1 Dec 2026: "for heatmap we can beautifully show this screen, boxed"),
  // cropped to the hero and the category grid so no brand name shows.
  // eslint-disable-next-line @next/next/no-img-element
  Heatmaps: () => <img className="ft-shot" src="/work/heatmap-576.webp?v=1" width="576" height="276" alt="" loading="lazy" decoding="async" />,
  // Real redesign work (owner, 1 Dec 2026: "you can use some of this as well"): the live app next to the redesign, and
  // an annotated audit of what changed and why.
  // eslint-disable-next-line @next/next/no-img-element
  "A/B tests": () => <img className="ft-shot is-light" src="/work/tip-ab-576.webp?v=1" width="576" height="281" alt="" loading="lazy" decoding="async" />,
  // Real portfolio screens for every method (owner, 2 Dec 2026: "illustration should use images from portfolio or
  // sketches"), cropped to the part that shows the method: no code-drawn screens.
  // eslint-disable-next-line @next/next/no-img-element
  "Funnel data": () => <img className="ft-shot" src="/work/tip-funnel-480.webp?v=1" width="480" height="232" alt="" loading="lazy" decoding="async" />,
  // eslint-disable-next-line @next/next/no-img-element
  "Usability tests": () => <img className="ft-shot" src="/work/tip-usability-480.webp?v=1" width="480" height="232" alt="" loading="lazy" decoding="async" />,
  // eslint-disable-next-line @next/next/no-img-element
  "Drop-off data": () => <img className="ft-shot" src="/work/tip-dropoff-480.webp?v=1" width="480" height="232" alt="" loading="lazy" decoding="async" />,
  // eslint-disable-next-line @next/next/no-img-element
  "5-second tests": () => <img className="ft-shot" src="/work/tip-five-480.webp?v=1" width="480" height="232" alt="" loading="lazy" decoding="async" />,
  // eslint-disable-next-line @next/next/no-img-element
  "UI audit": () => <img className="ft-shot is-light" src="/work/tip-audit-576.webp?v=1" width="576" height="280" alt="" loading="lazy" decoding="async" />,
  // eslint-disable-next-line @next/next/no-img-element
  "Component library": () => <img className="ft-shot" src="/work/tip-library-480.webp?v=1" width="480" height="232" alt="" loading="lazy" decoding="async" />,
  // eslint-disable-next-line @next/next/no-img-element
  "Design tokens": () => <img className="ft-shot" src="/work/tip-tokens-480.webp?v=1" width="480" height="232" alt="" loading="lazy" decoding="async" />,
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
