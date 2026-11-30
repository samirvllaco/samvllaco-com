"use client";
import { EMAIL } from "../lib/site";
import { useCopyChip } from "./CopyChip";
import { copyText } from "../lib/copy";

export default function CopyEmailInline({ icon = false }) {
  const { chip, live, start } = useCopyChip();
  async function copy(e) {
    if (await copyText(EMAIL, e.currentTarget.querySelector("span"))) start();
  }
  return (
    <>
      <button type="button" className="hp-copy" onClick={copy}>
        {icon ? <i className="tg-ico" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M0 0ZM1.5 8.67v8.58a3 3 0 0 0 3 3h15a3 3 0 0 0 3-3V8.67l-8.928 5.493a3 3 0 0 1-3.144 0L1.5 8.67ZM22.5 6.908V6.75a3 3 0 0 0-3-3h-15a3 3 0 0 0-3 3v.158l9.714 5.978a1.5 1.5 0 0 0 1.572 0L22.5 6.908Z" /></svg></i> : null}<span>{EMAIL}</span><span className="sr-only">Copy email</span>{chip}
      </button>
      {live}
    </>
  );
}
