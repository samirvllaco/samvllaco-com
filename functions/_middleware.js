// A page's data file (`index.txt`, what Next uses for in-site navigation) opened as a page shows raw code (owner,
// 29 Nov 2026: "clicked on my logo and this is what happened", the browser landed on /index.txt). When a browser asks
// for one as a document (not the site's own fetch), send it to the page instead. Everything else passes through.
// Cloudflare Pages sometimes answers 500 for a moment while serving a file (owner, 3 Dec 2026: "fix forever", the
// Cloudflare error page on an article): a page or file that comes back 5xx is fetched again from the static files twice,
// 200 and 400ms later, before the visitor sees anything. Functions (/api, /building, the Slop Score report) are not retried.
const FN = /^\/(api|building|slop-score\/r)(\/|$)/;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
export async function onRequest({ request, next, env }) {
  const url = new URL(request.url);
  if (url.pathname.endsWith("index.txt") && request.headers.get("sec-fetch-dest") === "document" && !request.headers.get("rsc")) {
    url.pathname = url.pathname.slice(0, -"index.txt".length) || "/";
    url.searchParams.delete("_rsc");
    return Response.redirect(url.toString(), 302);
  }
  const res = await next();
  if (res.status < 500 || !(request.method === "GET" || request.method === "HEAD") || FN.test(url.pathname) || !env.ASSETS) return res;
  for (const ms of [200, 400]) {
    await wait(ms);
    try { const again = await env.ASSETS.fetch(request); if (again.status < 500) return again; } catch {}
  }
  return res;
}
