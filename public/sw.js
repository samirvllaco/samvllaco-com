// Keeps a visitor off Cloudflare's "Something went wrong" page (owner, 3 Dec 2026: "fix forever"). Cloudflare Pages
// sometimes answers 500 for a moment (seen on a page and on a script chunk, both while a new version went live). Same
// site GET requests that fail with 5xx or a network error are tried twice more; a page that still fails is shown from
// the last good copy this browser kept. Nothing else is cached or changed. /api is left alone.
// Offline (owner, 3 Dec 2026: "why when we dont have internet it shows index.txt"): when an in-site click can't load the
// page's data file, Next opens that file (/about/index.txt) as a page and the browser shows its own error there. The
// server already sends that address back to /about/, but offline the server can't answer, so this worker does the same
// redirect here, then serves the kept copy of the page, or a plain "You're offline" page with a retry.
const PAGES = "sv-pages-2";
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function tryFetch(req) {
  let res;
  for (let i = 0; i < 3; i++) {
    if (i) await wait(300 * i);
    try { res = await fetch(req.clone()); if (res.status < 500) return res; } catch { res = undefined; }
  }
  return res;
}
const offline = () => new Response(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="dark light"><title>You're offline · Sam Vllaco</title><style>body{margin:0;min-height:100vh;display:grid;place-items:center;font:16px/24px system-ui,sans-serif;text-align:center}main{display:grid;gap:16px;padding:24px}h1{margin:0;font-size:24px;line-height:32px;font-weight:500}p{margin:0;opacity:.7}button{justify-self:center;min-height:44px;padding:0 20px;border-radius:8px;font:inherit;cursor:pointer}</style></head><body><main><h1>You're offline</h1><p>This page will load as soon as you're back online.</p><button onclick="location.reload()">Try again</button></main><script>addEventListener("online",()=>location.reload())</script></body></html>`, { status: 503, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } });
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil((async () => {
  for (const key of await caches.keys()) if (key.startsWith("sv-pages-") && key !== PAGES) await caches.delete(key);
  await self.clients.claim();
})()));
self.addEventListener("fetch", (e) => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== location.origin || url.pathname.startsWith("/api/") || req.headers.has("range")) return;
  const page = req.mode === "navigate";
  if (page && url.pathname.endsWith("/index.txt")) { e.respondWith(Response.redirect(url.pathname.slice(0, -"index.txt".length), 302)); return; }
  e.respondWith((async () => {
    const res = await tryFetch(req);
    if (res && res.status < 500) {
      if (page && res.ok && (res.headers.get("content-type") || "").includes("text/html")) {
        try { await (await caches.open(PAGES)).put(req, res.clone()); } catch { /* Cache failure must not break navigation. */ }
      }
      return res;
    }
    if (page && !res) {
      // Do not mix an old HTML shell with a newer deployment after an HTTP 5xx.
      // Offline pages may also reference unavailable chunks: use a standalone fallback.
      return offline();
    }
    return res || Response.error();
  })());
});
