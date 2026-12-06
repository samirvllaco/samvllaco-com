"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";

// Observe the current route, not just the first page visited. All CSS loops
// resume in view and pause outside it, including after client navigation.
export default function WidgetLoops() {
  const pathname = usePathname();
  useEffect(() => {
    if (!("IntersectionObserver" in window)) return undefined;
    const els = document.querySelectorAll("[data-loop]");
    const secs = document.querySelectorAll("section, footer, aside, .bdg-3d");
    const io = new IntersectionObserver(en => en.forEach(e => e.target.classList.toggle("is-on", e.isIntersecting)), { rootMargin: "80px 0px" });
    const off = new IntersectionObserver(en => en.forEach(e => e.target.toggleAttribute("data-off", !e.isIntersecting)), { rootMargin: "120px 0px" });
    els.forEach(e => io.observe(e));
    secs.forEach(s => off.observe(s));
    return () => {
      io.disconnect(); off.disconnect();
      els.forEach(e => e.classList.remove("is-on"));
      secs.forEach(s => s.removeAttribute("data-off"));
    };
  }, [pathname]);
  return null;
}
