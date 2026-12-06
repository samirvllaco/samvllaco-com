"use client";
import { useEffect, useId, useRef, useState } from "react";
import TimezoneCard from "./TimezoneCard";
import { TESTIMONIALS } from "../lib/testimonials";

function Stars({ rating }) {
  const id = useId().replace(/:/g, "");
  if (!rating) return null;
  const value = Math.max(0, Math.min(5, Number(rating)));
  const star = "m10 1.6 2.6 5.3 5.8.8-4.2 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8-4.2-4.1 5.8-.8Z";
  return <span className="proof-stars" role="img" aria-label={`Rated ${rating} out of 5`}>
    {Array.from({length:5}, (_,i) => {
      const fraction = Math.max(0, Math.min(1, value - i));
      const clip = `${id}-rating-${i}`;
      return <svg key={i} viewBox="0 0 20 20" width="20" height="20" aria-hidden="true" data-fill={Math.round(fraction * 100)}>
        <defs><clipPath id={clip}><rect x="0" y="0" width={20 * fraction} height="20" /></clipPath></defs>
        <path fill="var(--gray-600)" d={star} />
        <path fill="currentColor" d={star} clipPath={`url(#${clip})`} />
      </svg>;
    })}
    {rating !== "5.0" ? <b>{rating}</b> : null}
  </span>;
}
function Review({ item, active }) {
  return <figure className={`review-slide${active ? " is-active" : ""}`} aria-hidden={!active}>
    <div className="review-rating"><Stars rating={item.rating} /></div>
    <blockquote>“{item.quote}”</blockquote>
    <figcaption>{item.project} · Client review · {item.when}</figcaption>
  </figure>;
}
export default function Testimonials() {
  const root = useRef(null);
  const [active,setActive] = useState(0);
  const [seen,setSeen] = useState(false);
  const [hidden,setHidden] = useState(false);
  const [reduce,setReduce] = useState(true);
  const [paused,setPaused] = useState(false);
  const [hovered,setHovered] = useState(false);
  const [focused,setFocused] = useState(false);
  const count = TESTIMONIALS.length;
  useEffect(() => {
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    const motion = () => setReduce(mq.matches);
    const visibility = () => setHidden(document.hidden);
    motion(); visibility();
    mq.addEventListener("change",motion);
    document.addEventListener("visibilitychange",visibility);
    const io = typeof IntersectionObserver !== "undefined" ? new IntersectionObserver(([e])=>setSeen(e.isIntersecting),{threshold:0.25}) : null;
    if(io && root.current) io.observe(root.current); else setSeen(true);
    return () => { io?.disconnect(); mq.removeEventListener("change",motion); document.removeEventListener("visibilitychange",visibility); };
  },[]);
  const running = seen && !hidden && !reduce && !paused && !hovered && !focused;
  useEffect(() => {
    if(!running || count<2) return;
    const timer = setInterval(()=>setActive(i=>(i+1)%count),6500);
    return ()=>clearInterval(timer);
  },[running,count]);
  const move = n => { setPaused(true); setActive(i=>(i+n+count)%count); };
  return <>
    <section className="bx-sec client-proof review-carousel" id="reviews" aria-labelledby="tm-h" aria-roledescription="carousel" data-bg="#0e0e10" ref={root}
      data-active={active} data-running={running ? "" : undefined}
      onPointerEnter={e=>{if(e.pointerType==="mouse")setHovered(true);}} onPointerLeave={()=>setHovered(false)}
      onFocusCapture={()=>setFocused(true)} onBlurCapture={e=>{if(!e.currentTarget.contains(e.relatedTarget))setFocused(false);}}>
      <h2 id="tm-h" className="sr-only">Client reviews</h2>
      <div className="review-stage" aria-live={running ? "off" : "polite"}>
        {TESTIMONIALS.map((item,i)=><Review item={item} active={i===active} key={item.project} />)}
      </div>
      {count>1 ? <div className="review-controls" role="group" aria-label="Review controls">
        <button type="button" aria-label="Previous review" onClick={()=>move(-1)}><svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path d="m12 5-5 5 5 5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg></button>
        <span className="review-counter" aria-label={`Review ${active+1} of ${count}`}>{String(active+1).padStart(2,"0")} / {String(count).padStart(2,"0")}</span>
        {!reduce ? <button type="button" aria-label={paused ? "Resume reviews" : "Pause reviews"} onClick={()=>{setPaused(v=>!v);setFocused(false);}}>{paused ? <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path d="m7 4 10 6-10 6Z" fill="currentColor"/></svg> : <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path d="M6 4h3v12H6zm5 0h3v12h-3z" fill="currentColor"/></svg>}</button> : null}
        <button type="button" aria-label="Next review" onClick={()=>move(1)}><svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path d="m8 5 5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg></button>
      </div> : null}
    </section>
    <div className="review-timezone-wrap"><TimezoneCard /></div>
  </>;
}
