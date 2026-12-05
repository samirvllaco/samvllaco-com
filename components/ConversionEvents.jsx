"use client";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { conversion } from "../lib/conversion";

export default function ConversionEvents() {
  const path = usePathname();
  const last = useRef(null);
  useEffect(() => {
    if (!path || last.current === path) return;
    last.current = path;
    conversion("site_page_viewed");
    if (path.startsWith("/services")) conversion("service_viewed");
    if (path.startsWith("/pricing")) conversion("pricing_viewed");
    if (/^\/work\/[^/]+/.test(path)) conversion("case_study_opened");
  }, [path]);
  useEffect(() => {
    const click = e => {
      const a = e.target.closest?.("a[href]");
      if (!a) return;
      try {
        const url = new URL(a.href, location.href);
        if (url.origin === location.origin && /^\/book\/?$/.test(url.pathname)) {
          conversion("booking_started");
          if (url.searchParams.has("offer")) conversion("offer_selected");
        }
        if (url.origin === location.origin && /^\/(products|fix-ai-slop-ui)(\/|$)/.test(url.pathname)) conversion("product_opened");
      } catch { /* never interrupt navigation */ }
    };
    document.addEventListener("click", click);
    return () => document.removeEventListener("click", click);
  }, []);
  return null;
}
