"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";

export default function ContactWorkPreview({ items }) {
  const root = useRef(null);
  const [active, setActive] = useState(0);
  const [visible, setVisible] = useState(false);
  const [paused, setPaused] = useState(false);
  const [hover, setHover] = useState(false);
  const [focused, setFocused] = useState(false);
  const [reduce, setReduce] = useState(true);
  useEffect(() => {
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduce(mq.matches);
    sync(); mq.addEventListener("change", sync);
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    if (root.current) io.observe(root.current);
    return () => { io.disconnect(); mq.removeEventListener("change", sync); };
  }, []);
  useEffect(() => {
    if (!visible || paused || hover || focused || reduce || items.length < 2) return;
    const timer = setInterval(() => setActive(i => (i + 1) % items.length), 4200);
    return () => clearInterval(timer);
  }, [visible, paused, hover, focused, reduce, items.length]);
  if (!items.length) return null;
  const current = items[active];
  const move = delta => { setPaused(true); setActive(i => (i + delta + items.length) % items.length); };
  return <div className="contact-work" ref={root} onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)} onFocusCapture={() => setFocused(true)} onBlurCapture={e => { if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false); }}>
    <Link className="contact-work-stage" href={`/work/${current.slug}/`} prefetch={false} aria-label={`View case study: ${current.title}`}>
      {items.map((item, i) => {
        const offset = (i - active + items.length) % items.length;
        if (offset !== 0 && offset !== 1 && offset !== items.length - 1) return null;
        const pos = offset === 0 ? "center" : offset === 1 ? "right" : "left";
        return <span className={`contact-work-shot is-${pos}`} key={item.slug}><img src={item.small} alt="" width={item.smallW} height={Math.round(item.smallW * item.h / item.w)} loading="lazy" decoding="async" /></span>;
      })}
    </Link>
    <div className="contact-work-caption"><span className="contact-work-label">Selected work</span><span className="contact-work-title">{current.title}</span><div className="contact-work-controls"><button type="button" aria-label="Previous project" onClick={() => move(-1)}>‹</button>{!reduce ? <button type="button" aria-label={paused ? "Play project rotation" : "Pause project rotation"} onClick={() => setPaused(p => !p)}>{paused ? "▶" : "Ⅱ"}</button> : null}<button type="button" aria-label="Next project" onClick={() => move(1)}>›</button></div></div>
  </div>;
}
