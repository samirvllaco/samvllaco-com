"use client";
import { useEffect, useMemo, useState } from "react";
import { useSearchLog } from "../lib/searchLog";
import FollowTag from "./FollowTag";
import { ARTICLES, articleLink } from "../lib/site";

// Insights hub (owner, 30 Nov 2026: "insights can have search, number of articles, creative layout, tags, categories,
// best performing blog practices"): a featured row (the newest story large, the next two stacked beside it), then a
// search field and one chip per category with its count, then every story in a three-column grid. Cards use the same
// cursor-following "Read the story" tag as the work cards.
// Collections first, then topics (senior designer's Loom, 30 Nov 2026: "don't show all stories immediately: most
// popular, for you, design, Figma, top 10"). No view counts are tracked, so there is no "most viewed": "Start here" is
// Sam's own pick of the stories most readers need first, "Top lists" are the numbered ones, "Newest" is by date.
const START = ["how-to-hire-a-product-designer", "ux-audit-checklist", "ai-slop-ui-examples", "ui-design-mistakes", "saas-dashboard-design-guide", "product-designer-cost", "how-to-fix-ai-built-app-design", "ai-product-ux-design-guide", "freelance-designer-vs-agency"];
const COLS = [
  ["start", "Start here", (a) => START.includes(a.slug), (l) => [...l].sort((x, y) => START.indexOf(x.slug) - START.indexOf(y.slug))],
  ["lists", "Top lists", (a) => /^\d/.test(a.title) || /\b\d+ (checks|rules|signs|fixes|patterns|mistakes|ways|best)\b/i.test(a.title)],
  ["new", "Newest", () => true],
];
const PAGE = 6;
const CATS = (() => {
  const m = new Map();
  for (const a of ARTICLES) m.set(a.category, (m.get(a.category) || 0) + 1);
  return [...m.entries()].sort((a, b) => b[1] - a[1]);
})();

function Card({ a, big = false, eager = false }) {
  const l = articleLink(a);
  return (
    <a className={`blog-card ig-card${big ? " is-big" : ""}`} href={l.href} {...(l.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
      <span className="blog-media">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={a.cover} width="1400" height="788" alt={a.coverAlt} loading={eager ? "eager" : "lazy"} fetchPriority={big ? "high" : undefined} decoding="async" />
        <FollowTag label={l.label} />
      </span>
      <span className="blog-meta"><span>{a.category}</span></span>
      <span className="blog-title">{a.short}</span>
      {big && a.summary ? <span className="ig-sum">{a.summary}</span> : null}
      {l.external ? <span className="sr-only"> (opens in a new tab)</span> : null}
    </a>
  );
}

export default function InsightsGrid() {
  const [q, setQ] = useState("");
  useSearchLog(q, "insights");
  const [cat, setCat] = useState("start");
  const [more, setMore] = useState(false);
  // "Most read" joins the collections once at least three stories have been read in the last 30 days (real counts,
  // /api/ask/popular); until then it doesn't show.
  const [top, setTop] = useState([]);
  useEffect(() => {
    fetch("/api/ask/popular").then((r) => (r.ok ? r.json() : null)).then((j) => { const l = ((j && j.list) || []).map((x) => x.slug).filter((s) => ARTICLES.some((a) => a.slug === s)); if (l.length >= 3) setTop(l); }).catch(() => {});
  }, []);
  const cols = top.length ? [["top", "Most read", (a) => top.includes(a.slug), (l) => [...l].sort((x, y) => top.indexOf(x.slug) - top.indexOf(y.slug))], ...COLS] : COLS;
  const col = cols.find((c) => c[0] === cat);
  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    // A search looks through every story, whatever is picked.
    if (s) return ARTICLES.filter((a) => `${a.title} ${a.short} ${a.summary || ""} ${a.category}`.toLowerCase().includes(s));
    if (col) { const l = ARTICLES.filter(col[2]); return col[3] ? col[3](l) : l; }
    return ARTICLES.filter((a) => a.category === cat);
  }, [q, cat, col]);
  const shown = more || q.trim() ? list : list.slice(0, PAGE);
  const pick = (c) => { setCat(c); setMore(false); };
  const [first, second, third] = ARTICLES;
  return (
    <>
      <section className="ig-feat" aria-label="Latest stories">
        <Card a={first} big eager />
        <div className="ig-side">
          <Card a={second} eager />
          <Card a={third} eager />
        </div>
      </section>

      <section className="ig-all" aria-labelledby="ig-h">
        <div className="ig-head">
          <h2 id="ig-h">{q.trim() ? "Search results" : col ? col[1] : cat} <span className="t2">{list.length}</span></h2>
          <label className="dir-search ig-search">
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M0 0ZM10.5 3.75a6.75 6.75 0 1 0 0 13.5 6.75 6.75 0 0 0 0-13.5ZM2.25 10.5a8.25 8.25 0 1 1 14.59 5.28l4.69 4.69a.75.75 0 1 1-1.06 1.06l-4.69-4.69A8.25 8.25 0 0 1 2.25 10.5Z" /></svg>
            <span className="sr-only">Search stories</span>
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search stories..." />
          </label>
        </div>
        <div className="dir-chips ig-chips" role="group" aria-label="Filter by topic">
          {cols.map(([k, label, f]) => <button key={k} type="button" className="ig-col" aria-pressed={cat === k} onClick={() => pick(k)}>{label} <span>{ARTICLES.filter(f).length}</span></button>)}
          <i className="ig-sep" aria-hidden="true" />
          {CATS.map(([c, n]) => <button key={c} type="button" aria-pressed={cat === c} onClick={() => pick(c)}>{c} <span>{n}</span></button>)}
        </div>
        <div className="ig-grid" aria-live="polite">
          {shown.map((a) => <Card key={a.url || a.slug} a={a} />)}
        </div>
        {shown.length < list.length ? <div className="ig-more"><button type="button" className="hero2-btn hero2-btn-light" onClick={() => setMore(true)}>Show all {list.length} stories</button></div> : null}
        {list.length ? null : <p className="dir-none">No story matches &ldquo;{q}&rdquo;. Try a shorter word.</p>}
      </section>
    </>
  );
}
