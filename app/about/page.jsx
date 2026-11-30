import fs from "fs";
import path from "path";
import ScrollText from "../../components/ScrollText";
import { MarkerText, Mark } from "../../components/MarkerText";
import Link from "next/link";
import AboutPortrait from "../../components/AboutPortrait";
import AboutMotion from "../../components/AboutMotion";
import PageHead from "../../components/PageHead";
import { SITE } from "../../lib/site";
import { share, PERSON_ID } from "../../lib/seo";
import JsonLd from "../../components/JsonLd";
import CallIcon from "../../components/CallIcon";
import PhoneApps from "../../components/PhoneApps";
import { WORK } from "../../lib/work";

export const metadata = {
  title: { absolute: "About Sam Vllaco, Product Designer" },
  description: "Sam Vllaco (Samir Vllaco) is a product designer in Tirana with 10 years designing SaaS, AI, fintech and health products for teams in the US and Europe.",
  alternates: { canonical: "/about/" },
  ...share({ title: "About Sam Vllaco, Product Designer", description: "10 years designing SaaS, AI, fintech and health products. One designer from first call to handover.", url: "/about/" }),
};

const AB = "#62c1fd";
// Highlights are plain grey (owner, 30 Nov 2026: "this highlight is off, use simple grayscale"); underlines keep the blue.
const HL = "var(--gray-500)"; // grey highlight token (DESIGN.md › Color)
const PARTS = [
  { id: "who", mark: { p: "people still don't get it", type: "highlight", color: HL }, a: "Who", b: "I am", d: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4.4 3.6-7 8-7s8 2.6 8 7", text: "I'm Samir Vllaco, Sam online. I've designed for clients for more than 10 years, and most founders call me at the same moment: the product works, but people still don't get it. I make it clear first, then I make it feel good to use. 573 clients and over 10,000 screens later, that is still the part of the job I like most.", note: "Glad you found me." },
  { id: "work", pic: ["ai3", "55% 30%"], mark: { p: "nothing gets lost in a handoff", type: "underline", color: AB }, a: "What", b: "I design", d: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM16.5 13a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z", text: "SaaS platforms, AI products, dashboards, mobile apps and the websites that sell them, for teams in fintech, health, legal, cybersecurity and e-commerce. I take your product from the first flow to the last screen, keep it in one design system your developers can follow, and I can build the front end too, so nothing gets lost in a handoff.", note: "One person, first call to last file." },
  { id: "build", mark: { p: "the same care", type: "highlight", color: HL }, a: "How", b: "it started", d: "M12 21s-7-6.2-7-11.5A7 7 0 0 1 12 2.5a7 7 0 0 1 7 7C19 14.8 12 21 12 21zM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z", text: "I started designing in 2013 in Prizren, Kosovo, making logos and posters for friends. In 2015 someone paid me for a design for the first time, and it became my work. Since then I've worked with 573 clients and helped ship products used by 100,000+ people, one of them an award winner. I still remember the first founder who trusted me with their product, so I give yours the same care.", note: "From Prizren, for builders everywhere." },
  { id: "where", mark: { p: "my working hours always overlap with yours", type: "underline", color: AB }, a: "Where", b: "I work", d: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3.5 9h17M3.5 15h17M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18", text: "I lived and worked in Prizren until 2026, when I moved to Tirana, Albania. From here I work remotely with teams in the US, Europe, Canada, Australia and the UAE. Your morning is my afternoon, so my working hours always overlap with yours and you can reach me during your working day.", note: "Same hours, half the noise." },
];
const has = (id) => ["webp", "png"].find((e) => fs.existsSync(path.join(process.cwd(), "public", "about", `${id}.${e}`)));

export default function About() {
  return (
    <div className="wrap page pg">
      <JsonLd data={{ "@context": "https://schema.org", "@type": "ProfilePage", "@id": `${SITE.url}/about/#page`, url: `${SITE.url}/about/`, name: "About Sam Vllaco", mainEntity: { "@id": PERSON_ID } }} />
      {/* Design and build (owner, 29 Nov 2026: "should say I design and develop your app and make it production ready"). */}
      <PageHead crumb="About" href="/about/" a="I design your app." b="Then I build it, production ready." />
      <div className="ab-wrap">
      <div className="ab-photo">
        <AboutPortrait />
        {/* The year follows the story part being read and can be dragged (AboutMotion.jsx); the server shows today. */}
        <p className="ab-year" role="slider" tabIndex={0} aria-label="Year in Sam's story" aria-valuemin={2013} aria-valuemax={new Date().getFullYear()} aria-valuenow={new Date().getFullYear()}><span className="ab-year-n">{new Date().getFullYear()}</span><span className="ab-year-t"><span>Moved to Tirana in 2026, working with US and EU teams</span></span><span className="ab-year-hint" aria-hidden="true">Drag the year</span></p>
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
                {/* Only the moodboard photo stays besides the portrait (owner, 27 Nov 2026: "this picture is enough, remove all other pictures, keep these 2 only") */}
                {p.pic ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img className="ab-pic" src={`/me/ai/${p.pic[0]}.webp?v=1`} width="1000" height="1000" alt="" loading="lazy" decoding="async" style={{ objectPosition: p.pic[1] }} />
                ) : null}
              </div>
            </section>
          );
        })}
        <p className="ab-end">
          <Link prefetch={false} className="hero2-btn hero2-btn-primary" href="/book/">Tell me what you're building</Link>
        </p>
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
        <PhoneApps items={WORK.filter((w) => w.platform === "mobile")} />
        <p className="ab-work-all"><Link prefetch={false} className="hero2-btn hero2-btn-light" href="/work/">See all work</Link></p>
      </section>

      {/* Moved here from the home page (owner, 27 Nov 2026) */}
      {/* A white band on every page (owner, 28 Nov 2026) */}
      {/* "Sound familiar?" (PainStory) is off the About page (owner, 29 Nov 2026: "remove sound familiar from about"). */}

      {/* "How I work" and "Working with me" are hidden (owner, 27 Nov 2026: "hide those") */}
      {/* "Pick your designer" is removed (owner, 28 Nov 2026: "hide, remove this completely") */}
    </div>
  );
}
