"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

// Fetches the next page's data and script before the click (CX smoothness audit S2, 9 Dec 2026): a link got its page only
// after the click, 204 ms on fast 4G and 392 ms on slow 4G. A pointer resting on a link, a finger touching it or keyboard
// focus starts the fetch, and once the page is idle the header's own destinations are fetched too. Skipped on Save-Data and
// 2G, and each address is fetched once. The links keep `prefetch={false}` so nothing is fetched for links nobody goes near.
export default function IntentPrefetch() {
  const router = useRouter();
  useEffect(() => {
    const cn = navigator.connection;
    if (cn && (cn.saveData || /2g/.test(cn.effectiveType || ""))) return undefined;
    const done = new Set();
    const warm = (a) => {
      if (!a || !a.href || a.target === "_blank" || a.hasAttribute("download")) return;
      let u;
      try { u = new URL(a.href, location.href); } catch { return; }
      if (u.origin !== location.origin || u.pathname === location.pathname || /\.\w{2,5}$/.test(u.pathname) || done.has(u.pathname)) return;
      done.add(u.pathname);
      try { router.prefetch(u.pathname); } catch { /* the click still works */ }
    };
    const on = (e) => warm(e.target && e.target.closest ? e.target.closest("a[href]") : null);
    document.addEventListener("pointerover", on, { passive: true });
    document.addEventListener("touchstart", on, { passive: true });
    document.addEventListener("focusin", on);
    const idle = window.requestIdleCallback || ((f) => setTimeout(f, 2500));
    const cancel = window.cancelIdleCallback || clearTimeout;
    const id = idle(() => document.querySelectorAll(".head-nav a[href], .head-cta, .brand-me").forEach(warm), { timeout: 6000 });
    return () => {
      document.removeEventListener("pointerover", on);
      document.removeEventListener("touchstart", on);
      document.removeEventListener("focusin", on);
      cancel(id);
    };
  }, [router]);
  return null;
}
