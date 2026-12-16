"use client";
import { useRef, useState } from "react";

// The toolbox says what a tool is for, not just that I own it (owner Loom, 15 Dec 2026: "this should show something
// more, a bit what user wants"). Point at or tab to a tile and the line under the rows becomes that tool's job; move
// away and it goes back to the summary. One listener on the wrapper, so the rows stay plain markup.
export default function ToolRows({ children, count = 0 }) {
  const base = `${count} tools, used where they earn their place`;
  const [use, setUse] = useState(null);
  const off = useRef(0);
  const read = (e) => {
    const t = e.target.closest?.("[data-use]");
    if (!t) return;
    clearTimeout(off.current);
    setUse({ name: t.dataset.name, use: t.dataset.use });
  };
  const clear = () => { clearTimeout(off.current); off.current = setTimeout(() => setUse(null), 260); };
  return (
    <div className="tb-rows" onPointerOver={read} onPointerMove={read} onFocusCapture={read} onPointerLeave={clear} onBlurCapture={clear}>
      {children}
      <p className="tb-use" aria-live="polite">
        {use ? <><b>{use.name}</b><span>{use.use}</span></> : <span>{base}</span>}
      </p>
    </div>
  );
}
