"use client";
import CallIcon from "./CallIcon";
import { useEffect, useRef, useState } from "react";
import { useLive, useInView, reduced } from "../lib/motion";
import { loadGsap } from "../lib/gsapLoad";
import Verified from "./Verified";
import { FIX_TIPS, TipScreen } from "./FixTips";

// Home page: the four design problems teams bring to Sam (owner, 27 Nov 2026: "do a section like this", after grafit.agency's
// testimonial switcher). A framed panel: the problems as tabs on the left (the open one fills a line while it is shown),
// Sam's fix in big type in the middle with a link to the service, and the outcome on the right over a rising line.
// No invented numbers: the right side names the outcome in words, and shows a real result only when Sam gives one
// (`stat`; owner, 30 Nov 2026: +23% conversion, +200% retention and +47% activation, 12 months on one design system); under it, how the change is measured (owner, 30 Nov 2026: "mention heatmaps, A/B testing"). Tabs advance only after the first interaction,
// pause off screen, and stop for good once someone picks a tab. With reduced motion they never advance.
const FIXES = [
  { t: "Low conversion", sym: "Traffic arrives, almost nobody signs up", p: "Traffic comes in, but people don't sign up or buy, and you can't tell if it's the page, the offer or the price.", f: "I find where people drop off and redesign the path to yes: one clear message, one clear next step.", o: "More yes", oc: "1.23× the previous conversion rate, expressed as a relative improvement.", href: "/services/ux-audit/", how: ["Heatmaps", "A/B tests", "Funnel data"], stat: { n: "+23%", l: "conversion" }, link: "Conversion optimization" },
  { t: "Confusing UX", sym: "New users get lost in the first session", p: "Your product does a lot, but new users get lost and leave before they see the value.", f: "I simplify the flows and the first session, so people reach the good part before they give up.", o: "Users stay", oc: "3× the previous retention rate, with a 47% relative increase in activation.", stat: { n: "+200%", l: "retention" }, href: "/services/ux-audit/", how: ["Heatmaps", "Usability tests", "Drop-off data"], link: "UX audit and redesign" },
  { t: "Looks cheaper than you are", sym: "Buyers compare you and move on", p: "Next to bigger competitors your site looks dated or generic, and buyers and investors notice.", f: "I give it a premium, consistent look that earns trust before anyone reads a word.", o: "Trusted", oc: "Before anyone reads a word.", href: "/services/website-design/", how: ["5-second tests", "A/B tests", "Heatmaps"], link: "Website design" },
  { t: "Design that doesn't scale", sym: "Every release takes the team longer", p: "Every new screen looks a little different, and each release takes your team longer.", f: "I build a design system your developers and AI tools follow, so new features look right the first time.", o: "Faster releases", oc: "A full year working with one shared design system.", href: "/services/design-systems/", how: ["UI audit", "Component library", "Design tokens"], stat: { n: "12", u: "months", l: "using one design system" }, link: "Design systems" },
];

// Each outcome has its own picture (senior designer's Loom, 1 Dec 2026: "these graphs can be in different positions ... 12
// should not look the same as Trusted or +200% retention ... it was 100% before, then we made it 200%"; owner, same day:
// "12 months should look like others, and trusted can have another chart"): the number outcomes are line charts with a
// dashed "Before" level and the point marked "After" (retention steep, conversion gentle, the design system a steady climb
// from Month 1 to Month 12); Trusted has no number, so it is a first-impression scale, Looks cheap to Looks premium, with
// where it stood before and where it lands after. Shapes only: no axis values. viewBox 300 x 140, y down.
// Owner Loom, 15 Dec 2026: "this chart should be animated a bit better and it can go a bit higher ... low conversion
// can be maybe even red in the red color". The climbs are curves now and they reach higher, the design system one
// actually climbs instead of lying flat, and the Before level is drawn in red so the problem and the fix read apart.
// The twelve month run is dated, and it runs up to now (owner, 16 Dec 2026: "do until present date so touch 2027").
// Worked out at build time from the calendar, not typed in, so it never goes stale: the span ends at the turn of the
// coming year and covers the twelve months before it, with the year shown only where it changes.
const DS_AXIS = (() => {
  const end = new Date(new Date().getFullYear() + 1, 0, 1);
  const start = new Date(end.getFullYear() - 1, 0, 1);
  const label = (m) => {
    const d = new Date(start.getFullYear(), start.getMonth() + m, 1);
    const mon = d.toLocaleString("en-US", { month: "short" });
    return d.getFullYear() === start.getFullYear() && m > 0 ? mon : `${mon} ${d.getFullYear()}`;
  };
  return [0, 3, 6, 9, 12].map(label);
})();

const CHARTS = [
  { d: "M0 100 C96 99 176 82 272 62 L300 62", base: 100, pt: [272, 62], b: "100 baseline", a: "123 index" },
  { d: "M0 100 C84 98 150 70 268 20 L300 20", base: 100, pt: [268, 20], b: "100 baseline", a: "300 index" },
  { scale: true, from: 22, to: 88 },
  { d: "M0 104 C90 101 180 84 268 54 L300 54", base: 104, pt: [268, 54], b: "Month 1", a: "Month 12", axis: DS_AXIS },
];
const areaOf = (c) => `${c.d} L300 140 L0 140 Z`;
// The area under the curve as a stretchable mask for the square field.
const maskOf = (c) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 300 140' preserveAspectRatio='none'><path d='${areaOf(c)}'/></svg>`)}")`;

// A result number whose digits roll into place with a vertical motion blur (Loom: "slide blur when animating the
// numbers, just like Apple does"). Each digit is a column of 0 to 9 twice; at rest it shows its own digit in the
// second run, so the server render is already final and a roll is only a transform.
function Roll({ n }) {
  return (
    <b className="fx-num">
      <span className="sr-only">{n}</span>
      <span aria-hidden="true">
        {[...n].map((ch, k) => (/\d/.test(ch)
          ? <span key={k} className="fx-dg"><span className="fx-col" data-d={ch} style={{ transform: `translateY(${-(10 + +ch) * 5}%)` }}>{"01234567890123456789".split("").map((c, j) => <span key={j}>{c}</span>)}</span></span>
          : <span key={k} className="fx-ch">{ch}</span>))}
      </span>
    </b>
  );
}

export default function Fixes() {
  const [i, setI] = useState(0);
  const [held, setHeld] = useState(false);
  const [motionReduced, setMotionReduced] = useState(true);
  const [hidden, setHidden] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [run, setRun] = useState(0);
  useEffect(() => {
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setMotionReduced(mq.matches);
    const visibility = () => setHidden(document.hidden);
    sync(); visibility();
    mq.addEventListener("change", sync);
    document.addEventListener("visibilitychange", visibility);
    return () => { mq.removeEventListener("change", sync); document.removeEventListener("visibilitychange", visibility); };
  }, []);
  const root = useRef(null);
  const live = useLive();
  const [seen] = useInView(root, { threshold: 0.3 });
  // GSAP drives the open tab (owner, 28 Nov 2026: "do all"): one 7s tween fills the line (--fp) and moves to the next
  // problem when it ends; pointer on the panel pauses it, off screen pauses it, a click stops the rotation. Each switch
  // reveals the new words from a clip (never faded) and redraws the outcome curve. Without GSAP the CSS line runs.
  const [gs, setGs] = useState(false);
  const tw = useRef(null);
  const hold = useRef({ seen: false, hover: false, tip: false, focus: false, hidden: false });
  const first = useRef(true);
  const play = () => { const t = tw.current; if (t) (hold.current.seen && !hold.current.hover && !hold.current.tip && !hold.current.focus && !hold.current.hidden ? t.play() : t.pause()); };

  useEffect(() => {
    if (!live || held || motionReduced || reduced()) return;
    let dead = false, el = null;
    loadGsap().then((g) => {
      if (!g || dead || !root.current) return;
      setGs(true);
      el = root.current.querySelector(`#fx-tab-${i} i`);
      tw.current = g.fromTo(el, { "--fp": 0 }, { "--fp": 1, duration: 7, ease: "none", paused: true, onComplete: () => setI((v) => (v + 1) % FIXES.length) });
      play();
    });
    return () => { dead = true; if (tw.current) tw.current.kill(); tw.current = null; if (el) el.style.removeProperty("--fp"); };
  }, [live, held, i, run, motionReduced]);
  useEffect(() => { hold.current.seen = seen; hold.current.hidden = hidden; hold.current.hover = hovered; hold.current.focus = focused; play(); }, [seen, hidden, hovered, focused]);

  useEffect(() => {
    if (first.current) { first.current = false; return; }
    if (reduced()) return;
    let tl = null;
    loadGsap().then((g) => {
      const r = root.current;
      if (!g || !r) return;
      // Choreography (owner, 1 Dec 2026: "make animation smooth", /choreograph): the words rise from a clip in reading
      // order with shrinking gaps; the chart (line and the fade under it together) wipes in from the left; the dot lands
      // as the wipe passes its point; the "Measured with" pills only fade, with the outcome line.
      const c = CHARTS[i];
      // Ghost copies that hold the tallest problem's height are never animated.
      const live = (sel) => [...r.querySelectorAll(sel)].filter((el) => !el.closest(".fx-ghost"));
      const words = live(".fx-said, .fx-big, .fx-o:not(.fx-stat), .fx-stat > span:not(.fx-v), .fx-stat small, .fx-oc");
      const curve = r.querySelectorAll(".fx-curve, .fx-dots"), dot = r.querySelector(".fx-pt"), how = live(".fx-how button");
      const scale = r.querySelector(".fx-sc-a"), ticks = r.querySelectorAll(".fx-sc-t i"), marks = r.querySelectorAll(".fx-mark");
      tl = g.timeline()
        .fromTo(words, { clipPath: "inset(0 0 100% 0)", y: 14 }, { clipPath: "inset(0 0 0% 0)", y: 0, duration: 0.6, ease: "power3.out", stagger: { amount: 0.14, ease: "power1.out" }, clearProps: "clipPath,transform" })
        .fromTo(how, { opacity: 0 }, { opacity: 1, duration: 0.4, ease: "power2.out", clearProps: "opacity" }, 0.14)
        .fromTo(dot, { opacity: 0, scale: 0.5 }, { opacity: 1, scale: 1, duration: 0.4, ease: "power3.out", clearProps: "opacity,transform" }, 0.62)
        .fromTo(marks, { opacity: 0 }, { opacity: 1, duration: 0.4, ease: "power2.out", stagger: 0.25, clearProps: "opacity" }, 0.3)
        // The line under Sam's name names the new service: it fades in place with the support words (no movement).
        .fromTo(live(".fx-role")[0], { opacity: 0 }, { opacity: 1, duration: 0.4, ease: "power2.out", clearProps: "opacity" }, 0.1);
      // The curve draws itself rather than being wiped off (owner Loom, 15 Dec 2026: "animated a bit better"): the
      // stroke runs from the baseline to the point on an ease-in-out, the dotted field follows it and the fade under
      // the line comes up behind. The Trusted scale has no line, so it keeps the wipe.
      const line = r.querySelector(".fx-line"), area = r.querySelector(".fx-area"), field = r.querySelector(".fx-dots");
      if (line) {
        const len = line.getTotalLength() || 320;
        tl.fromTo(line, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: 1.15, ease: "power2.inOut", clearProps: "strokeDasharray,strokeDashoffset" }, 0.1);
        if (field) tl.fromTo(field, { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: 1.15, ease: "power2.inOut", clearProps: "clipPath" }, 0.1);
        if (area) tl.fromTo(area, { opacity: 0 }, { opacity: 1, duration: 0.9, ease: "power2.out", clearProps: "opacity" }, 0.35);
      } else {
        tl.fromTo(curve, { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: 1, ease: "power2.out", clearProps: "clipPath" }, 0.1);
      }
      // Trusted: the ticks fill left to right and the After mark slides from where it stood before to where it lands.
      if (scale) {
        tl.fromTo(ticks, { opacity: 0.25 }, { opacity: 1, duration: 0.3, ease: "power2.out", stagger: { amount: 0.5 }, clearProps: "opacity" }, 0.1)
          .fromTo(scale, { left: `${c.from}%` }, { left: `${c.to}%`, duration: 0.9, ease: "power3.inOut" }, 0.2);
      }
      // The result number rolls its digits into place, right digit last, with a vertical blur while they move.
      const cols = live(".fx-stat .fx-col"), blur = r.querySelector("#fx-vb feGaussianBlur"), num = live(".fx-stat .fx-num")[0];
      if (cols.length && blur && num) {
        const b = { v: 0 }, set = () => blur.setAttribute("stdDeviation", `0 ${b.v.toFixed(2)}`);
        num.style.filter = "url(#fx-vb)";
        cols.forEach((c, k) => { const d = +c.dataset.d; tl.fromTo(c, { y: 0, yPercent: -d * 5 }, { y: 0, yPercent: -(10 + d) * 5, duration: 0.9 + k * 0.08, ease: "power3.out" }, 0.12); });
        tl.fromTo(b, { v: 5 }, { v: 0, duration: 0.8 + cols.length * 0.08, ease: "power2.in", onUpdate: set, onComplete: () => num.style.removeProperty("filter") }, 0.12);
      }
    });
    // A switch mid-flight finishes the last one first (its end state clears the props), then starts the new one.
    return () => { if (tl) { tl.progress(1); tl.kill(); } };
  }, [i]);

  // A manual choice keeps the selected outcome until the visitor explicitly resumes rotation.
  const pick = (k) => { setHeld(true); setI(k); setRun((n) => n + 1); };
  const tabKey = (e, k) => {
    const delta = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[e.key];
    const next = e.key === "Home" ? 0 : e.key === "End" ? FIXES.length - 1 : delta ? (k + delta + FIXES.length) % FIXES.length : null;
    if (next === null) return;
    e.preventDefault();
    pick(next);
    root.current?.querySelector(`#fx-tab-${next}`)?.focus({ preventScroll: true });
  };

  // The dot follows the pointer along the line (mouse only) and rests on its point when the pointer leaves. Both the dot
  // and the middle panel's soft light ease toward the pointer (owner, 1 Dec 2026: "more smooth gsap style"): each frame closes
  // part of the gap, like gsap.quickTo, so they glide and never jump.
  const ease = useRef({});
  const glide = (key, el, set, x, y, snap) => {
    const o = ease.current[key] || (ease.current[key] = { x, y, tx: x, ty: y, raf: 0, t: 0 });
    o.tx = x; o.ty = y;
    if (snap || reduced()) { o.x = x; o.y = y; set(el, x, y); return; }
    if (o.raf) return;
    o.t = performance.now();
    const step = (now) => {
      const k = 1 - Math.exp(-(now - o.t) / 110); o.t = now;
      o.x += (o.tx - o.x) * k; o.y += (o.ty - o.y) * k;
      set(el, o.x, o.y);
      o.raf = Math.abs(o.tx - o.x) + Math.abs(o.ty - o.y) > 0.05 ? requestAnimationFrame(step) : 0;
    };
    o.raf = requestAnimationFrame(step);
  };
  const place = (el, x, y) => { el.style.setProperty("--px", `${(x / 300) * 100}%`); el.style.setProperty("--py", `${(y / 140) * 100}%`); };
  const light = (el, x, y) => { el.style.setProperty("--lx", `${x}px`); el.style.setProperty("--ly", `${y}px`); };
  const track = (e) => {
    if (e.pointerType !== "mouse") return;
    const box = e.currentTarget, r = box.getBoundingClientRect(), path = box.querySelector(".fx-line");
    const want = Math.min(300, Math.max(0, ((e.clientX - r.left) / r.width) * 300));
    let lo = 0, hi = path.getTotalLength(), p = path.getPointAtLength(0);
    for (let k = 0; k < 18; k++) { const m = (lo + hi) / 2; p = path.getPointAtLength(m); if (p.x < want) lo = m; else hi = m; }
    box.classList.add("is-on"); glide("pt", box, place, p.x, p.y);
  };
  const untrack = (e) => { const box = e.currentTarget; box.classList.remove("is-on"); if (CHARTS[i].pt) glide("pt", box, place, CHARTS[i].pt[0], CHARTS[i].pt[1]); };
  const lit = (e, snap) => { if (e.pointerType !== "mouse") return; const r = e.currentTarget.getBoundingClientRect(); glide("lx", e.currentTarget, light, e.clientX - r.left, e.clientY - r.top, snap); };
  const next = () => { if (!held && !motionReduced && !reduced()) setI((v) => (v + 1) % FIXES.length); };
  const x = FIXES[i], c = CHARTS[i];
  // A switch starts the dot from the new chart's own point.
  useEffect(() => { delete ease.current.pt; }, [i]);

  // Method tooltip: one card inside the frame, placed over the tag and kept inside the frame's width. While it is open the
  // rotation holds, so the panel never changes under it (Loom: "when we hover, everything stops").
  const [tip, setTip] = useState(null);
  const tipEl = useRef(null), tipOff = useRef(0);
  const showTip = (btn, label) => {
    clearTimeout(tipOff.current);
    const fr = root.current.querySelector(".fx-frame").getBoundingClientRect(), b = btn.getBoundingClientRect();
    // The tip always sits above the top row of tags, so if the tags ever wrap, a tip never covers the other tags.
    const top = Math.min(...[...btn.parentElement.querySelectorAll("button")].map((n) => n.getBoundingClientRect().top));
    const bx = b.left - fr.left + b.width / 2, by = top - fr.top, el = tipEl.current;
    // Already open (moving from one tag to the next): keep it open and glide it to the new tag instead of closing and
    // reopening it (owner, 3 Dec 2026, /choreograph). Every tip has the same size, so the new place is known now.
    if (tip?.measured && el) {
      const w = el.offsetWidth, h = el.offsetHeight, x = Math.round(Math.max(8, Math.min(fr.width - w - 8, bx - w / 2)));
      setTip({ label, bx, by, fw: fr.width, x, y: Math.round(by - h - 12), ax: Math.round(bx - x), measured: true, glide: true });
    } else setTip({ label, bx, by, fw: fr.width, x: 0, y: 0, ax: 0, measured: false });
    hold.current.tip = true; play();
  };
  // Hover intent (owner, 3 Dec 2026: "i can't interact with tooltip, moment i lift my cursor to interact it hides"): with a
  // tip open, the pointer often crosses other tags on its way up into the tip. A tag only takes over once the pointer
  // rests on it (160 ms); passing over keeps the open tip, and the tip stays open while the pointer travels.
  const tipIntent = useRef(0);
  const hoverTag = (btn, label) => {
    clearTimeout(tipIntent.current);
    if (!tip || tip.label === label) { showTip(btn, label); return; }
    clearTimeout(tipOff.current);
    tipIntent.current = setTimeout(() => showTip(btn, label), 160);
  };
  const hideTip = (now) => {
    clearTimeout(tipOff.current);
    const off = () => { setTip(null); hold.current.tip = false; play(); };
    if (now === true) off(); else tipOff.current = setTimeout(off, 320); // time to cross into the tip, which is live now
  };
  useEffect(() => {
    if (!tip || tip.measured || !tipEl.current) return;
    const w = tipEl.current.offsetWidth, h = tipEl.current.offsetHeight;
    const x = Math.round(Math.max(8, Math.min(tip.fw - w - 8, tip.bx - w / 2)));
    setTip({ ...tip, x, y: Math.round(tip.by - h - 12), ax: Math.round(tip.bx - x), measured: true });
  }, [tip]);
  useEffect(() => {
    if (!tip) return;
    const esc = (e) => { if (e.key === "Escape") hideTip(true); };
    const away = (e) => { if (!e.target.closest?.(".fx-how button, .fx-tip")) hideTip(true); };
    document.addEventListener("keydown", esc); document.addEventListener("pointerdown", away);
    return () => { document.removeEventListener("keydown", esc); document.removeEventListener("pointerdown", away); };
  }, [tip]);
  useEffect(() => { if (tip) hideTip(true); }, [i]);
  return (
    <section className={`fixes${gs ? " gs" : ""}`} ref={root} aria-labelledby="fx-h" data-bg="#0e0e10" data-live={live && !held && !motionReduced ? "" : undefined} data-paused={seen && !hidden && !hovered && !focused ? undefined : ""}>
      <header className="fx-head">
        <h2 id="fx-h">Design stops being <span className="t2">the problem</span></h2>
        {!motionReduced ? <button type="button" className="hero2-btn hero2-btn-light fx-rotation" onClick={() => { setHeld(v => !v); setRun(n => n + 1); }}>{held ? "Resume rotation" : "Pause rotation"}</button> : null}
      </header>
      <div className="fx-frame" onPointerEnter={e => { if (e.pointerType === "mouse") setHovered(true); }} onPointerLeave={() => setHovered(false)} onFocusCapture={() => setFocused(true)} onBlurCapture={e => { if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false); }}>
        <div className="fx-tabs" role="tablist" aria-label="Design problems">
          {FIXES.map((f, k) => (
            <button key={f.t} type="button" role="tab" id={`fx-tab-${k}`} aria-selected={k === i} tabIndex={k === i ? 0 : -1} onKeyDown={e => tabKey(e,k)} aria-controls="fx-panel" className={k === i ? "is-on" : undefined} onClick={() => pick(k)}>
              <span className="fx-n">{String(k + 1).padStart(2, "0")}</span>
              <span className="fx-tt">{f.t}</span>
              {/* The symptom, on the open row only (owner Loom, 15 Dec 2026: "there is not a lot of space and things
                  are not very clear ... this can be a bit more interactive"). The rows share the panel height either
                  way, so opening one never moves anything. */}
              <span className="fx-sym" aria-hidden={k === i ? undefined : "true"}>{f.sym}</span>
              <i aria-hidden="true" onAnimationEnd={k === i && !gs ? next : undefined} />
            </button>
          ))}
        </div>
        <div className="fx-panel" id="fx-panel" role="tabpanel" aria-labelledby={`fx-tab-${i}`} onPointerMove={(e) => lit(e)} onPointerEnter={(e) => lit(e, true)}>
          {/* Layout shift audit (2 Dec 2026): every problem's words sit in one grid cell as hidden ghosts, so the panel always
              has the tallest one's height and switching never moves Sam's line, the button or the page below. */}
          <div className="fx-copy">
            <div className="fx-live"><p className="fx-said">{x.p}</p><p className="fx-big">{x.f}</p></div>
            {FIXES.map((f, k) => <div key={k} className="fx-ghost" aria-hidden="true"><p className="fx-said">{f.p}</p><p className="fx-big">{f.f}</p></div>)}
          </div>
          <div className="fx-by">
            <span className="fx-me">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/sam-face-144.webp?v=1" width="40" height="40" alt="" loading="lazy" />
              {/* Name with the seal and a role line in business terms (Loom, 1 Dec 2026: "add my verified badge ... 'My fix'
                  is a bit too informal, sound more business and solution-oriented after the avatar"). */}
              <span><span className="fx-nm"><b>Sam Vllaco</b><Verified size={16} /></span><span className="fx-role-w"><span className="fx-role">Senior product designer · {x.link}</span>{FIXES.map((f, k) => <span key={k} className="fx-role fx-ghost" aria-hidden="true">Senior product designer · {f.link}</span>)}</span></span>
            </span>
            <a className="hero2-btn hero2-btn-light" href={x.href}>See {/^[A-Z][a-z]/.test(x.link) ? x.link[0].toLowerCase() + x.link.slice(1) : x.link}<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg></a>
          </div>
        </div>
        <div className="fx-out" aria-live="off">
          <div className="fx-ocopy">
            <div className="fx-live">
            {x.stat ? <p className="fx-o fx-stat" key={i}><span className="fx-v"><Roll n={x.stat.n} />{x.stat.u ? <small>{x.stat.u}</small> : null}</span><span>{x.stat.l}</span></p> : <p className="fx-o">{x.o}</p>}
            <p className="fx-oc">{x.oc}</p>
            </div>
            {FIXES.map((f, k) => (
              <div key={k} className="fx-ghost" aria-hidden="true">
                {f.stat ? <p className="fx-o fx-stat"><span className="fx-v"><b className="fx-num">{f.stat.n}</b>{f.stat.u ? <small>{f.stat.u}</small> : null}</span><span>{f.stat.l}</span></p> : <p className="fx-o">{f.o}</p>}
                <p className="fx-oc">{f.oc}</p>
              </div>
            ))}
          </div>
        {/* The methods, each one opening a small real screen of it (Loom: "this label can be removed, just show the
            tags, and they open a beautiful tooltip"). Hover or focus shows it; a tap toggles it on touch. */}
        <div className="fx-methods">
        {x.how ? (
          <p className="fx-how">
            <span className="sr-only">Measured with </span>
            {x.how.map((h) => (
              <button key={h} type="button" aria-expanded={tip?.label === h} aria-describedby={tip?.label === h ? "fx-tip" : undefined}
                onPointerEnter={(e) => { if (e.pointerType === "mouse") hoverTag(e.currentTarget, h); }} onPointerLeave={(e) => { if (e.pointerType === "mouse") { clearTimeout(tipIntent.current); hideTip(); } }}
                onFocus={(e) => { if (e.currentTarget.matches(":focus-visible")) showTip(e.currentTarget, h); }} onBlur={hideTip}
                onClick={(e) => (tip?.label === h ? hideTip(true) : showTip(e.currentTarget, h))}>{h}</button>
            ))}
          </p>
        ) : null}
        {/* Reserve the tallest wrapped method row across every state without duplicate focus targets. */}
        {FIXES.map(f => <p className="fx-how fx-ghost" key={f.t} aria-hidden="true">{f.how.map(h => <span className="fx-method-ghost" key={h}>{h}</span>)}</p>)}
        </div>
          {c.scale ? (
            <div className="fx-chart fx-scale" key="sc" aria-hidden="true">
              <span className="fx-sc-w">
                <span className="fx-sc-m fx-sc-b" style={{ left: `${c.from}%` }}><em>Before</em></span>
                <span className="fx-sc-m fx-sc-a" style={{ left: `${c.to}%` }}><em>After</em></span>
                <span className="fx-sc-t">{Array.from({ length: 12 }, (_, k) => <i key={k} style={{ "--k": k }} />)}</span>
              </span>
              <span className="fx-sc-l"><span>Looks cheap</span><span>Looks premium</span></span>
            </div>
          ) : (
            <div className="fx-chart" key={`ln${i}`} aria-hidden="true" onPointerMove={track} onPointerLeave={untrack} style={{ "--px": `${(c.pt[0] / 300) * 100}%`, "--py": `${(c.pt[1] / 140) * 100}%` }}>
              <span className="fx-dots" style={{ "--area": maskOf(c) }} />
              <svg className="fx-curve" viewBox="0 0 300 140" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="fx-g" x1="0" y1="0" x2="1" y2="0"><stop offset="0" style={{ stopColor: "var(--blue-500)", stopOpacity: .2 }} /><stop offset=".45" style={{ stopColor: "var(--blue-500)" }} /><stop offset="1" style={{ stopColor: "var(--blue-300)" }} /></linearGradient>
                  <linearGradient id="fx-a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style={{ stopColor: "var(--blue-500)", stopOpacity: .32 }} /><stop offset="1" style={{ stopColor: "var(--blue-500)", stopOpacity: 0 }} /></linearGradient>
                </defs>
                <path className="fx-base" d={`M0 ${c.base} L300 ${c.base}`} />
                <path className="fx-area" d={areaOf(c)} fill="url(#fx-a)" />
                <path className="fx-line" d={c.d} fill="none" stroke="url(#fx-g)" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
              </svg>
              {/* Where it started and where it ended, in words (Loom: "show it was 100% before, then 200%"). */}
              <span className="fx-mark is-b" style={{ "--my": `${(c.base / 140) * 100}%` }}>{c.b}</span>
              <span className="fx-mark is-a" style={{ "--mx": `${(c.pt[0] / 300) * 100}%`, "--my": `${(c.pt[1] / 140) * 100}%` }}>{c.a}</span>
              <span className="fx-guide" />
              <span className="fx-pt" />
              {c.axis ? <span className="fx-axis">{c.axis.map((m) => <span key={m}>{m}</span>)}</span> : null}
            </div>
          )}
        </div>
        <span className={`fx-tip${tip?.measured ? " is-open" : ""}${tip?.glide ? " is-glide" : ""}`} role="group" aria-label={tip ? `${tip.label}, try it` : undefined} id="fx-tip" ref={tipEl} onPointerEnter={() => clearTimeout(tipOff.current)} onFocus={() => clearTimeout(tipOff.current)} onPointerLeave={(e) => { if (e.pointerType === "mouse") hideTip(); }} style={tip?.measured ? { left: tip.x, top: tip.y, "--ax": `${tip.ax}px`, "--fxa": `${tip.ax}px` } : undefined}>
          {/* A message card after grok.com/product/grok (owner, 2 Dec 2026: "tooltips and rich tooltips should be like this,
              super smoothly animated"): who says it, the line, then the small screen; keyed by label so the parts rise
              in again when the pointer moves to another tag. */}
          {tip ? (
            <span className="fx-tip-in" key={tip.label}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <span className="fx-tip-h"><span className="fx-tip-who"><img src="/me/sam-front-480.webp" width="20" height="20" alt="" />Sam</span><em>{tip.label}</em></span>
              <span className="fx-tip-t">{FIX_TIPS[tip.label]}</span>
              <span className="fx-tip-ui"><TipScreen label={tip.label} /></span>
            </span>
          ) : null}
        </span>
      </div>
      {/* All three real results at once (owner, 3 Dec 2026: "apply all", after Giga, Rox and Sprout Social on Mobbin):
          the panel shows one number per tab, so a visitor who doesn't wait for the tabs saw only +23%. Numbers from
          FIXES (Sam's own, 30 Nov 2026), one basis line (Amperos) and a call beside them. */}
      <div className="fx-res">
        <ul className="fx-res-grid">
          {FIXES.filter((f) => f.stat).map((f) => {
            const m = f.stat.n.match(/^(.*?)(%?)$/);
            return (
              <li key={f.t} className="fx-res-c">
                <span className="fx-res-l">{f.stat.l}</span>
                <b className="fx-res-n">{m[1]}{m[2] ? <span>{m[2]}</span> : null}{f.stat.u ? <span> {f.stat.u}</span> : null}</b>
                <span className="fx-res-t">{f.oc}</span>
              </li>
            );
          })}
        </ul>
        <div className="fx-res-foot">
          <p>Reported outcomes across client projects. The chart uses an illustrative baseline index of 100, not actual rates or time-series data. Results vary by project.</p>
          <a className="hero2-btn hero2-btn-light" href="/book/">Book a call<CallIcon /></a>
        </div>
      </div>
      {/* Vertical-only blur for the rolling digits. */}
      <svg width="0" height="0" aria-hidden="true" style={{ position: "absolute" }}><filter id="fx-vb" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="0 0" /></filter></svg>
    </section>
  );
}
