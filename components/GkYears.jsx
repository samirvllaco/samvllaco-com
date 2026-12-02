"use client";
import { useState } from "react";
import { YEARS, LAST_YEAR, factOf } from "../lib/years";

// Experience cell, after grok.com/product/grok's chat card (owner, 2 Dec 2026: "bentos should have illustrations like
// this"): a question, my answer card with the years and the fact of the year, and a bar per milestone year behind it,
// the last one blue. Pointing at or focusing a bar shows that year's fact (the old gauge's slider, kept: owner, 28 Nov
// 2026, "show years like in About").
const BARS = [2013, 2015, 2017, 2019, 2021, 2023, LAST_YEAR].filter((y) => YEARS.some((x) => x[0] === y));
const FACE = "/me/sam-front-480.webp";

export default function GkYears() {
  const [y, setY] = useState(LAST_YEAR);
  return (
    <div className="gk-vis gk-years">
      <p className="gk-ask" aria-hidden="true">How long have you designed?</p>
      <div className="gk-card gk-ans">
        <p className="gk-who">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={FACE} width="16" height="16" alt="" />Sam<span>{y === LAST_YEAR ? "Today" : y}</span>
        </p>
        <p className="gk-big">10+ years</p>
        <p className="gk-sub" aria-live="polite">{factOf(y)}</p>
      </div>
      <div className="gk-bars" role="group" aria-label="Milestone years">
        {BARS.map((b, k) => (
          <button key={b} type="button" className={`gk-bar${b === y ? " is-on" : ""}${b === LAST_YEAR ? " is-now" : ""}`} style={{ "--h": `${28 + k * 11}%` }}
            onPointerEnter={() => setY(b)} onFocus={() => setY(b)} onPointerLeave={() => setY(LAST_YEAR)} onBlur={() => setY(LAST_YEAR)}
            aria-label={`${b}: ${factOf(b)}`} />
        ))}
      </div>
    </div>
  );
}
