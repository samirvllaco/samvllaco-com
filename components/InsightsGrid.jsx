"use client";
import { useMemo, useState } from "react";
import FollowTag from "./FollowTag";
import { ARTICLES, articleLink } from "../lib/site";

// Insights hub (owner, 30 Nov 2026: "insights can have search, number of articles, creative layout, tags, categories,
// best performing blog practices"): a featured row (the newest story large, the next two stacked beside it), then a
// search field and one chip per category with its count, then every story in a three-column grid. Cards use the same
// cursor-following "Read the story" tag as the work cards.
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
  const [cat, setCat] = useState("all");
  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    const all = ARTICLES.filter((a) => (cat === "all" || a.category === cat) && (!s || `${a.title} ${a.short} ${a.summary || ""} ${a.category}`.toLowerCase().includes(s)));
    // The three featured stories aren't repeated under "All" until the reader searches or picks a topic.
    return cat === "all" && !s ? all.slice(3) : all;
  }, [q, cat]);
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
          <h2 id="ig-h">All stories <span className="t2">{ARTICLES.length}</span></h2>
          <label className="dir-search ig-search">
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
            <span className="sr-only">Search stories</span>
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search stories..." />
          </label>
        </div>
        <div className="dir-chips ig-chips" role="group" aria-label="Filter by topic">
          <button type="button" aria-pressed={cat === "all"} onClick={() => setCat("all")}>All <span>{ARTICLES.length}</span></button>
          {CATS.map(([c, n]) => <button key={c} type="button" aria-pressed={cat === c} onClick={() => setCat(c)}>{c} <span>{n}</span></button>)}
        </div>
        <div className="ig-grid" aria-live="polite">
          {list.map((a) => <Card key={a.url || a.slug} a={a} />)}
        </div>
        {list.length ? null : <p className="dir-none">No story matches &ldquo;{q}&rdquo;. Try a shorter word.</p>}
      </section>
    </>
  );
}
