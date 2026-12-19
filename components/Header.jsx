import Link from "next/link";
import CallIcon from "./CallIcon";
import SoundToggle from "./SoundToggle";
import ServicesMenu from "./ServicesMenu";
import ResourcesMenu from "./ResourcesMenu";
import HeaderScroll from "./HeaderScroll";
import BrandFace from "./BrandFace";
import LiquidMark from "./LiquidMark";
import MetalBadge from "./MetalBadge";
import { EMAIL } from "../lib/site";
import HeadCta from "./HeadCta";
import MobileMenu from "./MobileMenu";
import { MAIN_NAV } from "../lib/nav";
import Roll from "./Roll";
import NavGlow from "./NavGlow";
import { WORK } from "../lib/work";

// Short nav (owner, 27 Nov 2026: "some items can be only on footer, nav can have a direct link to insights"): Services,
// Work, Insights, Resources (a menu, owner 28 Nov 2026) and About; the button starts a project.
const NAV = MAIN_NAV.filter((n) => !n.menu);
// Phone menu carousel (owner, 7 Dec 2026: "on navigation show carousel of projects for ux"): the UX case studies from WORK,
// only what the card needs, so the menu does not carry the long case study text.
const MENU_WORK = WORK.filter((w) => !w.tags.includes("Social media")).slice(0, 8)
  .map((w) => ({ slug: w.slug, title: w.title, tag: w.tags[0], img: w.small, w: w.smallW, h: Math.round((w.smallW * w.h) / w.w) }));

export default function Header() {
  return (
    <>
    {/* Progressive blur under an open big menu (owner, 4 Dec 2026: "when mega menu opens blur the hero creatively"). */}
    <div className="mega-veil" aria-hidden="true"><i /><i /><i /><i /></div>
    <header className="site-header">
      <HeaderScroll />
      {/* Top bar (senior designer's Loom, 30 Nov 2026: "a shorter title and an action button that is low-opacity white,
          Apple style, clickable; a bit darker so it stands apart"). One short line and a small key that wipes in. */}
      <a className="top-note" href="/free-audit/">
        {/* Liquid metal on the badge (owner, 19 Dec 2026). The `.top-note .top-badge` styles had been in the sheet
            since the bar was built without anything rendering them; this is that slot, now filled. */}
        <MetalBadge>New</MetalBadge>
        <span className="tn-t">Is your UX losing sign-ups?</span>
        <span className="tn-btn">Free UX audit<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg></span>
      </a>
      <div className="wrap head-row">
        <Link prefetch={false} className="brand-me" href="/">
          <BrandFace />
          {/* Liquid metal on hover (owner, 18 Dec 2026). hoverOnly: the context is built on pointer enter and torn
              down on leave, and never on touch, so the header keeps its load budget on every page. */}
          <LiquidMark text="Sam" hoverOnly className="brand-lqm" fallback={<span className="brand-word">Sam</span>}
            params={{ repetition: 1.4, softness: .5, shiftRed: .24, shiftBlue: -.24, distortion: .06, contour: .35, angle: 0 }} />
          <span className="sr-only"> Vllaco, home</span>
          {/* Tooltip (owner, 30 Nov 2026: "when people hover here also add a tooltip"): says where the logo goes. */}
          <span className="brand-tip" aria-hidden="true">Home</span>
        </Link>
        <nav className="head-nav" aria-label="Main">
          <NavGlow />
          <ServicesMenu />
          {NAV.flatMap((n) => {
            const link = (
              <Link prefetch={false} key={n.href} href={n.href}>
                {n.dot ? <i className="nav-dot" aria-hidden="true" /> : null}
                <Roll>{n.label}</Roll>
                {n.badge ? <MetalBadge>{n.badge}</MetalBadge> : null}
              </Link>
            );
            return n.href === "/about/" ? [<ResourcesMenu key="res" />, link] : [link];
          })}
        </nav>
        <div className="head-end">
          {/* The sound switch sits last on the row (owner, 9 Dec 2026: "sound is not aligned and is floating"): on the home
              page the CTA holds its place invisibly while the hero's button shows, which left the switch floating in front of
              an empty slot. Last, it always sits on the row's right edge. */}
          <HeadCta />
          <SoundToggle />
          <MobileMenu projects={MENU_WORK} />
        </div>
      </div>
    </header>
    </>
  );
}
