"use client";
import AiSphere from "./AiSphere";
import PixelThink from "./PixelThink";
import RippleGlow from "./RippleGlow";
import { useEffect, useRef, useState } from "react";
import { useOnePop } from "../lib/onePop";
import { usePathname } from "next/navigation";
import { useTurnstile } from "./slop/useTurnstile";
import { EMAIL } from "../lib/site";
import { onLive } from "../lib/motion";
import { loadGsap } from "../lib/gsapLoad";

// "Ask Sam's AI" (owner, 25 Nov 2026): a small pill at the bottom of the page that opens a chat answering from the site's
// own facts (slopscore/src/ask.js). Shows after the first scroll and only once the API is switched on.
// Quick links (owner, 25 Nov 2026: "add more quick links"): always shown above the input in one swipeable row.
// [label, question to send] or [label, null, page to open].
// The fourth field marks the four chips kept on phones (owner, 28 Nov 2026: "make it more breathable, remove or simplify
// AI features so it's more usable"): the rest hide there, and all chips step aside once the chat has started.
const CHIPS = [
  ["Discuss your project", null, "/book/"],
  ["How we start", "How do we start working together?", null, 1],
  ["UX audit", "What do I get from a UX audit?", null, 1],
  ["UI/UX sprint", "What does a weekly sprint include?"],
  ["Redesign my app", "Can you redesign our existing app without changing its features?"],
  ["From zero", "Can you design a new product from scratch?"],
  ["AI-built app", "Can you fix my AI-built app?", null, 1],
  ["How fast can you start?", "How fast can you start?", null, 1],
  ["Case studies", null, "/work/"],
];
// The empty input suggests what to ask, one idea at a time.
const HINTS = ["Ask how a project is scoped", "Ask what a UX audit covers", "Ask how a sprint works", "Ask how fast Sam can start"];
// Thinking state (owner, 25 Nov 2026; compact three dots in a row, 28 Nov 2026): dots rising in a soft wave, and the status words under a slow
// light sweep. The words change as the answer is prepared; each new one rises in from below inside a clipped line.
const STEPS = ["Reading Sam's site", "Checking his work and reviews", "Writing your answer"];
function Thinking() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((n) => Math.min(n + 1, STEPS.length - 1)), 1600);
    return () => clearInterval(t);
  }, []);
  return (
    <span className="ask-think">
      {/* Pixel matrix in the brand blue (owner, 4 Dec 2026), its pattern following the step: a ripple while reading, a
          scan while checking, typing bursts while writing. */}
      <PixelThink variant={["ripple", "scan", "typing"][i]} />
      <span className="ask-think-line"><span className="ask-think-size" aria-hidden="true">{STEPS.reduce((a, b) => (b.length > a.length ? b : a))}</span><span key={i} className="ask-think-t">{STEPS[i]}</span></span>
      <span className="sr-only">Writing</span>
    </span>
  );
}
// Off on pages that are one form or one tool, where the pill sat on top of the work (owner, Loom 1 Dec 2026: "remove or
// hide AI, put it somewhere else, so it doesn't interfere").
const HIDE = ["/fix-ai-slop-ui/", "/book/", "/free-audit/", "/slop-score/", "/tools/"];
const ERR = {
  rate: "You've asked a lot this hour. Discuss your project and Sam answers you himself.",
  cap: "The assistant is busy today. Discuss your project or email Sam.",
  turnstile: "Please finish the quick check below, then send again.",
  invalid: "That message didn't go through. Try a shorter question.",
  model: "The assistant is busy for a moment. Send it again, or email Sam.",
  server: "The assistant is busy for a moment. Send it again, or email Sam.",
};
// "Offline" is only for a page that cannot reach the site at all; a model that failed or stalled is "busy" (owner, 9 Dec 2026).
const OFF = `The assistant is offline right now. Email ${EMAIL} or book a call.`;
const SHOWN = new Set([...Object.values(ERR), OFF]);

// Answers may hold [text](/path/) links to pages on this site and **bold** words; lines that start with "- " are a list
// (owner, 1 Dec 2026: "easy to read, easy to reply, easy to scan, guide users to the end goal"). The model's last
// "Next: a | b" line is not shown here; it becomes reply chips under the answer (`nextOf`).
function Inline({ t }) {
  const out = [];
  const re = /\[([^\]]{1,80})\]\((\/[^)\s]{0,120})\)|\*\*([^*]{1,80})\*\*|\*\*/g;
  let last = 0, m, k = 0;
  while ((m = re.exec(t))) {
    if (m.index > last) out.push(t.slice(last, m.index));
    if (m[1]) out.push(<a key={k++} href={m[2]}>{m[1]}</a>);
    else if (m[3]) out.push(<b key={k++}>{m[3]}</b>);
    last = re.lastIndex;
  }
  out.push(t.slice(last));
  return out;
}
const body = (t) => t.replace(/\n?\s*Next:[^\n]*$/i, "").replace(/\n?\s*Next:?\s*$/i, "");
function Text({ t }) {
  const lines = body(t).split("\n").map((l) => l.trim()).filter(Boolean);
  const out = [];
  let list = null;
  lines.forEach((l, i) => {
    if (/^[-•*] /.test(l)) { if (!list) { list = []; out.push(<ul key={`u${i}`} className="ask-ul">{list}</ul>); } list.push(<li key={i}><Inline t={l.slice(2)} /></li>); }
    else { list = null; out.push(<p key={i}><Inline t={l} /></p>); }
  });
  return out;
}
const nextOf = (t) => { const m = /Next:\s*([^\n]+)\s*$/i.exec(t || ""); return m ? m[1].split("|").map((q) => q.trim().replace(/^["']|["']$/g, "")).filter((q) => q && q.length < 60).slice(0, 2) : []; };

// The answer types out at an even pace instead of jumping chunk by chunk as the stream arrives (owner, 28 Nov 2026:
// "smoother"): each frame shows a few more characters, more when it falls behind. A half-written [link](/path/) waits
// until it is whole. onTick lets the list follow the end of the answer.
function Typed({ t, live, onTick }) {
  const [n, setN] = useState(0);
  const full = useRef(t);
  full.current = t;
  const tick = useRef(onTick);
  tick.current = onTick;
  const go = useRef(live);
  go.current = live;
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setN(1e9); return; }
    let raf = 0, cur = 0;
    const step = () => {
      const L = full.current.length;
      if (cur < L) {
        cur = Math.min(L, cur + Math.max(1, Math.ceil((L - cur) * 0.1)));
        setN(cur);
        tick.current?.();
      } else if (!go.current) return;
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, []);
  let s = t.slice(0, n);
  const o = s.lastIndexOf("[");
  if (o > s.lastIndexOf(")")) s = s.slice(0, o);
  return <Text t={s} />;
}

// After the first answer, one quiet line offers Sam's personal follow-up by email (owner, 30 Nov 2026: "get their
// emails"). The address goes to /api/ask/email with the chat session, and Sam gets the chat's questions at once.
function MailMe({ sid, page }) {
  const [v, setV] = useState("");
  const [st, setSt] = useState(() => { try { return sessionStorage.getItem("ask:mailed") ? "done" : ""; } catch { return ""; } });
  if (!sid) return null;
  if (st === "done") return <p className="ask-mail is-done" role="status">Thanks. Sam will email you personally.</p>;
  const go = async (e) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(v.trim())) { setSt("bad"); return; }
    setSt("busy");
    try {
      const r = await fetch("/api/ask/email", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email: v.trim(), sid, page }) });
      if (!r.ok) throw new Error();
      try { sessionStorage.setItem("ask:mailed", "1"); } catch { /* optional */ }
      setSt("done");
    } catch { setSt("err"); }
  };
  return (
    <form className="ask-mail" onSubmit={go}>
      <label htmlFor="ask-mail-in"><b>Want Sam to follow up?</b> Leave your email, he replies himself.</label>
      <span className="ask-mail-row">
        <input id="ask-mail-in" type="email" inputMode="email" autoComplete="email" placeholder="you@company.com" value={v} onChange={(e) => { setV(e.target.value); if (st === "bad" || st === "err") setSt(""); }} />
        <button type="submit" disabled={st === "busy"}>Send</button>
      </span>
      {st === "bad" ? <span className="ask-mail-n" role="status">Check the email address.</span> : null}
      {st === "err" ? <span className="ask-mail-n" role="status">That didn&apos;t go through. Try again.</span> : null}
    </form>
  );
}

export default function AskSam() {
  const path = usePathname() || "/";
  const [on, setOn] = useState(null); // { siteKey } once the API is ready
  const [show, setShow] = useState(false);
  const [open, setOpen] = useState(false);
  const [mobile, setMobile] = useState(() => typeof window !== "undefined" && window.matchMedia("(max-width: 767px)").matches);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const sync = () => setMobile(mq.matches);
    sync(); mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);
  const [peek, setPeek] = useState(false);
  const [closing, setClosing] = useState(false);
  const [msgs, setMsgs] = useState([]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const sid = useRef("");
  const input = useRef(null);
  const pill = useRef(null);
  const list = useRef(null);
  const panel = useRef(null);
  // The AI sphere greets you in the empty chat, the same loop as the bento ball (owner, 4 Dec 2026). Gone once the chat starts.
  const orb = useRef(null);
  const drag = useRef(null);
  // One peek per visit: a moment after the pill appears and the visitor has moved, it opens to "Ask Sam's AI" for a few
  // seconds, then folds back to "AI".
  useEffect(() => {
    if (!show) return;
    try { if (sessionStorage.getItem("ask:peek") || matchMedia("(prefers-reduced-motion: reduce)").matches) return; } catch { return; }
    const ts = [];
    const go = () => { ts.push(setTimeout(() => { setPeek(true); try { sessionStorage.setItem("ask:peek", "1"); } catch { /* storage blocked */ } ts.push(setTimeout(() => setPeek(false), 2800)); }, 1400)); };
    const off = onLive(go);
    return () => { ts.forEach(clearTimeout); off(); };
  }, [show]);
  // Close with an exit animation (iOS sheet curve), then unmount. Reduced motion closes at once.
  const shut = (focusPill) => {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const done = () => { setClosing(false); setOpen(false); if (focusPill && !mobile) pill.current?.focus({ preventScroll: true }); };
    if (calm) return done();
    setClosing(true);
    setTimeout(done, 200);
  };
  useOnePop("ask", open, () => { if (open) shut(false); });
  // Anything on the page can open the chat (the bento ball, Loom feedback 4 Dec 2026: "if I click this ... AI opens").
  useEffect(() => {
    let active = true;
    const go = () => {
      setOpen(true);
      if (!show) fetch("/api/ask/status").then(r => r.ok ? r.json() : null).then(j => { if (active && j?.ready) { setOn(j); setShow(true); } }).catch(() => {});
    };
    window.addEventListener("ask:open", go);
    return () => { active = false; window.removeEventListener("ask:open", go); };
  }, [show]);

  const asked = useRef(0);
  const fresh = useRef(-1);
  const follow = useRef(true);
  // Follow the end of the answer while it types, unless the visitor scrolled up to read something else.
  const auto = useRef(0);
  const stick = () => { const el = list.current; if (el && follow.current) { auto.current = performance.now() + 120; el.scrollTop = el.scrollHeight; } };
  const [hint, setHint] = useState(0);
  // Run the check as soon as the chat opens, but only show the widget if a visitor
  // actually needs to interact. The existing send wait and server verification stay intact.
  const ts = useTurnstile(open && on && !sid.current ? on.siteKey : null, { appearance: "interaction-only" });
  const tok = useRef(""); tok.current = ts.token;

  useEffect(() => {
    let gone = false;
    const go = () => {
      if (window.scrollY < 200) return;
      window.removeEventListener("scroll", go);
      fetch("/api/ask/status").then((r) => (r.ok ? r.json() : null)).then((j) => { if (!gone && j && j.ready) { setOn(j); setShow(true); } }).catch(() => {});
    };
    window.addEventListener("scroll", go, { passive: true });
    go();
    try { sid.current = sessionStorage.getItem("ask:sid") || ""; } catch { /* optional */ }
    return () => { gone = true; window.removeEventListener("scroll", go); };
  }, []);

  useEffect(() => {
    if (!open || !show || HIDE.some(h => path.startsWith(h))) return;
    const el = panel.current;
    if (!el) return;
    const opener = document.activeElement;
    const inerted = [];
    if (mobile) {
      // Focus a non-editable control: opening the modal must never summon the software keyboard.
      el.querySelector(".ask-x")?.focus({ preventScroll: true });
      // Exclude the modal itself while making the rest of the page unavailable to assistive technology.
      for (let node = el; node.parentElement && node !== document.body; node = node.parentElement) {
        for (const sibling of node.parentElement.children) {
          if (sibling !== node && sibling instanceof HTMLElement && !sibling.inert && !sibling.matches("script, style, link")) {
            sibling.inert = true; inerted.push(sibling);
          }
        }
      }
    } else input.current?.focus({ preventScroll: true });
    const key = (e) => {
      if (e.key === "Escape") { e.preventDefault(); shut(true); return; }
      if (!mobile || e.key !== "Tab") return;
      const items = [...el.querySelectorAll("button, a[href], input, textarea, select, [tabindex]")]
        .filter(n => !n.disabled && n.tabIndex >= 0 && n.getClientRects().length && getComputedStyle(n).visibility !== "hidden" && !n.closest("[hidden], [inert]"));
      if (!items.length) return;
      const first = items[0], last = items[items.length - 1], active = document.activeElement;
      if (e.shiftKey && (active === first || !el.contains(active))) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && (active === last || !el.contains(active))) { e.preventDefault(); first.focus(); }
    };
    const out = (e) => { if (!mobile && !el.contains(e.target) && !pill.current?.contains(e.target)) shut(false); };
    window.addEventListener("keydown", key);
    document.addEventListener("pointerdown", out);
    return () => {
      window.removeEventListener("keydown", key); document.removeEventListener("pointerdown", out);
      inerted.forEach(n => { n.inert = false; });
      if (mobile) requestAnimationFrame(() => {
        if (!document.getElementById("ask-panel")) {
          const target = opener instanceof HTMLElement && opener.isConnected && opener !== document.body ? opener : pill.current;
          target?.focus({ preventScroll: true });
        }
      });
    };
  }, [open, show, mobile, path]);

  useEffect(() => {
    if (!open || text) return;
    const t = setInterval(() => setHint((n) => (n + 1) % HINTS.length), 3200);
    return () => clearInterval(t);
  }, [open, text]);

  // Phones: drag the sheet down by its top edge to close it. It follows the finger and springs back if let go early.
  const grab = (e) => {
    if (mobile || e.pointerType === "mouse" || e.target.closest("button")) return;
    drag.current = { y: e.clientY, t: performance.now(), dy: 0 };
    panel.current.style.transition = "none";
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };
  const pull = (e) => {
    const d = drag.current;
    if (!d) return;
    d.dy = Math.max(0, e.clientY - d.y);
    panel.current.style.transform = `translateY(${d.dy}px)`;
  };
  const drop = () => {
    const d = drag.current, el = panel.current;
    drag.current = null;
    if (!d || !el) return;
    const fast = d.dy / Math.max(1, performance.now() - d.t) > 0.5;
    el.style.transition = "transform .26s cubic-bezier(.22, 1, .36, 1)";
    if (d.dy > 96 || (fast && d.dy > 24)) {
      el.style.transform = "translateY(110%)";
      setTimeout(() => { setOpen(false); pill.current?.focus({ preventScroll: true }); }, 220);
    } else el.style.transform = "";
  };
  const clear = () => { setMsgs([]); setNote(""); asked.current = 0; fresh.current = -1; if (!mobile) input.current?.focus({ preventScroll: true }); else panel.current?.querySelector(".ask-x")?.focus({ preventScroll: true }); };

  // A new question brings the list to its end (owner, 28 Nov 2026: "when a new answer comes, scroll to the bottom of
  // the answer so we read"); the answer then types out and the list follows it down.
  useEffect(() => {
    const el = list.current;
    if (!el) return;
    const n = msgs.filter((m) => m.role === "user").length;
    if (n === asked.current) return;
    asked.current = n;
    follow.current = true;
    auto.current = performance.now() + 700;
    el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [msgs]);

  // Phones: keep the panel above the on-screen keyboard and inside what's visible (owner, 25 Nov 2026).
  useEffect(() => {
    const vv = typeof window !== "undefined" && window.visualViewport;
    if (!open || !show || !vv) return;
    let raf = 0;
    const fit = () => {
      raf = 0;
      const el = panel.current;
      if (!el) return;
      const kb = Math.max(0, Math.round(window.innerHeight - vv.height - vv.offsetTop));
      el.style.setProperty("--kb", `${kb}px`);
      el.style.setProperty("--ask-max", `${Math.max(0, Math.round(vv.height - (kb > 0 ? 16 : 96)))}px`);
      el.style.setProperty("--ask-vh", `${Math.round(vv.height)}px`);
      el.style.setProperty("--ask-top", `${Math.round(vv.offsetTop)}px`);
      if (kb > 0 && list.current) list.current.scrollTop = list.current.scrollHeight;
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(fit); };
    fit();
    vv.addEventListener("resize", on);
    vv.addEventListener("scroll", on);
    return () => { vv.removeEventListener("resize", on); vv.removeEventListener("scroll", on); cancelAnimationFrame(raf); };
  }, [open, show]);

  // Sunrise glow while the answer is being prepared (owner, 4 Dec 2026, after the transfer-modal clip: "do this effect
  // for AI chat when sending or receiving"): it rises from the panel foot on send and fades upward as the answer lands.
  const last = msgs[msgs.length - 1];
  const thinking = busy && last && last.role === "assistant" && !last.content;
  const [sun, setSun] = useState("");
  const sunEl = useRef(null);
  // While the glow is in, GSAP drifts each light on its own slow random path and lets small sparks rise through it,
  // so the light feels alive rather than looped (owner, 4 Dec 2026: "use GSAP as well to make it super realistic").
  useEffect(() => {
    const el = sunEl.current;
    if (sun !== " is-in" || !el || matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    let dead = false; const tws = [];
    loadGsap().then((g) => {
      if (!g || dead) return;
      const r = g.utils.random;
      const drift = (b) => { if (dead) return; tws.push(g.to(b, { xPercent: r(-18, 18), yPercent: r(-14, 6), scale: r(0.85, 1.2), duration: r(2.2, 3.6), ease: "sine.inOut", onComplete: () => drift(b) })); };
      el.querySelectorAll("b").forEach(drift);
      const spark = (s) => { if (dead) return; g.set(s, { left: `${r(8, 92)}%`, bottom: `${r(-4, 18)}%`, y: 0, x: 0, opacity: 0, scale: r(0.5, 1) }); tws.push(g.timeline({ delay: r(0, 1.2), onComplete: () => spark(s) }).to(s, { opacity: r(0.5, 1), duration: 0.4, ease: "power1.out" }).to(s, { y: r(-160, -90), x: r(-16, 16), duration: r(2, 3.2), ease: "sine.out" }, 0).to(s, { opacity: 0, duration: 0.6, ease: "power1.in" }, "-=0.6")); };
      el.querySelectorAll("em").forEach(spark);
    });
    return () => { dead = true; tws.forEach((t) => t.kill()); };
  }, [sun]);
  // The glow stays in for at least 2.4s after a send (9 Dec 2026: "bring back the blue glow that moves up the screen"). A fast
  // model answers in under a second, which cut the rise short and the glow barely showed; the answer now types over it and the
  // glow lifts away when it has had its time.
  const sunAt = useRef(0);
  useEffect(() => {
    if (thinking) { sunAt.current = Date.now(); setSun(" is-in"); return undefined; }
    if (!sun) return undefined;
    let t2 = 0;
    const t1 = setTimeout(() => { setSun(" is-out"); t2 = setTimeout(() => setSun(""), 800); }, Math.max(0, 2400 - (Date.now() - sunAt.current)));
    return () => { clearTimeout(t1); clearTimeout(t2); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [thinking]);
  if (!show || HIDE.some((h) => path.startsWith(h))) return null;
  // In the middle by default; on a single case study or article it is a small key at the bottom left, beside the
  // ebook tab, labelled AI, that opens out on hover (owner, 28 Nov 2026: "Ask Sam's AI should be in the middle; only on
  // single work and single blog it can be on the left, name it AI, no black dot").
  // A small key at the bottom left on every page but home (owner, Loom 1 Dec 2026: "or just put it as an icon on the left
  // so it doesn't interfere"); home keeps the pill in the middle.
  const side = path !== "/";
  // After the first full answer, the panel offers the call: the one next step that converts.
  const answered = !busy && msgs.some((m) => m.role === "assistant" && m.content);

  const send = async (q, src = "typed") => {
    q = q.trim();
    if (!q || busy) return;
    // A send before the check has finished waits for it (up to 10s) instead of failing.
    if (!sid.current && !tok.current) {
      setNote("One moment, checking you're human…");
      for (let i = 0; i < 40 && !tok.current; i++) await new Promise((r) => setTimeout(r, 250));
      if (!tok.current) { setNote(ERR.turnstile); return; }
    }
    setNote(""); setText(""); setBusy(true);
    const next = [...msgs, { role: "user", content: q }];
    fresh.current = next.length;
    setMsgs([...next, { role: "assistant", content: "" }]);
    try {
      const r = await fetch("/api/ask", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ messages: next, sid: sid.current, token: tok.current, page: path, src }) });
      // The session comes back on errors too, so a retry never resends a spent check.
      const s = r.headers.get("x-ask-sid");
      if (s) { sid.current = s; try { sessionStorage.setItem("ask:sid", s); } catch { /* optional */ } }
      if (!r.ok) {
        const j = await r.json().catch(() => ({}));
        if (j.error === "turnstile") { sid.current = ""; ts.reset(); }
        throw new Error(ERR[j.error] || OFF);
      }
      const rd = r.body.getReader(), dec = new TextDecoder();
      let a = "";
      // A stream that stalls for 30s ends the answer, so the chat never stays busy for good.
      const idle = () => new Promise((_, no) => setTimeout(() => no(new Error(ERR.model)), 30000));
      for (;;) {
        const { value, done } = await Promise.race([rd.read(), idle()]).catch((e) => { rd.cancel().catch(() => {}); if (a) return { done: true }; throw e; });
        if (done) break;
        a += dec.decode(value, { stream: true });
        setMsgs([...next, { role: "assistant", content: a }]);
      }
      if (!a) throw new Error(ERR.model);
    } catch (e) {
      setMsgs(next);
      setNote(SHOWN.has(e.message) ? e.message : OFF);
    }
    setBusy(false);
  };

  return (
    <>
      <button ref={pill} type="button" className={`ask-pill${side ? " is-side" : ""}${open ? " is-open" : ""}${peek ? " is-peek" : ""}`} aria-expanded={open} aria-controls="ask-panel" onClick={() => (open ? shut(false) : setOpen(true))}>
        {/* Sam himself as the assistant's mark, with a small spark: "Sam's AI" (owner, 27 Nov 2026: "cute or helpful mascot logo of me") */}
        <span className="ask-me" aria-hidden="true"><img src="/sam-face-144.webp?v=1" width="28" height="28" alt="" decoding="async" /><svg viewBox="0 0 24 24" width="12" height="12" aria-hidden="true"><path d="M12 3l1.8 4.9L18.7 9.7 13.8 11.5 12 16.4 10.2 11.5 5.3 9.7 10.2 7.9zM18.5 14.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z" /></svg></span>
        {/* Short everywhere (owner, 28 Nov 2026: "shorten it like on other pages, on hover show the full text, + animation
            more"): "AI" at rest; on hover, focus or the one peek per visit, "Ask Sam's" slides out of a clip as the key
            widens and a light sweeps across. The clipped words stay in the button's name. */}
        <span className="ask-l2"><span className="ask-pre"><span><span>Ask Sam&apos;s&nbsp;</span></span></span><span className="ask-word">AI</span></span>
        <span className="ask-sheen" aria-hidden="true" />
      </button>
      {open ? (
        <section ref={panel} id="ask-panel" className={`ask-panel${closing ? " is-closing" : ""}${busy ? " is-busy" : ""}${thinking ? " is-thinking" : ""}${msgs.length ? " has-msgs" : ""}`} role="dialog" aria-modal={mobile} aria-labelledby="ask-h" data-lenis-prevent="">
          <i ref={sunEl} className={`ask-sun${sun}`} aria-hidden="true"><RippleGlow state={sun} /><b /><b /><b /><b className="ask-core" />{[0, 1, 2, 3, 4, 5, 6, 7, 8].map((k) => <em key={k} />)}</i>
          <header className="ask-head" onPointerDown={grab} onPointerMove={pull} onPointerUp={drop} onPointerCancel={drop}>
            <i className="ask-handle" aria-hidden="true" />
            <span className="ask-badge" aria-hidden="true">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/sam-face-144.webp?v=1" width="40" height="40" alt="" />
            </span>
            <div>
              <p id="ask-h" className="ask-title">Ask Sam's AI</p>
              <p><i className="ask-live" aria-hidden="true" />Answers from this site</p>
            </div>
            {msgs.length ? <button type="button" className="ask-clear" onClick={clear} disabled={busy}>Clear</button> : null}
            <button type="button" className="ask-x" onClick={() => shut(true)} aria-label="Close the chat">
              <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
            </button>
          </header>
          <div ref={list} className="ask-list" aria-live="polite" onScroll={(e) => { if (performance.now() < auto.current) return; const el = e.currentTarget; follow.current = el.scrollHeight - el.clientHeight - el.scrollTop < 48; }}>
            {msgs.length ? null : <div ref={orb} className="ask-orb" data-3d-zone="" aria-hidden="true"><AiSphere className="ask-ball" /></div>}
            <p className="ask-msg is-ai ask-hello">Hi. Ask me about Sam's services, prices, process or past work.</p>
            {msgs.map((m, i) => (
              <div key={i} className={`ask-turn ${m.role === "user" ? "is-me" : "is-ai"}`}>
                <div className={`ask-msg ${m.role === "user" ? "is-me" : "is-ai"}`}>
                  {m.role === "user" ? <span className="sr-only">You: </span> : <span className="sr-only">Assistant: </span>}
                  {m.role === "user" ? m.content : m.content ? (i === fresh.current ? <Typed t={m.content} live={busy} onTick={stick} /> : <Text t={m.content} />) : <Thinking />}
                </div>
                {/* Reply chips under the latest answer: the two questions the model expects next, one tap to ask. */}
                {m.role === "assistant" && m.content && i === msgs.length - 1 && !busy && nextOf(m.content).length ? (
                  <div className="ask-next" aria-label="Ask next">{nextOf(m.content).map((q) => <button key={q} type="button" onClick={() => send(q, "chip")}>{q}</button>)}</div>
                ) : null}
                {m.role === "assistant" && m.content && !(busy && i === msgs.length - 1) ? <p className="ask-meta" aria-hidden="true">Sam&apos;s AI · Just now</p> : null}
              </div>
            ))}
            {answered && msgs.length >= 4 ? <MailMe sid={sid.current} page={path} /> : null}
          </div>
          <ul className="ask-chips" aria-label="Quick questions" onWheel={(e) => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) e.currentTarget.scrollLeft += e.deltaY; }}>
            {CHIPS.map(([label, q, href, m], k) => (
              <li key={label} className={m ? "is-m" : undefined} style={{ "--i": k }}>{href ? <a href={href}>{label}</a> : <button type="button" disabled={busy} onClick={() => send(q, "chip")}>{label}</button>}</li>
            ))}
          </ul>
          <form className="ask-form" onSubmit={(e) => { e.preventDefault(); send(text); }}>
            <label htmlFor="ask-in" className="sr-only">Your question</label>
            <input ref={input} id="ask-in" type="text" autoComplete="off" maxLength={800} placeholder={`${HINTS[hint]}…`} value={text} onChange={(e) => setText(e.target.value)} />
            <button type="submit" className="ask-send" disabled={busy || !text.trim()} aria-label="Send">
              <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6" /></svg>
            </button>
          </form>
          <div className="ask-ts" ref={ts.box} hidden={!!ts.token || !!sid.current} />
          <p className="ask-note" role="status">{note}</p>
          {answered ? (
            <div className="ask-cta">
              <p><b>Want Sam on it?</b>Free 15-min call</p>
              <a className="hero2-btn hero2-btn-primary" href="/book/">Discuss your project</a>
            </div>
          ) : <p className="ask-foot">Rather talk to Sam? <a href="/book/">Discuss your project</a></p>}
        </section>
      ) : null}
    </>
  );
}
