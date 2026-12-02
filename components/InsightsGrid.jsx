"use client";
import { useEffect, useMemo, useState } from "react";
import { useSearchLog } from "../lib/searchLog";
import FollowTag from "./FollowTag";
import PageHead from "./PageHead";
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

// Dense, searchable hub (owner, 2 Dec 2026: "layout on blog can look a bit like this ... more dense, searchable, and
// search follows on scroll", a news portal front page as the reference, not a copy). A bar with the search and one
// chip per topic stays under the header while you scroll. Without a search or topic: a top block of four columns
// (Start here as a numbered list, the newest story large, the next two stacked, Top lists as plain lines), then one
// column per topic with three compact rows each. A story shows once in view. A search or a topic chip swaps all of it
// for one result grid.
const keyOf = (a) => a.slug || a.url;
function Row({ a, cat = true }) {
  const l = articleLink(a);
  return (
    <a className="ig2-row" href={l.href} {...(l.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={a.cover} width="1400" height="788" alt="" loading="lazy" decoding="async" />
      <span>{cat ? <em>{a.category}</em> : null}<b>{a.short}</b></span>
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
function Head({ id, title, count, onAll }) {
  return (
    <div className="ig2-h">
      <h3 id={id}>{title}{count ? <span className="t2"> {count}</span> : null}</h3>
      {onAll ? <button type="button" className="ig2-all" onClick={onAll}>View all<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg></button> : null}
    </div>
  );
}

export default function InsightsGrid({ head }) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("");
  useSearchLog(q, "insights");
  // "Most read" replaces Start here once at least three stories have been read in the last 30 days (real counts).
  const [top, setTop] = useState([]);
  useEffect(() => {
    fetch("/api/ask/popular").then((r) => (r.ok ? r.json() : null)).then((j) => { const l = ((j && j.list) || []).map((x) => x.slug).filter((s) => ARTICLES.some((a) => a.slug === s)); if (l.length >= 3) setTop(l); }).catch(() => {});
  }, []);
  const s = q.trim().toLowerCase();
  const found = useMemo(() => ARTICLES.filter((a) => (!cat || a.category === cat) && (!s || `${a.title} ${a.short} ${a.summary || ""} ${a.category}`.toLowerCase().includes(s))), [s, cat]);
  const pick = (c) => { setCat(c); document.getElementById("ig2-bar")?.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); };

  // The top block, then the topic columns; each story once.
  const seen = new Set();
  const take = (list, n) => { const r = list.filter((a) => !seen.has(keyOf(a))).slice(0, n); r.forEach((a) => seen.add(keyOf(a))); return r; };
  const [first, second, third] = take(ARTICLES, 3);
  const leadIds = top.length ? top : START;
  const lead = take(leadIds.map((id) => ARTICLES.find((a) => a.slug === id)).filter(Boolean), 6);
  const lists = take(ARTICLES.filter(COLS[1][2]), 6);
  const topics = CATS.filter(([, n]) => n >= 3).map(([c, n]) => [c, n, take(ARTICLES.filter((a) => a.category === c), 3)]).filter(([, , r]) => r.length);
  const small = CATS.filter(([, n]) => n < 3);
  const busy = s || cat;
  return (
    <>
      <PageHead {...head} />
      <section className="ig2" aria-labelledby="ig2-h">
      <h2 id="ig2-h" className="sr-only">Browse stories</h2>
      <div className="ig2-bar" id="ig2-bar">
        <label className="dir-search ig-search">
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="10.5" cy="10.5" r="6.75" /><path d="M15.5 15.5 21 21" /></svg>
          <span className="sr-only">Search {ARTICLES.length} stories</span>
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Search ${ARTICLES.length} stories...`} />
        </label>
        <div className="dir-chips ig2-chips" role="group" aria-label="Topics" data-drag="">
          <button type="button" aria-pressed={!cat} onClick={() => setCat("")}>All <span>{ARTICLES.length}</span></button>
          {CATS.map(([c, n]) => <button key={c} type="button" aria-pressed={cat === c} onClick={() => setCat(cat === c ? "" : c)}>{c} <span>{n}</span></button>)}
        </div>
      </div>
      {busy ? (
        <div className="ig-sec ig-found" aria-live="polite">
          <div className="ig-sec-head"><h3 id="ig-found">{cat || "Search results"} <span className="t2">{found.length}</span></h3></div>
          {found.length ? <div className="ig-grid">{found.map((a) => <Card key={keyOf(a)} a={a} />)}</div> : <p className="dir-none">No story matches &ldquo;{q}&rdquo;{cat ? ` in ${cat}` : ""}. Try a shorter word.</p>}
        </div>
      ) : (
        <>
          <div className="ig2-top">
            <div className="ig2-col" aria-labelledby="ig2-lead">
              <Head id="ig2-lead" title={top.length ? "Most read" : "Start here"} />
              <div className="ig2-lines">{lead.map((a, k) => <Line key={keyOf(a)} a={a} n={k + 1} />)}</div>
            </div>
            <div className="ig2-feat"><Card a={first} big eager /></div>
            <div className="ig2-pair"><Card a={second} eager /><Card a={third} eager /></div>
            <div className="ig2-col" aria-labelledby="ig2-lists">
              <Head id="ig2-lists" title="Top lists" />
              <div className="ig2-lines">{lists.map((a) => <Line key={keyOf(a)} a={a} />)}</div>
            </div>
          </div>
          <div className="ig2-topics">
            {topics.map(([c, n, r]) => (
              <div className="ig2-col" key={c} aria-labelledby={`ig2-${c.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}>
                <Head id={`ig2-${c.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`} title={c} count={n} onAll={n > r.length ? () => pick(c) : null} />
                <div className="ig2-rows">{r.map((a) => <Row key={keyOf(a)} a={a} cat={false} />)}</div>
              </div>
            ))}
            {small.length ? (
              <div className="ig2-col" aria-labelledby="ig2-more">
                <Head id="ig2-more" title="More topics" />
                <div className="ig2-rows">{take(ARTICLES.filter((a) => small.some(([c]) => c === a.category)), 3).map((a) => <Row key={keyOf(a)} a={a} />)}</div>
              </div>
            ) : null}
          </div>
        </>
      )}
      </section>
    </>
  );
}
