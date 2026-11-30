"use client";
import OnlineFace from "./OnlineFace";
import CallIcon from "./CallIcon";
import { EMAIL, SITE } from "../lib/site";
import { useCopyChip } from "./CopyChip";
import { copyText } from "../lib/copy";

// Card with Sam's photo and ways to get in touch. `wide` lays it out in one row.
export default function HireCard({ wide = false }) {
  const { chip, live, start } = useCopyChip();
  async function copy(e) {
    if (await copyText(EMAIL, e.currentTarget.querySelector("span"))) start();
  }
  return (
      <div className={`hire${wide ? " hire-wide" : ""}`}>
        <div className="hire-top">
          <OnlineFace size={56} alt="Sam Vllaco" lazy={false} />
          <div>
            <p className="hire-name">Sam Vllaco<svg viewBox="0 0 24 24" width="20" height="20" role="img" aria-label="Verified"><path fill="#3b9bff" d="M12 1.800l2.500 1.800 3.100-.100 1 2.900 2.500 1.800-1 2.900 1 2.900-2.500 1.800-1 2.900-3.100-.100L12 21.400l-2.500-1.800-3.100.100-1-2.900L2.900 15l1-2.900-1-2.900 2.500-1.800 1-2.900 3.100.100L12 1.800Z" /><path fill="none" stroke="#fff" strokeWidth="2.200" strokeLinecap="round" strokeLinejoin="round" d="m8.300 12.200 2.500 2.500 4.900-5.200" /></svg></p>
            <p className="hire-status">Open to new projects</p>
          </div>
        </div>
        <p className="hire-text">Need a product designed like this? Tell me what you are building.</p>
        <a className="hero2-btn hero2-btn-primary hire-btn" href="/book/">Start a project<CallIcon /></a>
        <button type="button" className="hire-copy" onClick={copy}>
          <span>{EMAIL}</span>
          <span className="sr-only">Copy email</span>{chip}
        </button>
        {live}
        {/* Message on X or Gmail (owner, 30 Nov 2026: "i want message on x telegram whatsapp gmail"; Telegram and WhatsApp
            skipped for now): two equal buttons under the email. Gmail opens a new message to Sam in Gmail. */}
        <div className="hire-msg">
          <a href={SITE.links.x} target="_blank" rel="me noopener noreferrer" aria-label="Message me on X (opens in a new tab)">
            <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path fill="currentColor" d="M17.75 3h3.07l-6.71 7.67L22 21h-6.18l-4.84-6.33L5.44 21H2.37l7.18-8.2L2 3h6.34l4.37 5.78zm-1.08 16.2h1.7L7.4 4.73H5.58z" /></svg>X
          </a>
          <a href={`https://mail.google.com/mail/?view=cm&to=${EMAIL}`} target="_blank" rel="noopener noreferrer" aria-label="Email me in Gmail (opens in a new tab)">
            <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></svg>Gmail
          </a>
        </div>
      </div>
  );
}
