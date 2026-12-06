"use client";
import { useEffect, useRef, useState } from "react";
import { useLive } from "../lib/motion";

// The image reserves the final dimensions and is the first paint. Only fetch
// motion when it is in view, allowed by the visitor and the connection.
export default function CaseHeroVideo({ src, poster, width, height, label }) {
  const root = useRef(null), video = useRef(null);
  // Keep the hero poster immediately visible; video work starts on genuine interaction.
  // Track interaction regardless of the initial motion preference. The reactive
  // allowed state separately enforces motion and connection preferences.
  const live = useLive(false);
  const [allowed, setAllowed] = useState(false);
  const [visible, setVisible] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const connection = navigator.connection;
    const sync = () => setAllowed(!mq.matches && !connection?.saveData && !/^(slow-2g|2g|3g)$/.test(connection?.effectiveType || ""));
    const tab = () => setHidden(document.hidden);
    sync(); tab();
    mq.addEventListener("change", sync);
    connection?.addEventListener?.("change", sync);
    document.addEventListener("visibilitychange", tab);
    const io = typeof IntersectionObserver !== "undefined" ? new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.1 }) : null;
    if (io && root.current) io.observe(root.current); else setVisible(true);
    return () => { io?.disconnect(); mq.removeEventListener("change",sync); connection?.removeEventListener?.("change",sync); document.removeEventListener("visibilitychange",tab); };
  }, []);
  useEffect(() => {
    const v = video.current;
    if (!v) return;
    if (!live || !allowed || !visible || hidden) { v.pause(); return; }
    v.play().catch(() => setPlaying(false));
  }, [live,allowed,visible,hidden]);
  useEffect(() => { if (!allowed) setPlaying(false); }, [allowed]);
  return <span className="case-hero-media" ref={root}>
    <img src={poster} width={width} height={height} alt={label} fetchPriority="high" decoding="async" />
    {live && allowed && (visible || playing) ? <video ref={video} src={src} poster={poster} muted loop playsInline preload="none" disablePictureInPicture disableRemotePlayback tabIndex={-1} aria-hidden="true" className={playing ? "is-playing" : undefined} onPlaying={() => setPlaying(true)} onError={() => setPlaying(false)} /> : null}
  </span>;
}
