"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import MegaShell from "./MegaShell";
import CallIcon from "./CallIcon";
import { SERVICES, svcHref } from "../lib/services";
import { INDUSTRIES, MENU_COLS } from "../lib/industries";

// "Services" in the header. Opens a wide panel on hover, click or keyboard.

const ITEMS = SERVICES.flatMap((g) => g.items);
// [service id, icon path, one short line]
export const FEATURED = [
  ["saas-product-design", "M4 5h16v11H4zM4 9h16M8 20h8M12 16v4", "Web apps, from first flow to final screen."],
  ["dashboard-design", "M4 20V10M10 20V4M16 20v-7M22 20H2", "Dense numbers people can read at a glance."],
  ["ai-product-ux", "M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.7 1.5L21 18l-1.3.6L19 20l-.7-1.4L17 18l1.3-.5z", "Assistants that feel like part of the product."],
  ["mobile-app-design", "M8 3h8a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM11 18h2", "iOS and Android with native patterns."],
  ["ux-audit", "M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13zM15.5 15.5 21 21M8 10.5l2 2 3-3.5", "What to fix first, then the redesign."],
  ["design-systems", "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM16.5 13a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z", "Tokens and components your AI tools follow."],
  ["website-design", "M3 5h18v14H3zM3 9h18M7 7h.01M10 7h.01", "Marketing sites that explain the product."],
  ["landing-pages", "M12 3v12M7 10l5 5 5-5M5 21h14", "One page, one message, one action."],
];

export default function ServicesMenu() {
  const path = (usePathname() || "/").replace(/\/?$/, "/");
  return (
    <MegaShell id="mega-services" label="Services" href="/services/">
      {(close) => (
        <div className="wrap mx-in">
          {/* Columns like grafit.agency (owner, 27 Nov 2026): what I do in three groups, then who I do it for. */}
          <div className="mx-main mx-cols">
            {MENU_COLS.map((c) => (
              <div className="mx-col" key={c.k}>
                <p className="mx-k">{c.k}</p>
                <ul>
                  {c.ids.map((sid) => {
                    const it = ITEMS.find((x) => x.id === sid);
                    if (!it) return null;
                    const href = svcHref(sid);
                    return <li key={sid}><Link prefetch={false} href={href} aria-current={path === href ? "page" : undefined} onClick={close}>{it.name}</Link></li>;
                  })}
                </ul>
              </div>
            ))}
            <div className="mx-col mx-who">
              <p className="mx-k">Who I work with</p>
              <ul>
                {INDUSTRIES.map((x) => (
                  <li key={x.id}><Link prefetch={false} href={`/for/${x.id}/`} aria-current={path === `/for/${x.id}/` ? "page" : undefined} onClick={close}><i className="tg-ico mx-ico" aria-hidden="true"><svg viewBox="0 0 24 24"><path d={x.icon} /></svg></i>{x.name}</Link></li>
                ))}
              </ul>
            </div>
          </div>
          <aside className="mx-side mx-call dark-island">
            <div className="mx-call-sky">
              {/* Sam's design work playing instead of his photo (owner, 27 Nov 2026: "add animated design screens here instead of me").
                  The panel is built on first open, so the clip only loads then. */}
              <video src="/work/marketing-dashboard-hover.mp4" poster="/work/marketing-dashboard-700.webp" width="960" height="720" muted loop autoPlay playsInline preload="metadata" aria-hidden="true" />
              <span className="mx-live"><i aria-hidden="true" />1 to 2 new projects at a time</span>
            </div>
            <p className="mx-side-t">Users get lost. Sign-ups stall. <span>It still looks unfinished.</span></p>
            <p className="mx-side-p">That is a design problem, and design fixes it. In 30 minutes I&rsquo;ll show you which screens to fix first.</p>
            <a className="hero2-btn hero2-btn-primary" href="/book/">Start a project<CallIcon /></a>
          </aside>
        </div>
      )}
    </MegaShell>
  );
}
