"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { DIR, DIR_CATS } from "../lib/directory";

// Searchable design resource directory (owner, 30 Nov 2026, after uxpeak.com/pages/resources): a search field, one chip per
// category with its count, and a card per resource (its own icon, name, one line, category). Every card opens the outside
// site in a new tab. `cat` locks the grid to one category (the /resources/<id>/ pages) and hides the chips.
export default function DirGrid({ cat = null, heading = true }) {
  const [q, setQ] = useState("");
  const [pick, setPick] = useState(cat || "all");
  const base = cat ? DIR.filter((d) => d.cat === cat) : DIR;
  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return base.filter((d) => (pick === "all" || d.cat === pick) && (!s || `${d.name} ${d.text} ${d.cat}`.toLowerCase().includes(s)));
  }, [q, pick, base]);
  const name = (id) => DIR_CATS.find((c) => c.id === id)?.name || id;
  return (
    <div className="dir">
      <div className="dir-tools">
        <label className="dir-search">
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
          <span className="sr-only">Search resources</span>
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={cat ? `Search ${name(cat).toLowerCase()}...` : "Search for a tool, plugin or resource..."} />
        </label>
        {cat ? null : (
          <div className="dir-chips" role="group" aria-label="Filter by category">
            <button type="button" aria-pressed={pick === "all"} onClick={() => setPick("all")}>All <span>{DIR.length}</span></button>
            {DIR_CATS.map((c) => (
              <button key={c.id} type="button" aria-pressed={pick === c.id} onClick={() => setPick(c.id)}>{c.name} <span>{DIR.filter((d) => d.cat === c.id).length}</span></button>
            ))}
          </div>
        )}
      </div>
      {heading && !cat && pick !== "all" ? (
        <p className="dir-more">See the full list: <Link prefetch={false} href={`/resources/${pick}/`}>{DIR_CATS.find((c) => c.id === pick)?.title}</Link></p>
      ) : null}
      <ul className="dir-grid" aria-live="polite">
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
      {list.length ? null : <p className="dir-none">Nothing matches &ldquo;{q}&rdquo;. Try a shorter word.</p>}
    </div>
  );
}
