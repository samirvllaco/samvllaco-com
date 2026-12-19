"use client";
import { useEffect, useRef, useState } from "react";
import CallIcon from "../CallIcon";
import CopyBlock, { CopyButton } from "../CopyBlock";
import { copyText } from "../../lib/copy";
import { useTurnstile, track } from "./useTurnstile";
import { CATS, SLOP, LABELS } from "../../slopscore/config";
import { PERSONAL_REVIEW_URL, REVIEW_URL, LEADS_ENDPOINT, EMAIL } from "../../lib/site";
import { play, buzz } from "../../lib/delight";
import { confetti } from "../../lib/confetti";
import { usd, SLOP_REFUND } from "../../lib/plans";
import { loadGsap } from "../../lib/gsapLoad";
import { reduced, watch } from "../../lib/motion";
import Swap from "../Swap";
import StripePay from "./StripePay";

const NAME = Object.fromEntries(CATS.map((c) => [c.k, c.name]));
// Lower is better, so colors tell the story at a glance: green is clean, coral is slop.
const band = (n) => (n <= 20 ? 0 : n <= 40 ? 1 : n <= 60 ? 2 : n <= 80 ? 3 : 4);
const TOOL = "https://samvllaco.com/slop-score/";
// Stripe sends buyers back to /slop-score/r/?paid=1, so the report id waits in localStorage during checkout.
const idFromUrl = () => {
  const q = new URLSearchParams(location.search);
  let pay = "";
  try { pay = q.get("paid") ? localStorage.getItem("ss:pay") || "" : ""; } catch { /* optional */ }
  return (location.pathname.match(/\/slop-score\/r\/([A-Za-z0-9]{10})/) || [])[1] || q.get("id") || pay;
};
const when = (iso) => { try { return new Date(iso).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }); } catch { return ""; } };

const Check = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>;
// Minutes as "45 min" or "4 h 20 min" (rounded to 5), for the work a fix list maps out.
const mins = (n) => { const m = Math.round(n / 5) * 5; return m < 60 ? `${Math.max(5, m)} min` : `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ""}`; };
const SEV = { high: "High impact", medium: "Medium impact", low: "Low impact" };
// The standard the score is read against: the same bands as the label, and where real sites land (the checker FAQ:
// hand-made brand sites under 15, custom design 15 to 35, a template look 35 to 60, the AI-builder look above 60).
// Owner, 2 Dec 2026: "add score explainer and standard".
const STANDARD = [[0, 15, "Hand-made brands"], [15, 35, "Custom design"], [35, 60, "Template look"], [60, 100, "AI-builder look"]];
function Scale({ score }) {
  const at = Math.min(100, Math.max(0, score));
  const mine = STANDARD.find(([a, b]) => at >= a && at <= b) || STANDARD[0];
  return (
    <div className="sx-scale">
      <p className="sx-scale-h"><b>Where {score} sits</b><span>Lower is better. Most hand-made brand sites score under 15.</span></p>
      <div className="sx-scale-bar" aria-hidden="true">
        {LABELS.map(([max], k) => <i key={max} className={`b${k}${band(at) === k ? " is-on" : ""}`} />)}
        <span className="sx-scale-you" style={{ left: `${at}%` }}><b>You · {score}</b></span>
      </div>
      <ol className="sx-scale-bands" aria-label="Score bands">{LABELS.map(([max, name], k) => <li key={max} className={band(at) === k ? "is-on" : ""}><span>{k ? LABELS[k - 1][0] + 1 : 0} to {max}</span>{name}</li>)}</ol>
      <ol className="sx-std" aria-label="Where real sites land">{STANDARD.map(([a, b, n]) => <li key={n} className={mine[2] === n ? "is-on" : ""} style={{ "--a": `${a}%`, "--w": `${b - a}%` }}><span>{n}</span><small>{a ? (b === 100 ? `${a}+` : `${a} to ${b}`) : `under ${b}`}</small></li>)}</ol>
    </div>
  );
}
// The free fixes' progress as a small ring (CSS eases the fill).
const Ring2 = ({ n, of }) => <svg className="sx-pring" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" /><circle className="sx-pring-v" cx="12" cy="12" r="9" style={{ strokeDashoffset: 56.55 * (1 - (of ? n / of : 0)) }} /></svg>;
const Lock = () => <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="2.5" /><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" /></svg>;

// One fix as a to-do: tick it off when it's done (kept in this browser), open it for the why, the fix and the prompts.
// Before the unlock the prompts are a blurred strip with the price (owner, 28 Nov 2026: "blur other things and ask $5").
function Issue({ x, open, done, onDone, locked, onUnlock, price }) {
  return (
    <li className={`sx-issue is-${x.severity || "medium"}${done ? " is-done" : ""}`}>
      <label className="sx-do"><input type="checkbox" checked={done} onChange={(e) => onDone(e.target.checked, e.target)} /><span className="sr-only">Mark "{x.title}" as done</span></label>
      <details className="sx-fix" open={open}>
        <summary>
          <span className="sx-sev"><span>{x.severity === "high" ? "High impact" : x.severity === "low" ? "Low impact" : "Medium impact"}</span>{NAME[x.category] || ""}{x.effort_minutes ? ` · about ${x.effort_minutes} min` : ""}</span>
          <h3>{x.title}</h3>
        </summary>
        <div className="sx-fix-body">
          <p><b>What's wrong:</b> {x.wrong}</p>
          <p><b>Why it matters:</b> {x.why}</p>
          <p><b>The fix:</b> {x.fix}</p>
          {x.prompts ? (
            <div className="sx-prompts">
              <p className="sx-ptool-h">Copy-paste prompts{locked ? <span className="sx-free">Free preview</span> : null}</p>
              {[["lovable", "Lovable"], ["cursor", "Cursor"], ["claude_code", "Claude Code"]].map(([k, n]) => (x.prompts[k] ? <div key={k}><p className="sx-ptool">{n}</p><CopyBlock text={x.prompts[k]} /></div> : null))}
            </div>
          ) : locked ? (
            <div className="sx-plock">
              <div className="sx-plock-v" aria-hidden="true"><i /><i /><i /><i /></div>
              <p className="sx-plock-t"><span className="sx-lock-ico"><Lock /></span>Copy-paste prompts for Lovable, Cursor and Claude Code</p>
              {onUnlock ? <button type="button" className="sx-plock-b" onClick={onUnlock}>Unlock for {price}</button> : null}
            </div>
          ) : null}
        </div>
      </details>
    </li>
  );
}

// The score as a ring: the stroke fills to the score (lower is better).
function Ring({ score }) {
  const c = 2 * Math.PI * 52;
  return (
    <svg className="sx-ring" viewBox="0 0 120 120" aria-hidden="true">
      <circle cx="60" cy="60" r="52" />
      <circle className="sx-ring-v" cx="60" cy="60" r="52" style={{ strokeDasharray: c, strokeDashoffset: c * (1 - Math.max(2, score) / 100) }} />
    </svg>
  );
}

export default function SlopResult() {
  const [id, setId] = useState("");
  const [r, setR] = useState(null);
  const [state, setState] = useState("loading"); // loading | ok | missing | error
  const [paying, setPaying] = useState(false);
  const pollRef = useRef(null);
  const [paidOk, setPaidOk] = useState(false);
  const [copied, setCopied] = useState(false);
  const [status, setStatus] = useState({});
  const [mail, setMail] = useState({ email: "", consent: false, sent: false, sending: false, msg: "" });
  const [done, setDone] = useState({});
  const [shot, setShot] = useState("");
  const ts = useTurnstile(r && !r.unlocked && status.siteKey ? status.siteKey : null);
  const root = useRef(null);
  const [bar, setBar] = useState(false);

  // Premium motion (owner, 28 Nov 2026: "make UI better here, use GSAP, make it feel premium"): the ring draws and the
  // score counts up, the label pops, the verdict and steps rise out of a clip, the bars fill and their numbers count when
  // they come into view, and the locked part settles in. Text moves only by transform or clip, never fades.
  useEffect(() => {
    const el = root.current;
    if (state !== "ok" || !el || reduced()) return;
    let dead = false; const offs = [];
    loadGsap().then((g) => {
      if (!g || dead) return;
      const ring = el.querySelector(".sx-ring-v"), num = el.querySelector(".sx-big b");
      const c = 2 * Math.PI * 52, to = c * (1 - Math.max(2, r.score) / 100), n = { v: 0 };
      g.timeline({ delay: 0.15 })
        .fromTo(ring, { strokeDashoffset: c }, { strokeDashoffset: to, duration: 1.4, ease: "power3.out" })
        .fromTo(n, { v: 0 }, { v: r.score, duration: 1.4, ease: "power3.out", onUpdate: () => { num.textContent = Math.round(n.v); } }, "<")
        .fromTo(el.querySelector(".sx-scale-you"), { left: "0%" }, { left: `${Math.min(100, Math.max(0, r.score))}%`, duration: 1.4, ease: "power3.out" }, "<")
        .fromTo(el.querySelector(".sx-lab"), { scale: 0.6 }, { scale: 1, duration: 0.5, ease: "back.out(2.5)" }, "-=0.6")
        .fromTo(el.querySelectorAll(".sx-verdict, .sx-meta, .sx-path li, .sx-thumb"), { clipPath: "inset(0 0 100% 0)", y: 16 }, { clipPath: "inset(0 0 0% 0)", y: 0, duration: 0.7, ease: "power3.out", stagger: 0.07, clearProps: "clipPath,transform" }, 0.2);
      const cats = el.querySelector(".sx-cats");
      if (cats) {
        const rows = [...cats.querySelectorAll("li")];
        g.set(rows.map((li) => li.querySelector(".sx-bar i")), { scaleX: 0 });
        const off = watch(cats, (on) => {
          if (!on) return; off();
          rows.forEach((li, k) => {
            const v = +li.dataset.n, b = li.querySelector(".sx-bar i"), t = li.querySelector(".sx-cat-n b"), o = { v: 0 };
            g.to(b, { scaleX: Math.max(2, v) / 100, duration: 1, ease: "power3.out", delay: k * 0.08 });
            g.fromTo(o, { v: 0 }, { v, duration: 1, ease: "power3.out", delay: k * 0.08, onUpdate: () => { t.textContent = Math.round(o.v); } });
          });
        }, { threshold: 0.2 });
        offs.push(off);
      }
      // The strengths arrive one after another, like someone reading the site and ticking things off, rather than
      // all at once (19 Dec 2026). The tick pops, then its line rises out of its clip. This is the one place the
      // motion says something: it is the pace of a review. Reduced motion never reaches here, because the whole
      // GSAP block sits behind that check.
      const winsEl = el.querySelector(".sx-wins");
      if (winsEl) {
        const rows = [...winsEl.querySelectorAll("li")];
        g.set(rows, { clipPath: "inset(0 0 100% 0)", y: 14 });
        const offW = watch(winsEl, (on) => {
          if (!on) return; offW();
          rows.forEach((li, k) => {
            g.to(li, { clipPath: "inset(0 0 0% 0)", y: 0, duration: 0.6, ease: "power3.out", delay: k * 0.12, clearProps: "clipPath,transform" });
            const ic = li.querySelector(".sx-win-ic");
            if (ic) g.fromTo(ic, { scale: 0.5 }, { scale: 1, duration: 0.45, ease: "back.out(3)", delay: k * 0.12 + 0.12 });
          });
        }, { threshold: 0.2 });
        offs.push(offW);
      }
      // One beat per block as it reaches the screen (owner, 2 Dec 2026, /polish "use GSAP for smooth animations and
      // premium effects"): rows and cards rise 24px out of a clip, never fade; blocks that arrive together follow on
      // shrinking gaps. Checked on scroll, like Delight, because a fully clipped block never reports as intersecting.
      // The page is data-choreo, so Delight's own fade skips it; titles keep HeadReveal; blocks on screen never hide.
      const WAVE = [0, 0.09, 0.16, 0.21, 0.24, 0.26, 0.275, 0.285];
      const wait = [...el.querySelectorAll(".sx-todo-h, .sx-cats > li, .sx-issues > li, .sx-up > li, .sx-share, .sx-book")].filter((e) => e.getBoundingClientRect().top > innerHeight * 0.92);
      g.set(wait, { y: 24, clipPath: "inset(0 0 100% 0)" });
      let raf = 0;
      const check = () => {
        raf = 0;
        const due = wait.filter((e) => e.getBoundingClientRect().top - 24 < innerHeight * 0.92);
        if (!due.length) return;
        due.forEach((e) => wait.splice(wait.indexOf(e), 1));
        g.to(due, { y: 0, clipPath: "inset(0 0 0% 0)", duration: 0.7, ease: "power3.out", stagger: (k) => WAVE[Math.min(k, WAVE.length - 1)], clearProps: "clipPath,transform" });
        if (!wait.length) { removeEventListener("scroll", onScroll); removeEventListener("resize", onScroll); }
      };
      const onScroll = () => { if (!raf) raf = requestAnimationFrame(check); };
      if (wait.length) { addEventListener("scroll", onScroll, { passive: true }); addEventListener("resize", onScroll); offs.push(() => { removeEventListener("scroll", onScroll); removeEventListener("resize", onScroll); cancelAnimationFrame(raf); }); }
      // A soft light in the band colour follows the pointer over the score card and the unlock card, and the score
      // dial leans toward it (6 degrees at most). Mouse only; it eases back when the pointer leaves.
      if (matchMedia("(hover: hover) and (pointer: fine)").matches) {
        el.querySelectorAll(".sx-score, .sx-unlock").forEach((card) => {
          const glow = card.querySelector(":scope > .sx-glow"), dial = card.querySelector(".sx-num");
          if (!glow) return;
          const gx = g.quickTo(glow, "x", { duration: 0.6, ease: "power3" }), gy = g.quickTo(glow, "y", { duration: 0.6, ease: "power3" });
          const go = g.quickTo(glow, "opacity", { duration: 0.4, ease: "power2.out" });
          const rx = dial && g.quickTo(dial, "rotationX", { duration: 0.6, ease: "power3" }), ry = dial && g.quickTo(dial, "rotationY", { duration: 0.6, ease: "power3" });
          if (dial) g.set(dial, { transformPerspective: 800 });
          const move = (e) => {
            const b = card.getBoundingClientRect();
            gx(e.clientX - b.left); gy(e.clientY - b.top);
            if (dial) { const d = dial.getBoundingClientRect(); ry(g.utils.clamp(-6, 6, ((e.clientX - d.left) / d.width - 0.5) * 12)); rx(g.utils.clamp(-6, 6, -((e.clientY - d.top) / d.height - 0.5) * 12)); }
          };
          const enter = (e) => { const b = card.getBoundingClientRect(); g.set(glow, { x: e.clientX - b.left, y: e.clientY - b.top }); go(1); };
          const leave = () => { go(0); if (dial) { rx(0); ry(0); } };
          card.addEventListener("pointerenter", enter); card.addEventListener("pointermove", move); card.addEventListener("pointerleave", leave);
          offs.push(() => { card.removeEventListener("pointerenter", enter); card.removeEventListener("pointermove", move); card.removeEventListener("pointerleave", leave); });
        });
      }
      const lock = el.querySelector(".sx-locked");
      if (lock) {
        const items = lock.querySelectorAll(".sx-peek li"), card = lock.querySelector(".sx-unlock");
        g.set(items, { y: 24 }); g.set(card, { y: 32, scale: 0.96 });
        const off = watch(lock, (on) => {
          if (!on) return; off();
          g.to(items, { y: 0, duration: 0.9, ease: "power3.out", stagger: 0.06 });
          g.to(card, { y: 0, scale: 1, duration: 0.9, ease: "back.out(1.4)", delay: 0.15 });
        }, { threshold: 0.15 });
        offs.push(off);
      }
    });
    return () => { dead = true; offs.forEach((f) => f()); };
  }, [state, r && r.id]);

  // A slim unlock bar on wide screens: shown once the score has scrolled away, hidden while the unlock card is in view.
  useEffect(() => {
    const el = root.current;
    if (state !== "ok" || !el || !r || r.unlocked || !r.locked || !(status.payLink || status.embedKey) || !matchMedia("(min-width: 900px)").matches) return;
    const card = el.querySelector(".sx-score"), lock = el.querySelector(".sx-unlock");
    let past = false, near = false;
    const sync = () => setBar(past && !near);
    const a = watch(card, (on, e) => { past = !on && e.boundingClientRect.top < 0; sync(); });
    const b = watch(lock, (on) => { near = on; sync(); });
    return () => { a(); b(); };
  }, [state, r && r.id, r && r.unlocked, status.payLink, status.embedKey]);

  useEffect(() => {
    const i = idFromUrl(); setId(i);
    if (!i) { setState("missing"); return; }
    try { const c = sessionStorage.getItem(`ss:${i}`); if (c) { setR(JSON.parse(c)); setState("ok"); } } catch { /* optional */ }
    try { setDone(JSON.parse(localStorage.getItem(`ss:done:${i}`) || "{}")); setShot(sessionStorage.getItem(`ss:shot:${i}`) || ""); } catch { /* optional */ }
    // The email given before the scan already has the score on its way: show that instead of asking again.
    try { const m = sessionStorage.getItem(`ss:mail:${i}`); if (m) setMail((x) => ({ ...x, email: m, sent: true })); } catch { /* optional */ }
    fetch("/api/slop-score/status").then((x) => x.json()).then(setStatus).catch(() => {});
    const load = () => fetch(`/api/slop-score/report/${i}`).then((x) => (x.ok ? x.json() : Promise.reject(x.status)));
    load().then((j) => { setR(j); setState("ok"); if (j.shot) setShot((v) => v || j.shot); if (new URLSearchParams(location.search).get("paid") && !j.unlocked) poll(); })
      .catch((code) => setState(code === 404 ? "missing" : "error"));
    pollRef.current = () => poll();
    // After checkout, Stripe's webhook unlocks the report. Wait for it for up to 30 seconds.
    function poll() {
      setPaying(true);
      let n = 0;
      const t = setInterval(() => {
        n++;
        load().then((j) => { if (j.unlocked || n >= 15) { clearInterval(t); setPaying(false); setR(j); if (j.unlocked) { setPaidOk(true); try { localStorage.removeItem("ss:pay"); history.replaceState(null, "", `/slop-score/r/${j.id}`); } catch { /* optional */ } } } }).catch(() => { if (n >= 15) { clearInterval(t); setPaying(false); } });
      }, 2000);
    }
    const open = () => document.querySelectorAll(".sx-prompts").forEach((d) => { d.open = true; });
    addEventListener("beforeprint", open);
    return () => removeEventListener("beforeprint", open);
  }, []);

  // Paid: the unlock chime, a buzz and confetti, then the fixes that were locked rise in one after another.
  useEffect(() => {
    if (!paidOk) return;
    play("unlock"); buzz([16, 60, 24]); confetti();
    if (reduced()) return;
    loadGsap().then((g) => {
      if (!g) return;
      const els = [...document.querySelectorAll(".sx-issues > li")].slice(SLOP.freeIssues);
      g.fromTo(els, { y: 24, clipPath: "inset(0 0 100% 0)" }, { y: 0, clipPath: "inset(0 0 0% 0)", duration: 0.7, ease: "power3.out", stagger: (k) => [0, 0.09, 0.16, 0.21, 0.24, 0.26, 0.275, 0.285][Math.min(k, 7)], clearProps: "clipPath,transform" });
    });
  }, [paidOk]);

  if (state === "loading") return <p className="sx-msg" aria-live="polite">Loading your report…</p>;
  if (state === "missing") return <div className="sx-msg"><p>I couldn't find that report. Reports live for good once made, so the link may be mistyped.</p><p><a className="hero2-btn hero2-btn-primary" href="/slop-score/">Check a site</a></p></div>;
  if (state === "error" || !r) return <div className="sx-msg"><p>The report didn't load. Try again in a minute.</p><p><a className="hero2-btn hero2-btn-primary" href="/slop-score/">Check a site</a></p></div>;

  // Split the seven categories into what is wrong and what is right (owner, 19 Dec 2026: "make this seems
  // cusotmized"). They used to run as one list under "What's dragging it down", which on a good report put five
  // categories scoring 0 under a heading calling them problems, with their evidence locked behind the $5. The
  // evidence on a 0 is not a problem at all: on the report checked that day it reads "a real brand system", "real
  // product photography, a real brand mark". Those are the lines that prove a person looked at the site, so they
  // are free and they lead. A reviewer who only criticises reads as a script; one who names what is already good
  // reads as someone who actually looked. If every category scores, the strengths section simply does not render.
  const all = [...r.categories].sort((a, b) => b.score - a.score);
  const cats = all.filter((c) => c.score > 0);
  const wins = all.filter((c) => c.score === 0 && c.evidence);
  const shareText = `My site got a Slop Score of ${r.score}/100 (lower is better). Check yours: ${TOOL}`;
  const pageUrl = `https://samvllaco.com/slop-score/r/${r.id}`;

  // Ticking a fix: a soft tick and a short buzz; the last free fix also plays the win and a burst of confetti from
  // its box, then the page points at the rest (owner, 2 Dec 2026: "sounds, animations, haptics, gamification").
  const mark = (key, v, box) => {
    const n = { ...done, [key]: v };
    setDone(n);
    try { localStorage.setItem(`ss:done:${r.id}`, JSON.stringify(n)); } catch { /* optional */ }
    play(v ? "tick" : "untick"); buzz(v ? 12 : 6);
    if (v && !r.unlocked && r.issues.every((x) => n[x.id])) {
      const b = box && box.getBoundingClientRect();
      setTimeout(() => { play("win"); buzz([12, 40, 24]); confetti(b ? { x: b.left + b.width / 2, y: b.top } : null); }, 120);
    }
  };
  const freeDone = r.issues.filter((x) => done[x.id]).length, freeN = r.issues.length;
  const lockedMin = (r.peek || []).reduce((a, x) => a + (x.effort_minutes || 0), 0);
  const toFixes = () => document.getElementById("sx-fix-h")?.scrollIntoView({ behavior: reduced() ? "auto" : "smooth", block: "start" });
  const total = r.issues.length + (r.locked || 0);
  // $5 unlock through the Stripe Payment Link; the report id rides along as client_reference_id.
  // With the in-page checkout set up (status.embedKey), the Stripe form sits right in the unlock card and every other
  // unlock button glides to it; otherwise, or if it fails to load, the Payment Link page.
  const toLink = () => {
    try { localStorage.setItem("ss:pay", r.id); } catch { /* optional */ }
    location.assign(`${status.payLink}?client_reference_id=${r.id}`);
  };
  const pay = () => {
    track("unlock_click", r.id);
    if (status.embedKey) {
      const f = document.getElementById("sx-pay");
      if (f) { f.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "center" }); f.focus({ preventScroll: true }); return; }
    }
    toLink();
  };
  const canPay = Boolean(status.payLink || status.embedKey);
  const paidHere = () => { if (pollRef.current) pollRef.current(); };
  // Free: the score and top fixes by email, plus the follow-ups when the box is ticked.
  const sendMail = async (e) => {
    e.preventDefault();
    if (!ts.token) { setMail((m) => ({ ...m, msg: "Please finish the quick check, then try again." })); return; }
    setMail((m) => ({ ...m, sending: true, msg: "" }));
    const body = { email: mail.email, id: r.id, url: r.url, consent: mail.consent, token: ts.token };
    const [x] = await Promise.allSettled([
      fetch("/api/slop-score/lead", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) }).then((y) => y.json()),
      fetch(LEADS_ENDPOINT, { method: "POST", headers: { "content-type": "application/json", accept: "application/json" }, body: JSON.stringify({ _subject: `Slop Score lead: ${r.domain} (${r.score}/100)`, email: mail.email, report: pageUrl, score: `${r.score}/100`, tips: mail.consent ? "yes" : "no", _template: "table" }) }),
    ]);
    const j = x.status === "fulfilled" ? x.value : {};
    ts.reset();
    if (j.ok) { track("email_unlock", r.id); setMail((m) => ({ ...m, sent: true, sending: false })); return; }
    setMail((m) => ({ ...m, sending: false, msg: j.error === "email" ? "That email doesn't look right. Check it and try again." : j.error === "rate_hour" ? "Too many tries from here. Try again in an hour." : "That didn't work. Try again in a minute." }));
  };

  return (
    <div className="sx-result" ref={root} data-choreo="">
      <section className={`sx-score b${band(r.score)}${shot ? " has-shot" : ""}`} aria-labelledby="sx-score-h">
        <i className="sx-glow" aria-hidden="true" />
        <div className="sx-num">
          <p id="sx-score-h" className="sx-k">Slop Score</p>
          <div className="sx-dial"><Ring score={r.score} /><p className="sx-big"><b>{r.score}</b><span>/100</span></p></div>
          <p className="sx-lab">{r.label}</p>
        </div>
        <div className="sx-ver">
          {/* The trophy burst for a Designed score is gone (owner, 19 Dec 2026: "also remove this badge"). It sat
              between the score and the verdict and pushed the verdict down the page on exactly the reports that
              had least to fix. The score dial already says the same thing. Replaces the rule of 4 Dec 2026. */}
          <p className="sx-verdict">{r.verdict}</p>
          <p className="sx-meta">{r.domain} · scanned {when(r.created_at)} · lower is better · <a href={`/slop-score/?url=${encodeURIComponent(r.url)}`}>Rescan</a></p>

        </div>
        {shot ? (
          // Their own site, in a small browser with the AI rim, so the report reads as theirs (owner, 2 Dec 2026:
          // "add their web screenshot on results so they feel special and customized").
          <figure className="sx-thumb">
            <figcaption className="sx-thumb-bar" aria-hidden="true"><i /><i /><i /><span>{r.domain}</span></figcaption>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={shot} alt={`${r.domain}, first screen as the checker saw it`} width="720" height="450" />
          </figure>
        ) : null}
        {/* Three easy steps, one direction: see the score, fix the top three free, unlock the rest
            (owner, 2 Dec 2026: "show easy steps ... sales directions"). */}
        <ol className="sx-path" aria-label="Your next steps">
          <li className="is-done"><span className="sx-path-c"><span className="sx-path-n"><Check /></span><span className="sx-path-t"><b>Your score</b><small>{r.score}/100, {r.label.toLowerCase()}</small></span></span></li>
          <li className={freeDone === freeN ? "is-done" : "is-now"}>
            <button type="button" onClick={toFixes}><span className="sx-path-n">{freeDone === freeN ? <Check /> : 2}</span><span className="sx-path-t"><b>Fix the top {freeN}{r.unlocked ? "" : ", free"}</b><small>{freeDone} of {freeN} done</small></span></button>
          </li>
          {r.unlocked ? (
            <li className="is-done"><span className="sx-path-c"><span className="sx-path-n"><Check /></span><span className="sx-path-t"><b>Full report</b><small>Unlocked, in your inbox</small></span></span></li>
          ) : (
            <li className="is-next">
              <button type="button" onClick={pay} disabled={!canPay}><span className="sx-path-n">3</span><span className="sx-path-t"><b>Unlock {r.locked} more</b><small>{usd(SLOP.reportPrice)} one time</small></span></button>
            </li>
          )}
        </ol>
        <Scale score={r.score} />
      </section>

      {paying ? <p className="sx-paying" role="status">Payment received. Unlocking your full report…</p> : paidOk ? <p className="sx-paying" role="status">Unlocked. The full report is on its way to your inbox.</p> : null}

      {!wins.length ? null : (
        <section className="sv-sec" aria-labelledby="sx-win-h">
          <h2 id="sx-win-h">What's already <span className="t2">working</span></h2>
          {/* "What I saw", not "came back clean": the evidence on a clean category is a real assessment, so some
              of it carries a "but" (82% on a grid, though the hero sits off it). Promising clean and then reading
              a caveat is the kind of small dishonesty this whole report is selling against. */}
          <p className="sx-win-lede">{wins.length} of the {all.length} things I check cost {r.domain} no points. Here is what the check found in each, including the small things that did not count against it.</p>
          <ul className="sx-wins">
            {wins.map((c) => (
              <li key={c.k}>
                <span className="sx-win-ic" aria-hidden="true"><Check /></span>
                <b>{NAME[c.k]}</b>
                <p>{c.evidence}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="sv-sec" aria-labelledby="sx-cat-h">
        <h2 id="sx-cat-h">What's dragging <span className="t2">it down</span></h2>
        <ul className="sx-cats">
          {cats.map((c, k) => (
            <li key={c.k} className={`b${band(c.score)}`} data-n={c.score}>
              <b>{NAME[c.k]}</b>
              <span className="sx-bar" aria-hidden="true"><i style={{ transform: `scaleX(${Math.max(2, c.score) / 100})` }} /></span>
              <span className="sx-cat-n"><b>{c.score}</b><span className="sr-only"> out of 100, lower is better</span></span>
              {/* The why behind the biggest problem is free; the rest wait for the full report. */}
              {!c.evidence ? null : r.unlocked || k === 0 ? <p className="sx-ev">{c.evidence}</p> : (
                <p className="sx-ev sx-ev-lock"><span className="sx-ev-blur" aria-hidden="true"><i /><i /></span><span className="sx-ev-t"><span className="sx-lock-ico"><Lock /></span>Why, in the full report</span></p>
              )}
            </li>
          ))}
        </ul>
      </section>

      <section className="sv-sec" aria-labelledby="sx-fix-h">
        <h2 id="sx-fix-h">Your fixes, <span className="t2">biggest first</span></h2>
        <p className="sx-todo-h" role="status"><Ring2 n={freeDone} of={freeN} /><span><b>{freeDone} of {freeN}</b> {r.unlocked ? "fixes done" : "free fixes done"}{r.locked ? ` · ${r.locked} more in the full report` : ""}</span></p>
        <ol className="sx-issues">{r.issues.map((x, i) => <Issue key={x.id} x={x} open={i === 0} done={Boolean(done[x.id])} onDone={(v, el) => mark(x.id, v, el)} locked={!r.unlocked} onUnlock={canPay ? pay : null} price={usd(SLOP.reportPrice)} />)}</ol>
        {r.locked && freeDone === freeN ? (
          <p className="sx-win" role="status"><span className="sx-win-ico"><Check /></span><span><b>Top {freeN} done.</b> {r.locked} more fixes are waiting for {r.domain}.</span></p>
        ) : null}
        {r.locked ? (
          <div className="sx-locked">
            {/* The real names of the locked fixes, with their impact and time; the fix and prompts stay locked
                (owner, 2 Dec 2026: "show more free things, then premium, a no brainer for $5"). */}
            <p className="sx-peek-h"><b>{r.locked} more fixes found on {r.domain}</b>{lockedMin ? <span>About {mins(lockedMin)} of work, mapped out step by step</span> : null}</p>
            <ol className="sx-peek">
              {(r.peek && r.peek.length ? r.peek : Array.from({ length: r.locked }, () => ({}))).map((x, i) => (
                <li key={i} className={`is-${x.severity || "medium"}`}>
                  <span className="sx-sev"><span>{SEV[x.severity] || "Locked"}</span>{NAME[x.category] || ""}{x.effort_minutes ? ` · about ${x.effort_minutes} min` : ""}</span>
                  <b>{x.title || "Fix in the full report"}</b>
                  <span className="sx-peek-lock"><span className="sx-lock-ico"><Lock /></span>Fix and prompts</span>
                </li>
              ))}
            </ol>
            <div className={`sx-unlock${status.embedKey ? " has-pay" : ""}`}>
              <i className="sx-glow" aria-hidden="true" />
              {/* Exactly what the $5 buys, counted from this report (owner, 26 Nov 2026: make Stripe feel connected to the product). */}
              <span className="tg-ico sx-unlock-ico"><Lock /></span>
              <p className="sx-unlock-h">Unlock all {total} fixes and {total * 3} prompts</p>
              <p className="sx-price"><b>{usd(SLOP.reportPrice)}</b><span>one time</span></p>
              <ul className="sx-unlock-get">
                <li><b>{r.locked}</b> more fixes for {r.domain}, ranked by impact, each with the exact fix</li>
                {lockedMin ? <li><b>{mins(lockedMin)}</b> of work mapped out, step by step</li> : null}
                <li><b>{total * 3}</b> copy-paste prompts, one each for Lovable, Cursor and Claude Code on every fix</li>
                <li><b>1</b> full report emailed to you, yours to keep</li>
              </ul>
              {status.embedKey ? (
                <StripePay pk={status.embedKey} reportId={r.id} email={mail.email} onPaid={paidHere} fallback={status.payLink ? toLink : null} />
              ) : canPay ? (
                <button type="button" className="hero2-btn hero2-btn-primary" onClick={pay}>Unlock the full report<CallIcon /></button>
              ) : <p className="sx-note">Paid unlock opens shortly. Leave your email below and I'll send your score.</p>}
              <p className="sx-note">One-time {usd(SLOP.reportPrice)}: pay in a tap with Apple Pay or Google Pay on your phone, or by card. Secure through Stripe, no account, {status.embedKey ? "right here on this page" : "and you come straight back here with everything unlocked"}.</p>
              <p className="sx-note sx-refund">{SLOP_REFUND.lead} <a href={`mailto:${EMAIL}?subject=${encodeURIComponent(`${SLOP_REFUND.subject}, ${r.id}`)}`}>{SLOP_REFUND.link}</a> {SLOP_REFUND.tail} {usd(SLOP.reportPrice)}.</p>
            </div>
            {!mail.sent ? (
              <form className="sx-form sx-gate" onSubmit={sendMail}>
                {/* "Not now?" was an opt-out from paying, printed under the price at the moment of the decision
                    (19 Dec 2026). The email is still free and still collected, but it is framed as keeping the
                    report rather than as the cheaper way out of buying it. The marketing consent below stays a
                    separate, unticked box: getting the report they asked for never depends on subscribing. */}
                <label className="sx-label" htmlFor="sx-mail">Keep your report. I'll email your score and top fixes so you can come back to them.</label>
                <div className="sx-row">
                  <input id="sx-mail" className="sx-input" type="email" autoComplete="email" placeholder="you@company.com" value={mail.email} onChange={(e) => setMail((m) => ({ ...m, email: e.target.value }))} required />
                  <button className="hero2-btn hero2-btn-light" type="submit" disabled={mail.sending}><Swap on={mail.sending} a="Email me" b="Sending…" /></button>
                </div>
                <label className="sx-check"><input type="checkbox" checked={mail.consent} onChange={(e) => setMail((m) => ({ ...m, consent: e.target.checked }))} /> Also send me 3 short emails with fixes and offers. Unsubscribe anytime.</label>
                <div className="sx-ts" ref={ts.box} />
                <p className="sx-note" role="status">{mail.msg}</p>
              </form>
            ) : <p className="sx-note sx-sent" role="status">Sent to {mail.email}. Check your inbox in a minute.</p>}
          </div>
        ) : null}
      </section>

      {/* Hidden while the report is locked, so the page asks for one thing, the $5 unlock (owner, 2 Dec 2026: "hide this
          so user only focuses on one thing"); after paying the other ways to fix it show again. */}
      {r.unlocked ? (
        <section className="sv-sec" aria-labelledby="sx-up-h">
          <h2 id="sx-up-h">Fix it <span className="t2">your way</span></h2>
          <ul className="pr-plans sx-up">
            <li className="pr-plan">
              <p className="pr-k">Fix it yourself</p>
              <p className="pr-price">$12.99<span>ebook</span></p>
              <p className="pr-lead">27 copy-paste prompts and the rules behind every fix, for any AI builder. Use it on every page you make next.</p>
              <a className="hero2-btn hero2-btn-light" href="/fix-ai-slop-ui/" onClick={() => track("book_click", r.id)}>See the book</a>
            </li>
            <li className="pr-plan">
              <p className="pr-k">Designer review</p>
              <p className="pr-price">$49 or $99</p>
              <p className="pr-lead">I record a Loom going through your site and tell you what I'd change first. In your inbox in under 12 hours. Includes my book.</p>
              <div className="sx-two">
                <a className="hero2-btn hero2-btn-light" href={PERSONAL_REVIEW_URL} target="_blank" rel="noopener" onClick={() => track("review_click", r.id)}>$49 review<span className="sr-only"> (opens in a new tab)</span></a>
                <a className="hero2-btn hero2-btn-light" href={REVIEW_URL} target="_blank" rel="noopener" onClick={() => track("review_click", r.id)}>$99 review<span className="sr-only"> (opens in a new tab)</span></a>
              </div>
              <p className="sx-order">Paste your site in the order note: <code>{r.url}</code> <CopyButton text={r.url} label="Copy" className="sx-copy" extra={<span className="sr-only"> your site address</span>} /></p>
            </li>
            <li className="pr-plan is-hot">
              <p className="pr-k">Fix it for me</p>
              <p className="pr-price">Done with you<span>scoped on a call</span></p>
              <p className="pr-lead">I redesign the screens this report flagged, starting with the fixes worth the most. Scoped and priced in writing after one call.</p>
              <a className="hero2-btn hero2-btn-primary" href="/book/" onClick={() => track("sprint_click", r.id)}>Discuss your project<CallIcon /></a>
            </li>
          </ul>
        </section>
      ) : null}

      {r.a11y?.nudge ? (
        <p className="ax-banner sx-eaa">Selling to customers in the EU? I found {r.a11y.issues} accessibility issues that could matter under the European Accessibility Act. <a href="/eaa-audit/" onClick={() => track("eaa_click", r.id)}>See the EAA audit</a></p>
      ) : null}

      <section className="sv-sec sx-keep" aria-labelledby="sx-keep-h">
        <h2 id="sx-keep-h">Share <span className="t2">this report</span></h2>
        <div className="sx-share">
          <a className="hero2-btn hero2-btn-light" href={`https://x.com/intent/post?text=${encodeURIComponent(shareText)}`} target="_blank" rel="noopener" onClick={() => track("share_click", r.id)}>Share on X<span className="sr-only"> (opens in a new tab)</span></a>
          <button type="button" className="hero2-btn hero2-btn-light" onClick={() => copyText(pageUrl).then((ok) => { if (ok) { setCopied(true); setTimeout(() => setCopied(false), 2000); } })}><span className="at-sw" aria-live="polite"><span aria-hidden={copied}>Copy link</span><span aria-hidden={!copied}>Link copied</span></span></button>
        </div>
        <p className="sr-only" role="status">{copied ? "Link copied" : ""}</p>
      <p className="sx-book">Want to know why these fixes work? <a href="/fix-ai-slop-ui/" onClick={() => track("book_click", r.id)}>My book teaches the system behind them.</a></p>
      </section>

      {r.locked && !r.unlocked && canPay ? (
        <div className={`sx-bar-pay${bar ? " is-on" : ""}`} aria-hidden={bar ? undefined : "true"}>
          <span className="tg-ico"><Lock /></span>
          <p><b>{r.locked} more fixes and {total * 3} prompts</b><span>for {r.domain}, in the full report</span></p>
          <button type="button" className="hero2-btn hero2-btn-primary" onClick={pay} tabIndex={bar ? undefined : -1}>Unlock for {usd(SLOP.reportPrice)}</button>
        </div>
      ) : null}


    </div>
  );
}
