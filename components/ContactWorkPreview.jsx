"use client";
import { useEffect, useRef, useState } from "react";

// Continuous, silent portfolio reel. Only the three visible screens mount.
// Pause when outside the viewport, in a hidden tab, or when requested.
export default function ContactWorkPreview({ items }) {
  const root = useRef(null);
  const [active, setActive] = useState(0);
  const [visible, setVisible] = useState(false);
  const [reduce, setReduce] = useState(true);
  const [paused, setPaused] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [hovered, setHovered] = useState(false);
  const video = useRef(null);
  useEffect(() => {
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduce(mq.matches);
    const tab = () => setHidden(document.hidden);
    sync(); tab();
    mq.addEventListener("change", sync);
    document.addEventListener("visibilitychange", tab);
    const io = "IntersectionObserver" in window ? new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting && entry.intersectionRatio >= .4), { threshold: .4 }) : null;
    if (io && root.current) io.observe(root.current);
    else setVisible(true);
    return () => { io?.disconnect(); mq.removeEventListener("change", sync); document.removeEventListener("visibilitychange", tab); };
  }, []);
  const running = visible && !reduce && !paused && !hidden && !hovered;
  useEffect(() => {
    const v = video.current;
    if (!v) return;
    if (running) v.play().catch(() => v.classList.remove("is-playing"));
    else v.pause();
  }, [running, active, visible, reduce]);
  useEffect(() => {
    if (!running || items.length < 2) return;
    const t = setInterval(() => setActive(i => (i + 1) % items.length), 2800);
    return () => clearInterval(t);
  }, [running, items.length]);
  if (!items.length) return null;
  return <div className="contact-work contact-showreel" ref={root} data-running={running ? "" : undefined} data-index={active} data-count={items.length}>
    <div className="contact-work-stage" aria-hidden="true" onPointerEnter={e => { if (e.pointerType === "mouse") setHovered(true); }} onPointerLeave={() => setHovered(false)}>
      <div className="contact-reel-strip">
        {[0,1,2].map(offset => {
          const item = items[(active + offset) % items.length];
          return <div className="contact-reel-shot" key={offset}>
            <img key={item.id} src={item.src} width={item.w} height={item.h} alt="" loading="lazy" decoding="async" />
            {offset === 0 && item.video && visible && !reduce ? <video ref={video} key={item.id} src={item.video} poster={item.src} muted loop playsInline preload="none" onPlaying={e => e.currentTarget.classList.add("is-playing")} onError={e => e.currentTarget.classList.remove("is-playing")} /> : null}
          </div>;
        })}
      </div>
    </div>
    {!reduce && items.length > 1 ? <button className="contact-reel-pause" type="button" aria-label={paused ? "Resume project preview" : "Pause project preview"} onClick={() => setPaused(p => !p)}>{paused ? <svg viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M5 3l8 5-8 5z"/></svg> : <svg viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M5 3h2v10H5zm4 0h2v10H9z"/></svg>}</button> : null}
  </div>;
}
