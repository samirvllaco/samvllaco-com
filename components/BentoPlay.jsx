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
  const [radius, setRadius] = useState(20);
  useEffect(() => {
    const sync = e => { if (!STEPS.includes(e.detail?.radius)) return; setRadius(e.detail.radius); touched.current = true; setSel("btn"); };
    window.addEventListener("sv:bento-radius", sync);
    return () => window.removeEventListener("sv:bento-radius", sync);
  }, []);
  const [box, setBox] = useState(null);
  const touched = useRef(false);
  // The selection box plus the space above and below it to the next layer or the card edge, the way Figma shows
  // distances in red when you hold Alt (owner /polish, 4 Dec 2026: "show more design things, this looks like dev").
  const measure = (id) => {
    const card = root.current?.querySelector(".dp2-card");
    const el = card?.querySelector(`[data-part="${id}"]`);
    if (!el) return;
    const k = PARTS.findIndex((p) => p.id === id);
    const prev = k > 0 ? card.querySelector(`[data-part="${PARTS[k - 1].id}"]`) : card.querySelector(".bx-instrument-head");
    const next = k < PARTS.length - 1 ? card.querySelector(`[data-part="${PARTS[k + 1].id}"]`) : null;
    const top = el.offsetTop, bot = top + el.offsetHeight;
    const a = prev ? prev.offsetTop + prev.offsetHeight : 0, b = next ? next.offsetTop : card.clientHeight;
    setBox({ x: el.offsetLeft, y: top, w: el.offsetWidth, h: el.offsetHeight, up: [a, top - a], down: [bot, b - bot] });
  };
  useLayoutEffect(() => { measure(sel); }, [sel, radius]);
  useEffect(() => { window.dispatchEvent(new CustomEvent("sv:bento-layer", { detail: { layer: sel } })); }, [sel]);
  useEffect(() => {
    const r = root.current;
    if (!r) return;
    if (!("ResizeObserver" in window)) return;
    const ro = new ResizeObserver(() => measure(sel));
    ro.observe(r);
    return () => ro.disconnect();
  }, [sel]);
  // A slow, repeating preview like the owner's motion reference. It rests on the
  // final layer between cycles and permanently yields to the visitor's first interaction.
  useEffect(() => {
    const r = root.current;
    if (!r || reduced()) return;
    const sequence = ["title", "input", "btn"];
    let timer = 0, index = 0, seen = false, live = false;
    const stop = () => { clearTimeout(timer); timer = 0; };
    const allowed = () => seen && live && !document.hidden && !touched.current && !reduced();
    const tick = () => {
      timer = 0;
      if (!allowed()) return;
      const id = sequence[index];
      setSel(id);
      index = (index + 1) % sequence.length;
      timer = setTimeout(tick, id === "btn" ? 3000 : 1800);
    };
    const sync = () => { if (!allowed()) stop(); else if (!timer) timer = setTimeout(tick, 700); };
    const cancel = () => { touched.current = true; stop(); };
    const off1 = watch(r, (on) => { seen = on; sync(); }, { threshold: 0.5 });
    const off2 = onLive(() => { live = true; sync(); });
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    document.addEventListener("visibilitychange", sync);
    mq.addEventListener("change", sync);
    r.addEventListener("pointerdown", cancel);
    r.addEventListener("focusin", cancel);
    return () => { stop(); off1(); off2?.(); document.removeEventListener("visibilitychange", sync); mq.removeEventListener("change", sync); r.removeEventListener("pointerdown", cancel); r.removeEventListener("focusin", cancel); };
  }, []);
  const pick = (id) => { touched.current = true; setSel(id); };
  const part = PARTS.find((p) => p.id === sel);
  return (
    <div className="dp2" ref={root}>
      <div className="dp2-card">
        <div className="bx-instrument-head" aria-hidden="true"><span><svg viewBox="0 0 16 16" width="12" height="12"><path d="M8 1 15 8 8 15 1 8Z" fill="currentColor"/></svg> Component</span><span>{String(PARTS.findIndex(p => p.id === sel) + 1).padStart(2, "0")} / 03</span></div>
        <div className="bx-instrument-canvas" aria-hidden="true" />
        {PARTS.map((p) => (
          <button key={p.id} type="button" className={`dp2-${p.id}${sel === p.id ? " is-sel" : ""}`} data-part={p.id} style={p.id === "btn" ? { borderRadius: radius } : undefined} aria-pressed={sel === p.id}
            aria-label={p.id === "input" ? "you@company.com, select input layer" : p.id === "btn" ? "Continue, select button layer" : "Select heading layer"} onPointerEnter={e => { if (e.pointerType === "mouse") pick(p.id); }} onFocus={() => pick(p.id)} onClick={() => pick(p.id)}>
            {p.id === "title" ? <><i /><i /></> : p.id === "input" ? <span>you@company.com</span> : <span>Continue</span>}
          </button>
        ))}
        {box ? (
          <span className="dp2-sel" aria-hidden="true" style={{ "--x": `${box.x}px`, "--y": `${box.y}px`, "--w": `${box.w}px`, "--h": `${box.h}px` }}>
            <i /><i /><i /><i /><b>{part.id === "btn" ? `44px · r${radius}` : part.size}</b>
          </span>
        ) : null}
        {box ? [["up", box.up], ["down", box.down]].map(([k, [y, h]]) => (
          <span key={k} className="dp2-m" aria-hidden="true" style={{ "--mx": `${Math.round(box.x + box.w * 0.25)}px`, "--my": `${y}px`, "--mh": `${h}px` }}><b>{Math.round(h)}</b></span>
        )) : null}
        {box ? (
          // A multiplayer cursor that follows the selection, as in a shared Figma file.
          <span className="dp2-cur" aria-hidden="true" style={{ "--cx": `${Math.round(box.x + box.w * 0.72)}px`, "--cy": `${Math.round(box.y + box.h * 0.6)}px` }}>
            <svg viewBox="0 0 16 16" width="16" height="16"><path d="M2 1.5 13.5 7 8.2 8.4 6 13.8Z" /></svg><b>Sam</b>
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
  const [layer, setLayer] = useState("btn");
  useEffect(() => {
    const sync = e => setLayer(e.detail.layer);
    window.addEventListener("sv:bento-layer", sync);
    return () => window.removeEventListener("sv:bento-layer", sync);
  }, []);
  const changeRadius = value => { setR(value); setLayer("btn"); window.dispatchEvent(new CustomEvent("sv:bento-radius", { detail: { radius: value } })); };
  const px = 16, side = Math.round((px + r * 0.215) / 4) * 4;
  return (
    // In a card like Design's (owner /polish, 4 Dec 2026: "put it inside the card to better elaborate the radius rule"):
    // a property row with the radius, the pill with the circle its round end follows drawn in, the ruler, and the sum
    // under a hairline, since it is a calculated result.
    <div className="bp2">
      <div className="bp2-card">
      <div className="bx-instrument-head" aria-hidden="true"><span><svg viewBox="0 0 16 16" width="12" height="12"><path d="M5 3 0 8l5 5 1.5-1.5L3 8l3.5-3.5ZM11 3l-1.5 1.5L13 8l-3.5 3.5L11 13l5-5Z" fill="currentColor"/></svg> Live component</span><span className="bx-instrument-state"><i />Synced</span></div>
      <div className="bx-instrument-canvas" aria-hidden="true" />
      <p className="bp2-row"><span>{layer === "title" ? "Heading selected" : layer === "input" ? "Input selected" : "Button radius"}</span><b>{layer === "title" ? "20px" : layer === "input" ? "44px" : `r ${r}`}</b></p>
      <div className="bp2-stage">
        <span className="bp2-pad" aria-hidden="true">{side}</span>
        <span className="bp2-btn" style={{ "--r": `${r}px`, "--sx": `${side}px`, "--c": `${Math.min(r, 22) * 2}px` }}><i aria-hidden="true" />Continue<i aria-hidden="true" /><u aria-hidden="true" /></span>
        <span className="bp2-pad" aria-hidden="true">{side}</span>
      </div>
      <label className="bp2-ruler">
        <span className="bp2-ticks" aria-hidden="true">
          {Array.from({ length: 25 }, (_, k) => <i key={k} className={`${k <= r ? "is-on" : ""}${k % 4 === 0 ? " is-major" : ""}`} />)}
        </span>
        <input type="range" min="0" max="24" step="4" value={r} onChange={(e) => changeRadius(+e.target.value)} aria-label="Button corner radius" aria-valuetext={`Radius ${r}, side padding ${side} pixels`} />
        <span className="bp2-scale" aria-hidden="true">{STEPS.map((s) => <em key={s} className={s === r ? "is-on" : ""}>{s}</em>)}</span>
      </label>
      <output className="bp2-out"><span>Side padding</span><b>{side}px</b><em>border-radius: {r}px;</em></output>
      </div>
    </div>
  );
}
