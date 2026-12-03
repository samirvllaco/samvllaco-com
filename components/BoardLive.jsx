"use client";
import { useEffect, useRef, useState } from "react";
import { feel } from "../lib/feel";

// "Send your requests" queue, live (owner, 3 Dec 2026: "on this card add all updates animation and all Emil skills we used
// for tooltips"). One beat repeats while the card is on screen after the first interaction:
//   2.6 s  the request in progress finishes: its spinner becomes a check that springs in, the highlight glides to the
//          next request and that one starts spinning; at the same moment a new Loom update slides in for the finished one
//          and the play key breathes once (one cause, one moment).
//   1.8 s  later the queue moves up one row: the top request leaves as it rises, a new one arrives at the foot (together,
//          one movement, never a stagger).
// The highlight, the rows and the Loom card only animate transform and opacity. Reduced motion, no first interaction or
// off screen: the first frame stays still. Decorative (the step's own words say the same), so aria-hidden.
const REQS = [["Dashboard redesign", "3:02"], ["Pricing page", "2:40"], ["Onboarding flow", "2:14"], ["Empty states", "1:48"], ["Settings page", "2:26"], ["Mobile nav", "1:55"], ["Design tokens", "3:10"], ["Checkout", "2:31"]];
const L = REQS.length;
const Check = ({ pop }) => <i className={`hx-ok${pop ? " is-pop" : ""}`} />;
const Spin = () => <i className="hx-spin" />;
const Wait = () => <i className="hx-wait" />;
const Face = () => <span className="hx-face" />;

export default function BoardLive() {
  const root = useRef(null);
  const [n, setN] = useState(2); // the request in progress (row 2 of the window)
  const [ph, setPh] = useState(0); // 0 working, 1 just finished, 2 moving up
  const [loom, setLoom] = useState({ k: 0, t: "Onboarding flow, first pass", d: "2:14" });
  useEffect(() => {
    const el = root.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    let t = 0, cur = 2, beat = 0, stage = 0;
    const on = () => el.hasAttribute("data-on") && document.documentElement.classList.contains("is-live");
    // stage 0 working, 1 just finished, 2 moving up
    const finish = () => {
      clearTimeout(t); stage = 1; setPh(1); beat++;
      const [name, d] = REQS[cur % L];
      setLoom({ k: beat, t: `${name}, ready to review`, d });
      t = setTimeout(() => {
        stage = 2; setPh(2);
        t = setTimeout(() => { cur++; stage = 0; setN(cur); setPh(0); run(2600); }, 560);
      }, 1800);
    };
    const run = (wait) => { clearTimeout(t); if (on() && stage === 0) t = setTimeout(finish, wait); };
    // The scene comes on: the first request finishes soon, so the story starts while you look at it.
    const mo = new MutationObserver(() => { if (on()) run(1400); else clearTimeout(t); });
    mo.observe(el, { attributes: true, attributeFilter: ["data-on"] });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    // A click on the queue finishes the request in progress now (owner: "more interactive").
    const q = el.querySelector(".hx-q");
    const click = (e) => { e.preventDefault(); e.stopPropagation(); if (stage === 0) { feel.tick(); finish(); } };
    q?.addEventListener("click", click);
    run(1400);
    return () => { clearTimeout(t); mo.disconnect(); q?.removeEventListener("click", click); };
  }, []);
  // five rows: two done, the one in progress, one waiting, and one more below the window for the move up
  const rows = [-2, -1, 0, 1, 2].map((o) => REQS[(n + o + L) % L][0]);
  const state = (k) => (k < 2 || (k === 2 && ph > 0) ? "done" : (k === 2 && ph === 0) || (k === 3 && ph > 0) ? "now" : "wait");
  return (
    <span className="hx hx-board" ref={root} aria-hidden="true">
      <span className="hx-msg"><Face /><span>Send requests here. I take them one at a time, top to bottom.</span></span>
      <span className="hx-card hx-plan">
        <span className="hx-k">Requests · 4</span>
        <span data-hx="queue" className={`hx-q${ph === 2 ? " is-up" : ""}`} data-now={ph === 0 ? 2 : 3}>
          <i className="hx-band" key={`b${n}`} />
          {rows.map((r, k) => {
            const s = state(k);
            return (
              <span key={`${n}-${k}`} className={`hx-row${s === "now" ? " is-now" : ""}${s === "wait" ? " is-wait" : ""}${k === 0 && ph === 2 ? " is-out" : ""}`}>
                {s === "done" ? <Check pop={k === 2 && ph > 0} /> : s === "now" ? <Spin /> : <Wait />}<b>{r}</b>
              </span>
            );
          })}
        </span>
      </span>
      <span className="hx-card hx-loom">
        <Face />
        <span className={`hx-loom-t${loom.k ? " is-new" : ""}`} key={loom.k}><b>Loom update</b><span>{loom.t} · {loom.d}</span></span>
        <i className={`hx-play${loom.k ? " is-new" : ""}`} key={`p${loom.k}`} />
      </span>
    </span>
  );
}
