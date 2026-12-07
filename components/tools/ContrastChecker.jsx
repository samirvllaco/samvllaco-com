"use client";
import { useMemo, useState } from "react";

import { contrastColor, contrastRatio, normalizeHex } from "../../lib/color-contrast.mjs";

// What each rule looks like in the chosen colors: body text, large text, or an icon with a control outline.
function Sample({ k, fg, bg }) {
  return (
    <span className={`cc-s cc-s-${k}`} style={{ color: fg, background: bg }} aria-hidden="true">
      {k === "u" ? (
        <>
          <svg viewBox="0 0 24 24" width="22" height="22"><path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z" /></svg>
          <i className="cc-s-box" style={{ borderColor: fg }} />
          <i className="cc-s-tog" style={{ borderColor: fg }}><i style={{ background: fg }} /></i>
        </>
      ) : k === "l" ? "Large text" : "Body text at 16px"}
    </span>
  );
}

export default function ContrastChecker() {
  const [fgIn, setFg] = useState("#8e8e93");
  const [bgIn, setBg] = useState("#1c1c1e");
  const fg = normalizeHex(fgIn), bg = normalizeHex(bgIn);
  const r = useMemo(() => (fg && bg ? contrastRatio(fg, bg) : null), [fg, bg]);
  const rows = r ? [["Normal text, AA", 4.5, "n"], ["Large text, AA", 3, "l"], ["Normal text, AAA", 7, "n"], ["Large text, AAA", 4.5, "l"], ["Icons and UI parts", 3, "u"]] : [];
  const sug = r && r < 4.5 ? contrastColor(fg, [bg], 4.5) : null;
  return (
    <div className="tl-box cc-tool">
      <div className="cc-ins">
        {[["fg-hex", "Text color", fgIn, setFg, fg], ["bg-hex", "Background color", bgIn, setBg, bg]].map(([id, label, value, set, valid]) => (
          <div className="cc-field" key={id}><label htmlFor={id}>{label}</label>
            <span className="cc-in"><input type="color" value={valid || "#000000"} onChange={(e) => set(e.target.value)} aria-label={`${label} picker`} /><input id={id} type="text" value={value} onChange={(e) => set(e.target.value)} spellCheck="false" aria-invalid={!valid} aria-describedby={valid ? undefined : "hex-error"} /></span>
          </div>
        ))}
      </div>
      <div className="cc-prev" style={{ color: fg || "#000", background: bg || "#fff" }}>
        <p className="cc-big">Large text 24px</p>
        <p>Normal body text at 16px. Can you read this comfortably?</p>
      </div>
      {r ? (
        <>
          <p className="cc-ratio" aria-live="polite"><b>{r.toFixed(2)}:1</b> contrast ratio</p>
          <ul className="cc-rows">{rows.map(([l, t, k]) => <li key={l} className={r >= t ? "ok" : "no"}><Sample k={k} fg={fg} bg={bg} /><span><span>{l}</span><span>needs {t}:1</span></span><b>{r >= t ? "Pass" : "Fail"}</b></li>)}</ul>
          {sug ? <p className="cc-sug">Closest passing text color for AA: <button type="button" onClick={() => setFg(sug)}><i style={{ background: sug }} />{sug}</button></p> : null}
        </>
      ) : <p id="hex-error" className="cc-ratio" role="status">Enter a hex color like #1d1d1f for {!fg && !bg ? "both fields" : !fg ? "the text" : "the background"}.</p>}
    </div>
  );
}
