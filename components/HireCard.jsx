"use client";
import OnlineFace from "./OnlineFace";
import CallIcon from "./CallIcon";
import { EMAIL, SITE } from "../lib/site";
import { useCopyChip } from "./CopyChip";
import { copyText } from "../lib/copy";
import Verified from "./Verified";
import MsgLinks from "./MsgLinks";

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
            <p className="hire-name">Sam Vllaco<Verified /></p>
            <p className="hire-status">Open to new projects</p>
          </div>
        </div>
        <p className="hire-text">Need a product designed like this? Tell me what you are building.</p>
        <a className="hero2-btn hero2-btn-primary hire-btn" href="/book/">Discuss your project<CallIcon /></a>
        <button type="button" className="hire-copy" onClick={copy}>
          <span>{EMAIL}</span>
          <span className="sr-only">Copy email</span>{chip}
        </button>
        {live}
        {/* Message on X or Gmail (owner, 30 Nov 2026: "i want message on x telegram whatsapp gmail"; Telegram and WhatsApp
            skipped for now): two equal buttons under the email. Gmail opens a new message to Sam in Gmail. */}
        <MsgLinks />
      </div>
  );
}
