"use client";
import { useEffect, useRef, useState } from "react";

// Cloudflare Turnstile, loaded only when a form that needs it is on screen. Returns the widget box and the token.
export function useTurnstile(siteKey, opts = {}) {
  const box = useRef(null);
  const wid = useRef(null);
  const host = useRef(null);
  const [token, setToken] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [state, setState] = useState("loading");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!siteKey) return;
    if (window.turnstile) { setLoaded(true); return; }
    setState("loading");
    let script = document.querySelector("script[data-turnstile]");
    if (!script) {
      script = document.createElement("script");
      script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      script.async = true;
      script.dataset.turnstile = "1";
      document.head.appendChild(script);
    }
    const timer = setTimeout(() => setState("error"), 12000);
    const onLoad = () => {
      clearTimeout(timer);
      setLoaded(Boolean(window.turnstile));
      if (!window.turnstile) setState("error");
    };
    const onError = () => {
      clearTimeout(timer);
      script.remove();
      setState("error");
    };
    script.addEventListener("load", onLoad);
    script.addEventListener("error", onError);
    return () => {
      clearTimeout(timer);
      script.removeEventListener("load", onLoad);
      script.removeEventListener("error", onError);
    };
  }, [siteKey, attempt]);

  // A scan or dialog can replace the form's host node between renders.
  useEffect(() => {
    const nextHost = siteKey && loaded ? box.current : null;
    if (host.current === nextHost || !window.turnstile) return;
    host.current = nextHost;
    if (wid.current !== null) {
      try { window.turnstile.remove(wid.current); } catch { /* The host is already gone. */ }
      wid.current = null;
    }
    setToken("");
    if (!nextHost) return;
    setState("pending");

    function update(nextState, nextToken = "") {
      if (host.current !== nextHost || !nextHost.isConnected) return;
      setToken(nextToken);
      setState(nextState);
    }
    try {
      wid.current = window.turnstile.render(nextHost, {
        sitekey: siteKey, theme: "dark", size: "flexible", ...opts,
        callback: (value) => update("ready", value),
        "expired-callback": () => update("expired"),
        "timeout-callback": () => update("expired"),
        "unsupported-callback": () => update("error"),
        "error-callback": () => update("error"),
      });
    } catch {
      update("error");
    }
  });

  const reset = () => {
    setToken("");
    setState("pending");
    if (window.turnstile && wid.current !== null && host.current?.isConnected) {
      try { window.turnstile.reset(wid.current); return; } catch { /* Try rendering a fresh widget. */ }
    }
    if (window.turnstile) setLoaded(true);
    else if (state === "error") document.querySelector("script[data-turnstile]")?.remove();
    host.current = null;
    setAttempt((value) => value + 1);
  };
  return { box, token, state, reset };
}

export const track = (type, id) => {
  try { navigator.sendBeacon("/api/slop-score/event", JSON.stringify({ type, id })); } catch { /* optional */ }
};
