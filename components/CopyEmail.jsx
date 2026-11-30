"use client";
import { useState } from "react";
import { EMAIL } from "../lib/site";

export default function CopyEmail() {
  const [done, setDone] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(EMAIL);
    } catch {
      const r = document.createRange();
      r.selectNodeContents(document.getElementById("copy-email-text"));
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(r);
    }
    setDone(true);
    setTimeout(() => setDone(false), 1800);
  }
  return (
    <button type="button" className={`copy-email${done ? " is-done" : ""}`} onClick={copy}>
      <span id="copy-email-text">{EMAIL}</span>
      <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
        {done ? (
          <path fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" d="M5 12.5l4.5 4.5L19 7.5" />
        ) : (
          <path d="M0 0ZM7.5 3.375c0-1.036.84-1.875 1.875-1.875h.375a3.75 3.75 0 0 1 3.75 3.75v1.875C13.5 8.161 14.34 9 15.375 9h1.875A3.75 3.75 0 0 1 21 12.75v3.375C21 17.16 20.16 18 19.125 18h-9.75A1.875 1.875 0 0 1 7.5 16.125V3.375ZM15 5.25a5.23 5.23 0 0 0-1.279-3.434 9.768 9.768 0 0 1 6.963 6.963A5.23 5.23 0 0 0 17.25 7.5h-1.875A.375.375 0 0 1 15 7.125V5.25ZM4.875 6H6v10.125A3.375 3.375 0 0 0 9.375 19.5H16.5v1.125c0 1.035-.84 1.875-1.875 1.875h-9.75A1.875 1.875 0 0 1 3 20.625V7.875C3 6.839 3.84 6 4.875 6Z" />
        )}
      </svg>
      <span className="copy-status" role="status">{done ? "Copied" : <span className="sr-only">Copy</span>}</span>
    </button>
  );
}
