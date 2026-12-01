"use client";
import { useEffect, useState } from "react";

const KEY = "sv:admin";
const when = (iso) => { try { return new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }); } catch { return iso; } };

export default function ScansAdmin() {
  const [token, setToken] = useState("");
  const [data, setData] = useState(null);
  const [err, setErr] = useState("");
  const [q, setQ] = useState("");
  const load = async (t) => {
    setErr("");
    const r = await fetch("/api/slop-score/admin/scans", { headers: { authorization: `Bearer ${t}` } }).catch(() => null);
    if (!r || !r.ok) { setData(null); setErr(r && r.status === 401 ? "That token is not right." : "Could not load the list."); return; }
    try { localStorage.setItem(KEY, t); } catch { /* private mode */ }
    setData(await r.json());
  };
  useEffect(() => { let t = ""; try { t = localStorage.getItem(KEY) || ""; } catch { /* none */ } if (t) { setToken(t); load(t); } }, []);
  const rows = data ? data.rows.filter((r) => !q || `${r.input} ${r.email}`.toLowerCase().includes(q.toLowerCase())) : [];
  const people = data ? new Set(data.rows.map((r) => r.email).filter(Boolean)).size : 0;
  return (
    <section className="adm">
      <h1>Slop Score submissions</h1>
      {!data ? (
        <form className="adm-key" onSubmit={(e) => { e.preventDefault(); load(token.trim()); }}>
          <label htmlFor="adm-t">Admin token</label>
          <input id="adm-t" className="sx-input" type="password" autoComplete="off" value={token} onChange={(e) => setToken(e.target.value)} />
          <button className="hero2-btn hero2-btn-primary" type="submit">Show submissions</button>
          {err ? <p role="alert">{err}</p> : null}
        </form>
      ) : (
        <>
          <p className="adm-sum">{data.count} addresses typed, {people} people with an email, {data.reports} finished reports.</p>
          <div className="adm-bar">
            <input className="sx-input" type="search" placeholder="Filter by site or email" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Filter" />
            <button className="hero2-btn hero2-btn-light" type="button" onClick={() => load(token)}>Refresh</button>
            <button className="hero2-btn hero2-btn-light" type="button" onClick={() => { try { localStorage.removeItem(KEY); } catch { /* none */ } setData(null); setToken(""); }}>Forget token</button>
          </div>
          <div className="adm-wrap">
            <table className="adm-t">
              <thead><tr><th>When</th><th>Link</th><th>Email</th><th>Score</th><th>Report</th></tr></thead>
              <tbody>
                {rows.map((r, i) => (
                  <tr key={i}>
                    <td>{when(r.at)}</td>
                    <td>{r.input}{r.valid ? "" : <span className="adm-bad"> not a valid address</span>}</td>
                    <td>{r.email ? <a href={`mailto:${r.email}`}>{r.email}</a> : <span className="adm-dim">none</span>}</td>
                    <td>{r.score == null ? <span className="adm-dim">no report</span> : `${r.score} ${r.label}${r.paid ? " · paid" : ""}`}</td>
                    <td>{r.report ? <a href={`/slop-score/r/${r.report}/`} target="_blank" rel="noreferrer">Open</a> : ""}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
}
