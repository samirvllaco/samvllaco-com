"use client";
import { useState } from "react";
import { revealHorizontal } from "../lib/motion";
import { BOOK_URL } from "../lib/site";

// Before and after sliders, one per niche. Sample products drawn for this page; the dashboard after is the Kestrel case study screen.
// Left is a typical first AI draft, right is the same screen with the DESIGN.md rules applied.
const PAIRS = [
  { id: "site", label: "Marketing site", h: 1280, before: "/ebook/ba-before.webp?v=3", after: "/ebook/ba-after.webp?v=3", beforeAlt: "First AI draft of a sample invoicing site: vague headline, three buttons of equal weight and nine identical feature cards", afterAlt: "The same site with the DESIGN.md rules: dotted dark background, purple 3D buttons, a clear headline, a real invoice screen and a bento grid" },
  { id: "dash", label: "SaaS dashboard", h: 720, before: "/ebook/ba-crm-before.webp?v=1", after: "/ebook/ba-crm-after.webp?v=1", beforeAlt: "First AI draft of a contacts screen: six equal stat cards in random colors, five colored buttons and a table where every row looks the same", afterAlt: "Kestrel contacts screen from Sam's case study: a pipeline bar, a focused table with reply status and a detail panel for the selected lead" },
  { id: "store", label: "Online store", h: 880, before: "/ebook/ba-store-before.webp?v=2", after: "/ebook/ba-store-after.webp?v=1", beforeAlt: "First AI draft of a sample product page: long generic title, six equal boxes and four colored buttons", afterAlt: "The same product page with the rules: a short headline, one price, one main button and three clear benefits" },
  { id: "app", label: "Mobile app", h: 920, before: "/ebook/ba-mob-before.webp?v=2", after: "/ebook/ba-mob-after.webp?v=1", beforeAlt: "First AI draft of a sample fitness app: eight pastel tiles of equal weight and two competing buttons", afterAlt: "The same fitness app with the rules: one progress ring, quiet stat cards, one main button and a clean workout list" },
];

// The 768px copy of each image, for phones.
const small = (src) => src.replace(".webp", "-768.webp");

function Slider({ label, h, before, after, beforeAlt, afterAlt }) {
  const [v, setV] = useState(50);
  const mode = v <= 22 ? " is-after" : v >= 78 ? " is-before" : "";
  return (
    <div className={`ba-sl${mode}`} style={{ "--p": `${v}%` }}>
      <div className="ba-layer ba-b"><img src={before} srcSet={`${small(before)} 768w, ${before} 1280w`} sizes="(max-width: 720px) calc(100vw - 32px), 1100px" alt={beforeAlt} width="1280" height={h} loading="lazy" decoding="async" /><span>Before</span></div>
      <div className="ba-layer ba-a"><img src={after} srcSet={`${small(after)} 768w, ${after} 1280w`} sizes="(max-width: 720px) calc(100vw - 32px), 1100px" alt={afterAlt} width="1280" height={h} loading="lazy" decoding="async" /><span>After</span></div>
      <div className="ba-line" aria-hidden="true"><i /></div>
      <input type="range" min="0" max="100" value={v} onChange={(e) => setV(+e.target.value)} aria-label={`Compare before and after: ${label}`} />
      <a className="hero2-btn hero2-btn-primary ba-buy" href={BOOK_URL} target="_blank" rel="noopener" tabIndex={mode === " is-after" ? 0 : -1} aria-hidden={mode !== " is-after"}>Get the book for $12.99</a>
      <span className="ba-warn" aria-hidden="true">First AI draft</span>
    </div>
  );
}

export default function BeforeAfter() {
  const [tab, setTab] = useState(PAIRS[0].id);
  const cur = PAIRS.find((p) => p.id === tab);
  const onTabKey = (e, index) => {
    const next = e.key === "Home" ? 0 : e.key === "End" ? PAIRS.length - 1 : e.key === "ArrowRight" ? (index + 1) % PAIRS.length : e.key === "ArrowLeft" ? (index + PAIRS.length - 1) % PAIRS.length : -1;
    if (next < 0) return;
    e.preventDefault();
    const row = e.currentTarget.parentElement;
    const item = row.children[next];
    setTab(PAIRS[next].id);
    item.focus({ preventScroll: true });
    requestAnimationFrame(() => { if (item.isConnected) revealHorizontal(row, item); });
  };
  return (
    <section className="eb-sec ba" aria-labelledby="ba-h">
      <div className="eb-cov-h"><h2 id="ba-h">Before and <span className="t2">after</span></h2><img className="eb-cov" src="/book-cover.webp?v=3" width="300" height="400" alt="" loading="lazy" aria-hidden="true" /></div>
      <p className="eb-why-lede"><b className="ba-promise">Same app. Same features. Better design decisions.</b> Four sample products in four niches. Left is the first AI draft, breaking every rule in DESIGN.md. Right is the same screen with the rules applied. <em className="scr">Drag to compare.</em></p>
      <div className="ba-tabs" role="tablist" aria-label="Pick a niche">
        {PAIRS.map((p, index) => (
          <button key={p.id} type="button" role="tab" tabIndex={tab === p.id ? 0 : -1} onKeyDown={e => onTabKey(e, index)} id={`ba-t-${p.id}`} aria-selected={tab === p.id} aria-controls="ba-panel" onClick={e => { const item = e.currentTarget, row = item.parentElement; setTab(p.id); requestAnimationFrame(() => { if (item.isConnected) revealHorizontal(row, item); }); }} onFocus={e => { if (e.currentTarget.matches(":focus-visible")) revealHorizontal(e.currentTarget.parentElement, e.currentTarget, false); }}>{p.label}</button>
        ))}
      </div>
      <div className="ba-list" id="ba-panel" role="tabpanel" aria-labelledby={`ba-t-${tab}`}>
        <Slider key={cur.id} {...cur} />
      </div>
      <p className="ba-note">Sample products made for this page with fictional brands.</p>
    </section>
  );
}
