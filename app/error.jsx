"use client";
import { useEffect } from "react";

// If a page fails in the browser (most often right after a new version goes live),
// reload once to pick up the fresh files. If it still fails, show a calm message.
export default function Error({ reset }) {
  useEffect(() => {
    try {
      // One automatic reload per 30 seconds, not one per visit: a file the CDN failed to send once (2 Dec 2026, a 500 on
      // a script chunk on /writing/) must not leave the page on this screen for the rest of the session.
      const last = Number(window.sessionStorage.getItem("sv:reloaded")) || 0;
      if (Date.now() - last > 30000) {
        window.sessionStorage.setItem("sv:reloaded", String(Date.now()));
        window.location.reload();
      }
    } catch {}
  }, []);
  return (
    <div className="wrap page stack prose">
      <h1>Something went wrong</h1>
      <p className="lede">The page did not load correctly. Reloading usually fixes it.</p>
      <p><button type="button" className="btn" onClick={() => { try { window.location.reload(); } catch { reset(); } }}>Reload the page</button></p>
    </div>
  );
}
