"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import CallIcon from "./CallIcon";
import DownloadIcon from "./DownloadIcon";
import { BOOK_URL } from "../lib/site";

// Main header button. On the book page it is the book purchase, everywhere else it books a call.
export default function HeadCta() {
  const p = usePathname() || "";
  // On the home page the hero has the same button a few lines below, so the header one waits until the hero one has
  // scrolled away: one primary action per screen state (CX audit, 9 Dec 2026). It keeps its place, so nothing shifts.
  const [held, setHeld] = useState(false);
  useEffect(() => {
    setHeld(false);
    if (p !== "/") return undefined;
    const el = document.querySelector('main a.hero2-btn-primary[href="/book/"]');
    if (!el) return undefined;
    const io = new IntersectionObserver(([e]) => setHeld(e.isIntersecting), { rootMargin: "-72px 0px 0px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, [p]);
  if (p.replace(/\/$/, "") === "/fix-ai-slop-ui") {
    return (
      <a className="head-cta head-cta-book" href={BOOK_URL} target="_blank" rel="noopener"><DownloadIcon />Get the book</a>
    );
  }
  return <a className={`head-cta${held ? " is-held" : ""}`} href="/book/" tabIndex={held ? -1 : undefined} aria-hidden={held || undefined}>Discuss your project<CallIcon /></a>;
}
