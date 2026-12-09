import fs from "fs";
import path from "path";
import ScrollText from "../../components/ScrollText";
import { MarkerText, Mark } from "../../components/MarkerText";
import Link from "next/link";
import AboutPortrait from "../../components/AboutPortrait";
import AboutBadge from "../../components/AboutBadge";
import AboutMotion from "../../components/AboutMotion";
import PageHead from "../../components/PageHead";
import { SITE } from "../../lib/site";
import { share, PERSON_ID } from "../../lib/seo";
import JsonLd from "../../components/JsonLd";
import CallIcon from "../../components/CallIcon";
import PhoneApps from "../../components/PhoneApps";
import { WORK } from "../../lib/work";
import TimezoneCard from "../../components/TimezoneCard";
import HeroQuote, { QUOTE_DAY } from "../../components/HeroQuote";

export const metadata = {
  title: { absolute: "About Sam Vllaco, Product Designer" },
  description: "Sam Vllaco (Samir Vllaco) is a product designer in Tirana with 10 years designing SaaS, AI, fintech and health products for teams in the US and Europe.",
  alternates: { canonical: "/about/" },
  ...share({ title: "About Sam Vllaco, Product Designer", description: "10 years designing SaaS, AI, fintech and health products. One designer from first call to handover.", url: "/about/" }),
};

const AB = "chrome";
// Highlights stay neutral; About underlines use the shared silver chrome material.
const HL = "var(--gray-500)"; // grey highlight token (DESIGN.md › Color)
const PARTS = [
  { id: "who", mark: { p: "people still don't get it", type: "highlight", color: HL }, a: "Who", b: "I am", d: "M0 0ZM7.5 6a4.5 4.5 0 1 1 9 0 4.5 4.5 0 0 1-9 0ZM3.751 20.105a8.25 8.25 0 0 1 16.498 0 .75.75 0 0 1-.437.695A18.683 18.683 0 0 1 12 22.5c-2.786 0-5.433-.608-7.812-1.7a.75.75 0 0 1-.437-.695Z", text: "I'm Samir Vllaco, Sam online. I've designed for clients for more than 10 years, and most founders call me at the same moment: the product works, but people still don't get it. I make it clear first, then I make it feel good to use. 573 clients and over 10,000 screens later, that is still the part of the job I like most.", note: "Glad you found me." },
  { id: "work", pic: ["ai3", "55% 30%"], mark: { p: "nothing gets lost in a handoff", type: "underline", color: AB }, a: "What", b: "I design", d: "M0 0ZM1.5 7.125c0-1.036.84-1.875 1.875-1.875h6c1.036 0 1.875.84 1.875 1.875v3.75c0 1.036-.84 1.875-1.875 1.875h-6A1.875 1.875 0 0 1 1.5 10.875v-3.75Zm12 1.5c0-1.036.84-1.875 1.875-1.875h5.25c1.035 0 1.875.84 1.875 1.875v8.25c0 1.035-.84 1.875-1.875 1.875h-5.25a1.875 1.875 0 0 1-1.875-1.875v-8.25ZM3 16.125c0-1.036.84-1.875 1.875-1.875h5.25c1.036 0 1.875.84 1.875 1.875v2.25c0 1.035-.84 1.875-1.875 1.875h-5.25A1.875 1.875 0 0 1 3 18.375v-2.25Z", text: "SaaS platforms, AI products, dashboards, mobile apps and the websites that sell them, for teams in fintech, health, legal and e-commerce, Y Combinator startups among them. I've designed under HIPAA, shipped a payments product and tested the work with real users. I take your product from the first flow to the last screen in one design system, and I build the front end too, so nothing gets lost in a handoff.", note: "One person, first call to last file." },
  { id: "build", mark: { p: "the same care", type: "highlight", color: HL }, a: "How", b: "it started", d: "M0 0Zm11.54 22.351.07.04.028.016a.76.76 0 0 0 .723 0l.028-.015.071-.041a16.975 16.975 0 0 0 1.144-.742 19.58 19.58 0 0 0 2.683-2.282c1.944-1.99 3.963-4.98 3.963-8.827a8.25 8.25 0 0 0-16.5 0c0 3.846 2.02 6.837 3.963 8.827a19.58 19.58 0 0 0 2.682 2.282 16.975 16.975 0 0 0 1.145.742ZM12 13.5a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z", text: "I started designing in 2013 in Prizren, Kosovo, making logos and posters for friends. In 2015 someone paid me for a design for the first time, and it became my work. Since then I've worked with 573 clients and helped ship products used by 100,000+ people, one of them an award winner. I still remember the first founder who trusted me with their product, so I give yours the same care.", note: "From Prizren, for builders everywhere." },
  { id: "where", mark: { p: "my working hours always overlap with yours", type: "underline", color: AB }, a: "Where", b: "I work", d: "M0 0ZM21.721 12.752a9.711 9.711 0 0 0-.945-5.003 12.754 12.754 0 0 1-4.339 2.708 18.991 18.991 0 0 1-.214 4.772 17.165 17.165 0 0 0 5.498-2.477ZM14.634 15.55a17.324 17.324 0 0 0 .332-4.647c-.952.227-1.945.347-2.966.347-1.021 0-2.014-.12-2.966-.347a17.515 17.515 0 0 0 .332 4.647 17.385 17.385 0 0 0 5.268 0ZM9.772 17.119a18.963 18.963 0 0 0 4.456 0A17.182 17.182 0 0 1 12 21.724a17.18 17.18 0 0 1-2.228-4.605ZM7.777 15.23a18.87 18.87 0 0 1-.214-4.774 12.753 12.753 0 0 1-4.34-2.708 9.711 9.711 0 0 0-.944 5.004 17.165 17.165 0 0 0 5.498 2.477ZM21.356 14.752a9.765 9.765 0 0 1-7.478 6.817 18.64 18.64 0 0 0 1.988-4.718 18.627 18.627 0 0 0 5.49-2.098ZM2.644 14.752c1.682.971 3.53 1.688 5.49 2.099a18.64 18.64 0 0 0 1.988 4.718 9.765 9.765 0 0 1-7.478-6.816ZM13.878 2.43a9.755 9.755 0 0 1 6.116 3.986 11.267 11.267 0 0 1-3.746 2.504 18.63 18.63 0 0 0-2.37-6.49ZM12 2.276a17.152 17.152 0 0 1 2.805 7.121c-.897.23-1.837.353-2.805.353-.968 0-1.908-.122-2.805-.353A17.151 17.151 0 0 1 12 2.276ZM10.122 2.43a18.629 18.629 0 0 0-2.37 6.49 11.266 11.266 0 0 1-3.746-2.504 9.754 9.754 0 0 1 6.116-3.985Z", text: "I lived and worked in Prizren until 2026, when I moved to Tirana, Albania. From here I work remotely with teams in the US, Europe, Canada, Australia and the UAE. Your morning is my afternoon, so my working hours always overlap with yours and you can reach me during your working day.", note: "Same hours, half the noise." },
];
const has = (id) => ["webp", "png"].find((e) => fs.existsSync(path.join(process.cwd(), "public", "about", `${id}.${e}`)));

export default function About() {
  return (
    <div className="wrap page pg">
      <JsonLd data={{ "@context": "https://schema.org", "@type": "ProfilePage", "@id": `${SITE.url}/about/#page`, url: `${SITE.url}/about/`, name: "About Sam Vllaco", mainEntity: { "@id": PERSON_ID } }} />
      {/* Design and build (owner, 29 Nov 2026: "should say I design and develop your app and make it production ready"). */}
      <PageHead crumb="About" href="/about/" a="I design your app." b="Then I build it, production ready" />
      <div className="ab-wrap">
      <div className="ab-photo">
        <AboutBadge><AboutPortrait /></AboutBadge>
        {/* The year follows the story part being read and can be dragged (AboutMotion.jsx); the server shows today. */}
        <p className="ab-year" role="slider" tabIndex={0} aria-label="Year in Sam's story" aria-valuemin={2013} aria-valuemax={new Date().getFullYear()} aria-valuenow={new Date().getFullYear()}><span className="ab-year-n">{new Date().getFullYear()}</span><span className="ab-year-t"><span>Moved to Tirana in 2026, working with US and EU teams</span></span><span className="ab-ruler" aria-hidden="true"><span className="ab-step" data-step="-1">&lsaquo;</span><span className="ab-ticks">{Array.from({ length: new Date().getFullYear() - 2012 }, (_, i) => <i key={i} />)}<b /></span><span className="ab-step" data-step="1">&rsaquo;</span></span><span className="ab-year-hint" aria-hidden="true">Drag or swipe the year</span></p>
      </div>
      <AboutMotion />
      <div className="ab">
        {PARTS.map((p) => {
          const ext = has(p.id);
          return (
            <section className="ab-part" key={p.id} aria-labelledby={`ab-${p.id}`}>
              <h2 id={`ab-${p.id}`}>
                <i className="tg-ico ab-tile" aria-hidden="true"><svg viewBox="0 0 24 24"><path d={p.d} /></svg></i>
                {p.a}{" "}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {ext ? <img className="ab-ico" src={`/about/${p.id}.${ext}`} width="160" height="160" alt="" /> : null}
                <span className="t2">{p.b}</span>
              </h2>
              <div className="ab-body">
                <ScrollText className="ab-text" text={p.text} mark={p.mark} />
                <p className="ab-note scr">{p.note}</p>
                {p.id === "where" ? <TimezoneCard /> : null}
                {/* Only the moodboard photo stays besides the portrait (owner, 27 Nov 2026: "this picture is enough, remove all other pictures, keep these 2 only") */}
                {p.pic ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img className="ab-pic" src={`/me/ai/${p.pic[0]}.webp?v=1`} width="1000" height="1000" alt="" loading="lazy" decoding="async" style={{ objectPosition: p.pic[1] }} />
                ) : null}
              </div>
            </section>
          );
        })}
        {/* Quote of the day (owner, 9 Dec 2026: "add quotes on about page or services page remove from home"): moved from
            the home hero, the same daily rotation (HeroQuote.jsx, public/quotes.json), closing the story before the CTA. */}
        <div className="ab-close">
          <figure className="hero-quote ab-quote" id="hq">
            <blockquote><p><span className="hq-t" suppressHydrationWarning>&ldquo;Good design is good business.&rdquo;</span></p></blockquote>
            <figcaption><span className="hq-by" suppressHydrationWarning>Thomas J. Watson Jr., IBM</span></figcaption>
          </figure>
          <script dangerouslySetInnerHTML={{ __html: QUOTE_DAY }} />
          <HeroQuote />
          <p className="ab-end">
            <Link prefetch={false} className="hero2-btn hero2-btn-primary" href="/book/">Tell me what you're building</Link>
          </p>
        </div>
      </div>
      </div>

      {/* The work, screen by screen (owner, 30 Nov 2026: "show scrollable design screens on mobile and desktop on about as
          well, I want to be tied and productized"): the same swipe cards as the Mobile and Desktop filters on /work/. */}
      <section className="ab-work" aria-labelledby="ab-work-h">
        <header className="ab-work-head">
          <h2 id="ab-work-h">My work, <span className="t2">screen by screen</span></h2>
          <p>Swipe through the screens I designed. Click a screen to see it full size, or open the case study under it.</p>
        </header>
        <h3 className="ab-work-k">Web apps and sites</h3>
        <PhoneApps items={WORK.filter((w) => w.platform === "desktop").slice(0, 4)} desk />
        <h3 className="ab-work-k">Mobile apps</h3>
        {/* Two phones and the way to the rest fill one row of four (owner, Loom 1 Dec 2026: "smaller ... fit much more"). */}
        <div className="ab-mob">
          <PhoneApps items={WORK.filter((w) => w.platform === "mobile")} />
          <div className="ab-work-all">
            <p className="ab-work-all-k">{WORK.length} projects</p>
            <p className="ab-work-all-t">SaaS, dashboards, fintech, marketplaces, law firms and mobile apps, each with the problem and how I solved it.</p>
            <Link prefetch={false} className="hero2-btn hero2-btn-light" href="/work/">View all work</Link>
          </div>
        </div>
      </section>

      {/* Moved here from the home page (owner, 27 Nov 2026) */}
      {/* A white band on every page (owner, 28 Nov 2026) */}
      {/* "Sound familiar?" (PainStory) is off the About page (owner, 29 Nov 2026: "remove sound familiar from about"). */}

      {/* "How I work" and "Working with me" are hidden (owner, 27 Nov 2026: "hide those") */}
      {/* "Pick your designer" is removed (owner, 28 Nov 2026: "hide, remove this completely") */}
    </div>
  );
}
