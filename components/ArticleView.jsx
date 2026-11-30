"use client";
import { useEffect } from "react";

// Counts one read of this article per visit (sessionStorage), so Insights can list "Most read" from real numbers
// (senior designer's Loom, 30 Nov 2026: "most popular, most viewed"). Sent 8 seconds in, so a bounce doesn't count.
export default function ArticleView({ slug }) {
  useEffect(() => {
    let seen = false;
    try { seen = sessionStorage.getItem(`read:${slug}`) === "1"; } catch { /* storage blocked */ }
    if (seen) return undefined;
    const t = setTimeout(() => {
      try { sessionStorage.setItem(`read:${slug}`, "1"); } catch { /* storage blocked */ }
      fetch("/api/ask/view", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ slug }), keepalive: true }).catch(() => {});
    }, 8000);
    return () => clearTimeout(t);
  }, [slug]);
  return null;
}
