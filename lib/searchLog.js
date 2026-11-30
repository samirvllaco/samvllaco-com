// Logs what visitors type into the Insights and Resources search fields (senior designer's Loom, 30 Nov 2026: "track
// whatever people type"), so the daily site report shows what they look for. One request once typing has stopped for
// 1.5s, never the same text twice in a row, nothing under 2 characters. Fire and forget; never blocks the page.
import { useEffect, useRef } from "react";

export function useSearchLog(q, place) {
  const last = useRef("");
  useEffect(() => {
    const v = q.trim();
    if (v.length < 2 || v === last.current) return undefined;
    const t = setTimeout(() => {
      last.current = v;
      try { fetch("/api/ask/search", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ q: v, place, page: location.pathname }), keepalive: true }).catch(() => {}); } catch { /* offline */ }
    }, 1500);
    return () => clearTimeout(t);
  }, [q, place]);
}
