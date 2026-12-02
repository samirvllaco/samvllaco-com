"use client";
import { useEffect, useMemo, useState } from "react";
import { useSearchLog } from "../lib/searchLog";
import FollowTag from "./FollowTag";
import PageHead from "./PageHead";
import { ARTICLES, articleLink } from "../lib/site";
import Swap from "./Swap";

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

// Divisions, not filters (owner, 1 Dec 2026: "i wanted divisions like this with title", "left align blogs and add
// search"): the search sits under the page title; then the latest three, then one titled division per collection and
// topic, each showing one row of three with "See all" to open the rest. A row skips stories already shown above it, so
// the same card never shows twice in view; topics with fewer than three stories share one "More topics" division.
// A search replaces the divisions with one result grid across every story.
function Division({ id, title, list, row }) {
  const [all, setAll] = useState(false);
  // Opening the rest keeps the row you were looking at in place and adds the others after it (layout shift audit,
  // 2 Dec 2026: the first row used to swap its cards).
  const shown = all ? [...row, ...list.filter((a) => !row.includes(a))] : row;
  return (
    <section className="ig-sec" aria-labelledby={`ig-${id}`}>
      <div className="ig-sec-head">
        <h2 id={`ig-${id}`}>{title} <span className="t2">{list.length}</span></h2>
        {list.length > 3 ? <button type="button" className="ig-see" aria-expanded={all} onClick={() => setAll((v) => !v)}><Swap on={all} a={`See all ${list.length}`} b="Show fewer" /><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M0 0ZM3.75 12a.75.75 0 0 1 .75-.75h13.19l-5.47-5.47a.75.75 0 1 1 1.06-1.06l6.75 6.75a.75.75 0 0 1 0 1.06l-6.75 6.75a.75.75 0 1 1-1.06-1.06l5.47-5.47H4.5a.75.75 0 0 1-.75-.75Z" /></svg></button> : null}
      </div>
      <div className="ig-grid">{shown.map((a) => <Card key={a.url || a.slug} a={a} />)}</div>
    </section>
  );
}

export default function InsightsGrid({ head }) {
  const [q, setQ] = useState("");
  useSearchLog(q, "insights");
  // "Most read" leads the divisions once at least three stories have been read in the last 30 days (real counts,
  // /api/ask/popular); until then it doesn't show.
  const [top, setTop] = useState([]);
  useEffect(() => {
    fetch("/api/ask/popular").then((r) => (r.ok ? r.json() : null)).then((j) => { const l = ((j && j.list) || []).map((x) => x.slug).filter((s) => ARTICLES.some((a) => a.slug === s)); if (l.length >= 3) setTop(l); }).catch(() => {});
  }, []);
  const s = q.trim().toLowerCase();
  const found = useMemo(() => (s ? ARTICLES.filter((a) => `${a.title} ${a.short} ${a.summary || ""} ${a.category}`.toLowerCase().includes(s)) : []), [s]);
  const cols = top.length ? [["top", "Most read", (a) => top.includes(a.slug), (l) => [...l].sort((x, y) => top.indexOf(x.slug) - top.indexOf(y.slug))], ...COLS.filter((c) => c[0] !== "new")] : COLS.filter((c) => c[0] !== "new");
  const divs = [
    ...cols.map(([k, label, f, sort]) => { const l = ARTICLES.filter(f); return [k, label, sort ? sort(l) : l]; }),
    ...CATS.filter(([, n]) => n >= 3).map(([c]) => [c.toLowerCase().replace(/[^a-z0-9]+/g, "-"), c, ARTICLES.filter((a) => a.category === c)]),
  ];
  const small = CATS.filter(([, n]) => n < 3).map(([c]) => c);
  if (small.length) divs.push(["more", "More topics", ARTICLES.filter((a) => small.includes(a.category))]);
  const [first, second, third] = ARTICLES;
  const key = (a) => a.slug || a.url;
  const seen = new Set([first, second, third].map(key));
  const rows = divs.map(([, , list]) => { const r = [...list.filter((a) => !seen.has(key(a))), ...list.filter((a) => seen.has(key(a)))].slice(0, 3); r.forEach((a) => seen.add(key(a))); return r; });
  return (
    <>
      <PageHead {...head}>
        <label className="dir-search ig-search">
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M0 0ZM10.5 3.75a6.75 6.75 0 1 0 0 13.5 6.75 6.75 0 0 0 0-13.5ZM2.25 10.5a8.25 8.25 0 1 1 14.59 5.28l4.69 4.69a.75.75 0 1 1-1.06 1.06l-4.69-4.69A8.25 8.25 0 0 1 2.25 10.5Z" /></svg>
          <span className="sr-only">Search {ARTICLES.length} stories</span>
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Search ${ARTICLES.length} stories...`} />
        </label>
      </PageHead>
      {s ? (
        <section className="ig-sec ig-found" aria-labelledby="ig-found" aria-live="polite">
          <div className="ig-sec-head"><h2 id="ig-found">Search results <span className="t2">{found.length}</span></h2></div>
          {found.length ? <div className="ig-grid">{found.map((a) => <Card key={a.url || a.slug} a={a} />)}</div> : <p className="dir-none">No story matches &ldquo;{q}&rdquo;. Try a shorter word.</p>}
        </section>
      ) : (
        <>
          {/* The newest three carry a title like every division (owner, Loom 1 Dec 2026: "show most popular articles,
              recent articles"); Most read follows as soon as reads are counted. */}
          {/* The newest three carry a title like every division (owner, Loom 1 Dec 2026: "show most popular articles, recent articles"); Most read leads once reads are counted. */}
          <section className="ig-sec ig-latest" aria-labelledby="ig-latest">
            <div className="ig-sec-head"><h2 id="ig-latest">Newest</h2></div>
            <div className="ig-feat">
              <Card a={first} big eager />
              <div className="ig-side">
                <Card a={second} eager />
                <Card a={third} eager />
              </div>
            </div>
          </section>
          {divs.map(([k, label, list], n) => <Division key={k} id={k} title={label} list={list} row={rows[n]} />)}
        </>
      )}
    </>
  );
}
