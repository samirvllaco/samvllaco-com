"use client";
import { usePathname } from "next/navigation";
import CallIcon from "./CallIcon";
import DownloadIcon from "./DownloadIcon";
import { BOOK_URL } from "../lib/site";

// Main header button. On the book page it is the book purchase, everywhere else it books a call.
export default function HeadCta() {
  const p = usePathname() || "";
  // Always visible (owner, 18 Dec 2026: "button shouldnt hide"). It used to wait on the home page while the hero's
  // own button was on screen, for one primary action per screen state (CX audit, 9 Dec 2026). The owner would
  // rather have the way to reach him on screen at every scroll depth, so that hold is gone.
  if (p.replace(/\/$/, "") === "/fix-ai-slop-ui") {
    return (
      <a className="head-cta head-cta-book" href={BOOK_URL} target="_blank" rel="noopener"><DownloadIcon />Get the book</a>
    );
  }
  return <a className="head-cta" href="/book/">Discuss your project<CallIcon /></a>;
}
