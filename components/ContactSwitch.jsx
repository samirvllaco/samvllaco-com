"use client";
import { useEffect, useRef, useState } from "react";
import { EMAIL } from "../lib/site";
import { BUDGETS, HOURLY, MONTHLY_FROM, PROJECT_FROM, SPRINT_WEEK, TIERS, TRIAL_WEEK, TRIAL_REFUND_PCT, usd } from "../lib/plans";
import Swap from "./Swap";
import { conversion } from "../lib/conversion";
import { INTENTS, keepIntent, readIntent, intentLine } from "../lib/intent";

// The same choices as the Cal.com booking form, so a message carries what a booking would.
const NEEDS = ["SaaS product design or redesign", "Fractional design partnership", "Website redesign", "New website", "Web or mobile app design", "Dashboard design", "Landing pages", "Design system", "Conversion and growth", "UX audit", "Accessibility (EAA)", "Other"];
const TIMES = ["As soon as possible", "Within a month", "In 1 to 3 months", "Just exploring"];
// Self-reported attribution (owner, 6 Dec 2026, from the AEO video: ask "How did you hear about me?"). Optional, kept in the email and message text.
// The terms of a priced offer, repeated where the visitor lands from it (review round 2, 19 Dec 2026: "Interested in:
// Trial week" named the offer but not what it costs or the refund). Prices come from lib/plans.js, never typed here.
const OFFER_TERMS = {
  trial: `${usd(TRIAL_WEEK)} for one week, ${TRIAL_REFUND_PCT}% back if it is not a fit`,
  project: `From ${usd(PROJECT_FROM)}, with a fixed price and timeline in writing before I start`,
  monthly: `From ${usd(MONTHLY_FROM)} a month, pause or cancel monthly`,
  hourly: `${usd(HOURLY)} an hour, no commitment`,
  week: `${usd(SPRINT_WEEK)} a week, booked a week at a time`,
  ...Object.fromEntries(TIERS.map((t) => [t.id, `${usd(t.mo)} a month for ${t.hours} hours of my time`])),
};
const HEARD = ["Google", "ChatGPT, Claude or another AI", "Reddit or Quora", "X or LinkedIn", "A friend", "Other"];

// "Book a call" or "Send message" on /book/ (owner, 28 Nov 2026: "add a book a call and send message switch so they can
// message us on the contact form as well"). The calendar stays the default; the message goes to /api/message, which
// emails Sam with the visitor as reply-to and keeps a copy.
export default function ContactSwitch({ call, aside }) {
  const [tab, setTab] = useState("call");
  const [offer, setOffer] = useState("");
  const [offerKey, setOfferKey] = useState("");
  const [need, setNeed] = useState("");
  const [intentReady, setIntentReady] = useState(false);
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    // The offer in the address wins and is kept for the visit; without one, the card clicked earlier in this visit is used
    // (lib/intent.js; owner, 10 Dec 2026). Only an offer in the address opens the message tab.
    const asked = q.get("offer");
    const fromUrl = Object.hasOwn(INTENTS, asked) ? asked : "";
    if (fromUrl) keepIntent(fromUrl);
    const key = fromUrl || readIntent();
    if (key) { setOffer(intentLine(key)); setOfferKey(key); setNeed(INTENTS[key].need || ""); }
    if (fromUrl) setTab("message");
    if (q.get("contact") === "message") setTab("message");
    else if (q.get("contact") === "call") setTab("call");
    setIntentReady(true);
  }, []);
  const [moved, setMoved] = useState(false); // the slide plays only after a switch, never on load
  const go = (t) => { setMoved(true); setTab(t); };
  const [state, setState] = useState("idle");
  const [err, setErr] = useState("");
  const [sentTo, setSentTo] = useState("");
  const submitting = useRef(false);
  async function submit(e) {
    e.preventDefault();
    if (submitting.current) return;
    const form = e.currentTarget;
    const focusBad = () => setTimeout(() => { const bad = form.querySelector('[aria-invalid="true"]'); if (bad) bad.focus(); }, 60);
    const fd = new FormData(form);
    const body = Object.fromEntries(fd.entries());
    body.needs = fd.getAll("needs");
    if (String(body.message || "").trim().length < 10) { setErr("Tell me a little more, a sentence or two."); setState("error"); focusBad(); return; }
    if (offer) body.message = `Interested in: ${offer}\n\n${body.message}`;
    submitting.current = true;
    setState("sending"); setErr("");
    try {
      const r = await fetch("/api/message", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
      const j = await r.json().catch(() => ({}));
      if (r.ok && j.ok) { conversion("contact_submitted"); setSentTo(String(body.email || "")); setState("done"); return; }
      setErr(j.error === "email" ? "Email needs an @ and a domain, like you@company.com." : j.error === "message" ? "Tell me a little more, a sentence or two." : j.error === "limit" ? "You've reached today's limit. Email me at sam@samvllaco.com instead." : "fallback");
      setState("error"); focusBad();
    } catch { setErr("fallback"); setState("error"); }
    finally { submitting.current = false; }
  }
  const monthly = offer === INTENTS.monthly.label || Boolean(INTENTS[offerKey]?.month);
  const budgetOptions = monthly ? [`${usd(MONTHLY_FROM)}/month`, `Above ${usd(MONTHLY_FROM)}/month`, "Not sure yet"] : [...BUDGETS, "Not sure yet"];
  const tabs = [["call", "Book a call"], ["message", "Send message"]];
  return (
    <div className={`cs${moved ? " is-moved" : ""}${sentTo && tab === "message" ? " is-sent" : ""}`} data-intent-ready={intentReady ? "" : undefined}>
      <div className="cs-switch" role="tablist" aria-label="How to reach me">
        {tabs.map(([id, label]) => (
          <button key={id} type="button" role="tab" id={`cs-tab-${id}`} aria-controls={`cs-panel-${id}`} aria-selected={tab === id} tabIndex={tab === id ? 0 : -1} disabled={!intentReady}
            onClick={() => go(id)}
            onKeyDown={(e) => {
              const n = e.key === "Home" ? "call" : e.key === "End" ? "message" : e.key === "ArrowRight" || e.key === "ArrowLeft" ? (id === "call" ? "message" : "call") : null;
              if (!n) return;
              e.preventDefault(); go(n); document.getElementById(`cs-tab-${n}`)?.focus({ preventScroll: true });
            }}>
            {label}
          </button>
        ))}
      </div>
      {/* Both panels share one cell, so switching never changes the page height: the other one fades and slides away. */}
      <div className="cs-stack">
      <div id="cs-panel-call" role="tabpanel" aria-labelledby="cs-tab-call" className={`cs-pane${tab === "call" ? " is-on" : ""}`} inert={tab !== "call"} aria-hidden={tab !== "call"}>{call}</div>
      <div id="cs-panel-message" role="tabpanel" aria-labelledby="cs-tab-message" className={`cs-pane cs-msg${tab === "message" ? " is-on" : ""}`} inert={tab !== "message"} aria-hidden={tab !== "message"}>
        <div className="fa-split cs-split">
        <div className="cs-left">
        {state === "done" ? (
          <div className="fa-done" role="status">
            <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="var(--ok, #3ecf7a)" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
            <p className="fa-done-h">Thanks, it&apos;s with me now.</p>
            <p>I read every message myself and reply to <b>{sentTo}</b>, usually within a day.</p>
          </div>
        ) : (
          <form className="fa-form" onSubmit={submit}>
            {offer ? <p className="fa-small" data-contact-offer="">Interested in: <b>{offer}</b>{OFFER_TERMS[offerKey] ? <>. {OFFER_TERMS[offerKey]}.</> : null}</p> : null}
            <div className="fa-grid">
              <label className="fa-f"><span>Name <em>Optional</em></span><input className="sx-input" name="name" autoComplete="name" placeholder="Your name" maxLength={80} /></label>
              <label className="fa-f"><span>Email</span><input className="sx-input" name="email" type="email" autoComplete="email" placeholder="you@company.com" required maxLength={200} aria-invalid={err.startsWith("Email needs") || undefined} aria-describedby={err.startsWith("Email needs") ? "contact-error" : undefined} />{err.startsWith("Email needs") ? <small className="fa-fe" aria-hidden="true">{err}</small> : null}</label>
              <label className="fa-f fa-wide"><span>Company or product <em>Optional</em></span><input className="sx-input" name="company" placeholder="Company name or yoursite.com" maxLength={200} /></label>
              <label className="fa-f fa-wide"><span>Message</span><textarea className="sx-input fa-ta" name="message" rows={4} required minLength={10} placeholder="What are you building, and what would you like me to help with?" maxLength={4000} aria-invalid={err.startsWith("Tell me") || undefined} aria-describedby={err.startsWith("Tell me") ? "contact-error" : undefined} />{err.startsWith("Tell me") ? <small className="fa-fe" aria-hidden="true">{err}</small> : null}</label>
              <details className="fa-wide contact-options"><summary>Project scope, budget, timeline and how you found me (optional)</summary>
              <fieldset className="fa-f fa-wide cs-set">
                <legend>What do you need? <em>Optional</em></legend>
                <div className="cs-chips" key={need}>{NEEDS.map((n) => <label key={n} className="cs-chip"><input type="checkbox" name="needs" value={n} defaultChecked={n === need} /><span>{n}</span></label>)}</div>
              </fieldset>
              <fieldset className="fa-f fa-wide cs-set">
                <legend>{monthly ? "Monthly budget" : "Budget"} <em>Optional</em></legend>
                <div className="cs-chips">{budgetOptions.map((n) => <label key={n} className="cs-chip"><input type="radio" name="budget" value={n} /><span>{monthly ? n : n.replace(/,000/g, "k")}</span></label>)}</div>
              </fieldset>
              <fieldset className="fa-f fa-wide cs-set">
                <legend>Timeline <em>Optional</em></legend>
                <div className="cs-chips">{TIMES.map((n) => <label key={n} className="cs-chip"><input type="radio" name="timeline" value={n} /><span>{n}</span></label>)}</div>
              </fieldset>
              <fieldset className="fa-f fa-wide cs-set">
                <legend>How did you hear about me? <em>Optional</em></legend>
                <div className="cs-chips">{HEARD.map((n) => <label key={n} className="cs-chip"><input type="radio" name="heard" value={n} /><span>{n}</span></label>)}</div>
              </fieldset>
              </details>
              <label className="fa-hp" aria-hidden="true">Leave this empty<input name="website2" tabIndex={-1} autoComplete="off" /></label>
            </div>
            <button type="submit" className="hero2-btn hero2-btn-primary fa-go" disabled={state === "sending"}><Swap on={state === "sending"} a="Send message" b="Sending" /></button>
            <div className="fa-note">
              <p className={`fa-small${err ? " is-off" : ""}`}>No call needed. I reply by email. Please don’t include passwords or confidential information. <a href="/privacy/">How your information is used</a>.</p>
              <p className="fa-err" role="alert" id="contact-error">{err === "fallback" ? <>Your message didn&apos;t send. Email the same to <a href={`mailto:${EMAIL}`}>{EMAIL}</a> and I&apos;ll reply from there.</> : err}</p>
              <p className="fa-err is-off" aria-hidden="true">Your message didn&apos;t send. Email the same to <b>{EMAIL}</b> and I&apos;ll reply from there.</p>
            </div>
          </form>
        )}
        </div>
        {aside}
        </div>
      </div>
      </div>
    </div>
  );
}
