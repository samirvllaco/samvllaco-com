"use client";
import { useEffect, useRef, useState } from "react";
import CallIcon from "./CallIcon";
import FollowTag from "./FollowTag";
import { loadGsap } from "../lib/gsapLoad";
import { useLive, useInView } from "../lib/motion";

// Home page, after the hero (owner, 28 Nov 2026: "need section like this", after an agency's "Who we are" block):
// one line with the three verbs as small icon chips, then three cards, each with a live picture of real work.
// 1) Web UI/UX design: the dashboard, with two details that lift out of the screen when the card comes into view.
// 2) Ad design: an ad for the eye care app over the page it leads to, with a pointer that clicks the ad. 3) UX audits:
// a before and after you drag (the law firm homepage, names changed). No invented numbers: every picture is a crop of a case study. Loops wait for the first interaction
// (html.is-live) and pause off screen; reduced motion shows the still end state.
const Ico = ({ d }) => (
  <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{d}</svg>
);
const ICONS = {
  audit: <path d="M0 0ZM10.5 3.75a6.75 6.75 0 1 0 0 13.5 6.75 6.75 0 0 0 0-13.5ZM2.25 10.5a8.25 8.25 0 1 1 14.59 5.28l4.69 4.69a.75.75 0 1 1-1.06 1.06l-4.69-4.69A8.25 8.25 0 0 1 2.25 10.5Z" />,
  design: <path d="M0 0ZM11.644 1.59a.75.75 0 0 1 .712 0l9.75 5.25a.75.75 0 0 1 0 1.32l-9.75 5.25a.75.75 0 0 1-.712 0l-9.75-5.25a.75.75 0 0 1 0-1.32l9.75-5.25ZM3.265 10.602l7.668 4.129a2.25 2.25 0 0 0 2.134 0l7.668-4.13 1.37.739a.75.75 0 0 1 0 1.32l-9.75 5.25a.75.75 0 0 1-.71 0l-9.75-5.25a.75.75 0 0 1 0-1.32l1.37-.738ZM10.933 19.231l-7.668-4.13-1.37.739a.75.75 0 0 0 0 1.32l9.75 5.25c.221.12.489.12.71 0l9.75-5.25a.75.75 0 0 0 0-1.32l-1.37-.738-7.668 4.13a2.25 2.25 0 0 1-2.134-.001Z" />,
  ads: <path d="M0 0ZM16.881 4.345A23.112 23.112 0 0 1 8.25 6H7.5a5.25 5.25 0 0 0-.88 10.427 21.593 21.593 0 0 0 1.378 3.94c.464 1.004 1.674 1.32 2.582.796l.657-.379c.88-.508 1.165-1.593.772-2.468a17.116 17.116 0 0 1-.628-1.607c1.918.258 3.76.75 5.5 1.446A21.727 21.727 0 0 0 18 11.25c0-2.414-.393-4.735-1.119-6.905ZM18.26 3.74a23.22 23.22 0 0 1 1.24 7.51 23.22 23.22 0 0 1-1.41 7.992.75.75 0 1 0 1.409.516 24.555 24.555 0 0 0 1.415-6.43 2.992 2.992 0 0 0 .836-2.078c0-.807-.319-1.54-.836-2.078a24.65 24.65 0 0 0-1.415-6.43.75.75 0 1 0-1.409.516c.059.16.116.321.17.483Z" />,
  research: <path d="M0 0ZM10.5 3.75a6.75 6.75 0 1 0 0 13.5 6.75 6.75 0 0 0 0-13.5ZM2.25 10.5a8.25 8.25 0 1 1 14.59 5.28l4.69 4.69a.75.75 0 1 1-1.06 1.06l-4.69-4.69A8.25 8.25 0 0 1 2.25 10.5Z" />,
  develop: <path d="M0 0ZM14.447 3.026a.75.75 0 0 1 .527.921l-4.5 16.5a.75.75 0 0 1-1.448-.394l4.5-16.5a.75.75 0 0 1 .921-.527ZM16.72 6.22a.75.75 0 0 1 1.06 0l5.25 5.25a.75.75 0 0 1 0 1.06l-5.25 5.25a.75.75 0 1 1-1.06-1.06L21.44 12l-4.72-4.72a.75.75 0 0 1 0-1.06Zm-9.44 0a.75.75 0 0 1 0 1.06L2.56 12l4.72 4.72a.75.75 0 0 1-1.06 1.06L.97 12.53a.75.75 0 0 1 0-1.06l5.25-5.25a.75.75 0 0 1 1.06 0Z" />,
  seo: <path d="M0 0ZM15.22 6.268a.75.75 0 0 1 .968-.431l5.942 2.28a.75.75 0 0 1 .431.97l-2.28 5.94a.75.75 0 1 1-1.4-.537l1.63-4.251-1.086.484a11.2 11.2 0 0 0-5.45 5.173.75.75 0 0 1-1.199.19L9 12.312l-6.22 6.22a.75.75 0 0 1-1.06-1.061l6.75-6.75a.75.75 0 0 1 1.06 0l3.606 3.606a12.695 12.695 0 0 1 5.68-4.974l1.086-.483-4.251-1.632a.75.75 0 0 1-.432-.97Z" />,
};
const Chip = ({ i, children }) => <span className={`wd-chip wd-chip-${i}`}><Ico d={ICONS[i]} />{children}</span>;

function Compare({ go }) {
  const [v, setV] = useState(50);
  const touched = useRef(false);
  const box = useRef(null);
  useEffect(() => {
    if (!go || touched.current || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let tl;
    loadGsap().then((g) => {
      if (!g || touched.current) return;
      const o = { p: 50 };
      tl = g.timeline({ delay: 0.3, onUpdate: () => { if (!touched.current) setV(Math.round(o.p * 10) / 10); } })
        .to(o, { p: 26, duration: 0.7, ease: "power2.inOut" })
        .to(o, { p: 72, duration: 0.9, ease: "power2.inOut" })
        .to(o, { p: 50, duration: 0.6, ease: "power2.out" });
    });
    return () => tl && tl.kill();
  }, [go]);
  const set = (e) => { touched.current = true; setV(+e.target.value); };
  return (
    <div className="wd-vis wd-ba" ref={box} style={{ "--p": `${v}%` }}>
      <div className="wd-stage">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="wd-ba-a" src="/work/wd/ba-after.webp?v=1" width="720" height="540" loading="lazy" decoding="async" alt="The new law firm homepage: a short headline, the attorney's photo, two clear actions and the firm's results in one row" />
      <div className="wd-ba-b">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/work/wd/ba-before.webp?v=1" width="720" height="540" loading="lazy" decoding="async" alt="The old homepage: a four-line headline, a small blurred group photo and one weak button" />
      </div>
      <span className="wd-tag wd-tag-b" aria-hidden="true">Before</span>
      <span className="wd-tag wd-tag-a" aria-hidden="true">After</span>
      <div className="wd-line" aria-hidden="true"><i><Ico d={<><path d="m9 7-5 5 5 5" /><path d="m15 7 5 5-5 5" /></>} /></i></div>
      <input type="range" min="0" max="100" step="1" value={Math.round(v)} onChange={set} onPointerDown={() => { touched.current = true; }} aria-label="Compare the old and new law firm homepage" aria-valuetext={`${Math.round(v)}% old homepage`} />
      </div>
      <FollowTag label="Drag to compare" drag />
    </div>
  );
}

// The three things Sam sells most (owner, 28 Nov 2026: "use top 3 things I offer like web UI/UX design, ads design, UX
// audits"; "product design" next to "UI/UX" didn't make sense). Each links to its service page.
const CARDS = [
  { k: "web", t: "Web UI/UX design", p: "Websites and web apps that look finished and are easy to use, from the first flow to the last screen.", cta: "See web design", href: "/services/website-design/" },
  { k: "ads", t: "Ad design", p: "Static and animated ads for Meta, Google, LinkedIn and X that match the page they send people to.", cta: "See ad design", href: "/services/marketing-design/" },
  { k: "audit", t: "UX audits", p: "I find what costs you sign-ups, rank it by impact and redesign the screens that matter most.", cta: "See UX audits", href: "/services/ux-audit/" },
];

export default function WhatIDo() {
  const root = useRef(null);
  const [inView, seen] = useInView(root, { threshold: 0.35 });
  const live = useLive();
  // The ad click as one GSAP timeline (owner, 28 Nov 2026: "do all"): the pointer comes in on a curve that speeds up and
  // settles, presses, the button gives and springs back, a ring opens from it, then the pointer leaves. It replaces three
  // CSS keyframe sets that had to be kept in step by hand, and pauses off screen. Without GSAP the CSS loop runs.
  const [gs, setGs] = useState(false);
  const tl = useRef(null);
  useEffect(() => {
    if (!live) return;
    let dead = false;
    loadGsap().then((g) => {
      const v = root.current && root.current.querySelector(".wd-land");
      if (!g || dead || !v) return;
      const cur = v.querySelector(".wd-cur"), btn = v.querySelector(".wd-ad-cta b"), ring = v.querySelector(".wd-ad-ring");
      setGs(true);
      tl.current = g.timeline({ repeat: -1, repeatDelay: 0.5, paused: true })
        .set(cur, { "--cx": 84, "--cy": 70, "--cs": 1, opacity: 0 })
        .set(ring, { scale: 1, opacity: 0 })
        .to(cur, { opacity: 1, duration: 0.3, ease: "none" })
        .to(cur, { "--cx": 41.2, duration: 1.5, ease: "power3.inOut" }, "<")
        .to(cur, { "--cy": 61, duration: 1.5, ease: "power2.inOut" }, "<")
        .to(cur, { "--cs": 0.86, duration: 0.12, ease: "power2.out" }, "+=0.15")
        .to(btn, { scale: 0.94, duration: 0.12, ease: "power2.out" }, "<")
        .to(cur, { "--cs": 1, duration: 0.45, ease: "back.out(3)" })
        .to(btn, { scale: 1, duration: 0.45, ease: "back.out(3)" }, "<")
        .fromTo(ring, { scale: 1, opacity: 0.9 }, { scaleX: 1.25, scaleY: 1.6, opacity: 0, duration: 0.7, ease: "power2.out" }, "<")
        .to(cur, { opacity: 0, duration: 0.3, ease: "none" }, "+=1.1");
      if (inViewRef.current) tl.current.play();
    });
    return () => { dead = true; if (tl.current) tl.current.kill(); tl.current = null; };
  }, [live]);
  const inViewRef = useRef(false);
  useEffect(() => { inViewRef.current = inView; const t = tl.current; if (t) (inView ? t.play() : t.pause()); }, [inView]);

  return (
    <section className={`wd${seen ? " is-in" : ""}${gs ? " gs" : ""}`} ref={root} aria-labelledby="wd-h" data-bg="#0e0e10" data-live={live ? "" : undefined} data-paused={inView ? undefined : ""}>
      <header className="wd-head">
        {/* The verb chips live in the title and the lede is gone (owner, 29 Nov 2026: "these effects should be in the
            title, this section doesn't need a paragraph"). data-no-reveal: SplitText would cut the chips apart. */}
        <h2 id="wd-h" className="wd-h" data-no-reveal="">I <span className="wd-nw"><Chip i="research">research</Chip>,</span> <span className="wd-nw"><Chip i="design">design</Chip>,</span> <Chip i="develop">develop</Chip> <span className="t2">and <Chip i="seo">SEO</Chip> your site</span></h2>
      </header>
      <ul className="wd-grid">
        {CARDS.map((c) => (
          <li key={c.k} className={`wd-card wd-card-${c.k}`}>
            {c.k === "audit" ? <Compare go={seen && live} /> : null}
            {c.k === "web" ? (
              <a className="wd-vis wd-dash" href={c.href} tabIndex={-1} aria-hidden="true">
                <div className="wd-stage">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img className="wd-base" src="/work/wd/dash.webp?v=1" width="720" height="540" loading="lazy" decoding="async" alt="" />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img className="wd-f wd-f1" src="/work/wd/dash-kpi.webp?v=1" width="255" height="160" loading="lazy" decoding="async" alt="" />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img className="wd-f wd-f2" src="/work/wd/dash-ai.webp?v=1" width="355" height="330" loading="lazy" decoding="async" alt="" />
                </div>
                <FollowTag label={c.cta} />
              </a>
            ) : null}
            {c.k === "ads" ? (
              <a className="wd-vis wd-land" href={c.href} tabIndex={-1} aria-hidden="true">
                <div className="wd-stage">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img className="wd-base" src="/work/wd/land.webp?v=1" width="720" height="540" loading="lazy" decoding="async" alt="" />
                <div className="wd-ad">
                  <div className="wd-ad-top"><i>o</i><span><b>Ocufuse</b><em>Sponsored</em></span></div>
                  <span className="wd-ad-copy">One-minute eye games for your screen breaks.</span>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img className="wd-ad-img" src="/work/wd/ad-img.webp?v=1" width="368" height="280" loading="lazy" decoding="async" alt="" />
                  <div className="wd-ad-cta"><span>ocufuse.com</span><b>Play now<i className="wd-ad-ring" /></b></div>
                </div>
                <svg className="wd-cur" viewBox="0 0 24 24" width="22" height="22"><path d="M5 3.5 19 12l-6.2 1.6L9.6 19.5 5 3.5Z" fill="#111112" stroke="#fff" strokeWidth="1.5" strokeLinejoin="round" /></svg>
                </div>
                <FollowTag label={c.cta} />
              </a>
            ) : null}
            <div className="wd-txt">
              <h3>{c.t}</h3>
              <p>{c.p}</p>
              <a className="hero2-btn hero2-btn-light" href={c.href}>{c.cta}<CallIcon /></a>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
