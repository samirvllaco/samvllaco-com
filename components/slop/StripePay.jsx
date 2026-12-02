"use client";
import { useEffect, useRef, useState } from "react";

// In-page Stripe checkout for the full report (owner, 2 Dec 2026: "they ask for payment, the payment has iframed Stripe,
// doesn't go to a new Stripe page, can we replicate"). Stripe's Embedded Checkout mounts inside a dialog on the result
// page, so card, Apple Pay and Google Pay happen without leaving. stripe.js loads only when the dialog first opens.
// The server makes one session per report (/api/slop-score/stripe-session); the same webhook unlocks it. If Stripe
// cannot load, the dialog offers the Stripe payment page instead.
let loading = null;
const loadStripe = () => loading || (loading = new Promise((res, rej) => {
  if (window.Stripe) { res(window.Stripe); return; }
  const s = document.createElement("script");
  s.src = "https://js.stripe.com/v3/";
  s.async = true;
  s.onload = () => (window.Stripe ? res(window.Stripe) : rej(new Error("stripe.js")));
  s.onerror = () => { loading = null; rej(new Error("stripe.js")); };
  document.head.appendChild(s);
}));

const X = () => <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M6 6l12 12M18 6 6 18" /></svg>;

export default function StripePay({ open, pk, reportId, email, price, onClose, onPaid, fallback }) {
  const dlg = useRef(null);
  const box = useRef(null);
  const [st, setSt] = useState("loading"); // loading | ready | error
  const paid = useRef(onPaid);
  paid.current = onPaid;

  useEffect(() => {
    const d = dlg.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    let co = null, dead = false;
    setSt("loading");
    loadStripe()
      .then((S) => { const st = S(pk); const make = (st.createEmbeddedCheckoutPage || st.initEmbeddedCheckout).bind(st); return make({ // newer stripe.js name first
        fetchClientSecret: () => fetch("/api/slop-score/stripe-session", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: reportId, email: email || undefined }) })
          .then((r) => r.json())
          .then((j) => { if (j.unlocked) { paid.current(); throw new Error("unlocked"); } if (!j.clientSecret) throw new Error(j.error || "session"); return j.clientSecret; }),
        onComplete: () => paid.current(),
      }); })
      .then((c) => { if (dead) { c.destroy(); return; } co = c; c.mount(box.current); setSt("ready"); })
      .catch(() => { if (!dead) setSt("error"); });
    return () => { dead = true; if (co) co.destroy(); };
  }, [open, pk, reportId, email]);

  return (
    <dialog ref={dlg} className="sx-pay" aria-labelledby="sx-pay-h" onCancel={(e) => { e.preventDefault(); onClose(); }} onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="sx-pay-card">
        <header className="sx-pay-head">
          <p id="sx-pay-h"><b>Unlock the full report</b><span>{price} one time · Apple Pay, Google Pay or card</span></p>
          <button type="button" className="sx-pay-x" onClick={onClose} aria-label="Close payment"><X /></button>
        </header>
        <div className="sx-pay-body">
          {st === "loading" ? <p className="sx-pay-msg" role="status">Loading secure checkout…</p> : null}
          {st === "error" ? (
            <div className="sx-pay-msg" role="alert">
              <p>The checkout didn't load here.</p>
              {fallback ? <button type="button" className="hero2-btn hero2-btn-primary" onClick={fallback}>Pay on Stripe's page instead</button> : <p>Try again in a minute.</p>}
            </div>
          ) : null}
          <div ref={box} className="sx-pay-mount" />
        </div>
      </div>
    </dialog>
  );
}
