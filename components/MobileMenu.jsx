"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { BOOK_URL } from "../lib/site";
import CallIcon from "./CallIcon";
import { FEATURED } from "./ServicesMenu";
import { PUBLIC_SERVICES as SERVICES, svcHref } from "../lib/services";
import { RESOURCE_MENU } from "../lib/resources";
import { TOOLS, toolHref } from "../lib/tools";
import { INDUSTRIES } from "../lib/industries";

const SERVICE_ICONS = Object.fromEntries(FEATURED);
const SERVICE_FALLBACK_ICON = SERVICE_ICONS["website-development"];
// Nested pages for the two menus that open a big panel on desktop.
const SUB = {
  "/services/": {
    items: [
      { href: "/services/", label: "All services", icon: "M0 0ZM3 6a3 3 0 0 1 3-3h2.25a3 3 0 0 1 3 3v2.25a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V6Zm9.75 0a3 3 0 0 1 3-3H18a3 3 0 0 1 3 3v2.25a3 3 0 0 1-3 3h-2.25a3 3 0 0 1-3-3V6ZM3 15.75a3 3 0 0 1 3-3h2.25a3 3 0 0 1 3 3V18a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3v-2.25Zm9.75 0a3 3 0 0 1 3-3H18a3 3 0 0 1 3 3V18a3 3 0 0 1-3 3h-2.25a3 3 0 0 1-3-3v-2.25Z" },
      { href: "/pricing/", label: "Pricing and plans", icon: SERVICE_FALLBACK_ICON },
      ...SERVICES.flatMap((g) => [{ head: g.title }, ...g.items.map((item) => ({ href: svcHref(item.id), label: item.name, icon: SERVICE_ICONS[item.id] || SERVICE_FALLBACK_ICON }))]),
      { head: "Who I work with" },
      ...INDUSTRIES.map((x) => ({ href: `/for/${x.id}/`, label: x.name, icon: x.icon })),
    ],
  },
  // Services (owner, 27 Nov 2026), Resources and Free tools only open their list here; they no longer link to a hub page (owner, 25 Nov 2026).
  // Resources has its own page again (owner, 30 Nov 2026: "where is resources single page, it should be clickable").
  "/resources/": { items: [{ href: "/resources/", label: "All resources", icon: "M0 0ZM3 6a3 3 0 0 1 3-3h2.25a3 3 0 0 1 3 3v2.25a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V6Zm9.75 0a3 3 0 0 1 3-3H18a3 3 0 0 1 3 3v2.25a3 3 0 0 1-3 3h-2.25a3 3 0 0 1-3-3V6ZM3 15.75a3 3 0 0 1 3-3h2.25a3 3 0 0 1 3 3V18a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3v-2.25Zm9.75 0a3 3 0 0 1 3-3H18a3 3 0 0 1 3 3V18a3 3 0 0 1-3 3h-2.25a3 3 0 0 1-3-3v-2.25Z" }, ...RESOURCE_MENU.filter((r) => r.href !== "/resources/").map((r) => ({ href: r.href, label: r.title, icon: r.icon, tag: r.tag }))] },
  "/tools/": { items: TOOLS.map((t) => ({ href: toolHref(t), label: t.name, icon: t.icon })) },
};

const LINKS = [
  { href: "/services/", label: "Services", menu: true },
  { href: "/work/", label: "Work" },
  { href: "/pricing/", label: "Pricing" },
  { href: "/writing/", label: "Insights" },
  { href: "/resources/", label: "Resources", menu: true },
  { href: "/about/", label: "About" },
  // Free tools live inside Resources, as on desktop (owner, 28 Nov 2026: "fix all half things"; it was listed twice).
];

// Hamburger menu for phones and small tablets. The desktop nav is hidden at the same width.
export default function MobileMenu({ projects = [] }) {
  const [open, setOpen] = useState(false);
  const path = usePathname() || "";
  const btn = useRef(null);
  const [ready, setReady] = useState(false);
  const [spot, setSpot] = useState(null);
  const [sub, setSub] = useState(null); // which nested list is open
  const [shut, setShut] = useState(false); // short close animation before the sheet hides
  const was = useRef(false);
  // The sheet is built the first time the menu opens, so it costs nothing on page load.
  useEffect(() => { if (open) setReady(true); }, [open]);
  const onBook = path.replace(/\/$/, "") === "/fix-ai-slop-ui";
  const isHere = (href) => !href.includes("#") && path.replace(/\/?$/, "/") === href;

  useEffect(() => { setOpen(false); }, [path]);
  useLayoutEffect(() => {
    if (open) { was.current = true; setShut(false); return; }
    if (!was.current) return;
    was.current = false; setShut(true);
    const t = setTimeout(() => { setShut(false); setSub(null); }, 220);
    return () => clearTimeout(t);
  }, [open]);
  // The close button sits exactly where the hamburger was, so the menu closes without moving the pointer or thumb.
  const place = () => { const r = btn.current?.getBoundingClientRect(); if (r) setSpot({ "--bx-t": `${r.top}px`, "--bx-l": `${r.left}px`, "--bx-s": `${r.width}px` }); };
  useEffect(() => {
    if (!open) return;
    place();
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [open]);
  // The page stays in "menu open" mode until the close animation ends, so nothing pops over the sheet as it leaves.
  useLayoutEffect(() => { document.documentElement.classList.toggle("mm-open", open || shut); }, [open, shut]);
  useEffect(() => {
    if (!open) return;
    const sheet = document.getElementById("mm-sheet");
    if (!sheet) return;
    const focusable = () => Array.from(sheet.querySelectorAll('a[href], button:not([disabled]), [tabindex="0"]')).filter(el => el.getClientRects().length && !el.closest("[hidden], [inert]"));
    const frame = requestAnimationFrame(() => focusable()[0]?.focus());
    const onKey = (e) => {
      if (e.key === "Escape") { e.preventDefault(); setOpen(false); btn.current?.focus(); return; }
      if (e.key !== "Tab") return;
      const items = focusable();
      if (!items.length) { e.preventDefault(); return; }
      const first = items[0], last = items[items.length - 1];
      if (!sheet.contains(document.activeElement) || (e.shiftKey && document.activeElement === first) || (!e.shiftKey && document.activeElement === last)) {
        e.preventDefault();
        (e.shiftKey ? last : first).focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => { cancelAnimationFrame(frame); window.removeEventListener("keydown", onKey); };
  }, [open]);

  return (
    <>
      <button ref={btn} type="button" className="mm-btn" aria-expanded={open} aria-controls="mm-sheet" aria-label={open ? "Menu open" : "Open menu"} onPointerEnter={() => setReady(true)} onPointerDown={() => setReady(true)} onFocus={() => setReady(true)} onClick={() => { setReady(true); place(); setOpen(true); }}>
        <span aria-hidden="true" /><span aria-hidden="true" />
      </button>
      {ready ? createPortal(<div id="mm-sheet" className={`mm-sheet${open ? " is-open" : ""}${shut ? " is-closing" : ""}${spot ? " has-spot" : ""}`} style={spot || undefined} hidden={!open && !shut} role="dialog" aria-modal="true" aria-label="Menu" onClick={(e) => { if (e.target === e.currentTarget) { setOpen(false); btn.current?.focus(); } }}>
        {/* Outside the panel, so the panel's drop-in motion never moves it */}
        <button type="button" className="mm-x" aria-label="Close menu" onClick={() => { setOpen(false); btn.current?.focus(); }}>
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
        </button>
        <div className="mm-panel">
          <div className="mm-top">
            <span>Menu</span>
          </div>
          <nav aria-label="Mobile">
            <ul>
              {LINKS.map((l) => {
                const here = path.startsWith(l.href);
                return (
                  <li key={l.href} className={SUB[l.href] ? `mm-has${sub === l.href ? " is-sub" : ""}` : undefined}>
                    {l.menu ? (
                      <div className="mm-row">
                        <button type="button" className="mm-name" aria-expanded={sub === l.href} aria-controls={`mm-sub-${l.label}`} onClick={() => setSub(sub === l.href ? null : l.href)}>
                          {l.label}
                          <svg className="mm-chev" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                        </button>
                      </div>
                    ) : (
                    <div className="mm-row">
                      <Link prefetch={false} href={l.href} aria-current={here ? "page" : undefined} onClick={() => setOpen(false)}>
                        {l.dot ? <i className="nav-dot" aria-hidden="true" /> : null}
                        {l.label}
                        {l.tag ? <span className="top-badge">{l.tag}</span> : null}
                        {/* Single pages carry no icon; only items that open a sub-list show a chevron (owner, 29 Nov 2026: "no dropdown no arrow"). */}
                      </Link>
                      {SUB[l.href] ? (
                        <button type="button" className="mm-tog" aria-expanded={sub === l.href} aria-controls={`mm-sub-${l.label}`} onClick={() => setSub(sub === l.href ? null : l.href)}>
                          <span className="sr-only">{sub === l.href ? "Hide" : "Show"} {l.label} pages</span>
                          <svg className="mm-chev" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                        </button>
                      ) : null}
                    </div>
                    )}
                    {SUB[l.href] ? (
                      <div className="mm-sub" id={`mm-sub-${l.label}`} hidden={sub !== l.href}>
                        <ul>
                          {SUB[l.href].items.map((it) => it.head ? <li key={it.head} className="mm-sub-k">{it.head}</li> : (
                            <li key={it.href}>
                              <Link prefetch={false} href={it.href} aria-current={isHere(it.href) ? "page" : undefined} onClick={() => setOpen(false)}>
                                <i className="tg-ico" aria-hidden="true"><svg viewBox="0 0 24 24"><path d={it.icon} /></svg></i>
                                {it.label}
                                {it.tag ? <span className="top-badge">{it.tag}</span> : null}
                              </Link>
                            </li>
                          ))}
                          {SUB[l.href].all ? (
                          <li className="mm-sub-all">
                            <Link prefetch={false} href={SUB[l.href].all.href} onClick={() => setOpen(false)}>{SUB[l.href].all.label}<svg className="mm-arr" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg></Link>
                          </li>
                          ) : null}
                        </ul>
                      </div>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          </nav>
          {projects.length ? (
            <div className="mm-work">
              <div className="mm-work-head"><span>UX case studies</span><Link prefetch={false} href="/work/" onClick={() => setOpen(false)}>All work</Link></div>
              <ul data-drag aria-label="UX case studies">
                {projects.map((w) => (
                  <li key={w.slug}>
                    <Link prefetch={false} href={`/work/${w.slug}/`} onClick={() => setOpen(false)}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={w.img} width={w.w} height={w.h} alt="" loading="lazy" decoding="async" draggable="false" />
                      <b>{w.title}</b>
                      <em>{w.tag}</em>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          <div className="mm-cta">
            {onBook
              ? <a className="hero2-btn hero2-btn-primary" href={BOOK_URL} target="_blank" rel="noopener">Buy the e-book for $12.99</a>
              : <a className="hero2-btn hero2-btn-primary" href="/book/" onClick={() => setOpen(false)}>Discuss your project<CallIcon /></a>}
          </div>
        </div>
      </div>, document.body) : null}
    </>
  );
}
