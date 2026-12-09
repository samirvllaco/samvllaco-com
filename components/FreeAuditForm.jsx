"use client";
import { useRef, useState } from "react";
import { EMAIL } from "../lib/site";
import Swap from "./Swap";
import { conversion } from "../lib/conversion";

// Free audit form (owner, 27 Nov 2026). Posts to /api/audit, which emails Sam and keeps a copy in D1.
// If the API is off, the visitor is offered the same note by email instead, so nothing is lost.
export default function FreeAuditForm() {
  const [state, setState] = useState("idle"); // idle | sending | done | error
  const [err, setErr] = useState("");
  const [sentTo, setSentTo] = useState("");
  const submitting = useRef(false);
  async function submit(e) {
    e.preventDefault();
    if (submitting.current) return;
    const form = e.currentTarget;
    const f = new FormData(form);
    const body = Object.fromEntries(f.entries());
    submitting.current = true;
    setState("sending"); setErr("");
    try {
      const r = await fetch("/api/audit", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
      const j = await r.json().catch(() => ({}));
      if (r.ok && j.ok) { conversion("free_review_requested"); setSentTo(String(body.email || "")); setState("done"); return; }
      setErr(j.error === "email" ? "Email needs an @ and a domain, like you@company.com." : j.error === "url" ? "Add your product's address, like yoursite.com." : j.error === "limit" ? "You've reached today's limit. Email me at sam@samvllaco.com instead." : "fallback");
      setState("error");
      // The problem field takes focus and scrolls into view, so the message and the field are on screen together (CX audit, 9 Dec 2026).
      setTimeout(() => { const bad = form.querySelector('[aria-invalid="true"]'); if (bad) bad.focus(); }, 60);
    } catch { setErr("fallback"); setState("error"); }
    finally { submitting.current = false; }
  }
  if (state === "done") {
    return (
      <div className="fa-done" role="status">
        <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="var(--ok, #3ecf7a)" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
        <p className="fa-done-h">Got it. I&apos;ll take a look myself.</p>
        <p>Your Loom goes to <b>{sentTo}</b>. If I need anything else, I&apos;ll reply there.</p>
      </div>
    );
  }
  return (
    <form className="fa-form" onSubmit={submit}>
      <div className="fa-grid">
        <label className="fa-f"><span>Name <em>Optional</em></span><input className="sx-input" name="name" autoComplete="name" placeholder="Your name" maxLength={80} /></label>
        <label className="fa-f"><span>Email</span><input className="sx-input" name="email" type="email" autoComplete="email" placeholder="you@company.com" required maxLength={200} aria-invalid={err.startsWith("Email needs") || undefined} aria-describedby={err.startsWith("Email needs") ? "audit-error" : undefined} />{err.startsWith("Email needs") ? <small className="fa-fe" aria-hidden="true">{err}</small> : null}</label>
        <label className="fa-f"><span>Product or website address</span><input className="sx-input" name="url" inputMode="url" autoComplete="url" placeholder="yoursite.com or an App Store link" required maxLength={300} aria-invalid={err.startsWith("Add your product") || undefined} aria-describedby={err.startsWith("Add your product") ? "audit-error" : undefined} />{err.startsWith("Add your product") ? <small className="fa-fe" aria-hidden="true">{err}</small> : null}</label>
        <label className="fa-f"><span>What should I look at? <em>Optional</em></span><input className="sx-input" name="focus" placeholder="Onboarding, pricing page, checkout" maxLength={200} /></label>
        <label className="fa-f fa-wide"><span>Anything I should know? <em>Optional</em></span><textarea className="sx-input fa-ta" name="details" rows={5} placeholder="Who it's for, what's not working, links to screenshots or a Figma file" maxLength={2000} /></label>
        <label className="fa-hp" aria-hidden="true">Leave this empty<input name="website2" tabIndex={-1} autoComplete="off" /></label>
      </div>
      {/* The button never moves: a problem shows under it, not above it, and its label keeps one width. */}
      <button type="submit" className="hero2-btn hero2-btn-primary fa-go" disabled={state === "sending"}><Swap on={state === "sending"} a="Get my free audit" b="Sending" /></button>
      {/* One note cell under the button: the quiet line, or the problem in its place, in a box already as tall as the
          longest message, so nothing under the form moves when a problem shows (layout shift audit, 2 Dec 2026). */}
      <div className="fa-note">
        <p className={`fa-small${err ? " is-off" : ""}`}>No call needed. If you want the fixes done after, I&apos;ll tell you what it takes. <a href="/privacy/">How your information is used</a>.</p>
        <p className="fa-err" role="alert" id="audit-error">{err === "fallback" ? <>Your request didn&apos;t send. Email the same to <a href={`mailto:${EMAIL}`}>{EMAIL}</a> and I&apos;ll do the audit from there.</> : err}</p>
        <p className="fa-err is-off" aria-hidden="true">Your request didn&apos;t send. Email the same to <b>{EMAIL}</b> and I&apos;ll do the audit from there.</p>
      </div>
    </form>
  );
}
