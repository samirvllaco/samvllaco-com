// A page's data file (`index.txt`, what Next uses for in-site navigation) opened as a page shows raw code (owner,
// 29 Nov 2026: "clicked on my logo and this is what happened", the browser landed on /index.txt). When a browser asks
// for one as a document (not the site's own fetch), send it to the page instead. Everything else passes through.
export async function onRequest({ request, next }) {
  const url = new URL(request.url);
  if (url.pathname.endsWith("index.txt") && request.headers.get("sec-fetch-dest") === "document" && !request.headers.get("rsc")) {
    url.pathname = url.pathname.slice(0, -"index.txt".length) || "/";
    url.searchParams.delete("_rsc");
    return Response.redirect(url.toString(), 302);
  }
  return next();
}
