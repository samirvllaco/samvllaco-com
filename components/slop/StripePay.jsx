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

// Warm the connection and the script as soon as the page is live, long before the card is near (owner, 19 Dec 2026:
// "keep the embeded pay but show it faster"). This costs no session: stripe.js is a static script, and the session is
// still only created when the card actually approaches, so visitors who never scroll that far still make none. It is
// the part of the wait that was serialised behind the scroll, about 300 ms of DNS, TLS and parse on a cold connection.
let warmed = false;
function warm() {
  if (warmed || typeof document === "undefined") return;
  warmed = true;
  for (const [rel, href] of [["preconnect", "https://js.stripe.com"], ["preconnect", "https://api.stripe.com"], ["dns-prefetch", "https://js.stripe.com"]]) {
    const l = document.createElement("link");
    l.rel = rel; l.href = href; l.crossOrigin = "";
    document.head.appendChild(l);
  }
  // Fetch and parse stripe.js now, so the only thing left on approach is creating the session and mounting.
  loadStripe().catch(() => { /* the on-approach path reports it; a cold failure here must stay silent */ });
}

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
    // Warm on the first interaction, whatever the scroll position: by the time anyone reaches the card the script
    // is already parsed. requestIdleCallback keeps it off the first paint's main thread.
    const idle = window.requestIdleCallback || ((f) => setTimeout(f, 200));
    const t = idle(warm);
    // 2400px, up from 800px (owner, 19 Dec 2026: "show it faster"). On a phone that is about three screens of
    // warning, which at a normal reading scroll is a second or two: enough for the session and the mount to finish
    // before the card arrives, instead of the visitor watching "Loading secure checkout" when it does.
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { setNear(true); io.disconnect(); } }, { rootMargin: "2400px 0px" });
    io.observe(el);
    return () => { io.disconnect(); if (window.cancelIdleCallback && typeof t === "number") window.cancelIdleCallback(t); };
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
      {/* A skeleton in the shape of the checkout, not a line of text (19 Dec 2026). With the warm-up above this is
          rarely seen at all, but when it is, the card reads as a payment form arriving rather than as an empty box
          with a status line in the middle of it. The real form is 192px and the box reserves 200, so nothing jumps.
          aria-hidden on the bars: the status line below carries the meaning for a screen reader. */}
      {st === "idle" || st === "loading" ? (
        <div className="sx-pay-sk">
          <div className="sx-pay-sk-row" aria-hidden="true"><i /><i /></div>
          <i className="sx-pay-sk-bar" aria-hidden="true" />
          <i className="sx-pay-sk-bar" aria-hidden="true" />
          <i className="sx-pay-sk-go" aria-hidden="true" />
          <p className="sr-only" role="status">Loading secure checkout</p>
        </div>
      ) : null}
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
