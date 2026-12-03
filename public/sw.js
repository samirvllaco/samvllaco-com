// Keeps a visitor off Cloudflare's "Something went wrong" page (owner, 3 Dec 2026: "fix forever"). Cloudflare Pages
// sometimes answers 500 for a moment (seen on a page and on a script chunk, both while a new version went live). Same
// site GET requests that fail with 5xx or a network error are tried twice more; a page that still fails is shown from
// the last good copy this browser kept. Nothing else is cached or changed. /api is left alone.
const PAGES = "sv-pages-1";
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function tryFetch(req) {
  let res;
  for (let i = 0; i < 3; i++) {
    if (i) await wait(300 * i);
    try { res = await fetch(req.clone()); if (res.status < 500) return res; } catch { res = undefined; }
  }
  return res;
}
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", (e) => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== location.origin || url.pathname.startsWith("/api/") || req.headers.has("range")) return;
  const page = req.mode === "navigate";
  e.respondWith((async () => {
    const res = await tryFetch(req);
    if (res && res.status < 500) {
      if (page && res.ok) { const copy = res.clone(); e.waitUntil(caches.open(PAGES).then((c) => c.put(url.pathname, copy))); }
      return res;
    }
    if (page) { const kept = await caches.match(url.pathname, { cacheName: PAGES }); if (kept) return kept; }
    return res || Response.error();
  })());
});
