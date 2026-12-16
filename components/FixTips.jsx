"use client";
import { Fragment, useEffect, useRef, useState } from "react";
import { feel } from "../lib/feel";

// Sounds and haptics that belong to a moment inside a demo (B lands, the cursor taps Invite) are scheduled with the demo
// and cancelled when it restarts or the tip closes, so a sound never plays for something no longer on screen.
function useLater() {
  const ts = useRef([]);
  const clear = () => { ts.current.forEach(clearTimeout); ts.current = []; };
  useEffect(() => clear, []);
  return { at: (ms, fn) => ts.current.push(setTimeout(fn, ms)), clear };
}

// What each "measured with" tag on the Fixes panel means. Each tip holds a small, live piece of the method that you can
// play with (owner, 2 Dec 2026: "on tooltips and bentos I need interactive creative elements, not rectangle
// illustrations ... if we mention design system we have to show tokens, semantic, simple, color dark light, make it
// interactive and smart"; orionix.framer.website as a reference for the feel, not a copy). Drawn in code with the site's
// tokens; no invented figures, only shapes and words. The tooltip stays open while the pointer is inside it.

function Seg({ opts, v, set, label }) {
  return (
    <span className="ft2-seg" role="radiogroup" aria-label={label}>
      {opts.map((o) => <button key={o} type="button" role="radio" aria-checked={v === o} onClick={() => { if (v !== o) feel.tick(); set(o); }}>{o}</button>)}
    </span>
  );
}

// Semantic tokens in light and dark: switch the mode, hover a token to see the part it paints.
const TOKENS = [["surface/card", "sf"], ["text/primary", "tx"], ["action/primary", "ac"], ["border/subtle", "bd"]];
function Tokens() {
  const [m, setM] = useState("Dark");
  const [hi, setHi] = useState("");
  return (
    <span className={`ft2 ft2-tok is-${m.toLowerCase()}`} data-hi={hi || undefined}>
      <Seg opts={["Light", "Dark"]} v={m} set={setM} label="Mode" />
      <span className="ft2-tokgrid">
        <span className="ft2-prev" aria-hidden="true"><span className="p-card"><i className="p-av" /><span className="p-l" /><span className="p-l s" /><span className="p-btn">Continue</span></span></span>
        <span className="ft2-list">
          {TOKENS.map(([n, k]) => (
            <button key={k} type="button" className={`t-${k}`} onPointerEnter={() => setHi(k)} onPointerLeave={() => setHi("")} onFocus={() => setHi(k)} onBlur={() => setHi("")}><i aria-hidden="true" />{n}</button>
          ))}
        </span>
      </span>
    </span>
  );
}

// One component, every state: pick a state and the button shows it.
function Library() {
  const [s, setS] = useState("Default");
  return (
    <span className="ft2 ft2-lib">
      <span className="ft2-stage" aria-hidden="true">
        <span className={`ft2-hit is-${s.toLowerCase()}`}>
          <span className={`ft2-btn is-${s.toLowerCase()}`}>{s === "Loading" ? <i className="ft2-spin" /> : null}Book a call</span>
          <em className="ft2-hit-l">44 px tap area</em>
          {s === "Hover" ? <svg className="ft2-cur" viewBox="0 0 16 16" width="16" height="16"><path d="M3 2l10 6-4.5 1L7 13.5z" /></svg> : null}
          {s === "Disabled" ? <svg className="ft2-cur is-no" viewBox="0 0 16 16" width="16" height="16"><circle cx="8" cy="8" r="5.5" /><path d="M4.2 11.8l7.6-7.6" /></svg> : null}
        </span>
      </span>
      <Seg opts={["Default", "Hover", "Loading", "Disabled"]} v={s} set={setS} label="State" />
    </span>
  );
}

// A small page: clicks as warm spots, or how far people scroll. The pointer leaves its own trail of heat.
function Heat() {
  const [m, setM] = useState("Clicks");
  const pg = useRef(null);
  const move = (e) => { const r = pg.current.getBoundingClientRect(); pg.current.style.setProperty("--hx", `${e.clientX - r.left}px`); pg.current.style.setProperty("--hy", `${e.clientY - r.top}px`); };
  return (
    <span className={`ft2 ft2-heat is-${m.toLowerCase()}`}>
      <span className="ft2-page" ref={pg} onPointerMove={move} aria-hidden="true">
        <span className="pg-bar" /><span className="pg-h" /><span className="pg-h s" /><span className="pg-cta" />
        <span className="pg-cards"><i /><i /><i /></span>
        <i className="hot h1" /><i className="hot h2" /><i className="hot h3" /><i className="hot me" />
        <span className="fold"><em>Most stop here</em></span>
      </span>
      <span className="ft2-leg" aria-hidden="true"><em>{m === "Clicks" ? "Fewer clicks" : "Fewer people"}</em><i /><em>{m === "Clicks" ? "More clicks" : "Everyone"}</em></span>
      <Seg opts={["Clicks", "Scroll"]} v={m} set={setM} label="Map" />
    </span>
  );
}

// Two versions run side by side; press Run and the one that wins pulls ahead.
function AB() {
  const later = useLater();
  const [run, setRun] = useState(false);
  return (
    <span className={`ft2 ft2-ab${run ? " is-run" : ""}`}>
      <span className="ft2-vs" aria-hidden="true">
        {["A", "B"].map((v) => (
          <span key={v} className={`v v-${v.toLowerCase()}`}><b>{v}</b>{v === "B" ? <span className="won"><svg viewBox="0 0 16 16" width="12" height="12"><path d="M3.5 8.5l3 3 6-7" /></svg>{[1, 2, 3, 4, 5, 6].map((n) => <i key={n} className={`cf cf${n}`} />)}</span> : null}<span className="mini"><span className="m-l" /><span className="m-l s" /><span className="m-cta" /></span><span className="bar"><i /></span></span>
        ))}
      </span>
      <span className="ft2-row"><button type="button" className="ft2-go" onClick={() => { later.clear(); feel.tick(); if (!run) later.at(950, feel.win); setRun((r) => !r); }}>{run ? "Reset" : "Run test"}</button><em className="win" role="status">{run ? "B wins, it ships" : ""}</em></span>
    </span>
  );
}

// Steps from visit to paid. Rebuilt 15 Dec 2026 (owner Loom: "the funnel data is very weak, it doesn't show anything,
// it's just a couple of bars that don't make a lot of sense"): every step now carries the share that reaches it, the
// drop between two steps is a row of its own, and the worst drop is called out in red, because that one number is the
// whole reason to look at a funnel. Percentages of the people who started, never invented user counts.
const FUNNEL = [["Visit", 100], ["Sign-up", 64], ["Onboarding", 30], ["Paid", 22]];
const DROPS = FUNNEL.slice(1).map(([, v], i) => Math.round(((FUNNEL[i][1] - v) / FUNNEL[i][1]) * 100));
const WORST = DROPS.indexOf(Math.max(...DROPS));
function Funnel() {
  const [h, setH] = useState(WORST + 1);
  const note = h === 0 ? "Everyone starts here"
    : h - 1 === WORST ? `Biggest drop. Fix ${FUNNEL[h][0].toLowerCase()} first`
    : `${DROPS[h - 1]}% leave here`;
  return (
    <span className="ft2 ft2-fun">
      {FUNNEL.map(([l, w], k) => (
        <Fragment key={l}>
          {k ? (
            <span className={`ft2-drop${k - 1 === WORST ? " is-worst" : ""}`} aria-hidden="true"><i /><em>{DROPS[k - 1]}% leave</em></span>
          ) : null}
          <button type="button" className={k === h ? "is-on" : undefined} onPointerEnter={() => setH(k)} onFocus={() => setH(k)} style={{ "--w": `${w}%`, "--p": `${k ? FUNNEL[k - 1][1] : 100}%` }}>
            <b>{l}</b><span className="tr"><i className="lost" /><i className="kept" /></span><u>{w}%</u>
          </button>
        </Fragment>
      ))}
      <em className="ft2-note">{note}</em>
    </span>
  );
}

// A session replay: press play, the cursor tries the task, stalls in Settings, then finds Invite. The timeline under it
// runs with the replay and marks the moment they got stuck.
function Usability() {
  const later = useLater();
  const [k, setK] = useState(0);
  return (
    <span className="ft2 ft2-use">
      <span className={`ft2-page${k ? " is-play" : ""}`} key={k} aria-hidden="true">
        <span className="pg-bar"><i /><i /><i className="set" /></span><em className="task">Task: invite a teammate</em><span className="pg-h" /><span className="pg-field" /><span className="pg-inv">Invite</span>
        <i className="cur" /><i className="tap" /><em className="stuck">Stuck: looked in Settings</em><em className="done">Invited</em>
      </span>
      <span className="ft2-row"><button type="button" className="ft2-go" onClick={() => { later.clear(); feel.tick(); later.at(2850, feel.tap); later.at(3000, feel.win); setK((n) => n + 1); }}>{k ? "Replay" : "Play session"}</button><span className={`ft2-tl${k ? " is-play" : ""}`} key={k} aria-hidden="true"><i className="fill" /><i className="mark" /></span></span>
    </span>
  );
}

// People walk the onboarding steps along one line; at step 3 some drop off the line. Hover a step for its name.
const STEPS = ["Account", "Profile", "Connect data", "First report", "Invite"];
function DropOff() {
  const [h, setH] = useState(2);
  return (
    <span className="ft2 ft2-drop">
      <span className="ft2-well">
        <span className="ft2-path" aria-hidden="true"><i className="leak" />{Array.from({ length: 7 }, (_, n) => <i key={n} className={`u u${n}`} />)}</span>
        <span className="ft2-nodes">{STEPS.map((s, n) => <button key={s} type="button" className={n === h ? "is-on" : n === 2 ? "is-drop" : undefined} onPointerEnter={() => setH(n)} onFocus={() => setH(n)} aria-label={`Step ${n + 1}: ${s}`}>{n + 1}</button>)}</span>
      </span>
      <em className="ft2-note"><b>{STEPS[h]}</b>{h === 2 ? ": most leave here" : h > 2 ? ": fewer reach this" : ": almost everyone"}</em>
    </span>
  );
}

// Five seconds on the page, then it hides and one question asks what stuck.
function Five() {
  const [st, setSt] = useState(0); // 0 ready, 1 counting, 2 asked, 3 answered
  const [left, setLeft] = useState(5);
  useEffect(() => {
    if (st !== 1) return;
    const quick = matchMedia("(prefers-reduced-motion: reduce)").matches;
    setLeft(5);
    const tick = setInterval(() => { feel.count(); setLeft((n) => Math.max(1, n - 1)); }, 1000);
    const t = setTimeout(() => { setSt(2); feel.done(); }, quick ? 400 : 5000);
    return () => { clearTimeout(t); clearInterval(tick); };
  }, [st]);
  return (
    <span className={`ft2 ft2-five s${st}`}>
      <span className="ft2-page" aria-hidden="true"><span className="pg-bar" /><span className="pg-h" /><span className="pg-h s" /><span className="pg-cta" /><span className="pg-cards"><i /><i /><i /></span></span>
      {st >= 2 ? (
        <span className="ft2-q">
          <b>What does this company do?</b>
          <span className="ft2-ans">{["Design", "Hosting", "Not sure"].map((a) => <button key={a} type="button" onClick={() => { if (st !== 3) (a === "Design" ? feel.win : feel.tick)(); setSt(3); }}>{a}</button>)}</span>
          {st === 3 ? <em>Clear page: most get it right</em> : null}
        </span>
      ) : null}
      <span className="ft2-row">
        <button type="button" className="ft2-go" onClick={() => { feel.tick(); setSt(st === 1 ? 1 : st ? 0 : 1); }} disabled={st === 1}>{st === 0 ? "Start 5 s" : st === 1 ? "Look..." : "Again"}</button>
        <span className={`ft2-ring${st === 1 ? " is-on" : ""}`} aria-hidden="true"><svg viewBox="0 0 28 28"><circle cx="14" cy="14" r="11" /><circle className="on" cx="14" cy="14" r="11" /></svg><b>{st === 1 ? left : 5}</b></span>
      </span>
    </span>
  );
}

// Before and after: drag the line to compare; the pins mark what changed.
function Audit() {
  const [x, setX] = useState(36);
  return (
    <span className="ft2 ft2-aud" style={{ "--x": `${x}%` }}>
      <span className="ft2-cmp" aria-hidden="true">
        <span className="side before"><span className="pg-bar" /><i className="bh" /><span className="mess"><i /><i /><i /><i /></span><span className="bbtn"><i /><i /><i /></span><span className="bjunk"><i /><i /></span><i className="iss i1" /><i className="iss i2" /></span>
        <span className="side after"><span className="pg-bar" /><i className="ah" /><i className="as" /><i className="ac" /><span className="acards"><i /><i /><i /></span><em className="mk m1"><b>1</b>Clear hierarchy</em><em className="mk m2"><b>2</b>One main action</em></span>
        <span className="handle"><i /></span>
      </span>
      <input type="range" min="0" max="100" value={x} onChange={(e) => setX(+e.target.value)} aria-label="Compare before and after" />
      <span className="ft2-row ft2-lbl"><em>Before</em><em>After</em></span>
    </span>
  );
}

const UI = { Heatmaps: Heat, "A/B tests": AB, "Funnel data": Funnel, "Usability tests": Usability, "Drop-off data": DropOff, "5-second tests": Five, "UI audit": Audit, "Component library": Library, "Design tokens": Tokens };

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
