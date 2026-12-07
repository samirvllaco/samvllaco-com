"use client";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { onLive, reduced, watch } from "../lib/motion";

// Design and Build cells of the home bento. Simplified on 4 Dec 2026 (owner /polish: "simplify, remove clutter, make sure
// graphics are consistent like" the Experience gauge and the Clients dots): one quiet wireframe and one ruler, drawn in
// the same language as those two, grey lines with the brand blue lit and glowing where something is picked or measured.

const PARTS = [
  { id: "title", name: "Heading", size: "Text · 20" },
  { id: "input", name: "Email", size: "Field · 44" },
  { id: "pass", name: "Password", size: "Field · 44" },
  { id: "btn", name: "Button", size: "Button · 44" },
];

// The card builds itself from atoms (owner, 7 Dec 2026: icon button, then a field, then a card where fields sit 16px apart
// and the button 24px away, "to show that I understand spacing and hierarchy"). One loop:
//   step 1 an icon button, step 2 a field, step 3 they become the card (heading, second field and the full button come in
//   one after another, the card frame fades in together with them), step 4 the blue selection tours the layers and shows
//   the gaps, then everything leaves at once (step 0) and the loop starts again. [step, layer to select, ms to wait]
const SCRIPT = [
  [1, "btn", 1000], [2, "input", 1000], [3, null, 1300],
  [4, "title", 1600], [4, "input", 1600], [4, "pass", 1600], [4, "btn", 3200],
  [0, null, 700],
];

// A sign-up card as a wireframe; the blue selection with its handles glides to the layer you point at, like Figma.
export function DesignPlay() {
  const root = useRef(null);
  const [sel, setSel] = useState("btn");
  const [step, setStep] = useState(4); // fully built without JS, with reduced motion and for the first paint
  const [radius, setRadius] = useState(20);
  const stepRef = useRef(4);
  const go = (n) => { stepRef.current = n; setStep(n); };
  useEffect(() => {
    const sync = e => { if (!STEPS.includes(e.detail?.radius)) return; setRadius(e.detail.radius); touched.current = true; go(4); setSel("btn"); };
    window.addEventListener("sv:bento-radius", sync);
    return () => window.removeEventListener("sv:bento-radius", sync);
  }, []);
  const [box, setBox] = useState(null);
  const touched = useRef(false);
  // The selection box plus the space above and below it to the next layer or the card edge, the way Figma shows
  // distances in red when you hold Alt (owner /polish, 4 Dec 2026: "show more design things, this looks like dev").
  const measure = (id) => {
    const card = root.current?.querySelector(".dp2-card");
    const el = id ? card?.querySelector(`[data-part="${id}"]`) : null;
    if (!el) { setBox(null); return; }
    const k = PARTS.findIndex((p) => p.id === id);
    const prev = k > 0 ? card.querySelector(`[data-part="${PARTS[k - 1].id}"]`) : card.querySelector(".bx-instrument-head");
    const next = k < PARTS.length - 1 ? card.querySelector(`[data-part="${PARTS[k + 1].id}"]`) : null;
    const top = el.offsetTop, bot = top + el.offsetHeight;
    const a = prev ? prev.offsetTop + prev.offsetHeight : 0, b = next ? next.offsetTop : card.clientHeight;
    setBox({ x: el.offsetLeft, y: top, w: el.offsetWidth, h: el.offsetHeight, up: [a, top - a], down: [bot, b - bot] });
  };
  useLayoutEffect(() => { measure(sel); }, [sel, radius, step]);
  useEffect(() => { if (sel) window.dispatchEvent(new CustomEvent("sv:bento-layer", { detail: { layer: sel === "pass" ? "input" : sel } })); }, [sel]);
  useEffect(() => {
    const r = root.current;
    if (!r) return;
    if (!("ResizeObserver" in window)) return;
    const ro = new ResizeObserver(() => measure(sel));
    ro.observe(r);
    return () => ro.disconnect();
  }, [sel]);
  // A slow, repeating preview. Once the first touch or the first scroll has happened and the card is about to come into
  // view, it is cleared (step 0) so the build plays from the start; it permanently yields to the visitor's first interaction
  // and leaves the built card behind. Pages nobody touches (and reduced motion) keep the built card.
  useEffect(() => {
    const r = root.current;
    if (!r || reduced()) return;
    let timer = 0, index = 0, seen = false, live = false, near = false;
    const stop = () => { clearTimeout(timer); timer = 0; };
    const allowed = () => seen && live && !document.hidden && !touched.current && !reduced();
    const tick = () => {
      timer = 0;
      if (!allowed()) return;
      const [st, layer, wait] = SCRIPT[index];
      go(st); setSel(layer);
      index = (index + 1) % SCRIPT.length;
      timer = setTimeout(tick, wait);
    };
    const arm = () => { if (live && near && !touched.current && !index && stepRef.current === 4 && !seen) { go(0); setSel(null); } };
    const sync = () => { if (!allowed()) stop(); else if (!timer) timer = setTimeout(tick, 600); };
    const cancel = () => { touched.current = true; stop(); go(4); setSel((v) => v || "btn"); };
    const off0 = watch(r, (on) => { near = on; arm(); }, { threshold: 0, rootMargin: "0px 0px 30% 0px" });
    const off1 = watch(r, (on) => { seen = on; sync(); }, { threshold: 0.5 });
    const off2 = onLive(() => { live = true; arm(); sync(); });
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    document.addEventListener("visibilitychange", sync);
    mq.addEventListener("change", sync);
    r.addEventListener("pointerdown", cancel);
    r.addEventListener("focusin", cancel);
    return () => { stop(); off0(); off1(); off2?.(); document.removeEventListener("visibilitychange", sync); mq.removeEventListener("change", sync); r.removeEventListener("pointerdown", cancel); r.removeEventListener("focusin", cancel); };
  }, []);
  const pick = (id) => { touched.current = true; go(4); setSel(id); };
  const part = PARTS.find((p) => p.id === sel);
  const built = step >= 3;
  const at = Math.max(PARTS.findIndex((p) => p.id === sel), 0);
  const tag = !part ? "" : part.id === "btn" ? (built ? `44px · r${radius}` : "Icon button · 44") : part.size;
  return (
    <div className="dp2" ref={root}>
      <div className="dp2-card" data-step={step}>
        <span className="dp2-chrome" aria-hidden="true" />
        <div className="bx-instrument-head" aria-hidden="true"><span><svg viewBox="0 0 16 16" width="12" height="12"><path d="M8 1 15 8 8 15 1 8Z" fill="currentColor"/></svg> {step < 3 ? "Atom" : step === 3 ? "Assemble" : "Component"}</span><span>{step < 3 ? `0${Math.max(step, 1)} / 02` : step === 3 ? "04 / 04" : `0${at + 1} / 04`}</span></div>
        <div className="bx-instrument-canvas" aria-hidden="true" />
        {PARTS.map((p) => (
          <button key={p.id} type="button" className={`dp2-${p.id === "pass" ? "input dp2-pass" : p.id}${sel === p.id ? " is-sel" : ""}`} data-part={p.id} style={p.id === "btn" ? { borderRadius: radius } : undefined} aria-pressed={sel === p.id}
            aria-label={p.id === "input" ? "you@company.com, select email field layer" : p.id === "pass" ? "Password, select password field layer" : p.id === "btn" ? "Continue, select button layer" : "Select heading layer"} onPointerEnter={e => { if (e.pointerType === "mouse") pick(p.id); }} onFocus={() => pick(p.id)} onClick={() => pick(p.id)}>
            {p.id === "title" ? <><i /><i /></> : p.id === "input" ? <span>you@company.com</span> : p.id === "pass" ? <span>••••••••</span> : <><svg className="dp2-ic" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg><span className="dp2-lbl">Continue</span></>}
          </button>
        ))}
        {box ? (
          <span className="dp2-sel" aria-hidden="true" style={{ "--x": `${box.x}px`, "--y": `${box.y}px`, "--w": `${box.w}px`, "--h": `${box.h}px` }}>
            <i /><i /><i /><i /><b>{tag}</b>
          </span>
        ) : null}
        {box && step >= 4 ? [["up", box.up], ["down", box.down]].map(([k, [y, h]]) => (
          <span key={k} className="dp2-m" aria-hidden="true" style={{ "--mx": `${Math.round(box.x + box.w * 0.25)}px`, "--my": `${y}px`, "--mh": `${h}px` }}><b>{Math.round(h)}</b></span>
        )) : null}
        {box && step >= 4 ? (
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
