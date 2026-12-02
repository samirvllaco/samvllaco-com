"use client";
import { useEffect, useRef, useState } from "react";

// In-page Stripe checkout for the full report (owner, 2 Dec 2026: "they ask for payment, the payment has iframed Stripe,
// doesn't go to a new Stripe page, can we replicate"; then "it should not be modal, it should be immediately on the
// same screen, not even a button to unlock, just add it"). Stripe's Embedded Checkout mounts right in the unlock card,
// so card, Apple Pay and Google Pay happen without a click to open anything. stripe.js and the session load once the
// card is near the screen, so visitors who never scroll that far don't make a session. The server makes one session
// per report (/api/slop-score/stripe-session); the same webhook unlocks it. If Stripe cannot load, a link to the
// Stripe payment page shows instead.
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

export default function StripePay({ pk, reportId, email, onPaid, fallback }) {
  const wrap = useRef(null);
  const box = useRef(null);
  const [st, setSt] = useState("idle"); // idle | loading | ready | error
  const [near, setNear] = useState(false);
  const paid = useRef(onPaid);
  paid.current = onPaid;
  // Read once when the session starts: typing in the free email form below must not rebuild the checkout.
  const mail = useRef(email);
  mail.current = email;

  useEffect(() => {
    const el = wrap.current; // the mount box is display: none until Stripe fills it, so it never intersects
    if (!el || near) return undefined;
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { setNear(true); io.disconnect(); } }, { rootMargin: "800px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, [near]);

  useEffect(() => {
    if (!near) return undefined;
    let co = null, dead = false;
    setSt("loading");
    loadStripe()
      .then((S) => { const s = S(pk); const make = (s.createEmbeddedCheckoutPage || s.initEmbeddedCheckout).bind(s); return make({ // newer stripe.js name first
        fetchClientSecret: () => fetch("/api/slop-score/stripe-session", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: reportId, email: mail.current || undefined }) })
          .then((r) => r.json())
          .then((j) => { if (j.unlocked) { paid.current(); throw new Error("unlocked"); } if (!j.clientSecret) throw new Error(j.error || "session"); return j.clientSecret; }),
        onComplete: () => paid.current(),
      }); })
      .then((c) => { if (dead) { c.destroy(); return; } co = c; c.mount(box.current); setSt("ready"); })
      .catch(() => { if (!dead) setSt("error"); });
    return () => { dead = true; if (co) co.destroy(); };
  }, [near, pk, reportId]);

  return (
    <div ref={wrap} id="sx-pay" className="sx-pay" tabIndex={-1} aria-label="Secure checkout">
      {st === "idle" || st === "loading" ? <p className="sx-pay-msg" role="status">Loading secure checkout…</p> : null}
      {st === "error" ? (
        <div className="sx-pay-msg" role="alert">
          <p>The checkout didn't load here.</p>
          {fallback ? <button type="button" className="hero2-btn hero2-btn-primary" onClick={fallback}>Pay on Stripe's page instead</button> : <p>Try again in a minute.</p>}
        </div>
      ) : null}
      <div ref={box} className="sx-pay-mount" />
    </div>
  );
}
