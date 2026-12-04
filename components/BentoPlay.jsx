"use client";
import { useEffect, useRef, useState } from "react";

// Design and Build cells of the home bento (Loom feedback, 4 Dec 2026: "on design use real Figma layers ... build, we
// show code, CSS, HTML, smart CSS calculations on how to make a button better, dark mode, light mode"). Small, real and
// playable: the layers select parts of a sign-up card, the card switches light and dark, the button shows a toast; the
// code computes a pill's padding from its radius, the way I set buttons on every project.

const LAYERS = [
  { id: "frame", name: "Sign up / Desktop", kind: "frame", depth: 0 },
  { id: "card", name: "Card", kind: "auto", depth: 1 },
  { id: "input", name: "Input / Email", kind: "comp", depth: 2 },
  { id: "btn", name: "Button / Primary", kind: "comp", depth: 2 },
  { id: "toast", name: "Toast / Success", kind: "comp", depth: 1 },
];
const KIND = {
  frame: "M4 9h16M4 15h16M9 4v16M15 4v16",
  auto: "M5 5h14v14H5zM9 9h6v6H9z",
  comp: "M12 3l4 4-4 4-4-4zM12 13l4 4-4 4-4-4z",
};

export function DesignPlay() {
  const [sel, setSel] = useState("btn");
  const [dark, setDark] = useState(true);
  const [toast, setToast] = useState(false);
  const t = useRef(0);
  useEffect(() => () => clearTimeout(t.current), []);
  const ping = () => { setSel("toast"); setToast(true); clearTimeout(t.current); t.current = setTimeout(() => setToast(false), 2200); };
  const pick = (id) => { setSel(id); if (id === "toast") ping(); };
  const on = (id) => (sel === id ? " is-sel" : "");
  return (
    <div className="dp" data-dark={dark ? "1" : "0"}>
      <ul className="dp-layers" aria-label="Figma layers">
        {LAYERS.map((l) => (
          <li key={l.id}>
            <button type="button" className={`dp-row${on(l.id)}`} style={{ "--d": l.depth }} onClick={() => pick(l.id)} aria-pressed={sel === l.id}>
              <svg viewBox="0 0 24 24" width="12" height="12" aria-hidden="true"><path d={KIND[l.kind]} /></svg>
              <span>{l.name}</span>
            </button>
          </li>
        ))}
      </ul>
      <div className={`dp-stage${on("frame")}`}>
        <button type="button" className="dp-theme" onClick={() => setDark((v) => !v)} aria-label={dark ? "Show the light theme" : "Show the dark theme"}>
          <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">{dark ? <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" /> : <path d="M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10ZM12 1v3M12 20v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M1 12h3M20 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1" />}</svg>
        </button>
        <div className={`dp-card${on("card")}`}>
          <b>Create account</b>
          <span className={`dp-in${on("input")}`}>you@company.com</span>
          <button type="button" className={`dp-btn${on("btn")}`} onClick={ping}>Continue</button>
        </div>
        <div className={`dp-toast${toast ? " is-on" : ""}${on("toast")}`} role="status">{toast ? "Account created" : ""}</div>
      </div>
    </div>
  );
}

// Pill padding: the curve of a round end eats into the text side, so the text side gets back r x (1 - pi / 4) x r / h,
// about r x .215 on a full pill (DESIGN.md, nested corners and pills). Rounded to the 4px grid.
export function BuildPlay() {
  const [r, setR] = useState(20);
  const [tab, setTab] = useState("css");
  const px = 16, side = Math.round((px + r * 0.215) / 4) * 4;
  return (
    <div className="bp">
      <div className="bp-tabs" role="tablist" aria-label="Code">
        {["css", "html"].map((k) => <button key={k} type="button" role="tab" aria-selected={tab === k} className={tab === k ? "is-on" : ""} onClick={() => setTab(k)}>{k === "css" ? "button.css" : "index.html"}</button>)}
      </div>
      {tab === "css" ? (
        <pre className="bp-code" aria-label="CSS for the button"><code>
          <span className="s">.btn</span> {"{"}{"\n"}
          {"  "}<span className="p">--r</span>: <span className="n">{r}px</span>;{"\n"}
          {"  "}<span className="p">padding</span>: <span className="n">8px</span> <span className="f">calc</span>(<span className="n">16px</span> + <span className="f">var</span>(<span className="p">--r</span>) * <span className="n">.215</span>);{"\n"}
          {"  "}<span className="p">border-radius</span>: <span className="f">var</span>(<span className="p">--r</span>);{"\n"}
          {"  "}<span className="p">background</span>: <span className="f">light-dark</span>(<span className="n">#2f6bff</span>, <span className="n">#62c1fd</span>);{"\n"}
          {"}"}
        </code></pre>
      ) : (
        <pre className="bp-code" aria-label="HTML for the button"><code>
          <span className="t">&lt;meta</span> <span className="p">name</span>=<span className="n">&quot;color-scheme&quot;</span>{"\n"}
          {"      "}<span className="p">content</span>=<span className="n">&quot;light dark&quot;</span><span className="t">&gt;</span>{"\n"}
          <span className="t">&lt;button</span> <span className="p">class</span>=<span className="n">&quot;btn&quot;</span><span className="t">&gt;</span>{"\n"}
          {"  "}Continue{"\n"}
          <span className="t">&lt;/button&gt;</span>
        </code></pre>
      )}
      <div className="bp-run">
        <span className="bp-pill" style={{ "--r": `${r}px`, "--sx": `${side}px` }}><i aria-hidden="true" />Continue<i aria-hidden="true" /></span>
        <label className="bp-r">
          <span>r = {r}</span>
          <input type="range" min="0" max="24" step="4" value={r} onChange={(e) => setR(+e.target.value)} aria-label="Button corner radius" />
        </label>
        <output className="bp-out">16 + {r} × .215 → {side}px</output>
      </div>
    </div>
  );
}
