"use client";
import { useEffect, useRef, useState } from "react";
import { reduced, watch } from "../lib/motion";

/* A real screen recording, sped up (portfolio-video-editor skill, 6 Dec 2026). The poster shows first and nothing is
   downloaded until the clip is near the screen. It plays only while it is on screen and the tab is open, and stops when
   it leaves. With reduced motion or the data saver on, the poster stays and the play button starts it on purpose.
   The pause button is always there because the clip is longer than 5 seconds. If the files fail, the poster stays. */
export default function LoopVideo({ base, poster, width, height, label, loop = true, className = "" }) {
  const box = useRef(null);
  const vid = useRef(null);
  const [armed, setArmed] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const hold = useRef(false); // the visitor pressed pause or a calm setting is on: only the button starts it
  const seen = useRef(false);
  useEffect(() => {
    const el = vid.current;
    if (!el) return undefined;
    const save = typeof navigator !== "undefined" && navigator.connection && navigator.connection.saveData;
    hold.current = reduced() || !!save;
    const sync = () => {
      if (!seen.current || document.hidden || hold.current || failed) { el.pause(); return; }
      const p = el.play(); if (p && p.catch) p.catch(() => {});
    };
    const off = watch(box.current, (on) => { seen.current = on; if (on && !hold.current) setArmed(true); sync(); }, { rootMargin: "200px" });
    const vis = () => sync();
    document.addEventListener("visibilitychange", vis);
    const on = () => setPlaying(true), pause = () => setPlaying(false);
    el.addEventListener("playing", on); el.addEventListener("pause", pause);
    return () => { off(); document.removeEventListener("visibilitychange", vis); el.removeEventListener("playing", on); el.removeEventListener("pause", pause); };
  }, [failed]);
  const toggle = () => {
    const el = vid.current; if (!el) return;
    if (playing) { hold.current = true; el.pause(); return; }
    hold.current = false; setArmed(true);
    setTimeout(() => { const p = el.play(); if (p && p.catch) p.catch(() => {}); }, 0);
  };
  return (
    <div className={`lv ${className}`} ref={box} style={{ aspectRatio: `${width} / ${height}` }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={poster} width={width} height={height} alt={label} loading="lazy" decoding="async" />
      {failed ? null : (
        <video ref={vid} className={playing ? "is-on" : undefined} width={width} height={height} muted loop={loop} playsInline preload="none" disablePictureInPicture disableRemotePlayback aria-hidden="true" tabIndex={-1} onError={() => setFailed(true)}>
          {armed ? <><source src={`${base}.webm`} type="video/webm" /><source src={`${base}.mp4`} type="video/mp4" /></> : null}
        </video>
      )}
      {failed ? null : (
        <button type="button" className="lv-btn" onClick={toggle} aria-label={playing ? `Pause: ${label}` : `Play: ${label}`}>
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">{playing ? <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" fill="currentColor" /> : <path d="M8 5.5v13a1 1 0 0 0 1.5.9l10.5-6.5a1 1 0 0 0 0-1.8L9.5 4.6A1 1 0 0 0 8 5.5z" fill="currentColor" />}</svg>
        </button>
      )}
    </div>
  );
}
