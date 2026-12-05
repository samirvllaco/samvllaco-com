// Retry transient same-origin failures without caching incompatible HTML builds.
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function tryFetch(req) {
  let res;
  for (let i = 0; i < 3; i++) {
    if (i) await wait(300 * i);
    try { res = await fetch(req.clone()); if (res.status < 500) return res; } catch { res = undefined; }
  }
  return res;
}
const fallback = (unavailable = false) => new Response(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="dark light"><title>Page recovery · Sam Vllaco</title><style>body{margin:0;background:#0e0e10;color:#f5f5f7;min-height:100vh;display:grid;place-items:center;font:16px/24px system-ui,sans-serif;text-align:center}main{display:grid;justify-items:center;gap:16px;padding:24px}.ring{width:56px;height:56px;border-radius:50%;padding:4px;box-sizing:border-box;background:conic-gradient(#26272a,#85878b,#f6f7fa,#575b65,#101114,#c0c5cf,#26272a)}.ring:after{content:'';display:block;width:100%;height:100%;border-radius:50%;background:#0e0e10}h1{margin:0;font-size:24px;line-height:32px;font-weight:500}p{margin:0;opacity:.7}button{justify-self:center;min-height:44px;padding:0 20px;border-radius:4px;border:1px solid #ffffff24;background:linear-gradient(#35363a,#1a1b1e);color:#f5f5f7;font:inherit;cursor:pointer}</style></head><body><main><div class="ring" aria-hidden="true"></div><h1>${unavailable ? "This page is temporarily unavailable" : "You’re offline"}</h1><p>${unavailable ? "Try again to load the latest version." : "Reconnect to load this page."}</p><button onclick="location.reload()">Try again</button></main><script>addEventListener("online",()=>location.reload())</script></body></html>`, { status: 503, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } });
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil((async () => {
  for (const key of await caches.keys()) if (key.startsWith("sv-pages-")) await caches.delete(key);
  await self.clients.claim();
})()));
self.addEventListener("fetch", (e) => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== location.origin || url.pathname.startsWith("/api/") || req.headers.has("range")) return;
  const page = req.mode === "navigate";
  if (page && url.pathname.endsWith("/index.txt")) { e.respondWith(Response.redirect(url.pathname.slice(0, -"index.txt".length), 302)); return; }
  e.respondWith((async () => {
    const res = await tryFetch(req);
    if (res && res.status < 500) return res;
    if (page) return fallback(!!res);
    return res || Response.error();
  })());
});
