"use client";
import { useMemo, useState } from "react";
import CopyBlock from "../CopyBlock";
import { contrastColor, contrastRatio, contrastingInk, normalizeHex } from "../../lib/color-contrast.mjs";

// DESIGN.md generator (28 Nov 2026): the template from /writing/design-md-template/, filled with the visitor's
// own values. Everything runs in the browser; nothing is sent anywhere.
const TYPES = {
  dash: ["SaaS dashboard", `## Dashboard rules
- The first screen answers one question: the decision a user makes here.
- One headline number per dashboard, the largest text on the page, with its change against last period beside it.
- One trend chart and one table on the first screen. Everything else goes below the fold or into a detail page.
- Charts: --accent for the main series, --text-2 for comparison. No more than 3 series. Every chart has a date range the user can change.
- Tables: sticky header, sortable columns, a filter bar above, pagination of 50. Numbers right-aligned with tabular figures.
- New accounts see an empty state with one action that brings in their first data, never an empty chart.`],
  app: ["Web app", `## App rules
- Every screen exists for one action. That action is the only primary button on the screen.
- Navigation: a left sidebar with 5 to 7 items on desktop, a bottom bar or menu on phones. The current page is always marked.
- Forms: one column, labels above fields, the primary button at the end of the form.
- Settings and destructive actions sit apart from everyday actions. Delete always asks to confirm.`],
  land: ["Landing page", `## Landing page rules
- One page, one goal. That button is the only primary button on the page.
- Hero: a headline under 10 words on what the user gets, one line on how, the button, then proof (a number, logos or one quote).
- Sections in this order: problem, how it works in 3 steps, product shot, proof, next step, FAQ, final call.
- Text columns no wider than 680. Sections 96 apart on desktop.
- No stock photos of people. Show the product.`],
  mobile: ["Mobile app", `## Mobile rules
- Touch targets at least 44 by 44. Primary actions sit in the bottom third of the screen.
- One primary button per screen, full width, 16 from the screen edges.
- Tab bar with 3 to 5 items, icon and label, never icon alone.
- Respect safe areas. Nothing important within 16 of the screen edge.`],
};
const SHAPES = { sharp: ["Sharp", 4, 6], balanced: ["Balanced", 8, 12], round: ["Round", 12, 16] };
const THEMES = {
  light: ["Light", { text: "#0F172A", text2: "#475569", border: "#E2E8F0", bg: "#FFFFFF", surface: "#F8FAFC" }],
  dark: ["Dark", { text: "#F5F5F7", text2: "#A1A1AA", border: "#27272A", bg: "#0E0E10", surface: "#18181B" }],
};

function build({ product, type, accent, link, indicator, font, shape, theme }) {
  const t = THEMES[theme][1];
  const [, r1, r2] = SHAPES[shape];
  const onAccent = contrastingInk(accent);
  return `# DESIGN.md

Read this before any UI work. If a request would break a rule here, say which rule and ask first.

## Product
${product.trim() || "One sentence: who uses this app and the one job it does for them."}

## Spacing
- Scale: 4, 8, 12, 16, 24, 32, 48, 64. No other values.
- Inside cards and inputs: 16. Between cards: 24. Between page sections: 48 on mobile, 64 on desktop.
- A heading and its paragraph sit 8 apart. The next group starts 24 below.

## Type
- Family: ${font.trim() || "Inter"} for everything.
- Sizes: 12, 14, 16, 20, 24, 32, 48. No other sizes.
- Body 16/24. Secondary text 14/20. Page title 32/40.
- Weights: 400 for text, 600 for headings and buttons. Nothing heavier.

## Color
- --accent ${accent}: primary button fill. Text on the accent: ${onAccent}.
- --link ${link}: underline links and use this for active navigation text.
- --indicator ${indicator}: focus rings, meaningful icons and primary button outlines where the fill does not reach 3:1 against its surroundings.
- --text ${t.text}, --text-2 ${t.text2}, --border ${t.border}, --bg ${t.bg}, --surface ${t.surface}.
- --danger #DC2626, --success #16A34A: only for errors and confirmations.
- No gradients. Use the role colors above on the specified backgrounds. Recheck 4.5:1 for text and 3:1 for meaningful indicators on any additional surface.

## Shape
- Radius: ${r1} for buttons and inputs, ${r2} for cards and dialogs. Nothing else.
- Cards: 1px --border, no shadow. One shadow only, on menus and dialogs: 0 8px 24px rgba(0,0,0,.12).

## Components
- Buttons: one primary per screen, filled --accent. Secondary: --bg with a 1px --border. Height 40, padding 0 16.
- Every button has default, hover, focus (2px --indicator ring, 2px offset), disabled and loading states.
- Inputs: visible label above, 40 high, error message under the field in --danger.
- Tables: numbers right-aligned with tabular figures, header row sticky, 48 row height.

## States
- Empty: one line saying what will appear here, one line on why it matters, one button with a verb and an object.
- Loading: a skeleton in the shape of the real layout. Nothing moves when the data arrives.
- Error: what happened, then how to fix it. No error codes in the message.
- Success: say what happened and what is next.

${TYPES[type][1]}

## Copy
- Buttons are a verb and an object: "Create invoice", never "Submit" or "Get started".
- Sentence case everywhere. No exclamation marks.

## Before you finish a task
List every rule from this file that the change touches, and confirm each one holds.
`;
}

function Seg({ legend, opts, value, set }) {
  return (
    <fieldset><legend>{legend}</legend>
      <div className="cc2-seg">{Object.entries(opts).map(([k, [l]]) => <button type="button" key={k} aria-pressed={value === k} onClick={() => set(k)}>{l}</button>)}</div>
    </fieldset>
  );
}

export default function DesignMdGen() {
  const [product, setProduct] = useState("");
  const [type, setType] = useState("dash");
  const [accIn, setAccIn] = useState("#2563EB");
  const [accent, setAccent] = useState("#2563EB");
  function changeAccent(value) {
    setAccIn(value);
    const color = normalizeHex(value);
    if (color) setAccent(color);
  }
  const [font, setFont] = useState("Inter");
  const [shape, setShape] = useState("balanced");
  const [theme, setTheme] = useState("light");
  const { bg, surface } = THEMES[theme][1];
  const link = contrastColor(accent, [bg, surface], 4.5);
  const indicator = contrastColor(accent, [bg, surface], 3);
  const md = useMemo(() => build({ product, type, accent, link, indicator, font, shape, theme }), [product, type, accent, link, indicator, font, shape, theme]);
  const validAccent = Boolean(normalizeHex(accIn));
  const bgRatio = contrastRatio(accent, bg);
  const colorNote = !validAccent ? "Enter a 3- or 6-digit hex color. The draft uses the last valid color."
    : link === accent ? `Your accent has ${bgRatio.toFixed(2)}:1 contrast on the page and passes for link text.`
    : `Your accent has ${bgRatio.toFixed(2)}:1 contrast on the page. The draft uses ${link} for text links${indicator === accent ? "." : ` and ${indicator} for icons and focus rings.`}`;
  return (
    <div className="tl-box dm-tool">
      <div className="cc2-in">
        <label className="dm-f"><span>What does your product do, and for whom?</span>
          <span className="cc-in"><input type="text" value={product} onChange={(e) => setProduct(e.target.value)} placeholder="An invoicing app that helps freelancers get paid faster." /></span>
        </label>
        <Seg legend="What are you building?" opts={TYPES} value={type} set={setType} />
        <div className="cc-ins">
          <div className="cc-field"><label htmlFor="accent-hex">Accent color</label>
            <span className="cc-in"><input type="color" value={accent} onChange={(e) => changeAccent(e.target.value)} aria-label="Accent color picker" /><input id="accent-hex" type="text" value={accIn} onChange={(e) => changeAccent(e.target.value)} spellCheck="false" aria-invalid={!validAccent} aria-describedby="accent-contrast" /></span>
          </div>
          <label><span>Font</span>
            <span className="cc-in"><input type="text" value={font} onChange={(e) => setFont(e.target.value)} spellCheck="false" /></span>
          </label>
        </div>
        <Seg legend="Corners" opts={SHAPES} value={shape} set={setShape} />
        <Seg legend="Theme" opts={THEMES} value={theme} set={setTheme} />
        <p id="accent-contrast" className="dm-note" aria-live="polite">{colorNote}</p>
      </div>
      <h2 className="dm-out-h">Your DESIGN.md</h2>
      <CopyBlock text={md} />
      <p className="dm-note">Save it as DESIGN.md in the root of your project, then tell your AI tool to read it before any UI work. <a href="/writing/design-md-template/">Where each tool reads it</a>.</p>
    </div>
  );
}
