// Anonymous aggregate events only: no URL parameters, form contents, email, IDs or visitor profiles.
const EVENTS = new Set(["site_page_viewed","service_viewed","pricing_viewed","case_study_opened","offer_selected","booking_started","booking_submitted","contact_submitted","free_review_requested","product_opened"]);
export function conversion(type) {
  if (!EVENTS.has(type) || typeof window === "undefined") return;
  if (navigator.globalPrivacyControl || navigator.doNotTrack === "1" || window.doNotTrack === "1") return;
  try { navigator.sendBeacon("/api/slop-score/event", JSON.stringify({ type })); } catch { /* analytics must not block a customer */ }
}
