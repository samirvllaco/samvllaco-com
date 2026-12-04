"use client";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { onLive, reduced, watch } from "../lib/motion";

// Design and Build cells of the home bento. Simplified on 4 Dec 2026 (owner /polish: "simplify, remove clutter, make sure
// graphics are consistent like" the Experience gauge and the Clients dots): one quiet wireframe and one ruler, drawn in
// the same language as those two, grey lines with the brand blue lit and glowing where something is picked or measured.

const PARTS = [
  { id: "title", name: "Heading", size: "Text · 20" },
  { id: "input", name: "Input", size: "Input · 44" },
  { id: "btn", name: "Button", size: "Button · 44" },
];

// A sign-up card as a wireframe; the blue selection with its handles glides to the layer you point at, like Figma.
export function DesignPlay() {
  const root = useRef(null);
  const [sel, setSel] = useState("btn");
  const [box, setBox] = useState(null);
  const touched = useRef(false);
  const measure = (id) => {
    const el = root.current?.querySelector(`[data-part="${id}"]`);
    if (el) setBox({ x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight });
  };
  useLayoutEffect(() => { measure(sel); }, [sel]);
  useEffect(() => {
    const r = root.current;
    if (!r) return;
    const ro = new ResizeObserver(() => measure(sel));
    ro.observe(r);
    return () => ro.disconnect();
  }, [sel]);
  // Once, when the cell is first on screen after the first interaction: the selection walks the card top to bottom and
  // rests on the button (choreograph: one pass, no loop). Pointing at the card ends it.
  useEffect(() => {
    const r = root.current;
    if (!r || reduced()) return;
    const timers = [];
    let seen = false, live = false, done = false;
    const play = () => {
      if (done || !seen || !live) return;
      done = true;
      [["title", 0], ["input", 700], ["btn", 1400]].forEach(([id, ms]) => timers.push(setTimeout(() => { if (!touched.current) setSel(id); }, ms + 300)));
    };
    const off1 = watch(r, (on) => { seen = on; play(); }, { threshold: 0.5 });
    const off2 = onLive(() => { live = true; play(); });
    return () => { off1(); off2?.(); timers.forEach(clearTimeout); };
  }, []);
  const pick = (id) => { touched.current = true; setSel(id); };
  const part = PARTS.find((p) => p.id === sel);
  return (
    <div className="dp2" ref={root}>
      <div className="dp2-card">
        {PARTS.map((p) => (
          <button key={p.id} type="button" className={`dp2-${p.id}${sel === p.id ? " is-sel" : ""}`} data-part={p.id} aria-pressed={sel === p.id}
            aria-label={`Select the ${p.name.toLowerCase()} layer`} onPointerEnter={() => pick(p.id)} onFocus={() => pick(p.id)} onClick={() => pick(p.id)}>
            {p.id === "title" ? <><i /><i /></> : p.id === "input" ? <span>you@company.com</span> : <span>Continue</span>}
          </button>
        ))}
        {box ? (
          <span className="dp2-sel" aria-hidden="true" style={{ "--x": `${box.x}px`, "--y": `${box.y}px`, "--w": `${box.w}px`, "--h": `${box.h}px` }}>
            <i /><i /><i /><i /><b>{part.size}</b>
          </span>
        ) : null}
      </div>
    </div>
  );
}

// Pill padding: the curve of a round end eats into the text side, so the text side gets back r x (1 - pi / 4) x r / h,
// about r x .215 on a full pill (DESIGN.md, nested corners and pills). Rounded to the 4px grid. The radius is set on a
// tick ruler like the Experience gauge: ticks up to the value are lit blue, the rest stay grey.
const STEPS = [0, 4, 8, 12, 16, 20, 24];
export function BuildPlay() {
  const [r, setR] = useState(20);
  const px = 16, side = Math.round((px + r * 0.215) / 4) * 4;
  return (
    <div className="bp2">
      <div className="bp2-stage">
        <span className="bp2-pad" aria-hidden="true">{side}</span>
        <span className="bp2-btn" style={{ "--r": `${r}px`, "--sx": `${side}px` }}><i aria-hidden="true" />Continue<i aria-hidden="true" /></span>
        <span className="bp2-pad" aria-hidden="true">{side}</span>
      </div>
      <label className="bp2-ruler">
        <span className="bp2-ticks" aria-hidden="true">
          {Array.from({ length: 25 }, (_, k) => <i key={k} className={`${k <= r ? "is-on" : ""}${k % 4 === 0 ? " is-major" : ""}`} />)}
        </span>
        <input type="range" min="0" max="24" step="4" value={r} onChange={(e) => setR(+e.target.value)} aria-label="Button corner radius" aria-valuetext={`Radius ${r}, side padding ${side} pixels`} />
        <span className="bp2-scale" aria-hidden="true">{STEPS.map((s) => <em key={s} className={s === r ? "is-on" : ""}>{s}</em>)}</span>
      </label>
      <output className="bp2-out">r {r} · 16 + {r} × .215 → {side}px</output>
    </div>
  );
}
