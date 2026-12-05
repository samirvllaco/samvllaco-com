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
    if (/^\/services(?:\/|$)/.test(path)) conversion("service_viewed");
    if (/^\/pricing(?:\/|$)/.test(path)) conversion("pricing_viewed");
    if (/^\/work\/[^/]+/.test(path)) conversion("case_study_opened");
  }, [path]);
  useEffect(() => {
    const click = e => {
      const a = e.target.closest?.("a[href]");
      if (!a || e.defaultPrevented || e.button !== 0) return;
      try {
        const url = new URL(a.href, location.href);
        if (url.origin === location.origin && /^\/book\/?$/.test(url.pathname)) {
          conversion("booking_started");
          if (url.searchParams.has("offer")) conversion("offer_selected");
        }
        if (url.origin === location.origin && /^\/(products|fix-ai-slop-ui)(\/|$)/.test(url.pathname)) conversion("product_opened");
      } catch { /* never interrupt navigation */ }
    };
    const middle = e => { if (e.button === 1) click({ target: e.target, defaultPrevented: e.defaultPrevented, button: 0 }); };
    document.addEventListener("click", click);
    document.addEventListener("auxclick", middle);
    return () => { document.removeEventListener("click", click); document.removeEventListener("auxclick", middle); };
  }, []);
  return null;
}
