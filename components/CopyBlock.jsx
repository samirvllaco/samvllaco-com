"use client";
import useCopyMotion, { TICK_D, TICK_LEN } from "./useCopyMotion";
import { copyText } from "../lib/copy";

const COPY_D = "M0 0ZM7.5 3.375c0-1.036.84-1.875 1.875-1.875h.375a3.75 3.75 0 0 1 3.75 3.75v1.875C13.5 8.161 14.34 9 15.375 9h1.875A3.75 3.75 0 0 1 21 12.75v3.375C21 17.16 20.16 18 19.125 18h-9.75A1.875 1.875 0 0 1 7.5 16.125V3.375ZM15 5.25a5.23 5.23 0 0 0-1.279-3.434 9.768 9.768 0 0 1 6.963 6.963A5.23 5.23 0 0 0 17.25 7.5h-1.875A.375.375 0 0 1 15 7.125V5.25ZM4.875 6H6v10.125A3.375 3.375 0 0 0 9.375 19.5H16.5v1.125c0 1.035-.84 1.875-1.875 1.875h-9.75A1.875 1.875 0 0 1 3 20.625V7.875C3 6.839 3.84 6 4.875 6Z";

// The copy button with the site's standard loading to success motion. `pick(button)` returns the text to select when the clipboard is blocked.
export function CopyButton({ text, label = "Copy", status = "Copied to clipboard", className = "", extra = null, pick }) {
  const { refs, start, msg } = useCopyMotion({ status });
  return (
    <>
      <button ref={refs.box} type="button" className={`fp-copy ${className}`.trim()} onClick={(e) => { copyText(text, pick?.(e.currentTarget)).then((ok) => ok && start()); }}>
        <i ref={refs.fill} className="fp-c-fill" aria-hidden="true" />
        <span ref={refs.lbl} className="fp-c-lbl"><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d={COPY_D} /></svg>{label}</span>
        <i ref={refs.spin} className="fp-c-spin" aria-hidden="true" />
        <span ref={refs.done} className="fp-c-done" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18"><path ref={refs.tick} d={TICK_D} style={{ strokeDasharray: TICK_LEN, strokeDashoffset: TICK_LEN }} /></svg>Copied</span>
        {extra}
      </button>
      <span className="sr-only" role="status">{msg}</span>
    </>
  );
}

// A prompt or rules file the reader can copy in one click.
export default function CopyBlock({ text }) {
  return (
    <div className="art-code">
      <pre tabIndex={0}><code>{text}</code></pre>
      <CopyButton text={text} className="art-copy" extra={<span className="sr-only"> this block</span>} pick={(b) => b.closest(".art-code").querySelector("code")} />
    </div>
  );
}
