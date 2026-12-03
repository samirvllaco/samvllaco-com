"use client";
import { useState } from "react";
import { INDUSTRIES } from "../lib/industries";

// "Works with your design system" (owner, 3 Dec 2026: "I love this interactive part, we can do same", after
// diagram-figma.webflow.io's Genius card; the style and feel, not a copy). A small working kit built only from the
// site's tokens: radio, checkbox and toggles that switch, two buttons, a modal card, a component card with tabs, a
// components list cut by the card edge, and one accent token you can shuffle. Shuffling it recolours every control at
// once, which is the point: change a token once and every screen follows. Decorative copy, real controls.
const ACCENTS = [
  ["blue-500", "var(--blue-550)", "var(--white)"],
  ["blue-300", "var(--blue-300)", "var(--gray-950)"],
  ["green-500", "var(--green-500)", "var(--gray-950)"],
  ["rose-400", "var(--rose-400)", "var(--gray-950)"],
];
const CARDS = {
  Wallet: ["/work/tip-library-480.webp", "Banking app", "Cards, budgets and send again, 14 components."],
  Charts: ["/work/tip-dropoff-480.webp", "Dashboard", "Bars, lines and tooltips from one chart kit."],
  Rooms: ["/work/tip-tokens-480.webp", "Interior app", "Room editor, style quiz and 3D previews."],
};
const ico = (i) => INDUSTRIES[i] && INDUSTRIES[i].icon;
const LIST = [
  [0, "Dashboards", "Charts, tables and filters that stay readable"],
  [1, "AI features", "Prompts, answers and loading states"],
  [2, "Checkout", "Plans, cards and receipts"],
  [5, "Stores", "Products, carts and orders"],
];
const Svg = ({ d }) => <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d={d} /></svg>;

export default function DsPlay({ title = "Works with your design system", lede = "Every screen I hand over uses your tokens and components, so it stays consistent as the product grows." }) {
  const [acc, setAcc] = useState(0);
  const [tab, setTab] = useState("Wallet");
  const [on, setOn] = useState({ r1: false, c1: false, t1: false, t2: true, c2: false, r2: false });
  const [done, setDone] = useState(false);
  const flip = (k) => setOn((s) => ({ ...s, [k]: !s[k] }));
  const [name, col, ink] = ACCENTS[acc];
  const card = CARDS[tab];
  return (
    <div className="dsp" style={{ "--dsp-acc": col, "--dsp-on": ink }}>
      <div className="dsp-head">
        <h3>{title}</h3>
        <p>{lede}</p>
      </div>
      <div className="dsp-kit">
        <div className="dsp-modal" aria-live="polite">
          <span className="dsp-modal-ico"><Svg d={ico(6)} /></span>
          <b>{done ? "Back to work" : "Release shipped"}</b>
          <p>{done ? "Your next request is up first on the board." : "The new pricing page is live for every user."}</p>
          <button type="button" className="dsp-btn dsp-sec" onClick={() => setDone((v) => !v)}>{done ? "Undo" : "Continue"}</button>
        </div>
        <div className="dsp-col">
          <div className="dsp-row">
            <button type="button" role="radio" aria-checked={on.r1} aria-label="Option one" className="dsp-radio" onClick={() => flip("r1")} />
            <button type="button" role="checkbox" aria-checked={on.c1} aria-label="Remember me" className="dsp-check" onClick={() => flip("c1")} />
            <button type="button" role="switch" aria-checked={on.t1} aria-label="Email updates" className="dsp-tog" onClick={() => flip("t1")} />
          </div>
          <button type="button" className="dsp-btn dsp-pri">Upgrade</button>
          <button type="button" className="dsp-btn dsp-sec">Cancel</button>
          <div className="dsp-row">
            <button type="button" role="switch" aria-checked={on.t2} aria-label="Dark mode" className="dsp-tog" onClick={() => flip("t2")} />
            <button type="button" role="checkbox" aria-checked={on.c2} aria-label="Weekly report" className="dsp-check" onClick={() => flip("c2")} />
            <button type="button" role="radio" aria-checked={on.r2} aria-label="Option two" className="dsp-radio" onClick={() => flip("r2")} />
          </div>
        </div>
        <div className="dsp-col dsp-mid">
          <div className="dsp-tabs" role="tablist" aria-label="Component examples">
            {Object.keys(CARDS).map((k) => <button key={k} type="button" role="tab" aria-selected={tab === k} onClick={() => setTab(k)}>{k}</button>)}
          </div>
          <div className="dsp-card">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img key={tab} src={card[0]} width="480" height="232" alt="" loading="lazy" decoding="async" />
            <p className="dsp-card-t"><b>{tab}</b><span>{card[1]}</span></p>
            <p className="dsp-card-l">{card[2]}</p>
          </div>
          <button type="button" className="dsp-token" onClick={() => setAcc((a) => (a + 1) % ACCENTS.length)}>
            <i aria-hidden="true" />
            <span><em>--accent</em> {name}</span>
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5" /></svg>
            <span className="sr-only">Shuffle the accent token</span>
          </button>
        </div>
        <ul className="dsp-list" aria-label="Components I design">
          {LIST.map(([i, t, l]) => <li key={t}><Svg d={ico(i)} /><span><b>{t}</b>{l}</span></li>)}
        </ul>
      </div>
    </div>
  );
}
