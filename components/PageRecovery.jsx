"use client";
import { useEffect, useState } from "react";

export default function PageRecovery({ error }) {
  const [recovering, setRecovering] = useState(true);
  useEffect(() => {
    console.error("Page recovery:", error);
    let timer;
    try {
      const key = "sv:reloaded";
      const last = Number(sessionStorage.getItem(key)) || 0;
      if (Date.now() - last > 30000) {
        timer = setTimeout(() => {
          try { sessionStorage.setItem(key, String(Date.now())); } catch {}
          window.location.reload();
        }, 650);
        return () => clearTimeout(timer);
      }
    } catch {}
    setRecovering(false);
  }, [error]);
  return (
    <>
        <style>{`
          .recovery { background:#0e0e10;color:#f5f5f7;font-family:system-ui,sans-serif;min-height:100vh;min-height:100dvh;box-sizing:border-box;display:grid;place-items:center;padding:24px;text-align:center }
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
        <div className="recovery"><div className="recovery-panel">
          <div className={"recovery-ring"+(recovering?" busy":"")} aria-hidden="true"/>
          {recovering ? <span role="status" aria-live="polite" style={{position:"absolute",width:1,height:1,overflow:"hidden",clipPath:"inset(50%)"}}>Loading</span> : <div role="status" aria-live="polite">
            <h1>This page needs a refresh</h1>
            <p>We couldn't restore this page automatically. Try again or return home.</p>
          </div>}
          {!recovering && <div className="recovery-actions"><button type="button" onClick={()=>window.location.reload()}>Try again</button><a href="/">Back to home</a></div>}
        </div></div>
    </>
  );
}
