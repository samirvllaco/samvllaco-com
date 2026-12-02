"use client";
import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { WORK, WORK_TAGS } from "../lib/work";
import { play } from "../lib/delight";
import { useSeen } from "./Seen";
import PhoneApps from "./PhoneApps";
import { PHONE_APPS } from "../lib/phones";
import { INDUSTRIES } from "../lib/industries";
import FollowTag from "./FollowTag";
import CardGo from "./CardGo";
import WorkBadge from "./WorkBadge";
import { loadPlugins, onLive, reduced } from "../lib/motion";

const DARK = ["room-editor", "language-player", "mobile-banking"];
const TABS = [{ id: "all", label: "All" }, ...WORK_TAGS.filter((t) => WORK.some((w) => w.tags.includes(t))).map((t) => ({ id: t, label: t }))];


function Chev() {
  return <svg className="wf-chev" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 9l6 6 6-6" /></svg>;
}

function X() {
  return <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>;
}

function WorkCard({ w, seen, first }) {
  const vid = w.video;
  const vref = useRef(null);
  const [live, setLive] = useState(false);
  function start() {
    const v = vref.current;
    if (!v) return;
    try { v.currentTime = 0; } catch (e) {}
    const p = v.play();
    if (p && p.catch) p.catch(() => {});
    setLive(true);
  }
  function stop() {
    const v = vref.current;
    setLive(false);
    if (v) v.pause();
  }
  return (
    <Link prefetch={false} href={`/work/${w.slug}/`} className="work-card" onMouseEnter={vid ? start : undefined} onMouseLeave={vid ? stop : undefined} onFocus={vid ? start : undefined} onBlur={vid ? stop : undefined}>
      <span className="work-media">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={w.big} srcSet={`${w.small} ${w.smallW}w, ${w.big} ${w.w}w`} sizes="(max-width: 620px) 100vw, (max-width: 960px) 50vw, 500px" width={w.w} height={w.h} alt={w.alt} loading={first ? "eager" : "lazy"} fetchPriority={first ? "high" : undefined} />
        {vid ? (
          <video ref={vref} className={live ? "is-live" : undefined} src={vid} muted loop playsInline preload="none" aria-hidden="true" tabIndex={-1} />
        ) : null}
        {seen ? <span className="work-seen"><svg viewBox="0 0 24 24" width="12" height="12" aria-hidden="true"><path d="M5 12.500l4.500 4.500L19 7.500" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg>Viewed</span> : null}
        <WorkBadge slug={w.slug} />
        <FollowTag />
      </span>
      {/* Card system, work card (owner, 1 Dec 2026: "Panel, like home"): title, one line, the card link. */}
      <span className="work-meta">
        <span className="work-title">{w.title}</span>
        {w.sub ? <span className="work-sub">{w.sub}</span> : null}
        <CardGo>See the case study</CardGo>
      </span>
    </Link>
  );
}

// cap: on the home page show two rows first, with a button for the rest (owner, 26 Nov 2026: about one screen per section).
export default function WorkGrid({ cap = false }) {
  const [tab, setTab] = useState("all");
  const [more, setMore] = useState(false);
  const grid = useRef(null);
  const [device, setDevice] = useState("all");
  const [look, setLook] = useState("all");
  // Filters sit in one panel you can fold away; it starts open so every choice shows at first (owner, 28 Nov 2026:
  // "at first make them all visible but collapsible", after "collapsible with toggle" on 27 Nov).
  // On phones it starts folded (owner, 2 Dec 2026: "this takes too much space on mobile, collapse the filter"): null means
  // "by screen size" in CSS until the page knows the width, so nothing jumps.
  const [open, setOpen] = useState(null);
  useEffect(() => { setOpen((o) => (o === null ? !window.matchMedia("(max-width: 720px)").matches : o)); }, []);
  const refs = useRef({});
  const seenList = useSeen();
  const okTab = (w, t) => t === "all" || w.tags.includes(t);
  const okDev = (w, d) => d === "all" || w.platform === d;
  const okLook = (w, l) => l === "all" || (DARK.includes(w.slug) ? "dark" : "light") === l;
  const items = WORK.filter((w) => okTab(w, tab) && okDev(w, device) && okLook(w, look));
  // How many projects each choice would show, given the other filters (owner, 28 Nov 2026: "show how many items each has").
  const nTab = (t) => WORK.filter((w) => okTab(w, t) && okDev(w, device) && okLook(w, look)).length;
  const nDev = (d) => WORK.filter((w) => okTab(w, tab) && okDev(w, d) && okLook(w, look)).length;
  const nLook = (l) => WORK.filter((w) => okTab(w, tab) && okDev(w, device) && okLook(w, l)).length;
  const Count = ({ n }) => <sup className={`wf-c${n ? "" : " is-0"}`}>{n}<span className="sr-only"> {n === 1 ? "project" : "projects"}</span></sup>;
  // Filters always show every match; the cap only applies to the unfiltered list.
  const capped = cap && !more && tab === "all" && device === "all" && look === "all";

  function showAll() {
    const shown = grid.current ? [...grid.current.querySelectorAll(".work-card")].filter((a) => a.offsetParent !== null).length : 0;
    setMore(true);
    // Move focus to the first card that just appeared, so keyboard users carry on where they were.
    requestAnimationFrame(() => grid.current?.querySelectorAll(".work-card")[shown]?.focus());
  }

  function onKey(e, i) {
    let n = null;
    if (e.key === "ArrowRight") n = (i + 1) % TABS.length;
    if (e.key === "ArrowLeft") n = (i + TABS.length - 1) % TABS.length;
    if (n === null) return;
    e.preventDefault();
    flip();
    setTab(TABS[n].id);
    refs.current[TABS[n].id]?.focus();
  }

  const active = (tab !== "all" ? 1 : 0) + (device !== "all" ? 1 : 0) + (look !== "all" ? 1 : 0);
  const ind = INDUSTRIES.find((x) => x.name === tab);
  // Filtering moves the cards instead of swapping the grid (owner, 28 Nov 2026, GSAP "do all"): GSAP Flip records where
  // every card is, the filter changes, and the cards that stay glide to their new places while the new ones open from
  // a clip (never faded). Flip loads after the first interaction; until then, and for reduced motion, the grid swaps.
  const flipState = useRef(null);
  useEffect(() => onLive(() => { if (!reduced()) loadPlugins("Flip"); }), []);
  const flip = () => { const F = window.Flip; if (F && grid.current && !reduced()) flipState.current = F.getState(grid.current.querySelectorAll(".work-card")); };
  useLayoutEffect(() => {
    const st = flipState.current, F = window.Flip, g = window.gsap;
    flipState.current = null;
    if (!st || !F || !g || !grid.current) return;
    F.from(st, {
      targets: grid.current.querySelectorAll(".work-card"),
      duration: 0.6, ease: "power3.inOut", stagger: 0.02,
      onEnter: (els) => g.fromTo(els, { clipPath: "inset(0 0 100% 0 round 8px)", y: 24 }, { clipPath: "inset(0 0 0% 0 round 8px)", y: 0, duration: 0.6, ease: "power3.out", stagger: 0.04, clearProps: "clipPath,transform" }),
    });
  }, [tab, device, look]);
  const pick = (fn) => { flip(); fn(); play("tab"); };

  return (
    <>
      {TABS.length > 2 && WORK.length > 1 ? (
      <div className="wf">
        <div className="wf-bar">
          <button type="button" className="wf-toggle" aria-expanded={open !== false} aria-controls="wf-panel" onClick={() => setOpen(open === false)}>
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M0 0ZM18.75 12.75h1.5a.75.75 0 0 0 0-1.5h-1.5a.75.75 0 0 0 0 1.5ZM12 6a.75.75 0 0 1 .75-.75h7.5a.75.75 0 0 1 0 1.5h-7.5A.75.75 0 0 1 12 6ZM12 18a.75.75 0 0 1 .75-.75h7.5a.75.75 0 0 1 0 1.5h-7.5A.75.75 0 0 1 12 18ZM3.75 6.75h1.5a.75.75 0 1 0 0-1.5h-1.5a.75.75 0 0 0 0 1.5ZM5.25 18.75h-1.5a.75.75 0 0 1 0-1.5h1.5a.75.75 0 0 1 0 1.5ZM3 12a.75.75 0 0 1 .75-.75h7.5a.75.75 0 0 1 0 1.5h-7.5A.75.75 0 0 1 3 12ZM9 3.75a2.25 2.25 0 1 0 0 4.5 2.25 2.25 0 0 0 0-4.5ZM12.75 12a2.25 2.25 0 1 1 4.5 0 2.25 2.25 0 0 1-4.5 0ZM9 15.75a2.25 2.25 0 1 0 0 4.5 2.25 2.25 0 0 0 0-4.5Z" /></svg>
            Filters{active ? <span className="wf-n">{active}<span className="sr-only"> on</span></span> : null}<Chev />
          </button>
          <div className="wf-state" aria-live="polite">
            <span className="af-count">{items.length} {items.length === 1 ? "project" : "projects"}</span>
            {tab !== "all" ? <button type="button" className="wf-chip" onClick={() => pick(() => setTab("all"))} aria-label={`Remove filter ${tab}`}>{tab}<X /></button> : null}
            {device !== "all" ? <button type="button" className="wf-chip" onClick={() => pick(() => setDevice("all"))} aria-label={`Remove filter ${device}`}>{device === "mobile" ? "Mobile" : "Desktop"}<X /></button> : null}
            {look !== "all" ? <button type="button" className="wf-chip" onClick={() => pick(() => setLook("all"))} aria-label={`Remove filter ${look} designs`}>{look === "dark" ? "Dark designs" : "Light designs"}<X /></button> : null}
            {active > 1 ? <button type="button" className="af-clear" onClick={() => pick(() => { setTab("all"); setDevice("all"); setLook("all"); })}>Clear all</button> : null}
          </div>
        </div>
        <div id="wf-panel" className={`wf-panel${open ? " is-open" : open === null ? " is-auto" : ""}`} inert={open === false}>
          <div className="wf-clip">
            <div className="wf-box">
              <div className="wf-group">
                <p className="wf-k" id="wf-k-type">Industry and type</p>
                <div className="tags" role="tablist" aria-labelledby="wf-k-type">
                  {TABS.map((t, i) => (
                    <button
                      key={t.id}
                      ref={(el) => { refs.current[t.id] = el; }}
                      id={`work-tab-${i}`}
                      role="tab"
                      type="button"
                      aria-selected={tab === t.id}
                      aria-controls="work-panel"
                      tabIndex={tab === t.id ? 0 : -1}
                      onClick={() => pick(() => setTab(tab === t.id ? "all" : t.id))}
                      onKeyDown={(e) => onKey(e, i)}
                    >
                      {t.label}<Count n={nTab(t.id)} />
                    </button>
                  ))}
                </div>
              </div>
              <div className="wf-group">
                <p className="wf-k" id="wf-k-dev">Device</p>
                <div className="device-switch" role="group" aria-labelledby="wf-k-dev">
                  <button type="button" aria-pressed={device === "desktop"} onClick={() => pick(() => setDevice(device === "desktop" ? "all" : "desktop"))}>
                    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M0 0ZM2.25 5.25a3 3 0 0 1 3-3h13.5a3 3 0 0 1 3 3V15a3 3 0 0 1-3 3h-3v.257c0 .597.237 1.17.659 1.591l.621.622a.75.75 0 0 1-.53 1.28h-9a.75.75 0 0 1-.53-1.28l.621-.622a2.25 2.25 0 0 0 .659-1.59V18h-3a3 3 0 0 1-3-3V5.25Zm1.5 0v7.5a1.5 1.5 0 0 0 1.5 1.5h13.5a1.5 1.5 0 0 0 1.5-1.5v-7.5a1.5 1.5 0 0 0-1.5-1.5H5.25a1.5 1.5 0 0 0-1.5 1.5Z" /></svg><span className="sw-l">Desktop</span><Count n={nDev("desktop")} />
                  </button>
                  <button type="button" aria-pressed={device === "mobile"} onClick={() => pick(() => setDevice(device === "mobile" ? "all" : "mobile"))}>
                    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M0 0ZM10.5 18.75a.75.75 0 0 0 0 1.5h3a.75.75 0 0 0 0-1.5h-3ZM8.625.75A3.375 3.375 0 0 0 5.25 4.125v15.75a3.375 3.375 0 0 0 3.375 3.375h6.75a3.375 3.375 0 0 0 3.375-3.375V4.125A3.375 3.375 0 0 0 15.375.75h-6.75ZM7.5 4.125C7.5 3.504 8.004 3 8.625 3H9.75v.375c0 .621.504 1.125 1.125 1.125h2.25c.621 0 1.125-.504 1.125-1.125V3h1.125c.621 0 1.125.504 1.125 1.125v15.75c0 .621-.504 1.125-1.125 1.125h-6.75A1.125 1.125 0 0 1 7.5 19.875V4.125Z" /></svg><span className="sw-l">Mobile</span><Count n={nDev("mobile")} />
                  </button>
                </div>
              </div>
              <div className="wf-group">
                <p className="wf-k" id="wf-k-look">Look</p>
                <div className="device-switch" role="group" aria-labelledby="wf-k-look">
                  <button type="button" aria-pressed={look === "light"} onClick={() => pick(() => setLook(look === "light" ? "all" : "light"))}>
                    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M0 0ZM12 2.25a.75.75 0 0 1 .75.75v2.25a.75.75 0 0 1-1.5 0V3a.75.75 0 0 1 .75-.75ZM7.5 12a4.5 4.5 0 1 1 9 0 4.5 4.5 0 0 1-9 0ZM18.894 6.166a.75.75 0 0 0-1.06-1.06l-1.591 1.59a.75.75 0 1 0 1.06 1.061l1.591-1.59ZM21.75 12a.75.75 0 0 1-.75.75h-2.25a.75.75 0 0 1 0-1.5H21a.75.75 0 0 1 .75.75ZM17.834 18.894a.75.75 0 0 0 1.06-1.06l-1.59-1.591a.75.75 0 1 0-1.061 1.06l1.59 1.591ZM12 18a.75.75 0 0 1 .75.75V21a.75.75 0 0 1-1.5 0v-2.25A.75.75 0 0 1 12 18ZM7.758 17.303a.75.75 0 0 0-1.061-1.06l-1.591 1.59a.75.75 0 0 0 1.06 1.061l1.591-1.59ZM6 12a.75.75 0 0 1-.75.75H3a.75.75 0 0 1 0-1.5h2.25A.75.75 0 0 1 6 12ZM6.697 7.757a.75.75 0 0 0 1.06-1.06l-1.59-1.591a.75.75 0 0 0-1.061 1.06l1.59 1.591Z" /></svg><span className="sw-l">Light<span className="sr-only"> designs</span></span><Count n={nLook("light")} />
                  </button>
                  <button type="button" aria-pressed={look === "dark"} onClick={() => pick(() => setLook(look === "dark" ? "all" : "dark"))}>
                    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M0 0ZM9.528 1.718a.75.75 0 0 1 .162.819A8.97 8.97 0 0 0 9 6a9 9 0 0 0 9 9 8.97 8.97 0 0 0 3.463-.69.75.75 0 0 1 .981.98 10.503 10.503 0 0 1-9.694 6.46c-5.799 0-10.5-4.7-10.5-10.5 0-4.368 2.667-8.112 6.46-9.694a.75.75 0 0 1 .818.162Z" /></svg><span className="sw-l">Dark<span className="sr-only"> designs</span></span><Count n={nLook("dark")} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      ) : null}
      <div id="work-panel" role="tabpanel" aria-labelledby={`work-tab-${TABS.findIndex((t) => t.id === tab)}`} className="work-panel" key={device === "mobile" && items.length && items.every((w) => PHONE_APPS[w.slug]) ? "phones" : device === "desktop" && items.length ? "desks" : "grid"}>
        {items.length === 0 ? (
          <p className="work-empty">More projects are coming soon.</p>
        ) : device === "mobile" && items.every((w) => PHONE_APPS[w.slug]) ? (
          <PhoneApps items={items} />
        ) : device === "desktop" ? (
          <PhoneApps items={items} desk />
        ) : (
          <div ref={grid} className={`work-grid${items.length === 1 ? " is-single" : ""}${capped ? " is-capped" : ""}`}>
            {items.map((w, i) => (
              <WorkCard key={w.slug} w={w} first={i < 2} seen={seenList.includes(w.slug)} />
            ))}
          </div>
        )}
        {ind && items.length ? (
          <p className="wf-more"><Link prefetch={false} href={`/for/${ind.id}/`}>How I design {ind.tail}<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg></Link></p>
        ) : null}
        {capped ? (
          <p className="work-more"><button type="button" className="hero2-btn hero2-btn-light" onClick={showAll}>Show all projects</button></p>
        ) : null}
      </div>
    </>
  );
}
