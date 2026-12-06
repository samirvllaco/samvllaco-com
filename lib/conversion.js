// Anonymous aggregate events only: no URL parameters, form contents, email, IDs or visitor profiles.
// Each event carries the page address without its query or hash. The first page view of a visit also carries the referring
// site's host (an empty string when the visit came straight in), so the numbers say which pages and sites lead to bookings.
const EVENTS = new Set(["site_page_viewed","service_viewed","pricing_viewed","case_study_opened","offer_selected","booking_started","booking_submitted","contact_submitted","free_review_requested","product_opened"]);
let entered = false;
const referrerHost = () => { try { const h = new URL(document.referrer).hostname; return h && h !== location.hostname ? h : ""; } catch { return ""; } };
export function conversion(type) {
  if (!EVENTS.has(type) || typeof window === "undefined") return;
  if (navigator.globalPrivacyControl || navigator.doNotTrack === "1" || window.doNotTrack === "1") return;
  try {
    const body = { type, path: location.pathname };
    if (type === "site_page_viewed" && !entered) { entered = true; body.ref = referrerHost(); }
    navigator.sendBeacon("/api/slop-score/event", JSON.stringify(body));
  } catch { /* analytics must not block a customer */ }
}
