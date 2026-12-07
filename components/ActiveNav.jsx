"use client";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

// Marks current links in the dropdowns, footer map and breadcrumb menu.
export default function ActiveNav() {
  const path = usePathname() || "/";
  useEffect(() => {
    const here = path.endsWith("/") ? path : `${path}/`;
    document.querySelectorAll(".head-nav .mega a, .foot-map a, .crumb-pop a").forEach((a) => {
      const href = a.getAttribute("href") || "";
      if (href.startsWith("http") || href.includes("#")) return;
      const h = href.endsWith("/") ? href : `${href}/`;
      if (h === here) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
  }, [path]);
  return null;
}
