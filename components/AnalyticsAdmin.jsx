"use client";
import { useEffect, useState } from "react";

const KEY = "sv:admin";
const num = (n) => Number(n || 0).toLocaleString("en-GB");
const delta = (p) => (p == null ? "no earlier data" : p === 0 ? "no change" : `${p > 0 ? "up" : "down"} ${Math.abs(p)}%`);
const day = (iso) => { try { return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short" }); } catch { return iso; } };
const TILES = [
  ["Page views", (s, w) => s.events[w].site_page_viewed, (s) => s.change_pct.events.site_page_viewed],
  ["Case study opens", (s, w) => s.events[w].case_study_opened, (s) => s.change_pct.events.case_study_opened],
  ["Pricing views", (s, w) => s.events[w].pricing_viewed, (s) => s.change_pct.events.pricing_viewed],
  ["Booking clicks", (s, w) => s.events[w].booking_started, (s) => s.change_pct.events.booking_started],
  ["Bookings submitted", (s, w) => s.events[w].booking_submitted, (s) => s.change_pct.events.booking_submitted],
  ["Contact inquiries", (s, w) => s.submissions[w].contact_inquiries, (s) => s.change_pct.submissions.contact_inquiries],
  ["Free UX reviews", (s, w) => s.submissions[w].free_ux_reviews, (s) => s.change_pct.submissions.free_ux_reviews],
  ["Slop Score scans", (s, w) => s.submissions[w].slop_scans, (s) => s.change_pct.submissions.slop_scans],
];

export default function AnalyticsAdmin() {
  const [token, setToken] = useState("");
  const [days, setDays] = useState(30);
  const [data, setData] = useState(null);
  const [err, setErr] = useState("");
  const load = async (t, d) => {
    setErr("");
    const r = await fetch(`/api/slop-score/admin/analytics?days=${d}`, { headers: { authorization: `Bearer ${t}` } }).catch(() => null);
    if (!r || !r.ok) { setData(null); setErr(r && r.status === 401 ? "That token is not right." : "Could not load the numbers."); return; }
    try { localStorage.setItem(KEY, t); } catch { /* private mode */ }
    setData(await r.json());
  };
  useEffect(() => { let t = ""; try { t = localStorage.getItem(KEY) || ""; } catch { /* none */ } if (t) { setToken(t); load(t, 30); } }, []);
  const pick = (d) => { setDays(d); load(token, d); };
  const max = data ? Math.max(1, ...data.daily.map((d) => d.views)) : 1;
  const c = data && data.events.current;
  return (
    <section className="adm">
      <h1>Business analytics</h1>
      {!data ? (
        <form className="adm-key" onSubmit={(e) => { e.preventDefault(); load(token.trim(), days); }}>
          <label htmlFor="adm-t">Admin token</label>
          <input id="adm-t" className="sx-input" type="password" autoComplete="off" value={token} onChange={(e) => setToken(e.target.value)} />
          <button className="hero2-btn hero2-btn-primary" type="submit">Show analytics</button>
          {err ? <p role="alert">{err}</p> : null}
        </form>
      ) : (
        <>
          <div className="adm-bar">
            <div className="adm-seg" role="group" aria-label="Time window">
              {[7, 30, 90].map((d) => <button key={d} type="button" aria-pressed={days === d} onClick={() => pick(d)}>{d} days</button>)}
            </div>
            <button className="hero2-btn hero2-btn-light" type="button" onClick={() => load(token, days)}>Refresh</button>
            <a className="hero2-btn hero2-btn-light" href="/admin/scans/">Slop Score submissions</a>
          </div>
          <p className="adm-sum">{day(data.windows.current.from)} to {day(data.windows.current.to)}, compared with the {days} days before. Anonymous counts only.</p>
          <div className="adm-tiles">
            {TILES.map(([label, val, chg]) => (
              <div className="adm-tile" key={label}>
                <span className="adm-tile-l">{label}</span>
                <strong>{num(val(data, "current"))}</strong>
                <span className="adm-dim">{delta(chg(data))}, was {num(val(data, "previous"))}</span>
              </div>
            ))}
          </div>
          <div className="adm-card">
            <p role="heading" aria-level="2" className="adm-card-t">Page views per day</p>
            <div className="adm-bars" role="img" aria-label={`Page views per day over ${days} days, highest ${max}`}>
              {data.daily.map((d) => <i key={d.day} title={`${day(d.day)}: ${d.views} views, ${d.booking_clicks} booking clicks`} style={{ height: `${Math.max(4, Math.round((d.views / max) * 100))}%` }} />)}
            </div>
            <p className="adm-dim">Booking clicks per page view: {c.site_page_viewed ? `${Math.round((c.booking_started / c.site_page_viewed) * 1000) / 10}%` : "no views yet"}.</p>
          </div>
          <div className="adm-card">
            <p role="heading" aria-level="2" className="adm-card-t">Pages</p>
            {data.pages.current.length ? (
              <div className="adm-wrap"><table className="adm-t">
                <thead><tr><th>Page</th><th>Views</th><th>Booking clicks</th><th>Click rate</th></tr></thead>
                <tbody>{data.pages.current.map((p) => <tr key={p.path}><td><a href={p.path}>{p.path}</a></td><td>{num(p.views)}</td><td>{num(p.booking_clicks)}</td><td>{p.booking_click_rate_pct == null ? <span className="adm-dim">none</span> : `${p.booking_click_rate_pct}%`}</td></tr>)}</tbody>
              </table></div>
            ) : <p className="adm-dim">No page data in this window yet. Page addresses are counted from {data.coverage.page_paths_since ? day(data.coverage.page_paths_since) : "the first visit after this was added"}.</p>}
          </div>
          <div className="adm-card">
            <p role="heading" aria-level="2" className="adm-card-t">Where visits come from</p>
            {data.sources.current.visits_with_source_data ? (
              <div className="adm-wrap"><table className="adm-t">
                <thead><tr><th>Source</th><th>Visits</th></tr></thead>
                <tbody>
                  <tr><td>Direct</td><td>{num(data.sources.current.direct)}</td></tr>
                  {data.sources.current.referrers.map((r) => <tr key={r.host}><td>{r.host}</td><td>{num(r.visits)}</td></tr>)}
                </tbody>
              </table></div>
            ) : <p className="adm-dim">No source data in this window yet.</p>}
          </div>
          <div className="adm-card">
            <p role="heading" aria-level="2" className="adm-card-t">Not measured</p>
            <p className="adm-dim">{data.coverage.not_measured.join(", ")}.</p>
            <p className="adm-dim">Small counts are noise: judge a change only after enough days of data.</p>
          </div>
        </>
      )}
    </section>
  );
}
