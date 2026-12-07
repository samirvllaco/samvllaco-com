"use client";
import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { HOVER_SLIDES } from "../lib/hoverSlides";
import { WORK, WORK_TAGS, WORK_SAMPLES } from "../lib/work";
import { play } from "../lib/delight";
import { useSeen } from "./Seen";
import PhoneApps from "./PhoneApps";
import { PHONE_APPS } from "../lib/phones";
import { INDUSTRIES } from "../lib/industries";
import FollowTag from "./FollowTag";
import CardGo from "./CardGo";
import WorkBadge from "./WorkBadge";
import { loadPlugins, onLive, reduced, revealHorizontal } from "../lib/motion";
import { BRANDS } from "../lib/brands";

const DARK = ["room-editor", "language-player", "mobile-banking"];
const TABS = [{ id: "all", label: "All" }, ...WORK_TAGS.filter((t) => WORK.some((w) => w.tags.includes(t))).map((t) => ({ id: t, label: t }))];


function WorkCard({ w, seen, first }) {
  // One thumbnail style for every card: the first slide of its case study (Loom feedback, 4 Dec 2026: "use the first
  // slide of each ... we have to pick one"); with a mouse, hovering plays the next slides (1.4s each, cross-fade) and
  // leaving goes back to the first. Slides load on the first hover only.
  const slides = HOVER_SLIDES[w.slug] || [];
  const [on, setOn] = useState(false);
  const [cur, setCur] = useState(-1);
  const tick = useRef(0);
  useEffect(() => () => { clearTimeout(tick.current); clearInterval(tick.current); }, []);
  const fine = () => typeof window !== "undefined" && window.matchMedia("(hover: hover) and (pointer: fine)").matches && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function hoverOn() {
    if (!slides.length || !fine()) return;
    setOn(true); clearInterval(tick.current);
    const step = () => setCur((c) => (c + 1 >= slides.length ? -1 : c + 1));
    tick.current = setTimeout(() => { step(); tick.current = setInterval(step, 1400); }, 500);
  }
  function hoverOff() { clearTimeout(tick.current); clearInterval(tick.current); setCur(-1); }
  return (
    <Link prefetch={false} href={`/work/${w.slug}/`} className="work-card" onMouseEnter={hoverOn} onMouseLeave={hoverOff}>
      <span className="work-media">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={w.big} srcSet={`${w.small} ${w.smallW}w, ${w.big} ${w.w}w`} sizes="(max-width: 620px) 100vw, (max-width: 1100px) 50vw, 420px" width={w.w} height={w.h} alt={w.alt} loading={first ? "eager" : "lazy"} fetchPriority={first ? "high" : undefined} />
        {slides.length ? <span className="work-slides" aria-hidden="true">{slides.map((src, k) => <img key={src} src={on ? src : undefined} data-src={src} width="800" height="600" alt="" decoding="async" className={k === cur ? "is-on" : undefined} />)}</span> : null}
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

function FeatCard({ w, feat }) {
  const b = BRANDS[w.slug];
  return (
    <Link prefetch={false} href={`/work/${w.slug}/`} className="wk-feat">
      <span className="wk-feat-im">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {feat.img ? (
          <img src={w.big} srcSet={`${w.small} ${w.smallW}w, ${w.big} ${w.w}w`} sizes="(max-width: 900px) 100vw, 720px" width={w.w} height={w.h} alt={w.alt} loading="eager" fetchPriority="high" />
        ) : (
          <img src={`/work/${w.slug}-device.webp?v=1`} srcSet={`/work/${w.slug}-device-1080.webp?v=1 1080w, /work/${w.slug}-device.webp?v=1 1600w`} sizes="(max-width: 900px) 100vw, 720px" width="1600" height="1200" alt={w.alt} loading="eager" fetchPriority="high" />
        )}
        <FollowTag />
      </span>
      <span className="wk-feat-tx">
        <span className="wk-feat-k">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {b && b.logo ? <img src={b.logo} width="24" height="24" alt="" /> : null}
          <b>Featured</b>{b ? <><span aria-hidden="true">·</span>{b.name}</> : null}<span aria-hidden="true">·</span>{w.title}
        </span>
        <span className="wk-feat-t">{feat.head}</span>
        <span className="wk-feat-s">{w.sub}</span>
        <span className="wk-feat-gl">
          {feat.glance.map((g) => <span key={g.label}><span>{g.label}</span><span>{g.text}</span></span>)}
        </span>
        <span className="hero2-btn hero2-btn-primary wk-feat-go">See the case study<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg></span>
      </span>
    </Link>
  );
}

// cap: on the home page show two rows first, with a button for the rest (owner, 26 Nov 2026: about one screen per section).
export default function WorkGrid({ cap = false, feat = null }) {
  const [tab, setTab] = useState("all");
  const [more, setMore] = useState(false);
  const grid = useRef(null);
  const [device, setDevice] = useState("all");
  const [look, setLook] = useState("all");
  const [filtersLoaded, setFiltersLoaded] = useState(false);
  useEffect(() => {
    if (cap) return;
    const params = new URLSearchParams(window.location.search);
    const category = params.get("category");
    const savedDevice = params.get("device");
    const savedLook = params.get("look");
    if (TABS.some((item) => item.id === category)) setTab(category);
    if (savedDevice === "desktop" || savedDevice === "mobile") setDevice(savedDevice);
    if (savedLook === "light" || savedLook === "dark") setLook(savedLook);
    setFiltersLoaded(true);
  }, [cap]);
  useEffect(() => {
    if (!filtersLoaded || cap) return;
    const url = new URL(window.location.href);
    for (const [key, value] of [["category", tab], ["device", device], ["look", look]]) {
      if (value === "all") url.searchParams.delete(key);
      else url.searchParams.set(key, value);
    }
    if (url.href !== window.location.href) window.history.replaceState(window.history.state, "", url);
  }, [cap, filtersLoaded, tab, device, look]);
  // One filter bar instead of the panel (owner, 4 Dec 2026: "do the after version"; replaces the open panel of 28 Nov and
  // its folded phone version of 2 Dec): the same stuck bar as Insights and Resources, counts in a small tile.
  const refs = useRef({});
  const chipRail = useRef(null);
  const [edges, setEdges] = useState({ left: false, right: false });
  useEffect(() => {
    const el = chipRail.current;
    if (!el) return;
    const sync = () => {
      const left = el.scrollLeft > 2;
      const right = el.scrollLeft + el.clientWidth < el.scrollWidth - 2;
      setEdges(old => old.left === left && old.right === right ? old : { left, right });
    };
    sync();
    el.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(sync) : null;
    ro?.observe(el);
    Array.from(el.children).forEach(child => ro?.observe(child));
    document.fonts?.ready.then(sync);
    return () => { el.removeEventListener("scroll", sync); window.removeEventListener("resize", sync); ro?.disconnect(); };
  }, []);
  const moveChips = direction => {
    const el = chipRail.current;
    if (el) el.scrollBy({ left: direction * Math.max(88, el.clientWidth * .75), behavior: reduced() ? "instant" : "smooth" });
  };
  const revealChip = (el, smooth = true) => revealHorizontal(chipRail.current, el, smooth);
  const seenList = useSeen();
  const okTab = (w, t) => t === "all" || w.tags.includes(t);
  const okDev = (w, d) => d === "all" || w.platform === d;
  const okLook = (w, l) => l === "all" || (DARK.includes(w.slug) ? "dark" : "light") === l;
  // The featured UX audit stays outside the regular grid, but participates in matching filters and their counts.
  const featW = feat ? [...WORK, ...WORK_SAMPLES].find((w) => w.slug === feat.slug) : null;
  const matches = (w, t, d, l) => okTab(w, t) && okDev(w, d) && okLook(w, l);
  const items = WORK.filter((w) => matches(w, tab, device, look));
  const showFeat = !!featW && matches(featW, tab, device, look);
  const resultCount = items.length + Number(showFeat);
  // Counts describe every result shown for the selected category, device and look.
  const nTab = (t) => WORK.filter((w) => matches(w, t, device, look)).length + Number(!!featW && matches(featW, t, device, look));
  const nDev = (d) => WORK.filter((w) => matches(w, tab, d, look)).length + Number(!!featW && matches(featW, tab, d, look));
  const nLook = (l) => WORK.filter((w) => matches(w, tab, device, l)).length + Number(!!featW && matches(featW, tab, device, l));
  const Count = ({ n }) => <span className={n ? undefined : "is-0"}>{n}<span className="sr-only"> {n === 1 ? "project" : "projects"}</span></span>;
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
    if (e.key === "Home") n = 0;
    if (e.key === "End") n = TABS.length - 1;
    if (n === null) return;
    e.preventDefault();
    flip();
    setTab(TABS[n].id);
    refs.current[TABS[n].id]?.focus({ preventScroll: true });
    revealChip(refs.current[TABS[n].id]);
  }

  // The featured project can be a link-only sample (owner, 4 Dec 2026: "feature it on /work as main big one", the Library
  // UX audit); it stays off the grid, the sitemap and Ask AI, and its page stays noindex.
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
  const resetFilters = () => {
    pick(() => { setTab("all"); setDevice("all"); setLook("all"); });
    requestAnimationFrame(() => {
      refs.current.all?.focus({ preventScroll: true });
      revealChip(refs.current.all);
    });
  };

  return (
    <>
      {TABS.length > 2 && WORK.length > 1 ? (
      <div className="ig2-bar wf2">
        <div className="wf2-rail" data-overflow={edges.left || edges.right ? "yes" : "no"}>
          <button className="sd-btn wf2-arrow" type="button" aria-label="Scroll categories left" aria-controls="work-categories" disabled={!edges.left} onClick={() => moveChips(-1)}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m15 6-6 6 6 6"/></svg></button>
        <div ref={chipRail} id="work-categories" className="dir-chips ig2-chips" role="tablist" aria-label="Industry and type" data-drag="" data-reveal-own="">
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
              onClick={(e) => { const next = tab === t.id ? "all" : t.id; pick(() => setTab(next)); requestAnimationFrame(() => revealChip(refs.current[next])); }}
              onFocus={e => { if (e.currentTarget.matches(":focus-visible")) revealChip(e.currentTarget, false); }}
              onKeyDown={(e) => onKey(e, i)}
            >
              {t.label} <Count n={nTab(t.id)} />
            </button>
          ))}
        </div>
          <button className="sd-btn wf2-arrow" type="button" aria-label="Scroll categories right" aria-controls="work-categories" disabled={!edges.right} onClick={() => moveChips(1)}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg></button>
        </div>
        <div className="wf2-sw">
          <div className="wf2-seg" role="group" aria-label="Device">
            <button type="button" aria-pressed={device === "desktop"} onClick={() => pick(() => setDevice(device === "desktop" ? "all" : "desktop"))}>
              <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M0 0ZM2.25 5.25a3 3 0 0 1 3-3h13.5a3 3 0 0 1 3 3V15a3 3 0 0 1-3 3h-3v.257c0 .597.237 1.17.659 1.591l.621.622a.75.75 0 0 1-.53 1.28h-9a.75.75 0 0 1-.53-1.28l.621-.622a2.25 2.25 0 0 0 .659-1.59V18h-3a3 3 0 0 1-3-3V5.25Z" /></svg><span className="sr-only">Desktop</span><Count n={nDev("desktop")} />
            </button>
            <button type="button" aria-pressed={device === "mobile"} onClick={() => pick(() => setDevice(device === "mobile" ? "all" : "mobile"))}>
              <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M0 0ZM10.5 18.75a.75.75 0 0 0 0 1.5h3a.75.75 0 0 0 0-1.5h-3ZM8.625.75A3.375 3.375 0 0 0 5.25 4.125v15.75a3.375 3.375 0 0 0 3.375 3.375h6.75a3.375 3.375 0 0 0 3.375-3.375V4.125A3.375 3.375 0 0 0 15.375.75h-6.75ZM7.5 4.125C7.5 3.504 8.004 3 8.625 3H9.75v.375c0 .621.504 1.125 1.125 1.125h2.25c.621 0 1.125-.504 1.125-1.125V3h1.125c.621 0 1.125.504 1.125 1.125v15.75c0 .621-.504 1.125-1.125 1.125h-6.75A1.125 1.125 0 0 1 7.5 19.875V4.125Z" /></svg><span className="sr-only">Mobile</span><Count n={nDev("mobile")} />
            </button>
          </div>
          <div className="wf2-seg" role="group" aria-label="Look">
            <button type="button" aria-pressed={look === "light"} onClick={() => pick(() => setLook(look === "light" ? "all" : "light"))}>Light<span className="sr-only"> designs</span> <Count n={nLook("light")} /></button>
            <button type="button" aria-pressed={look === "dark"} onClick={() => pick(() => setLook(look === "dark" ? "all" : "dark"))}>Dark<span className="sr-only"> designs</span> <Count n={nLook("dark")} /></button>
          </div>
        </div>
        <p className="sr-only" aria-live="polite">{resultCount} {resultCount === 1 ? "project" : "projects"}</p>
      </div>
      ) : null}
      <div id="work-panel" role="tabpanel" aria-labelledby={`work-tab-${TABS.findIndex((t) => t.id === tab)}`} className="work-panel" key={device === "mobile" && items.length && items.every((w) => PHONE_APPS[w.slug]) ? "phones" : device === "desktop" && items.length ? "desks" : "grid"}>
        {showFeat ? <FeatCard w={featW} feat={feat} /> : null}
        {items.length === 0 && !showFeat ? (
          <div className="work-empty">
            <p>No projects match these filters.</p>
            {device !== "all" || look !== "all" ? (
              <button type="button" className="hero2-btn hero2-btn-light" onClick={() => {
                pick(() => { setDevice("all"); setLook("all"); });
                requestAnimationFrame(() => refs.current[tab]?.focus({ preventScroll: true }));
              }}>Keep category, clear device and look</button>
            ) : null}
            <button type="button" className="hero2-btn hero2-btn-light" onClick={resetFilters}>Clear filters</button>
          </div>
        ) : items.length === 0 ? null : device === "mobile" && items.every((w) => PHONE_APPS[w.slug]) ? (
          <PhoneApps items={items} />
        ) : device === "desktop" ? (
          <PhoneApps items={items} desk />
        ) : (
          <>
            <div ref={grid} className={`work-grid${items.length === 1 ? " is-single" : ""}${capped ? " is-capped" : ""}`}>
              {(showFeat ? items.filter((w) => w !== featW) : items).map((w, i) => (
                <WorkCard key={w.slug} w={w} first={i < 3} seen={seenList.includes(w.slug)} />
              ))}
            </div>
          </>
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
