"use client";
import { useEffect, useRef, useState } from "react";
import { useOnePop } from "../lib/onePop";

// Copy page, Share and Ask AI on every article (owner, 27 Nov 2026).
// Copy page puts the article as plain text on the clipboard (handy to paste into an AI tool).
// Share uses the phone's share sheet where there is one, and copies the link everywhere else.
// Ask AI opens ChatGPT, Claude or Perplexity with this article as the question.
const AI = [
  ["ChatGPT", (q) => `https://chatgpt.com/?q=${q}`],
  ["Claude", (q) => `https://claude.ai/new?q=${q}`],
  ["Perplexity", (q) => `https://www.perplexity.ai/search?q=${q}`],
];

export default function ArticleTools({ title, url }) {
  const [done, setDone] = useState("");
  const [open, setOpen] = useState(false);
  const wrap = useRef(null);
  useOnePop("article-tools", open, () => setOpen(false));

  useEffect(() => {
    if (!open) return;
    const off = (e) => { if (!wrap.current?.contains(e.target)) setOpen(false); };
    const esc = (e) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("pointerdown", off);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("pointerdown", off); document.removeEventListener("keydown", esc); };
  }, [open]);

  const flash = (k) => { setDone(k); setTimeout(() => setDone(""), 1800); };
  const copy = async (text, k) => { try { await navigator.clipboard.writeText(text); flash(k); } catch { flash(""); } };

  const copyPage = () => {
    const art = document.querySelector(".art");
    const parts = [title, url, ""];
    art?.querySelectorAll(".art-head .lede, .art-tldr, .art-body :is(h2, h3, p, li, blockquote)").forEach((el) => {
      const t = el.innerText.trim();
      if (!t) return;
      parts.push(el.matches("h2") ? `## ${t}` : el.matches("h3") ? `### ${t}` : el.matches("li") ? `- ${t}` : t);
    });
    copy(parts.join("\n\n"), "copy");
  };
  const share = async () => {
    if (navigator.share) { try { await navigator.share({ title, url }); } catch {} return; }
    copy(url, "share");
  };
  const q = encodeURIComponent(`Read ${url} and give me the key points of "${title}", then help me apply them to my product.`);

  return (
    <div className="art-tools">
      <button type="button" className="at-btn" onClick={copyPage}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M0 0ZM7.5 3.375c0-1.036.84-1.875 1.875-1.875h.375a3.75 3.75 0 0 1 3.75 3.75v1.875C13.5 8.161 14.34 9 15.375 9h1.875A3.75 3.75 0 0 1 21 12.75v3.375C21 17.16 20.16 18 19.125 18h-9.75A1.875 1.875 0 0 1 7.5 16.125V3.375ZM15 5.25a5.23 5.23 0 0 0-1.279-3.434 9.768 9.768 0 0 1 6.963 6.963A5.23 5.23 0 0 0 17.25 7.5h-1.875A.375.375 0 0 1 15 7.125V5.25ZM4.875 6H6v10.125A3.375 3.375 0 0 0 9.375 19.5H16.5v1.125c0 1.035-.84 1.875-1.875 1.875h-9.75A1.875 1.875 0 0 1 3 20.625V7.875C3 6.839 3.84 6 4.875 6Z" /></svg><span className="at-sw"><span aria-hidden={done === "copy"}>Copy page</span><span aria-hidden={done !== "copy"}>Copied</span></span>
      </button>
      <button type="button" className="at-btn" onClick={share}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M0 0ZM15.75 4.5a3 3 0 1 1 .825 2.066l-8.421 4.679a3.002 3.002 0 0 1 0 1.51l8.421 4.679a3 3 0 1 1-.729 1.31l-8.421-4.678a3 3 0 1 1 0-4.132l8.421-4.679a3 3 0 0 1-.096-.755Z" /></svg><span className="at-sw"><span aria-hidden={done === "share"}>Share</span><span aria-hidden={done !== "share"}>Link copied</span></span>
      </button>
      <div className="at-ai" ref={wrap}>
        <button type="button" className="at-btn" aria-expanded={open} aria-controls="at-ai-menu" onClick={() => setOpen((v) => !v)}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M0 0ZM9 4.5a.75.75 0 0 1 .721.544l.813 2.846a3.75 3.75 0 0 0 2.576 2.576l2.846.813a.75.75 0 0 1 0 1.442l-2.846.813a3.75 3.75 0 0 0-2.576 2.576l-.813 2.846a.75.75 0 0 1-1.442 0l-.813-2.846a3.75 3.75 0 0 0-2.576-2.576l-2.846-.813a.75.75 0 0 1 0-1.442l2.846-.813A3.75 3.75 0 0 0 7.466 7.89l.813-2.846A.75.75 0 0 1 9 4.5ZM18 1.5a.75.75 0 0 1 .728.568l.258 1.036c.236.94.97 1.674 1.91 1.91l1.036.258a.75.75 0 0 1 0 1.456l-1.036.258c-.94.236-1.674.97-1.91 1.91l-.258 1.036a.75.75 0 0 1-1.456 0l-.258-1.036a2.625 2.625 0 0 0-1.91-1.91l-1.036-.258a.75.75 0 0 1 0-1.456l1.036-.258a2.625 2.625 0 0 0 1.91-1.91l.258-1.036A.75.75 0 0 1 18 1.5ZM16.5 15a.75.75 0 0 1 .712.513l.394 1.183c.15.447.5.799.948.948l1.183.395a.75.75 0 0 1 0 1.422l-1.183.395c-.447.15-.799.5-.948.948l-.395 1.183a.75.75 0 0 1-1.422 0l-.395-1.183a1.5 1.5 0 0 0-.948-.948l-1.183-.395a.75.75 0 0 1 0-1.422l1.183-.395c.447-.15.799-.5.948-.948l.395-1.183A.75.75 0 0 1 16.5 15Z" /></svg>Ask AI
        </button>
        <div className="at-menu" id="at-ai-menu" hidden={!open}>
          {AI.map(([name, href]) => (
            <a key={name} href={href(q)} target="_blank" rel="noopener noreferrer" onClick={() => setOpen(false)}>Ask {name}<span className="sr-only"> (opens in a new tab)</span></a>
          ))}
        </div>
      </div>
      <span className="sr-only" role="status">{done === "copy" ? "Page copied" : done === "share" ? "Link copied" : ""}</span>
    </div>
  );
}
