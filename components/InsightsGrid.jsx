"use client";
import { centerChip } from "../lib/motion";
import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchLog } from "../lib/searchLog";
import FollowTag from "./FollowTag";
import Verified from "./Verified";
import EndSubscribe from "./EndSubscribe";
import { GIFTS } from "../lib/gifts";
import PageHead from "./PageHead";
import { ARTICLES, articleLink } from "../lib/site";

// Insights hub (owner, 30 Nov 2026: "insights can have search, number of articles, creative layout, tags, categories,
// best performing blog practices"): a featured row (the newest story large, the next two stacked beside it), then a
// search field and one chip per category with its count, then every story in a three-column grid. Cards use the same
// cursor-following "Read the story" tag as the work cards.
// Collections first, then topics (senior designer's Loom, 30 Nov 2026: "don't show all stories immediately: most
// popular, for you, design, Figma, top 10"). No view counts are tracked, so there is no "most viewed": "Start here" is
// Sam's own pick of the stories most readers need first, "Top lists" are the numbered ones, "Newest" is by date.
const START = ["how-to-hire-a-product-designer", "ux-audit-checklist", "ai-slop-ui-examples", "ui-design-mistakes", "saas-dashboard-design-guide", "product-designer-cost", "how-to-fix-ai-built-app-design", "ai-product-ux-design-guide", "freelance-designer-vs-agency", "designer-vs-vibe-coding"];
const COLS = [
  ["start", "Start here", (a) => START.includes(a.slug), (l) => [...l].sort((x, y) => START.indexOf(x.slug) - START.indexOf(y.slug))],
  ["lists", "Top lists", (a) => /^\d/.test(a.title) || /\b\d+ (checks|rules|signs|fixes|patterns|mistakes|ways|best)\b/i.test(a.title)],
  ["new", "Newest", () => true],
];
const CATS = (() => {
  const m = new Map();
  for (const a of ARTICLES) m.set(a.category, (m.get(a.category) || 0) + 1);
  return [...m.entries()].sort((a, b) => b[1] - a[1]);
})();

// Date and reading time with icons on every card and row (owner, 3 Dec 2026 Loom: "add dates ... a read time ... to
// improve SEO"; "publish date and minute read icons"). Meta comes from the server page (lib/articles.js).
const CAL = "M0 0ZM6.75 2.25A.75.75 0 0 1 7.5 3v1.5h9V3A.75.75 0 0 1 18 3v1.5h.75a3 3 0 0 1 3 3v11.25a3 3 0 0 1-3 3H5.25a3 3 0 0 1-3-3V7.5a3 3 0 0 1 3-3H6V3a.75.75 0 0 1 .75-.75Zm13.5 9a1.5 1.5 0 0 0-1.5-1.5H5.25a1.5 1.5 0 0 0-1.5 1.5v7.5a1.5 1.5 0 0 0 1.5 1.5h13.5a1.5 1.5 0 0 0 1.5-1.5v-7.5Z";
const CLK = "M0 0ZM12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25ZM12.75 6a.75.75 0 0 0-1.5 0v6c0 .414.336.75.75.75h4.5a.75.75 0 0 0 0-1.5h-3.75V6Z";
const day = (d) => new Date(`${d}T00:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
function Meta({ m, short = false }) {
  if (!m) return null;
  if (short) return <span className="ig2-meta"><span><svg viewBox="0 0 24 24" width="12" height="12" aria-hidden="true"><path d={CAL} /></svg><time dateTime={m.d}>{day(m.d)}</time> · {m.m} min</span></span>;
  return (
    <span className="ig2-meta">
      {m.d ? <span><svg viewBox="0 0 24 24" width="12" height="12" aria-hidden="true"><path d={CAL} /></svg><time dateTime={m.d}>{day(m.d)}</time></span> : null}
      {m.m ? <span><svg viewBox="0 0 24 24" width="12" height="12" aria-hidden="true"><path d={CLK} /></svg>{m.m} min read</span> : null}
    </span>
  );
}

// cat={false} in a topic row: the row head already names the topic (owner, 4 Dec 2026: it showed three times). The big
// card carries Sam's face and name over its date (owner, same day: "add my picture on big thumbnails").
function Card({ a, big = false, eager = false, meta, cat = true }) {
  const l = articleLink(a);
  return (
    <a className={`blog-card ig-card${big ? " is-big" : ""}`} href={l.href} {...(l.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
      <span className="blog-media">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={a.cover} width="1400" height="788" alt={a.coverAlt} loading={eager ? "eager" : "lazy"} fetchPriority={big ? "high" : undefined} decoding="async" />
        <FollowTag label={l.label} />
      </span>
      {cat ? <span className="blog-meta"><span>{a.category}</span></span> : null}
      <span className="blog-title">{a.short}</span>
      {big && a.summary ? <span className="ig-sum">{a.summary}</span> : null}
      {big ? (
        <span className="ig-by">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/sam-face-144.webp?v=1" width="32" height="32" alt="" decoding="async" />
          <span><b>Sam Vllaco<Verified size={16} /></b><Meta m={meta} /></span>
        </span>
      ) : <Meta m={meta} />}
      {l.external ? <span className="sr-only"> (opens in a new tab)</span> : null}
    </a>
  );
}

// Dense, searchable hub (owner, 2 Dec 2026: "layout on blog can look a bit like this ... more dense, searchable, and
// search follows on scroll", a news portal front page as the reference, not a copy). A bar with the search and one
// chip per topic stays under the header while you scroll. Without a search or topic: a top block of four columns
// (Start here as a numbered list, the newest story large, the next two stacked, Top lists as plain lines), then one
// column per topic with three compact rows each. A story shows once in view. A search or a topic chip swaps all of it
// for one result grid.
const keyOf = (a) => a.slug || a.url;
function Row({ a, cat = true, meta }) {
  const l = articleLink(a);
  return (
    <a className="ig2-row" href={l.href} {...(l.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={a.cover} width="1400" height="788" alt="" loading="lazy" decoding="async" />
      <span>{cat ? <em>{a.category}</em> : null}<b>{a.short}</b><Meta m={meta} short /></span>
    </a>
  );
}
function Line({ a, n }) {
  const l = articleLink(a);
  return (
    <a className="ig2-line" href={l.href} {...(l.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
      {n ? <i aria-hidden="true">{String(n).padStart(2, "0")}</i> : null}
      <span>{n ? null : <em>{a.category}</em>}<b>{a.short}</b></span>
    </a>
  );
}
function Head({ id, title, count, open, onToggle, ctl }) {
  return (
    <div className="ig2-h">
      <h3 id={id}>{title}{count ? <span className="t2"> {count}</span> : null}</h3>
      {onToggle ? (
        <button type="button" className="ig2-all" aria-expanded={open} aria-controls={ctl} onClick={onToggle}>
          <span className="at-sw"><span aria-hidden={open}>Show all {count}</span><span aria-hidden={!open}>Show less</span></span>
          <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </button>
      ) : null}
    </div>
  );
}

// Search suggestions (same Loom: "the search can have suggestions, animation ... try this, try that"): while the field is
// empty a hint under the words rolls through a few real topics; focusing it shows them as chips to tap.
const TRY = ["dashboards", "Lovable", "pricing", "accessibility", "checklist", "hiring", "AI UX"];

export default function InsightsGrid({ head, meta = {} }) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("");
  const [tryN, setTryN] = useState(0);
  const [rolled, setRolled] = useState(false);
  const tryP = rolled ? (tryN + TRY.length - 1) % TRY.length : tryN;
  const [focus, setFocus] = useState(false);
  const [open, setOpen] = useState({});
  const bar = useRef(null);
  // A tag link (/writing/?q=Lovable) opens Insights already searched.
  useEffect(() => { try { const v = new URLSearchParams(location.search).get("q"); if (v) setQ(v); } catch {} }, []);
  useEffect(() => {
    if (q || focus || matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const id = setInterval(() => { setRolled(true); setTryN((n) => (n + 1) % TRY.length); }, 4000);
    return () => clearInterval(id);
  }, [q, focus]);
  // The topic heads stick right under the bar, so the bar's height is kept as a variable.
  useEffect(() => {
    const b = bar.current; if (!b) return undefined;
    const set = () => b.parentElement.style.setProperty("--ig2-bar-h", `${b.offsetHeight}px`);
    set(); const ro = new ResizeObserver(set); ro.observe(b); return () => ro.disconnect();
  }, []);
  // A topic head is painted only while it is stuck under the bar (owner, 4 Dec 2026: "at default this should not be
  // highlighted"); at rest it sits on the page like any section label.
  useEffect(() => {
    let raf = 0;
    const run = () => { raf = 0; document.querySelectorAll(".ig2-tsec > .ig2-h").forEach((h) => { const top = parseFloat(getComputedStyle(h).top) || 0; const r = h.getBoundingClientRect(), sec = h.parentElement.getBoundingClientRect(); h.classList.toggle("is-stuck", r.top <= top + 1 && sec.top < top - 1); }); };
    const on = () => { if (!raf) raf = requestAnimationFrame(run); };
    run(); addEventListener("scroll", on, { passive: true }); addEventListener("resize", on);
    return () => { removeEventListener("scroll", on); removeEventListener("resize", on); cancelAnimationFrame(raf); };
  }, []);
  useSearchLog(q, "insights");
  // "Most read" replaces Start here once at least three stories have been read in the last 30 days (real counts).
  const [top, setTop] = useState([]);
  useEffect(() => {
    fetch("/api/ask/popular").then((r) => (r.ok ? r.json() : null)).then((j) => { const l = ((j && j.list) || []).map((x) => x.slug).filter((s) => ARTICLES.some((a) => a.slug === s)); if (l.length >= 3) setTop(l); }).catch(() => {});
  }, []);
  const s = q.trim().toLowerCase();
  const found = useMemo(() => ARTICLES.filter((a) => (!cat || a.category === cat) && (!s || `${a.title} ${a.short} ${a.summary || ""} ${a.category} ${((meta[a.slug] || {}).t || []).join(" ")}`.toLowerCase().includes(s))), [s, cat, meta]);

  // The top block, then the topic columns; each story once.
  const seen = new Set();
  const take = (list, n) => { const r = list.filter((a) => !seen.has(keyOf(a))).slice(0, n); r.forEach((a) => seen.add(keyOf(a))); return r; };
  // One newest story large, then four under it two by two (same Loom: "one and then four, two, two ... three is not
  // very symmetrical"); the two side lists hold the same number of lines so their feet line up ("equal in height").
  const [first, ...four] = take(ARTICLES, 5);
  const leadIds = top.length ? top : START;
  const lead = take(leadIds.map((id) => ARTICLES.find((a) => a.slug === id)).filter(Boolean), 8);
  // Top lists keeps four; the newsletter takes the space of the other four (owner, 4 Dec 2026).
  const lists = take(ARTICLES.filter(COLS[1][2]), 4);
  // Every topic as a full-width row (same Loom: "horizontal full width ... expand or collapse"): stories not shown above
  // come first; the first row shows, Show all opens the rest in place.
  const fresh = (l) => [...l.filter((a) => !seen.has(keyOf(a))), ...l.filter((a) => seen.has(keyOf(a)))];
  const small = CATS.filter(([, n]) => n < 3);
  const topics = [
    ...CATS.filter(([, n]) => n >= 3).map(([c, n]) => [c, n, fresh(ARTICLES.filter((a) => a.category === c))]),
    ...(small.length ? [["More topics", small.reduce((t, [, n]) => t + n, 0), fresh(ARTICLES.filter((a) => small.some(([c]) => c === a.category)))]] : []),
  ];
  const slug = (c) => `ig2-${c.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
  const busy = s || cat;
  return (
    <>
      <PageHead {...head} />
      <section className="ig2" aria-labelledby="ig2-h">
      <h2 id="ig2-h" className="sr-only">Browse stories</h2>
      <div className="ig2-bar" id="ig2-bar" ref={bar}>
        <div className="ig2-find">
          <label className="dir-search ig-search">
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="10.5" cy="10.5" r="6.75" /><path d="M15.5 15.5 21 21" /></svg>
            <span className="sr-only">Search {ARTICLES.length} stories</span>
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} onFocus={() => setFocus(true)} onBlur={() => setTimeout(() => setFocus(false), 150)} placeholder="" aria-describedby="ig2-try" />
            {q ? null : <span className="ig2-ph" id="ig2-try" aria-hidden="true">Search {ARTICLES.length} stories, try <span className="ig2-ph-w">{tryN !== tryP ? <em key={`o${tryP}`} className="is-out">{TRY[tryP]}</em> : null}<em key={tryN}>{TRY[tryN]}</em></span></span>}
          </label>
          {focus && !q ? (
            <div className="ig2-sug" role="group" aria-label="Try a search">
              {TRY.map((t) => <button key={t} type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => setQ(t)}>{t}</button>)}
            </div>
          ) : null}
        </div>
        <div className="dir-chips ig2-chips" role="group" aria-label="Topics" data-drag="" onClick={centerChip}>
          <button type="button" aria-pressed={!cat} onClick={() => setCat("")}>All <span>{ARTICLES.length}</span></button>
          {CATS.map(([c, n]) => <button key={c} type="button" aria-pressed={cat === c} onClick={() => setCat(cat === c ? "" : c)}>{c} <span>{n}</span></button>)}
        </div>
      </div>
      {busy ? (
        <div className="ig-sec ig-found" aria-live="polite">
          <div className="ig-sec-head"><h3 id="ig-found">{cat || "Search results"} <span className="t2">{found.length}</span></h3></div>
          {found.length ? <div className="ig-grid">{found.map((a) => <Card key={keyOf(a)} a={a} meta={meta[a.slug]} />)}</div> : <p className="dir-none">No story matches &ldquo;{q}&rdquo;{cat ? ` in ${cat}` : ""}. Try a shorter word.</p>}
        </div>
      ) : (
        <>
          <div className="ig2-top">
            <div className="ig2-col" aria-labelledby="ig2-lead">
              <Head id="ig2-lead" title={top.length ? "Most read" : "Start here"} />
              <div className="ig2-lines">{lead.map((a, k) => <Line key={keyOf(a)} a={a} n={k + 1} />)}</div>
            </div>
            <div className="ig2-mid">
              <div className="ig2-feat"><Card a={first} big eager meta={meta[first.slug]} /></div>
              <div className="ig2-four">{four.map((a) => <Row key={keyOf(a)} a={a} meta={meta[a.slug]} />)}</div>
            </div>
            <div className="ig2-col" aria-labelledby="ig2-lists">
              <Head id="ig2-lists" title="Top lists" />
              <div className="ig2-lines">{lists.map((a) => <Line key={keyOf(a)} a={a} />)}</div>
              {/* Newsletter, value first (Loom feedback, 4 Dec 2026: "show value ... if you subscribe you get this ... make
                  this more compact ... it looks highlighted and hovered but it's not"): a plain card that runs to the
                  foot of the column, the two free tools as rows, then the field and the key. */}
              <div className="ig2-sub">
                <p className="ig2-sub-k">Newsletter</p>
                <p className="ig2-sub-h">New stories, plus 2 free tools</p>
                <ul className="ig2-sub-gifts" aria-label="Free when you join">
                  {GIFTS.map(([n, , d]) => <li key={n}><i aria-hidden="true"><svg viewBox="0 0 24 24" width="16" height="16"><path d="M0 0ZM2.25 12c0-5.385 4.365-9.75 9.75-9.75s9.75 4.365 9.75 9.75-4.365 9.75-9.75 9.75S2.25 17.385 2.25 12Zm13.36-1.814a.75.75 0 1 0-1.22-.872l-3.236 4.53L9.53 12.22a.75.75 0 0 0-1.06 1.06l2.25 2.25a.75.75 0 0 0 1.14-.094l3.75-5.25Z" /></svg></i><span><b>{n}</b>{d}</span></li>)}
                </ul>
                <EndSubscribe lead={false} uid="ig2" />
                <p className="ig2-sub-note">One email per new story. Leave anytime.</p>
              </div>
            </div>
          </div>
          {topics.map(([c, n, r]) => {
            const id = slug(c), on = !!open[c];
            return (
              <section className="ig2-tsec" key={c} aria-labelledby={id}>
                <Head id={id} title={c} count={n} open={on} ctl={`${id}-g`} onToggle={n > 4 ? () => setOpen((o) => ({ ...o, [c]: !o[c] })) : null} />
                <div className={`ig2-tgrid${on ? " is-open" : ""}`} id={`${id}-g`}>{r.map((a) => <Card key={keyOf(a)} a={a} meta={meta[a.slug]} cat={c === "More topics"} />)}</div>
              </section>
            );
          })}
        </>
      )}
      </section>
    </>
  );
}
