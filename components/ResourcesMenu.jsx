"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import MegaShell from "./MegaShell";
import BookThumb from "./BookThumb";
import { RESOURCE_MENU } from "../lib/resources";
import { TOOLS, toolHref, toolThumb } from "../lib/tools";

// "Resources" in the header (owner, 28 Nov 2026: back in the nav, without Insights, which has its own link): the book,
// the review, free prompts, the digital kit, the free audit, the Slop Score and the free tools. The label only opens
// the menu, no hub page link (owner, 25 Nov 2026).
// The free tools show as a row of screen thumbnails under the list (owner, 28 Nov 2026: "add free tools on resources
// as well, with thumbnails"), so the list itself leaves out its "Free design tools" line.
const TOOL_HREFS = TOOLS.map((t) => toolHref(t));
// The ebook is the fourth thumbnail in that row (owner, 29 Nov 2026: "do ebook as thumbnail as well, 4th"), with its
// price chip; the list above shows only what is left, and goes when nothing is.
const BOOK = RESOURCE_MENU.find((r) => r.href === "/fix-ai-slop-ui/");
const ITEMS = RESOURCE_MENU.filter((r) => r !== BOOK && r.href !== "/tools/" && !TOOL_HREFS.includes(r.href)).map((r) => [r.href, r.title, r.text, r.icon, r.tag]);
const CARDS = [
  ...TOOLS.filter((t) => t.menu !== false).map((t) => ({ key: t.slug, href: toolHref(t), name: t.name, img: toolThumb(t) })),
  ...(BOOK ? [{ key: "ebook", href: BOOK.href, name: BOOK.title, book: true, tag: BOOK.tag }] : []),
];

export default function ResourcesMenu() {
  const path = (usePathname() || "/").replace(/\/?$/, "/");
  return (
    <MegaShell id="mega-resources" label="Resources" href="/resources/">
      {(close) => (
        <div className="wrap mx-in mx-res">
          <div className="mx-main">
            {ITEMS.length ? (
              <>
                <div className="mx-k-row"><p className="mx-k">Learn and borrow</p></div>
                <ul className="mx-grid">
                  {ITEMS.map(([href, t, d, icon, tag]) => (
                    <li key={href}>
                      <Link prefetch={false} href={href} aria-current={path === href ? "page" : undefined} onClick={close}>
                        <i className="tg-ico mx-ico" aria-hidden="true"><svg viewBox="0 0 24 24"><path d={icon} /></svg></i>
                        <span><b>{t}{tag ? <span className="mega-pdf mega-gold">{tag}</span> : null}</b><em>{d}</em></span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </>
            ) : null}
            <div className={`mx-k-row mx-k-tools${ITEMS.length ? "" : " is-first"}`}><p className="mx-k">{ITEMS.length ? "Free tools, no sign-up" : "Learn and borrow"}</p><Link prefetch={false} className="mx-tools-all" href="/tools/" aria-current={path === "/tools/" ? "page" : undefined} onClick={close}>All {TOOLS.length} tools</Link></div>
            <ul className="mx-grid mx-tools mx-tools-row">
              {CARDS.map((c) => (
                <li key={c.key}>
                  <Link prefetch={false} href={c.href} aria-current={path === c.href ? "page" : undefined} onClick={close}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <span className="mx-thumb">{c.book ? <BookThumb /> : <img src={c.img} width="800" height="500" alt="" loading="eager" decoding="async" />}</span>
                    <span><b>{c.name}{c.tag ? <span className="mega-pdf mega-gold">{c.tag}</span> : null}</b></span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </MegaShell>
  );
}
