"use client";
import { useId, useState } from "react";

// The side-by-side comparison of how to get design work done, with my column held at the end (owner, 18 Dec 2026).
// Four or five columns of prose never fit a phone, so below 860px the reader picks one route at a time and compares it
// against mine, which is the comparison they actually came to make. It stays one real <table> at every width: the
// hidden columns are hidden with the hidden attribute, so a screen reader and a printer read the whole thing, and the
// row labels keep scope="row". No motion beyond the row tint, because this is a thing people read, not play with.
export default function CompareTable({ head, rows, mine, children }) {
  const id = useId();
  const others = head.map((h, i) => i).filter((i) => i > 0 && i !== mine);
  const [pick, setPick] = useState(others[0] ?? mine);
  const [lit, setLit] = useState(-1);

  // Every column is in the DOM at every width. CSS decides: wide screens show them all side by side, and under 860px
  // only the row label, my column and the picked one, because four columns of prose at 390px is a wall nobody reads.
  const cls = (i) => [i === mine ? "cmp-mine" : "", i === pick ? "is-pick" : "", i === 0 ? "cmp-lab" : ""].filter(Boolean).join(" ");

  return (
    <div className="cmp">
      {others.length > 1 ? (
        <div className="cmp-pick" role="tablist" aria-label="Choose what to compare with">
          <span className="cmp-pick-l" id={`${id}-l`}>Compare with</span>
          {others.map((i) => (
            <button
              key={i}
              type="button"
              role="tab"
              id={`${id}-t${i}`}
              aria-selected={pick === i}
              aria-controls={`${id}-table`}
              className={`sd-btn cmp-chip${pick === i ? " is-on" : ""}`}
              onClick={() => setPick(i)}
            >
              {head[i]}
            </button>
          ))}
        </div>
      ) : null}

      <div className="cmp-scroll" role="region" aria-label="Comparison table" tabIndex={0}>
        <table id={`${id}-table`} className="cmp-table">
          <thead>
            <tr>
              {head.map((h, i) => (
                <th key={i} scope="col" data-c={i} className={cls(i)}>
                  {i === mine ? <span className="cmp-badge">Me</span> : null}
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody onMouseLeave={() => setLit(-1)}>
            {rows.map((r, ri) => (
              <tr key={ri} className={lit === ri ? "is-lit" : ""} onMouseEnter={() => setLit(ri)}>
                {head.map((_, ci) => {
                  const cell = r[ci] ?? "";
                  if (ci === 0) return <th key={ci} scope="row" data-c={ci} className={cls(ci)}>{cell}</th>;
                  return <td key={ci} data-c={ci} className={cls(ci)}>{cell}</td>;
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {children}
    </div>
  );
}
