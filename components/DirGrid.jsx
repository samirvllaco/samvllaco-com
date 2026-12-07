"use client";
import ChipRail from "./ChipRail";
import { useMemo, useRef, useState } from "react";
import { useSearchLog } from "../lib/searchLog";
import Link from "next/link";
import { DIR, DIR_CATS } from "../lib/directory";
import { RESOURCE_MENU } from "../lib/resources";

// Sam's own resources lead the list on /resources/ (owner, 30 Nov 2026: "on top resources you add mine"): the ebook,
// the free audit, Slop Score and the free tools, as the same cards with a "By Sam" tag. They open on this site.
const MINE = RESOURCE_MENU.map((r) => ({ name: r.title, text: r.text, href: r.href, icon: r.icon, tag: r.tag }));

// Searchable design resource directory (owner, 30 Nov 2026, after uxpeak.com/pages/resources): a search field, one chip per
// category with its count, and a card per resource (its own icon, name, one line, category). Every card opens the outside
// site in a new tab. `cat` locks the grid to one category (the /resources/<id>/ pages) and hides the chips.
export default function DirGrid({ cat = null, heading = true }) {
  const [q, setQ] = useState("");
  const searchInput = useRef(null);
  useSearchLog(q, "resources");
  const [pick, setPick] = useState(cat || "all");
  const base = cat ? DIR.filter((d) => d.cat === cat) : DIR;
  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return base.filter((d) => (pick === "all" || d.cat === pick) && (!s || `${d.name} ${d.text} ${d.cat}`.toLowerCase().includes(s)));
  }, [q, pick, base]);
  const ownMatches = cat || pick !== "all" ? [] : MINE.filter((m) =>
    `${m.name} ${m.text}`.toLowerCase().includes(q.trim().toLowerCase())
  );
  const name = (id) => DIR_CATS.find((c) => c.id === id)?.name || id;
  return (
    <div className="dir">
      <div className={cat ? "dir-tools" : "dir-tools ig2-bar"}>
        <label className={cat ? "dir-search" : "dir-search ig-search"}>
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M0 0ZM10.5 3.75a6.75 6.75 0 1 0 0 13.5 6.75 6.75 0 0 0 0-13.5ZM2.25 10.5a8.25 8.25 0 1 1 14.59 5.28l4.69 4.69a.75.75 0 1 1-1.06 1.06l-4.69-4.69A8.25 8.25 0 0 1 2.25 10.5Z" /></svg>
          <span className="sr-only">Search resources</span>
          <input type="search" ref={searchInput} value={q} onChange={(e) => setQ(e.target.value)} placeholder={cat ? `Search ${name(cat).toLowerCase()}...` : "Search resources"} />
        </label>
        {cat ? null : (
          <ChipRail label="Filter by category">
            <button type="button" aria-pressed={pick === "all"} onClick={() => setPick("all")}>All <span>{DIR.length + MINE.length}</span></button>
            {DIR_CATS.map((c) => (
              <button key={c.id} type="button" aria-pressed={pick === c.id} onClick={() => setPick(c.id)}>{c.name} <span>{DIR.filter((d) => d.cat === c.id).length}</span></button>
            ))}
          </ChipRail>
        )}
      </div>
      {/* The line under the chips is always there, so picking a category never pushes the grid (layout shift audit, 2 Dec 2026). */}
      {heading && !cat ? (
        pick !== "all"
          ? <p className="dir-more">See the full list: <Link prefetch={false} href={`/resources/${pick}/`}>{DIR_CATS.find((c) => c.id === pick)?.title}</Link></p>
          : <p className="dir-more">Pick a category to open its full numbered list.</p>
      ) : null}
      {/* A new category is a new list, not the old cards sliding into place (layout shift audit, 2 Dec 2026). */}
      <ul className="dir-grid" aria-live="polite" key={pick}>
        {ownMatches.map((m) => (
          <li key={m.href}>
            <Link prefetch={false} className="dir-card is-mine" href={m.href}>
              <span className="dir-logo dir-logo-mine"><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={m.icon} /></svg></span>
              <b>{m.name}{m.tag ? <span className="dir-price">{m.tag}</span> : null}</b>
              <em>{m.text}</em>
              <span className="dir-tag">By Sam</span>
              <svg className="dir-go" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
            </Link>
          </li>
        ))}
        {list.map((d) => (
          <li key={d.url}>
            <a className="dir-card" href={d.url} target="_blank" rel="noopener">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <span className="dir-logo"><img src={d.logo} width="32" height="32" alt="" loading="lazy" decoding="async" /></span>
              <b>{d.name}<span className="sr-only"> (opens in a new tab)</span></b>
              <em>{d.text}</em>
              <span className="dir-tag">{name(d.cat)}</span>
              <svg className="dir-go" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M7 17 17 7M8 7h9v9" /></svg>
            </a>
          </li>
        ))}
      </ul>
      {list.length || ownMatches.length ? null : <div className="dir-none">
        <p role="status">Nothing matches &ldquo;{q}&rdquo; in this list.</p>
        <button type="button" className="hero2-btn hero2-btn-light" onClick={() => { setQ(""); searchInput.current?.focus(); }}>Clear search</button>
      </div>}
    </div>
  );
}
