"use client";
import { useEffect, useRef, useState } from "react";
import { useLive, useInView, reduced } from "../lib/motion";
import { loadGsap } from "../lib/gsapLoad";

// Home page: the four design problems teams bring to Sam (owner, 27 Nov 2026: "do a section like this", after grafit.agency's
// testimonial switcher). A framed panel: the problems as tabs on the left (the open one fills a line while it is shown),
// Sam's fix in big type in the middle with a link to the service, and the outcome on the right over a rising line.
// No invented numbers: the right side names the outcome in words, and shows a real result only when Sam gives one
// (`stat`; owner, 30 Nov 2026: +23% conversion, +200% retention and +47% activation, 12 months on one design system); under it, how the change is measured (owner, 30 Nov 2026: "mention heatmaps, A/B testing"). Tabs advance only after the first interaction,
// pause off screen, and stop for good once someone picks a tab. With reduced motion they never advance.
const FIXES = [
  { t: "Low conversion", p: "Traffic comes in, but people don't sign up or buy, and you can't tell if it's the page, the offer or the price.", f: "I find where people drop off and redesign the path to yes: one clear message, one clear next step.", o: "More yes", oc: "From the same traffic you already pay for.", href: "/services/marketing-design/#conversion-optimization", how: ["Heatmaps", "A/B tests", "Funnel data"], stat: { n: "+23%", l: "conversion" }, link: "Conversion optimization" },
  { t: "Confusing UX", p: "Your product does a lot, but new users get lost and leave before they see the value.", f: "I simplify the flows and the first session, so people reach the good part before they give up.", o: "Users stay", oc: "And +47% activation: they reach the value before they give up.", stat: { n: "+200%", l: "retention" }, href: "/services/ux-audit/", how: ["Heatmaps", "Usability tests", "Drop-off data"], link: "UX audit and redesign" },
  { t: "Looks cheaper than you are", p: "Next to bigger competitors your site looks dated or generic, and buyers and investors notice.", f: "I give it a premium, consistent look that earns trust before anyone reads a word.", o: "Trusted", oc: "Before anyone reads a word.", href: "/services/website-design/", how: ["5-second tests", "A/B tests", "Heatmaps"], link: "Website design" },
  { t: "Design that doesn't scale", p: "Every new screen looks a little different, and each release takes your team longer.", f: "I build a design system your developers and AI tools follow, so new features look right the first time.", o: "Faster releases", oc: "New screens look right the first time.", href: "/services/design-systems/", how: ["UI audit", "Component library", "Design tokens"], stat: { n: "12", l: "months on one design system" }, link: "Design systems" },
];

const CURVE = "M0 138 C60 96 90 70 150 72 S230 70 300 8";
// The area under the curve as a stretchable mask for the dot layer.
const AREA_MASK = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 300 140' preserveAspectRatio='none'><path d='${CURVE} L300 140 L0 140 Z'/></svg>`)}")`;
const PT = [204, 68];

export default function Fixes() {
  const [i, setI] = useState(0);
  const held = false;
  const [run, setRun] = useState(0);
  const root = useRef(null);
  const live = useLive();
  const [seen] = useInView(root, { threshold: 0.3 });
  // GSAP drives the open tab (owner, 28 Nov 2026: "do all"): one 7s tween fills the line (--fp) and moves to the next
  // problem when it ends; pointer on the panel pauses it, off screen pauses it, a click stops the rotation. Each switch
  // reveals the new words from a clip (never faded) and redraws the outcome curve. Without GSAP the CSS line runs.
  const [gs, setGs] = useState(false);
  const tw = useRef(null);
  const hold = useRef({ seen: false, hover: false });
  const first = useRef(true);
  const play = () => { const t = tw.current; if (t) (hold.current.seen && !hold.current.hover ? t.play() : t.pause()); };

  useEffect(() => {
    if (!live || held) return;
    let dead = false, el = null;
    loadGsap().then((g) => {
      if (!g || dead || !root.current) return;
      setGs(true);
      el = root.current.querySelector(`#fx-tab-${i} i`);
      tw.current = g.fromTo(el, { "--fp": 0 }, { "--fp": 1, duration: 7, ease: "none", paused: true, onComplete: () => setI((v) => (v + 1) % FIXES.length) });
      play();
    });
    return () => { dead = true; if (tw.current) tw.current.kill(); tw.current = null; if (el) el.style.removeProperty("--fp"); };
  }, [live, held, i, run]);
  useEffect(() => { hold.current.seen = seen; play(); }, [seen]);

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
      const words = r.querySelectorAll(".fx-said, .fx-big, .fx-o, .fx-oc");
      const curve = r.querySelectorAll(".fx-curve, .fx-dots"), dot = r.querySelector(".fx-pt"), how = r.querySelectorAll(".fx-how i");
      tl = g.timeline()
        .fromTo(words, { clipPath: "inset(0 0 100% 0)", y: 14 }, { clipPath: "inset(0 0 0% 0)", y: 0, duration: 0.6, ease: "power3.out", stagger: { amount: 0.14, ease: "power1.out" }, clearProps: "clipPath,transform" })
        .fromTo(how, { opacity: 0 }, { opacity: 1, duration: 0.4, ease: "power2.out", clearProps: "opacity" }, 0.14)
        .fromTo(curve, { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: 1, ease: "power2.out", clearProps: "clipPath" }, 0.1)
        .fromTo(dot, { opacity: 0, scale: 0.5 }, { opacity: 1, scale: 1, duration: 0.4, ease: "power3.out", clearProps: "opacity,transform" }, 0.5)
        // The line under Sam's name names the new service: it fades in place with the support words (no movement).
        .fromTo(r.querySelector(".fx-me > span > span"), { opacity: 0 }, { opacity: 1, duration: 0.4, ease: "power2.out", clearProps: "opacity" }, 0.1);
      // A real stat counts up with its own reveal (12, +23%, +200%), landing as the words settle. The text node is
      // updated in place so React keeps ownership of it.
      const b = r.querySelector(".fx-stat b"), m = b && b.firstChild && /^(\+?)(\d+)(%?)$/.exec(b.textContent);
      if (m) {
        const t = b.firstChild, n = { v: 0 };
        tl.to(n, { v: +m[2], duration: 0.7, ease: "power2.out", onUpdate: () => { t.nodeValue = `${m[1]}${Math.round(n.v)}${m[3]}`; } }, 0.12);
      }
    });
    // A switch mid-flight finishes the last one first (its end state clears the props), then starts the new one.
    return () => { if (tl) { tl.progress(1); tl.kill(); } };
  }, [i]);

  // A click opens that problem and starts its timer again from zero; the rotation carries on from there (senior
  // designer's Loom, 30 Nov 2026; replaces "a click stops the rotation").
  const pick = (k) => { setI(k); setRun((n) => n + 1); };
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
  const untrack = (e) => { const box = e.currentTarget; box.classList.remove("is-on"); glide("pt", box, place, PT[0], PT[1]); };
  const lit = (e, snap) => { if (e.pointerType !== "mouse") return; const r = e.currentTarget.getBoundingClientRect(); glide("lx", e.currentTarget, light, e.clientX - r.left, e.clientY - r.top, snap); };
  const next = () => setI((v) => (v + 1) % FIXES.length);
  const x = FIXES[i];
  return (
    <section className={`fixes${gs ? " gs" : ""}`} ref={root} aria-labelledby="fx-h" data-bg="#0e0e10" data-live={live && !held ? "" : undefined} data-paused={seen ? undefined : ""}>
      <header className="fx-head">
        <h2 id="fx-h">Design stops being <span className="t2">the problem</span></h2>
      </header>
      <div className="fx-frame" onPointerEnter={() => { hold.current.hover = true; play(); }} onPointerLeave={() => { hold.current.hover = false; play(); }}>
        <div className="fx-tabs" role="tablist" aria-label="Design problems">
          {FIXES.map((f, k) => (
            <button key={f.t} type="button" role="tab" id={`fx-tab-${k}`} aria-selected={k === i} aria-controls="fx-panel" className={k === i ? "is-on" : undefined} onClick={() => pick(k)}>
              <span className="fx-n">{String(k + 1).padStart(2, "0")}</span>
              <span className="fx-tt">{f.t}</span>
              <i aria-hidden="true" onAnimationEnd={k === i && !gs ? next : undefined} />
            </button>
          ))}
        </div>
        <div className="fx-panel" id="fx-panel" role="tabpanel" aria-labelledby={`fx-tab-${i}`} onPointerMove={(e) => lit(e)} onPointerEnter={(e) => lit(e, true)}>
          <p className="fx-said">{x.p}</p>
          <p className="fx-big">{x.f}</p>
          <div className="fx-by">
            <span className="fx-me">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/sam-face-144.webp?v=1" width="40" height="40" alt="" loading="lazy" />
              <span><b>Sam Vllaco</b><span>My fix, {x.link.toLowerCase()}</span></span>
            </span>
            <a className="hero2-btn hero2-btn-light" href={x.href}>See the service<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg></a>
          </div>
        </div>
        <div className="fx-out" aria-live="off">
          {x.stat ? <p className="fx-o fx-stat"><b>{x.stat.n}</b><span>{x.stat.l}</span></p> : <p className="fx-o">{x.o}</p>}
          <p className="fx-oc">{x.oc}</p>
          {x.how ? <p className="fx-how"><span>Measured with</span>{x.how.map((h) => <i key={h}>{h}</i>)}</p> : null}
          {/* Outcome chart (senior designer's Loom, 30 Nov 2026: "a fade under the line so it really reads as a graph, the
              circle 1:1, and interactive"): the area under the line fades out, the point is an HTML dot so it stays
              round while the chart stretches, and with a mouse it follows the pointer along the line with a guide. */}
          <div className="fx-chart" aria-hidden="true" onPointerMove={track} onPointerLeave={untrack}>
            {/* Brand-blue dots in the fade (owner, 1 Dec 2026: "on fade add our blue dots strategically"): a fine dot grid
                cut to the area under the line, strongest just under the curve and toward the growth on the right,
                gone toward the foot and the left. HTML, so the dots stay round while the chart stretches. */}
            <span className="fx-dots" style={{ "--area": AREA_MASK }} />
            <svg className="fx-curve" viewBox="0 0 300 140" preserveAspectRatio="none">
              <defs>
                <linearGradient id="fx-g" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#2f6bff" stopOpacity=".2" /><stop offset=".45" stopColor="#2f6bff" /><stop offset="1" stopColor="#62c1fd" /></linearGradient>
                <linearGradient id="fx-a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style={{ stopColor: "var(--blue-500)", stopOpacity: .32 }} /><stop offset="1" style={{ stopColor: "var(--blue-500)", stopOpacity: 0 }} /></linearGradient>
              </defs>
              <path className="fx-area" d={`${CURVE} L300 140 L0 140 Z`} fill="url(#fx-a)" />
              <path className="fx-line" d={CURVE} fill="none" stroke="url(#fx-g)" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
            </svg>
            <span className="fx-guide" />
            <span className="fx-pt" />
          </div>
        </div>
      </div>
      <div className="fx-go">
        <p>Not sure which one is yours? Tell me what you see and I&rsquo;ll tell you.</p>
      </div>
    </section>
  );
}
