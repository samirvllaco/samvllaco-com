"use client";
import { useEffect, useRef, useState } from "react";
import { useTurnstile } from "./useTurnstile";
import { LEADS_ENDPOINT } from "../../lib/site";
import { CATS } from "../../slopscore/config";
import { play, buzz } from "../../lib/delight";
import CallIcon from "../CallIcon";
import { loadGsap } from "../../lib/gsapLoad";

const STEPS = ["Opening your site", "Measuring spacing, type and color", "Running accessibility checks", "Looking at it like a designer", "Writing your fixes"];
// Rules from my book, shown one at a time while the scan runs.
const TIPS = [
  "One filled primary button per task. Everything else is outline or a text link.",
  "Spacing from one scale: 4, 8, 16, 24, 32, 48, 64. Groups sit further apart than the items inside them.",
  "Body text at 16px with 1.5 line height. Size makes hierarchy, not color.",
  "No card inside a card. Use space, a divider or a heading instead.",
  "Text needs 4.5:1 contrast. Muted gray on gray is the most common miss.",
  "Real screenshots beat 3D blobs and gradient orbs every time.",
  "Button labels are a verb plus an object: Start free trial, never Submit.",
  "Touch targets of 44px with 8px between them.",
];

export const ERRORS = {
  invalid: "That doesn't look like a web address. Try something like yoursite.com.",
  too_long: "That address is too long. Try the main address of your site.",
  blocked: "I can only check public websites. Try the address your visitors use.",
  load: "Your site didn't load for me. Check the address, or try again in a minute.",
  bot_blocked: "Your site blocked my checker. Strict bot protection does that. Try another page, or ask me for a designer review.",
  timeout: "Your site took too long to load. Try again, or try a lighter page like your pricing page.",
  rate_hour: "You've used your scans for this hour. Leave your email below and I'll send your result when you can scan again.",
  rate_day: "You've used your scans for today. Leave your email below and I'll send your result tomorrow.",
  cap: "Slop Score is busy today. Leave your email below and I'll send your result tomorrow.",
  busy: "All checkers are busy right now. Try again in a minute.",
  turnstile: "The previous verification could not be used. Try again when verification is ready.",
  review: "The design review didn't finish. Try again in a minute.",
  email: "Add your email so I can send you the score and its top fixes.",
  server: "Something went wrong on my side. Try again in a minute.",
};

// The wait, made worth watching: the visitor's own site in a browser frame as soon as it renders, a scan line over it,
// real steps from the server, an honest progress bar and one rule from my book at a time.
// The steps as a track (owner, 29 Nov 2026: "show steps with icons, the current step and the final step, for UX"):
// your site, your score. Done steps show a check, the current one is lit blue, the result waits at the end.
const TRACK = [
  ["Step 1", "Your site", "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3.5 9h17M3.5 15h17M12 3c-2.5 2.6-3.6 5.6-3.6 9s1.1 6.4 3.6 9M12 3c2.5 2.6 3.6 5.6 3.6 9s-1.1 6.4-3.6 9"],
  ["Result", "Your score", "M4.5 16.5a7.5 7.5 0 1 1 15 0M12 16.5l3.5-4.5M8 16.5h8"],
];
function Track({ at }) {
  return (
    <ol className="sx-track" aria-label="Progress">
      {TRACK.map(([k, t, d], i) => (
        <li key={t} className={i < at ? "is-done" : i === at ? "is-on" : undefined} aria-current={i === at ? "step" : undefined}>
          <span className="sx-track-ico" aria-hidden="true">
            <svg viewBox="0 0 24 24"><path d={i < at ? "M5 12.5l4.5 4.5L19 7.5" : d} /></svg>
          </span>
          <span className="sx-track-t"><em>{k}</em>{t}</span>
        </li>
      ))}
    </ol>
  );
}

// While the review runs the visitor's page keeps moving (owner, 2 Dec 2026: "use smoother animation and scroll the product
// always to indicate the scan"): the full-page shot glides top to bottom and back with GSAP (sine ease, about 60px a
// second); with only the first screen it drifts slowly instead. Reduced motion keeps it still.
function useReel(on) {
  const view = useRef(null);
  useEffect(() => {
    const v = view.current;
    if (!on || !v || matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    let tw = null, dead = false;
    const img = v.querySelector("img");
    const start = () => loadGsap().then((g) => {
      if (!g || dead || !img) return;
      const travel = img.getBoundingClientRect().height - v.getBoundingClientRect().height;
      tw = travel > 40
        ? g.fromTo(img, { y: 0, scale: 1 }, { y: -travel, scale: 1, duration: Math.max(6, travel / 60), ease: "sine.inOut", yoyo: true, repeat: -1, repeatDelay: 0.8, delay: 0.6 })
        : g.fromTo(img, { scale: 1, xPercent: 0 }, { scale: 1.08, xPercent: -2, duration: 9, ease: "sine.inOut", yoyo: true, repeat: -1 });
    });
    if (img && !img.complete) img.addEventListener("load", start, { once: true }); else start();
    return () => { dead = true; if (tw) tw.kill(); };
  }, [on]);
  return view;
}

// Which scan step finishes each check: measuring (spacing, type, colour), then accessibility, then the designer's look.
const checkDone = (k, at) => (["spacing", "typography", "color"].includes(k) ? at > 1 : k === "accessibility" ? at > 2 : at > 3);
const Tick = () => <svg className="sx-tick" viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>;

function Live({ url, shot, long, step, secs }) {
  const reel = useReel(Boolean(long || shot));
  const domain = url.replace(/^https?:\/\//, "").replace(/\/.*$/, "") || "your site";
  // Progress represents completed server milestones, never elapsed time or simulated check completion.
  const at = Math.max(0, Math.min(STEPS.length, step));
  const pct = at === STEPS.length ? 100 : Math.round(at / STEPS.length * 100);
  const tip = TIPS[Math.floor(secs / 6) % TIPS.length];
  return (
    <div className="sx-live">
      <span className="sx-aura" aria-hidden="true" />
      <div className="sx-browser">
        <div className="sx-chrome">
          <span className="sx-lights" aria-hidden="true"><i /><i /><i /></span>
          <span className="sx-addr">{/* eslint-disable-next-line @next/next/no-img-element */}<img src={`https://icons.duckduckgo.com/ip3/${encodeURIComponent(domain)}.ico`} width="14" height="14" alt="" onError={(e) => { e.currentTarget.style.visibility = "hidden"; }} />{domain}</span>
          <span className="sx-secs" aria-hidden="true">{secs}s</span>
        </div>
        <div ref={reel} key={long ? "long" : shot ? "shot" : "none"} className={`sx-view${shot ? " has-shot" : ""}${long ? " is-long" : ""}`}>
          {long || shot ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={long || shot} alt={`${domain} as my checker sees it`} width="1440" height="900" />
          ) : (
            <div className="sx-skel" aria-hidden="true"><i /><i /><i /><span><i /><i /><i /></span></div>
          )}
          <span className="sx-beam" aria-hidden="true" />
          {shot ? <span className="sx-marks" aria-hidden="true"><i /><i /><i /><i /></span> : null}
        </div>
      </div>
      <div className="sx-prog" role="progressbar" aria-label="Scan progress by completed stage" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(pct)}><span style={{ transform: `scaleX(${pct / 100})` }} /></div>
      <div className="sx-steps"><p className="sr-only" role="status">{at === STEPS.length ? "Scan complete" : STEPS[at]}</p>
        <ol>
          {STEPS.map((s, i) => <li key={s} className={i < at ? "is-done" : i === at ? "is-now" : ""} aria-current={i === at ? "step" : undefined}>{s}{i < at ? <span className="sr-only"> (done)</span> : null}</li>)}
        </ol>
        {/* The 7 checks light up as the scan reaches them, with a running count (owner, 2 Dec 2026: "gamification"). */}
        <div className="sx-checks">
          <p className="sx-checks-h"><b>{CATS.filter((c) => checkDone(c.k, at)).length} of {CATS.length}</b> checks done</p>
          <ul aria-label="The 7 checks">{CATS.map((c) => <li key={c.k} className={checkDone(c.k, at) ? "is-done" : ""}><Tick />{c.name}</li>)}</ul>
        </div>
        <p className="sx-tip" key={tip}><b>While you wait</b>{tip}</p>
      </div>
    </div>
  );
}

export default function SlopScan() {
  const [status, setStatus] = useState(null); // null while checking, then { ready, siteKey }
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [step, setStep] = useState(0);
  const [shot, setShot] = useState("");
  const [long, setLong] = useState("");
  const [secs, setSecs] = useState(0);
  const [owner, setOwner] = useState(false); // owner mode: no captcha, no limits (see the status effect)
  const [code, setCode] = useState("");
  const err = code ? ERRORS[code] || ERRORS.server : "";
  const setErr = setCode;
  const [wait, setWait] = useState({ email: "", sent: false, sending: false });
  const timers = useRef([]);
  const scanning = useRef(false);
  // A single URL form; email is offered on the result page.
  const ts = useTurnstile(status?.ready && !owner ? status.siteKey : null);
  const verificationReady = owner || (ts.state === "ready" && Boolean(ts.token));
  const retryVerification = ts.state === "expired" || ts.state === "error" || (status?.ready && !status.siteKey);
  const verificationText = ts.state === "expired" ? "Verification expired."
    : retryVerification ? "Verification didn’t load."
    : ts.state === "loading" ? "Loading verification…" : "Complete the verification if prompted.";

  useEffect(() => {
    try { const q = new URLSearchParams(location.search).get("url"); if (q) setUrl(q.slice(0, 300)); } catch { /* optional */ }
    fetch("/api/slop-score/status").then((r) => (r.ok ? r.json() : { ready: false })).then(setStatus).catch(() => setStatus({ ready: false }));
    // Owner mode (owner, 26 Nov 2026): open /slop-score/#owner=<ADMIN_TOKEN> once. The token stays in this browser only,
    // is removed from the address bar at once, and lets the owner test without the captcha or the daily limits.
    try {
      const m = location.hash.match(/^#owner=([A-Za-z0-9._~-]{16,})$/);
      if (m) { localStorage.setItem("ss:owner", m[1]); history.replaceState(null, "", location.pathname + location.search); }
      if (location.hash === "#owner-off") { localStorage.removeItem("ss:owner"); history.replaceState(null, "", location.pathname + location.search); }
      setOwner(!!localStorage.getItem("ss:owner"));
    } catch { /* storage blocked */ }
    return () => timers.current.forEach(clearInterval);
  }, []);

  const scan = async (e) => {
    e.preventDefault();
    if (scanning.current || !status?.ready) return;
    setErr("");
    if (!url.trim() || !/\./.test(url)) { setErr("invalid"); return; }
    if (!verificationReady) return;
    scanning.current = true;
    setBusy(true); setStep(0); setShot(""); setLong(""); setSecs(0);
    play("on"); buzz(12);
    const t0 = Date.now();
    timers.current = [setInterval(() => setSecs(Math.round((Date.now() - t0) / 1000)), 1000)];
    const done = (j) => {
      try { sessionStorage.setItem(`ss:${j.id}`, JSON.stringify(j)); } catch { /* optional */ }
      play("win"); buzz([12, 40, 24]);
      location.assign(`/slop-score/r/${j.id}`);
    };
    let j = {}, img = "";
    try {
      let auth = {}; try { const o = localStorage.getItem("ss:owner"); if (o) auth = { authorization: `Bearer ${o}` }; } catch { /* none */ }
      const r = await fetch("/api/slop-score/scan", { method: "POST", headers: { "content-type": "application/json", ...auth }, body: JSON.stringify({ url, token: ts.token, stream: true }) });
      if ((r.headers.get("content-type") || "").includes("ndjson") && r.body) {
        // Live scan: the server sends the rendered page first, then the steps, then the report.
        const rd = r.body.getReader(), dec = new TextDecoder();
        let buf = "";
        for (;;) {
          const { value, done: end } = await rd.read();
          if (end) break;
          buf += dec.decode(value, { stream: true });
          const lines = buf.split("\n"); buf = lines.pop();
          for (const line of lines) {
            if (!line.trim()) continue;
            let ev; try { ev = JSON.parse(line); } catch { continue; }
            if (ev.t === "shot" && ev.img) { img = ev.img; setShot(ev.img); if (ev.full) setLong(ev.full); }
            if (ev.t === "step") setStep((n) => { if (ev.i > n) play("tick"); return Math.max(n, ev.i); });
            if (ev.t === "done") j = ev.report;
            if (ev.t === "error") j = { error: ev.error };
          }
        }
      } else j = await r.json().catch(() => ({ error: "server" }));
      if (j && j.id) {
        if (img) { try { sessionStorage.setItem(`ss:shot:${j.id}`, img); } catch { /* optional */ } }
        timers.current.forEach(clearInterval);
        setStep(STEPS.length);
        setTimeout(() => done(j), img ? 500 : 0);
        return;
      }
      if (j.error === "setup") setStatus({ ready: false });
      setErr(ERRORS[j.error] ? j.error : "server");
    } catch { setErr("server"); }
    timers.current.forEach(clearInterval);
    scanning.current = false;
    setBusy(false); ts.reset();
  };

  // Before the tool is switched on, or when a limit is hit: the visitor leaves an email and Sam sends the score.
  const notify = async (e) => {
    e.preventDefault();
    setWait((w) => ({ ...w, sending: true }));
    try {
      const response = await fetch(LEADS_ENDPOINT, { method: "POST", headers: { "content-type": "application/json", accept: "application/json" }, body: JSON.stringify({ _subject: "Slop Score request", email: wait.email, site: url, _template: "table" }) });
      if (!response.ok) throw new Error("Request failed");
      setWait((w) => ({ ...w, sent: true, sending: false }));
    } catch { setWait((w) => ({ ...w, sending: false })); setErr("server"); }
  };
  const showNotify = ["rate_hour", "rate_day", "cap"].includes(code);

  return (
    <div className="sx-tool" data-stage={busy ? "scan" : "site"}>
      {status && !status.ready ? null : <Track at={busy ? 1 : 0} />}
      {busy ? (
        <Live url={url} shot={shot} long={long} step={step} secs={secs} />
      ) : status && !status.ready ? (
        <form className="sx-form" onSubmit={notify}>
          <p className="sx-soon"><b>Slop Score opens soon.</b> Leave your site and email, and I'll send you your score myself the day it's live.</p>
          <label className="sx-label" htmlFor="sx-url">Your website</label>
          <input id="sx-url" className="sx-input" type="text" inputMode="url" autoComplete="url" placeholder="yoursite.com" value={url} onChange={(e) => setUrl(e.target.value)} required />
          <label className="sx-label" htmlFor="sx-mail">Your email</label>
          <div className="sx-row">
            <input id="sx-mail" className="sx-input" type="email" autoComplete="email" placeholder="you@company.com" value={wait.email} onChange={(e) => setWait((w) => ({ ...w, email: e.target.value }))} required />
            <button className="hero2-btn hero2-btn-primary" type="submit" disabled={wait.sending || wait.sent}>{wait.sent ? "Got it" : "Send me my score"}</button>
          </div>
          <p className="sx-note" aria-live="polite">{wait.sent ? "Got it. I'll send it myself as soon as the tool is live." : "No spam. One email with your score."}</p>
        </form>
      ) : (
        <div className="sx-steps-box">
          <form className="sx-form sx-step" onSubmit={scan} noValidate>
            <label className="sx-label" htmlFor="sx-url">Your website</label>
            <input id="sx-url" className="sx-input" type="text" inputMode="url" autoComplete="url" placeholder="yoursite.com" value={url} onChange={(e) => setUrl(e.target.value)} aria-describedby="sx-err sx-hint" aria-invalid={code === "invalid" ? true : undefined} />
            <p id="sx-hint" className="sx-note">Free score and top 3 fixes. No email required. Takes about a minute.</p>
            {!owner ? <div>
              <div className="sx-ts" ref={ts.box} />
              <p id="sx-verify" className="sx-note" role="status">{verificationReady ? "" : verificationText}</p>
              {retryVerification ? <button type="button" className="hero2-btn hero2-btn-light" onClick={() => {
                setErr("");
                if (!status?.siteKey) {
                  setStatus(null);
                  fetch("/api/slop-score/status").then((r) => (r.ok ? r.json() : { ready: false })).then(setStatus).catch(() => setStatus({ ready: false }));
                } else ts.reset();
              }}>Retry verification</button> : null}
            </div> : null}
            <p id="sx-err" className="sx-err" role="alert">{code === "turnstile" && verificationReady ? "Verification is ready. Check your site again." : err}</p>
            <div className="sx-go">
              <button className="hero2-btn hero2-btn-primary" type="submit" disabled={!status?.ready || !verificationReady} aria-describedby={owner ? undefined : "sx-verify"}>Check my site<CallIcon /></button>
              <p className="sx-note">Your score appears on screen. Email it to yourself afterwards if you want.</p>
            </div>
            {owner ? <p className="sx-note" role="status">Owner mode: no captcha, no daily limit. Turn off with #owner-off.</p> : null}
          </form>
        </div>
      )}
      {showNotify && status?.ready && !busy ? (
        <form className="sx-form sx-wait" onSubmit={notify}>
          <label className="sx-label" htmlFor="sx-mail2">Your email</label>
          <div className="sx-row">
            <input id="sx-mail2" className="sx-input" type="email" autoComplete="email" placeholder="you@company.com" value={wait.email} onChange={(e) => setWait((w) => ({ ...w, email: e.target.value }))} required />
            <button className="hero2-btn hero2-btn-light" type="submit" disabled={wait.sending || wait.sent}>{wait.sent ? "Got it" : "Send me the result"}</button>
          </div>
        </form>
      ) : null}
    </div>
  );
}
