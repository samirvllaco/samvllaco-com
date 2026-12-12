import { Fragment } from "react";
import HoverVideo from "../../../components/HoverVideo";
import LoopVideo from "../../../components/LoopVideo";
import CompareSlider from "../../../components/CompareSlider";
import EndMark from "../../../components/EndMark";
import CaseMotion from "../../../components/CaseMotion";
import CaseHero from "../../../components/CaseHero";
import CaseHeroVideo from "../../../components/CaseHeroVideo";
import Link from "next/link";
import FollowTag from "../../../components/FollowTag";
import SeeAll from "../../../components/SeeAll";
import CardGo from "../../../components/CardGo";
import WorkBadge from "../../../components/WorkBadge";
import { preload } from "react-dom";
import CallIcon from "../../../components/CallIcon";
import { notFound } from "next/navigation";
import Crumbs from "../../../components/Crumbs";
import { WORK, WORK_SAMPLES } from "../../../lib/work";
import { SeenMarker } from "../../../components/Seen";
import CaseAside from "../../../components/CaseAside";
import CaseFab from "../../../components/CaseFab";
import { STUDIES } from "../../../lib/work-studies";
import { EMAIL, SITE } from "../../../lib/site";
import { share, PERSON_ID } from "../../../lib/seo";
import JsonLd from "../../../components/JsonLd";
import { INDUSTRIES } from "../../../lib/industries";
import { PROJECT_FROM, usd } from "../../../lib/plans";

// The service behind each case study, with the project price from lib/plans.js (12 Dec 2026, from the clicks-that-convert
// plan): case studies had search impressions and no clicks onward, and none named the service or a price.
const CASE_SERVICE = {
  "marketing-dashboard": ["/services/dashboard-design/", "Dashboard design"],
  "freelance-marketplace": ["/services/saas-product-design/", "SaaS product design"],
  "mobile-banking": ["/services/mobile-app-design/", "Mobile app design"],
  "golf-swing-recorder": ["/services/mobile-app-design/", "Mobile app design"],
  "law-firm-website": ["/for/law-firms/website-design/", "Law firm website design"],
  "revenue-attribution": ["/services/website-design/", "Website design"],
  "mining-news-portal": ["/services/website-design/", "Website design"],
};

export const dynamicParams = false;

// Samples (WORK_SAMPLES) get a page too, shared by link only: noindex, and on no list or sitemap (owner, 4 Dec 2026).
const ALL_WORK = [...WORK, ...WORK_SAMPLES];

export function generateStaticParams() {
  return ALL_WORK.map((w) => ({ slug: w.slug }));
}

export function generateMetadata({ params }) {
  const w = ALL_WORK.find((x) => x.slug === params.slug);
  if (!w) return {};
  const description = w.seoDesc || `${w.sub}. A UI/UX case study by product designer Sam Vllaco.`;
  return {
    title: w.seoTitle || `${w.title}: UI/UX case study`,
    description,
    alternates: { canonical: `/work/${w.slug}/` },
    ...(w.noindex ? { robots: { index: false, follow: false, googleBot: { index: false, follow: false } } } : {}),
    ...share({ title: `${w.title}: UI/UX case study by Sam Vllaco`, description, url: `/work/${w.slug}/`, image: `/og/work-${w.slug}.jpg`, alt: `${w.title} screens designed by Sam Vllaco` }),
  };
}

// Screens in an editorial rhythm (owner, 28 Nov 2026: "show them in creative layouts"): one wide, then a pair (wide left,
// narrow right set lower), then a pair the other way round, and again. A pair that would be left with one screen gives
// it the full width. Phones show one column.
// Case study screens in even rows (owner, 29 Nov 2026: "show them perfectly, all the same height or creative layouts,
// but no empty spaces or uneven cards"): one full-width screen, then two pairs, and again. Two 4:3 screens share a row
// at the same width, so both are the same height; a screen of any other shape (a logo strip, a long page) takes a full
// row, and a pair left with one screen gives it the full row. A long page shows in a 16:9 frame that scrolls through it.
const STD = (s) => Math.abs(s.w / s.h - 4 / 3) < 0.05;
const TALL = (s) => s.w / s.h < 0.6;
function shotLayout(shots) {
  const out = [];
  for (let i = 0, row = 0; i < shots.length; row++) {
    const s = shots[i], n = shots[i + 1];
    if (row % 3 !== 0 && STD(s) && n && STD(n)) { out.push("case-shot is-half", "case-shot is-half"); i += 2; continue; }
    out.push(`case-shot is-full${TALL(s) ? " is-tall" : ""}`);
    i++;
  }
  return out;
}
const Shot = ({ s }) => (s.video ? (
  <HoverVideo src={s.video} poster={s.src} width={s.w} height={s.h} label={s.alt} />
) : TALL(s) ? (
  // eslint-disable-next-line @next/next/no-img-element
  <span className="case-tall" tabIndex={0} aria-label={`${s.alt}, a long page you can scroll`}><img src={s.src} width={s.w} height={s.h} alt={s.alt} loading="lazy" /></span>
) : (
  // eslint-disable-next-line @next/next/no-img-element
  <img src={s.src} srcSet={s.m ? `${s.m} 1000w, ${s.src} ${s.fw}w` : undefined} sizes={s.m ? "(max-width: 1100px) 100vw, 928px" : undefined} width={s.w} height={s.h} alt={s.alt} loading="lazy" />
));

// A 4:5 motion loop of the product (owner, 12 Dec 2026: "place all in portfolio as additional screens so they see
// animation playable"). It sits beside the Motion text, plays while on screen and keeps its poster for reduced motion.
const Clip = ({ c }) => (
  <figure className="case-clip">
    <LoopVideo base={c.base} poster={c.poster} width={c.w} height={c.h} label={c.label} />
    {c.cap ? <figcaption>{c.cap}</figcaption> : null}
  </figure>
);

function MoreWork({ others }) {
  return (
    <section className="case-section case-more" id="more" aria-labelledby="more-work">
      <div className="case-more-head">
        <h2 id="more-work">More work</h2>
        <SeeAll href="/work/">View all work</SeeAll>
      </div>
      <div className="case-more-grid">
        {others.map((o) => (
          <Link prefetch={false} href={`/work/${o.slug}/`} className="work-card" key={o.slug}>
            <span className="work-media">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={o.small} width={o.smallW} height={Math.round((o.smallW * o.h) / o.w)} alt={o.alt} loading="lazy" />
              {/* Same as the work grid (owner, 29 Nov 2026: "add the following thumbnail button here as well for consistency"). */}
              <WorkBadge slug={o.slug} />
              <FollowTag />
            </span>
            <span className="work-meta">
              <span className="work-title">{o.title}</span>
              <span className="work-sub">{o.sub}</span>
              <CardGo>See the case study</CardGo>
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}

export default function CaseStudy({ params }) {
  const i = WORK.findIndex((x) => x.slug === params.slug);
  const w = i >= 0 ? WORK[i] : WORK_SAMPLES.find((x) => x.slug === params.slug);
  if (!w) notFound();
  const st = STUDIES[w.slug];
  const designOutcome = st?.glance?.find(g => g.label === "Outcome")?.text;
  // Industry pages that list this case study (interlinking, 28 Nov 2026): only real matches from lib/industries.js.
  const inds = INDUSTRIES.filter((x) => x.work.includes(w.slug));
  const indLine = inds.length ? (
    <span className="case-rel"> More work like this: {inds.map((x, i) => <span key={x.id}>{i ? ", " : ""}<Link prefetch={false} href={`/for/${x.id}/`}>design {x.tail}</Link></span>)}.</span>
  ) : null;
  const svc = CASE_SERVICE[w.slug];
  const svcLine = svc ? (
    <span className="case-svc">Need something like this? <Link prefetch={false} href={svc[0]}>{svc[1]}</Link>, from {usd(PROJECT_FROM)}, fixed price in writing after one call.</span>
  ) : null;
  const others = (i < 0 ? WORK : [...WORK.slice(i + 1), ...WORK.slice(0, i)]).slice(0, 3);
  // Text and screens take turns (owner, 2 Dec 2026: "we shouldn't spend all images then put text below, we should have
  // text image mix"): every text section is followed by its share of the screens, in order: one each, then the earlier
  // sections take a second and a third (a group of 2 is a pair, of 3 a wide screen and a pair). Any left over close the
  // case study. One .case-flow wrapper keeps every screen in one set for the screen viewer.
  const ms = st && w.moreScreens ? w.moreScreens : [];
  const slots = st ? 6 + st.chapters.length : 0; // about, problem, approach, trade-offs, chapters, motion, system
  const sizes = Array.from({ length: slots }, (_, k) => (k < ms.length ? 1 : 0));
  for (let left = ms.length - Math.min(slots, ms.length), k = 0; left > 0 && k < slots * 2; k++) {
    if (sizes[k % slots] < 3) { sizes[k % slots]++; left--; }
  }
  const chunks = [];
  if (ms.some((m) => m.after)) {
    // Screens that name the section they belong to (`after`) sit right under it (owner, 4 Dec 2026: the mockups follow
    // the text they illustrate).
    const ids = ["about", "problem", "approach", "tradeoffs", ...st.chapters.map((c) => c.id), "motion", "system"];
    ids.forEach((id) => chunks.push(ms.filter((m) => m.after === id)));
    const rest = ms.filter((m) => !ids.includes(m.after));
    for (let k = 0; k < rest.length; k += 3) chunks.push(rest.slice(k, k + 3));
  } else {
  for (let k = 0, at = 0; k < slots; at += sizes[k], k++) chunks.push(ms.slice(at, at + sizes[k]));
  const rest = ms.slice(sizes.reduce((a, b) => a + b, 0));
  for (let k = 0; k < rest.length; k += 3) chunks.push(rest.slice(k, k + 3));
  }
  const firstScreenBand = chunks.findIndex(g => g.length > 0);
  const screenAnchor = firstScreenBand >= 0 ? "#case-study" : st?.chapters?.[0]?.id ? `#${st.chapters[0].id}` : "#about";
  const bandLayout = (g) => (g.length === 2 && STD(g[0]) && STD(g[1]) ? ["case-shot is-half", "case-shot is-half"] : shotLayout(g));
  const Band = ({ i: n }) => (chunks[n] && chunks[n].length ? (
    <div className="case-section case-band" id={n === firstScreenBand ? "case-study" : undefined}>
      <div className="case-shots">
        {(() => { const lay = bandLayout(chunks[n]); return chunks[n].map((s, j) => (
          <figure className={lay[j]} key={s.src}>
            <Shot s={s} />
            {s.cap ? <figcaption>{s.cap}</figcaption> : null}
          </figure>
        )); })()}
      </div>
    </div>
  ) : null);
  const toc = st
    ? [
        { id: "intro", label: "Intro" },
        { id: "about", label: "About the project" },
        { id: "problem", label: st.problemTitle || "The problem" },
        { id: "approach", label: "Approach" },
        ...(st.tradeoffs ? [{ id: "tradeoffs", label: "Trade-offs" }] : []),
        ...st.chapters.map((c) => ({ id: c.id, label: c.title })),
        ...(st.motion ? [{ id: "motion", label: "Motion" }] : []),
        { id: "system", label: "Visual system" },
      ]
    : [
        { id: "intro", label: "Intro" },
        { id: "overview", label: "Overview" },
        ...(w.decisions && w.decisions.length ? [{ id: "decisions", label: "Key decisions" }] : []),
        ...(w.clip && w.clip.text ? [{ id: "motion", label: "Motion" }] : []),
        ...(w.compare ? [{ id: "compare", label: w.compare.title }] : []),
        ...(w.process ? [{ id: "process", label: w.process.title }] : []),
        ...(w.screens && w.screens.length ? [{ id: "screens", label: "Screens" }] : []),
      ];
  if (w.fullVideo) preload(w.big, { as: "image", fetchPriority: "high" });
  const hero = (
    <div className="case-hero">
      <span className="case-hero-in">
      {w.fullVideo ? (
        <CaseHeroVideo src={w.fullVideo} poster={w.big} width={w.w} height={w.h} label={w.alt} />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={w.big} srcSet={w.bigW ? `${w.small} ${w.smallW}w, ${w.big} ${w.bigW}w` : undefined} sizes={w.bigW ? "(max-width: 1100px) 100vw, 928px" : undefined} width={w.w} height={w.h} alt={w.alt} fetchPriority="high" />
      )}
      </span>
      <i className="case-hero-sheen" aria-hidden="true" />
    </div>
  );
  return (
    <div className="wrap page case-wrap" data-case={w.slug}>
      <div className="case">
        <SeenMarker slug={w.slug} />
        <JsonLd data={{ "@context": "https://schema.org", "@type": "CreativeWork", name: `${w.title}: UI/UX case study`, headline: w.title, abstract: w.sub, description: w.overview || w.sub, url: `${SITE.url}/work/${w.slug}/`, image: `${SITE.url}/og/work-${w.slug}.jpg`, creator: { "@id": PERSON_ID }, author: { "@id": PERSON_ID }, keywords: (w.tags || []).join(", "), genre: "UI/UX case study" }} />
        <Crumbs items={[{ name: "Work", href: "/work/" }, { name: w.title, href: `/work/${w.slug}/` }]} />

        <header className="case-head" id="intro">
          <p className="case-eyebrow">Case study{st ? ` · ${st.kind}` : ""}</p>
          <h1>{w.title}</h1>
          <p className="lede">{w.sub}</p>
          <p className="work-tags case-tags">{w.tags.map((t) => <span key={t}>{t}</span>)}</p>
          {/* The work comes first (owner, 3 Dec 2026: "first thing on single work shouldn't be CTA, it should be a creatively
              animated GSAP hero image"): the hero sits right under the title, the call and the glance follow it. */}
          {hero}
          <CaseHero />
          {st ? (
            <div className="btn-row case-cta-row">
              <a className="hero2-btn hero2-btn-primary" href="/book/?offer=project">Discuss a similar project<CallIcon /></a>
              <a className="hero2-btn hero2-btn-light" href={screenAnchor}>See the screens</a>
            </div>
          ) : null}
          {st ? (
            st.glance ? (
              // First screen: outcome, constraint, decision and role (owner, 2 Dec 2026, uxmagic.ai portfolio tips: "role,
              // constraint and outcome clear in five seconds"); the numbers move under the hero.
              <dl className="case-facts case-glance-head">
                {st.glance.map((g) => <div key={g.label}><dt>{g.label === "Outcome" ? "Design outcome" : g.label}</dt><dd>{g.text}</dd></div>)}
              </dl>
            ) : (
              <dl className="case-facts">
                {st.facts.map((f) => (
                  <div key={f.label}><dt>{f.value}</dt><dd>{f.label}</dd></div>
                ))}
              </dl>
            )
          ) : (
            <dl className="case-meta">
              <div><dt>Role</dt><dd>{w.role}</dd></div>
              <div><dt>Tools</dt><dd>{w.tools}</dd></div>
              <div><dt>Category</dt><dd>{w.tags.join(", ")}</dd></div>
            </dl>
          )}
        </header>

        {st ? (
          <>
            <div className="case-flow">
            {/* The numbers sit under the hero when the head carries the outcome (2 Dec 2026). */}
            {st.glance ? (
              <section className="case-section case-glance" aria-labelledby="glance-h">
                <h2 id="glance-h" className="sr-only">Design scope and interface details</h2>
                <dl className="case-glance-grid">
                  {st.facts.map((f) => <div key={f.label}><dt>{f.value}</dt><dd>{f.label}</dd></div>)}
                </dl>
              </section>
            ) : null}


            <section className="case-section case-split" id="about">
              <h2>About the project</h2>
              <div className="case-copy">
                {st.about.map((t) => <p key={t}>{t}</p>)}
                <dl className="case-meta">
                  <div><dt>Type</dt><dd>{st.kind}</dd></div>
                  <div><dt>Industry</dt><dd>{st.industry}</dd></div>
                  <div><dt>Year</dt><dd>{st.year}</dd></div>
                  <div><dt>Tools</dt><dd>{w.tools}</dd></div>
                </dl>
                <ul className="case-services" aria-label="Services">
                  {st.services.map((x) => <li key={x}>{x}</li>)}
                </ul>
              </div>
            </section>
            <Band i={0} />

            <section className="case-section case-split" id="problem">
              <h2>{st.problemTitle || "The problem"}</h2>
              <div className="case-copy">
                <p>{st.problem.intro}</p>
                <ol className="case-list">
                  {st.problem.points.map((pt, n) => (
                    <li key={pt.title}>
                      <span className="case-num">{String(n + 1).padStart(2, "0")}</span>
                      <span><b>{pt.title}</b><span>{pt.text}</span></span>
                    </li>
                  ))}
                </ol>
              </div>
            </section>
            <Band i={1} />

            <section className="case-section" id="approach">
              <h2>Approach</h2>
              <div className="case-cards">
                {st.approach.map((a, n) => (
                  <article key={a.title}>
                    <span className="case-num">{String(n + 1).padStart(2, "0")}</span>
                    <h3>{a.title}</h3>
                    <p>{a.text}</p>
                  </article>
                ))}
              </div>
            </section>
            <Band i={2} />

            {st.tradeoffs ? (
              <section className="case-section" id="tradeoffs">
                <div className="case-chapter-head">
                  <h2>Trade-offs</h2>
                  <p>What I chose, what I gave up for it, and why it was worth it.</p>
                </div>
                <div className="case-cards case-trade">
                  {st.tradeoffs.map((x) => (
                    <article key={x.title}>
                      <h3>{x.title}</h3>
                      <p>{x.why}</p>
                      <p className="case-cost"><b>Cost</b> {x.cost}</p>
                    </article>
                  ))}
                </div>
              </section>
            ) : null}
            <Band i={3} />

            {st.chapters.map((c, ci) => (<Fragment key={c.id}>
              <section className="case-section" id={c.id}>
                <div className="case-chapter-head">
                  <h2>{c.title}</h2>
                  <p>{c.text}</p>
                </div>
                {c.parts.length ? <div className="case-cards">
                  {c.parts.map((pt) => (
                    <article key={pt.title}>
                      <h3>{pt.title}</h3>
                      <p>{pt.text}</p>
                    </article>
                  ))}
                </div> : null}
                {/* The original annotated slides, exactly as they are in the design file (owner, 4 Dec 2026: "original
                    screens with annotations should be added 1:1 ... people should see my way of thinking"). */}
                {c.shots && c.shots.length ? <div className="case-shots">
                  {c.shots.map((sh) => (
                    <figure className="case-shot is-full" key={sh.src}>
                      <Shot s={sh} />
                      {sh.cap ? <figcaption>{sh.cap}</figcaption> : null}
                    </figure>
                  ))}
                </div> : null}
              </section>
              <Band i={4 + ci} />
            </Fragment>))}

            {st.motion ? (
              <section className={`case-section case-split${w.clip ? " has-clip" : ""}`} id="motion">
                <h2>Motion</h2>
                <div className="case-copy">
                  <p>{st.motion.text}</p>
                  <ul className="case-ticks">
                    {st.motion.points.map((x) => <li key={x}>{x}</li>)}
                  </ul>
                </div>
                {w.clip ? <Clip c={w.clip} /> : null}
              </section>
            ) : null}
            <Band i={4 + st.chapters.length} />

            <section className="case-section" id="system">
              <div className="case-chapter-head">
                <h2>Visual system</h2>
                <p>{st.system.text}</p>
              </div>
              <div className="case-cards case-cards-4">
                {st.system.points.map((x) => (
                  <article key={x.title}>
                    <h3>{x.title}</h3>
                    <p>{x.text}</p>
                  </article>
                ))}
              </div>
            </section>
            {chunks.slice(5 + st.chapters.length).map((_, k) => <Band key={k} i={5 + st.chapters.length + k} />)}
            </div>

            <EndMark kind="case study" live={w.live} />

            <section className="case-section case-close">
              <h2>{st.cta.title}</h2>
              <p>{designOutcome ? <span><strong>Design outcome:</strong> {designOutcome}</span> : null}<span>{st.cta.text}{indLine}</span>{svcLine}</p>
              <div className="btn-row">
                <a className="hero2-btn hero2-btn-primary" href="/book/?offer=project">Discuss a similar project<CallIcon /></a>
                <Link prefetch={false} className="hero2-btn hero2-btn-light" href="/book/?offer=project&amp;contact=call">Book a free intro call</Link>
              </div>
            </section>
          </>
        ) : (
          <>
            <section className="case-section case-overview" id="overview">
              <h2>Overview</h2>
              <p>{w.overview}</p>
            </section>
            {w.decisions && w.decisions.length ? (
              <section className="case-section" id="decisions">
                <h2>Key decisions</h2>
                <div className="case-cards">
                  {w.decisions.map((d, n) => (
                    <article key={d.title}>
                      <span className="case-num">{String(n + 1).padStart(2, "0")}</span>
                      <h3>{d.title}</h3>
                      <p>{d.text}</p>
                    </article>
                  ))}
                </div>
              </section>
            ) : null}
            {w.clip && w.clip.text ? (
              <section className="case-section case-split has-clip" id="motion">
                <h2>Motion</h2>
                <div className="case-copy">
                  <p>{w.clip.text}</p>
                  <ul className="case-ticks">
                    {w.clip.points.map((x) => <li key={x}>{x}</li>)}
                  </ul>
                </div>
                <Clip c={w.clip} />
              </section>
            ) : null}
            {w.compare ? (
              <section className="case-section case-compare" id="compare">
                <h2>{w.compare.title}</h2>
                <p>{w.compare.text}</p>
                <CompareSlider before={w.compare.before} after={w.compare.after} width={w.compare.w} height={w.compare.h} beforeAlt={w.compare.beforeAlt} afterAlt={w.compare.afterAlt} />
              </section>
            ) : null}
            {w.process ? (
              <section className="case-section" id="process">
                <h2>{w.process.title}</h2>
                <p>{w.process.text}</p>
                <LoopVideo base={w.process.base} poster={w.process.poster} width={w.process.w} height={w.process.h} label={w.process.label} />
              </section>
            ) : null}
            {w.screens && w.screens.length ? (
              <section className="case-section" id="screens">
                <h2>Screens</h2>
                <div className="case-shots">
                  {(() => { const lay = shotLayout(w.screens); return w.screens.map((s, i) => (
                    <figure className={lay[i]} key={s.src}>
                      <Shot s={s} />
                      {s.cap ? <figcaption>{s.cap}</figcaption> : null}
                    </figure>
                  )); })()}
                </div>
              </section>
            ) : null}
            {indLine ? <p className="ax-also">{indLine}</p> : null}
            <EndMark kind="case study" live={w.live} />
            <section className="case-section case-close"><h2>Working on a similar product?</h2><p><span>Tell me what your users need and what you want to improve. I’ll help scope the next step.</span>{svcLine}</p><div className="btn-row"><Link prefetch={false} className="hero2-btn hero2-btn-primary" href="/book/?offer=project">Discuss a similar project<CallIcon /></Link><Link prefetch={false} className="hero2-btn hero2-btn-light" href="/pricing/">Compare engagement options</Link></div></section>
          </>
        )}

        {others.length ? <MoreWork others={others} /> : null}
      </div>
      <CaseAside items={toc} />
      <CaseMotion />
      <CaseFab
        prev={(() => { const i = WORK.findIndex((x) => x.slug === w.slug), p = WORK[(i - 1 + WORK.length) % WORK.length]; return { href: `/work/${p.slug}/`, title: p.title }; })()}
        next={(() => { const i = WORK.findIndex((x) => x.slug === w.slug), n = WORK[(i + 1) % WORK.length]; return { href: `/work/${n.slug}/`, title: n.title, img: n.small }; })()}
        more={(() => { const i = WORK.findIndex((x) => x.slug === w.slug); return [2, 3, 4].map((k) => WORK[(i + k) % WORK.length]).map((m) => ({ href: `/work/${m.slug}/`, title: m.title, sub: m.sub, img: m.small })); })()}
      />
    </div>
  );
}
