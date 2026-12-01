export const dynamic = "force-static";

export default function robots() {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/cdn-cgi/", "/admin/"] }],
    sitemap: "https://samvllaco.com/sitemap.xml",
  };
}
