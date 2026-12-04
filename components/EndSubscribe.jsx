"use client";
import { useState } from "react";

// The newsletter sign-up in the end card of every article and case study (owner, 28 Nov 2026: "add thanks for reading,
// subscribe to newsletter, remove go to top"). Posts to /api/subscribe (handleSubscribe in slopscore/src/api.js).
import { GIFTS } from "../lib/gifts";

const GIFT_ICO = "M0 0ZM9.375 3a1.875 1.875 0 0 0 0 3.75h1.875v4.5H3.375A1.875 1.875 0 0 1 1.5 9.375v-.75c0-1.036.84-1.875 1.875-1.875h3.193A3.375 3.375 0 0 1 12 2.753a3.375 3.375 0 0 1 5.432 3.997h3.943c1.035 0 1.875.84 1.875 1.875v.75c0 1.036-.84 1.875-1.875 1.875H12.75v-4.5h1.875a1.875 1.875 0 1 0-1.875-1.875V6.75h-1.5V4.875C11.25 3.839 10.41 3 9.375 3ZM11.25 12.75H3v6.75a2.25 2.25 0 0 0 2.25 2.25h6v-9ZM12.75 12.75v9h6.75a2.25 2.25 0 0 0 2.25-2.25v-6.75h-9Z";

export default function EndSubscribe({ lead = true, uid = "end-sub" }) {
  const [email, setEmail] = useState("");
  const [st, setSt] = useState({ busy: false, done: false, msg: "" });
  const send = async (e) => {
    e.preventDefault();
    setSt({ busy: true, done: false, msg: "" });
    try {
      const r = await fetch("/api/subscribe", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email, source: location.pathname, website2: e.target.website2.value }) });
      const j = await r.json().catch(() => ({}));
      if (j.ok) { setSt({ busy: false, done: true, msg: j.already ? "You're already on the list. Thanks." : "You're in. The next one comes to your inbox." }); return; }
      setSt({ busy: false, done: false, msg: j.error === "email" ? "Email needs an @ and a domain, like you@company.com." : j.error === "limit" ? "Too many tries from here today. Try again tomorrow." : "Couldn't sign you up. Try again in a minute." });
    } catch { setSt({ busy: false, done: false, msg: "Couldn't sign you up. Try again in a minute." }); }
  };
  if (st.done) {
    return (
      <div className="end-sub-ok" role="status">
        <p>{st.msg} Your two free tools:</p>
        <ul className="end-sub-gifts">{GIFTS.map(([n, h, d]) => <li key={h}><a href={h} target={h.endsWith(".md") ? "_blank" : undefined} rel={h.endsWith(".md") ? "noopener" : undefined}><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d={GIFT_ICO} /></svg><span><b>{n}</b><span>{d}</span></span></a></li>)}</ul>
      </div>
    );
  }
  return (
    <form className="end-sub" onSubmit={send}>
      {lead ? <p className="end-sub-h">Get the next one by email, plus two free tools the moment you join: the Anti AI Slop UI skill and the DESIGN.md generator. No spam.</p> : null}
      <div className="end-sub-row">
        <label className="sr-only" htmlFor={`${uid}-mail`}>Email</label>
        <input id={`${uid}-mail`} className="end-sub-in" type="email" autoComplete="email" placeholder="you@company.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <input type="text" name="website2" tabIndex={-1} autoComplete="off" className="end-sub-hp" aria-hidden="true" />
        <button className="hero2-btn hero2-btn-primary" type="submit" disabled={st.busy}>{st.busy ? "Subscribing…" : "Subscribe"}</button>
      </div>
      <p className="end-sub-msg" role="status">{st.msg}</p>
    </form>
  );
}
