"use client";
import { useEffect } from "react";

export default function GlobalError() {
  useEffect(() => {
    try {
      const last = Number(window.sessionStorage.getItem("sv:reloaded")) || 0; // one automatic reload per 30 seconds (2 Dec 2026)
      if (Date.now() - last > 30000) {
        window.sessionStorage.setItem("sv:reloaded", String(Date.now()));
        window.location.reload();
      }
    } catch {}
  }, []);
  return (
    <html lang="en">
      <body style={{ margin: 0, minHeight: "100vh", display: "grid", placeItems: "center", background: "#0e0e10", color: "#f5f5f7", fontFamily: "-apple-system, BlinkMacSystemFont, system-ui, sans-serif", padding: 24, textAlign: "center" }}>
        <div>
          <h1 style={{ fontSize: 28, margin: "0 0 8px" }}>Something went wrong</h1>
          <p style={{ color: "#a1a1a6", margin: "0 0 20px" }}>The page did not load correctly. Reloading usually fixes it.</p>
          <button type="button" onClick={() => window.location.reload()} style={{ minHeight: 44, padding: "0 20px", borderRadius: 4, border: 0, background: "#62c1fd", color: "#06213a", font: "600 16px system-ui", cursor: "pointer" }}>Reload the page</button>
        </div>
      </body>
    </html>
  );
}
