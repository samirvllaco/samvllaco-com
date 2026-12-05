"use client";
import { useEffect, useState } from "react";

export default function GlobalError({ error, reset }) {
  const [recovering, setRecovering] = useState(true);
  useEffect(() => {
    console.error("Page recovery:", error);
    let timer;
    try {
      const key = "sv:reloaded";
      const last = Number(sessionStorage.getItem(key)) || 0;
      if (Date.now() - last > 30000) {
        sessionStorage.setItem(key, String(Date.now()));
        timer = setTimeout(() => window.location.reload(), 650);
        return () => clearTimeout(timer);
      }
    } catch {}
    setRecovering(false);
  }, [error]);
  return (
    <html lang="en">
      <body style={{margin:0,background:"#0e0e10",color:"#f5f5f7",fontFamily:"system-ui,sans-serif"}}>
        <style>{`
          .recovery { min-height:100vh;min-height:100dvh;box-sizing:border-box;display:grid;place-items:center;padding:24px;text-align:center }
          .recovery-panel { max-width:400px;display:grid;justify-items:center;gap:16px }
          .recovery-ring { width:56px;height:56px;border-radius:50%;background:conic-gradient(#26272a,#85878b,#f6f7fa,#575b65,#101114,#c0c5cf,#26272a);padding:4px;box-sizing:border-box;box-shadow:0 8px 32px #0008; }
          .recovery-ring:after { content:"";display:block;width:100%;height:100%;border-radius:50%;background:#0e0e10;box-shadow:inset 0 1px 2px #ffffff30 }
          .recovery-ring.busy { animation:recovery-spin 1.2s linear infinite }
          @keyframes recovery-spin { to { transform:rotate(360deg) } }
          .recovery h1 { font-size:24px;line-height:32px;letter-spacing:-.03em;margin:0;font-weight:550 }
          .recovery p { font-size:14px;line-height:24px;color:#a1a1aa;margin:0 }
          .recovery-actions { display:flex;flex-wrap:wrap;justify-content:center;gap:12px }
          .recovery button,.recovery a { box-sizing:border-box;min-height:44px;padding:12px 16px;border:1px solid #ffffff24;border-radius:4px;background:linear-gradient(#35363a,#1a1b1e);color:#f5f5f7;font:500 14px/20px system-ui;text-decoration:none;cursor:pointer }
          .recovery :focus-visible { outline:2px solid #62c1fd;outline-offset:4px }
          @media(prefers-reduced-motion:reduce){.recovery-ring.busy{animation:none}}
        `}</style>
        <main className="recovery"><div className="recovery-panel">
          <div className={"recovery-ring"+(recovering?" busy":"")} aria-hidden="true"/>
          <div role="status" aria-live="polite">
            <h1>{recovering?"Restoring your page":"This page needs a refresh"}</h1>
            <p>{recovering?"Checking the latest version.":"We couldn't restore this page automatically. Try again or return home."}</p>
          </div>
          {!recovering && <div className="recovery-actions"><button type="button" onClick={()=>window.location.reload()}>Try again</button><a href="/">Back to home</a></div>}
        </div></main>
      </body>
    </html>
  );
}
