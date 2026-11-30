import { EMAIL } from "../lib/site";

// "Know a great resource?" band under the directory (owner, 30 Nov 2026, after uxpeak's "Help us grow this list"). Opens
// a new Gmail message to Sam with the subject filled in.
export default function DirSuggest() {
  const href = `https://mail.google.com/mail/?view=cm&to=${EMAIL}&su=${encodeURIComponent("Resource for samvllaco.com")}`;
  return (
    <div className="dir-suggest">
      <div>
        <p className="case-eyebrow">Know a great resource?</p>
        <h2>Help me grow this list</h2>
        <p>Found a tool or plugin that made your design work easier? Send it over and I&rsquo;ll add it if it earns a spot.</p>
      </div>
      <a className="hero2-btn hero2-btn-light" href={href} target="_blank" rel="noopener noreferrer">Suggest a resource<span className="sr-only"> (opens Gmail in a new tab)</span>
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
      </a>
    </div>
  );
}
