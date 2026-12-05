"use client";
import { useEffect, useRef, useState } from "react";

// A quiet, finite showreel: use the same project clips as the hero, with stills
// for projects without a clip. No navigation, caption or separate player UI.
export default function ContactWorkPreview({ items }) {
  const root = useRef(null), video = useRef(null);
  const [active, setActive] = useState(0);
  const [visible, setVisible] = useState(false);
  const [reduce, setReduce] = useState(true);
  const [finished, setFinished] = useState(false);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => { setReduce(mq.matches); if (mq.matches) { setActive(0); setPlaying(false); } };
    sync(); mq.addEventListener("change", sync);
    if (!("IntersectionObserver" in window)) return () => mq.removeEventListener("change", sync);
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting && entry.intersectionRatio >= .4), { threshold: .4 });
    if (root.current) io.observe(root.current);
    return () => { io.disconnect(); mq.removeEventListener("change", sync); };
  }, []);
  // A short automatic preview stops within five seconds of visible playback.
  // Reduced-motion visitors get a still. No continuous movement beside the CTA.
  useEffect(() => {
    if (!visible || reduce || finished || !items.length) return;
    const start = performance.now();
    const t = setInterval(() => {
      const n = Math.floor((performance.now() - start) / 1200);
      if (n >= 4 || n >= items.length) { setFinished(true); setPlaying(false); clearInterval(t); return; }
      setActive(n);
    }, 120);
    return () => clearInterval(t);
  }, [visible, reduce, finished, items.length]);
  const current = items[active];
  useEffect(() => {
    setPlaying(false);
    const el = video.current;
    if (!el || !visible || reduce || finished) { el?.pause(); return; }
    el.play().catch(() => {});
    return () => el.pause();
  }, [active, visible, reduce, finished]);
  if (!current) return null;
  return <div className="contact-work contact-showreel" ref={root} aria-hidden="true">
    <div className="contact-work-stage">
      <div className="contact-reel-strip">
        {[0,1,2].map((offset) => {
          const item = items[(active + offset) % items.length];
          return <div className="contact-reel-shot" key={offset}>
            <img key={item.slug} src={item.small} width={item.smallW} height={Math.round(item.smallW * item.h / item.w)} alt="" loading="lazy" decoding="async" />
            {offset === 0 && current.video && visible && !reduce && !finished ? <video key={current.slug} ref={video} src={current.video} poster={current.small} muted playsInline preload="none" onPlaying={() => setPlaying(true)} className={playing ? "is-playing" : ""} /> : null}
          </div>;
        })}
      </div>
    </div>
  </div>;
}
