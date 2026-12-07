// Shared layout for the data-driven guide pages (29 Nov 2026): dashboard types, glossary terms and hire pages.
// Every section is filled from a data entry in lib/, so each page has its own words. Server component.
import Link from "next/link";
import Crumbs from "./Crumbs";
import CallIcon from "./CallIcon";
import JsonLd from "./JsonLd";
import Faq from "./Faq";
import CopyBlock from "./CopyBlock";
import { GET_ICONS } from "../lib/service-pages";

const Ico = ({ d }) => <i className="tg-ico sv-ico" aria-hidden="true"><svg viewBox="0 0 24 24"><path d={d} /></svg></i>;
const A = ({ href, children }) => (href.startsWith("/") ? <Link prefetch={false} href={href}>{children}</Link> : <a href={href}>{children}</a>);

export default function TopicPage({ crumbs, a, b, lede, schema, primary, secondary, example, points, steps, prompt, faq, faqB = "people ask", end, more }) {
  return (
    <div className="wrap page pg ax-page tp-page">
      {schema ? <JsonLd data={schema} /> : null}
      <Crumbs items={crumbs} />
      <header className="ph">
        <h1>{a} <span className="t2">{b}</span></h1>
        <p>{lede}</p>
        {example}
        <div className="btn-row">
          <a className="hero2-btn hero2-btn-primary" href={primary.href}>{primary.label}{primary.call ? <CallIcon /> : null}</a>
          {secondary ? <a className="hero2-btn hero2-btn-light" href={secondary.href}>{secondary.label}</a> : null}
        </div>
      </header>

      {points ? (
        <section className="sv-sec" aria-labelledby="tp-points-h">
          <h2 id="tp-points-h">{points.a} <span className="t2">{points.b}</span></h2>
          <ul className={`sv-get${points.items.length % 3 === 0 ? " cb-3" : ""}`}>
            {points.items.map(([t, d], i) => (
              <li key={t}><Ico d={GET_ICONS[i % GET_ICONS.length]} /><span className="sv-n">{String(i + 1).padStart(2, "0")}</span><b>{t}</b><p>{d}</p></li>
            ))}
          </ul>
        </section>
      ) : null}

      {steps ? (
        <section className="sub-sec lite" aria-labelledby="tp-steps-h">
          <header className="sub-head">
            <h2 id="tp-steps-h">{steps.a} <span className="t2">{steps.b}</span></h2>
          </header>
          <ol className="sub-steps">
            {steps.items.map((s, i) => <li key={s.t}><i aria-hidden="true">{i + 1}</i><h3>{s.t}</h3><p>{s.d}</p></li>)}
          </ol>
        </section>
      ) : null}

      {prompt ? (
        <section className="sv-sec tp-prompt" aria-labelledby="tp-prompt-h">
          <h2 id="tp-prompt-h">{prompt.a} <span className="t2">{prompt.b}</span></h2>
          <p>{prompt.note}</p>
          <CopyBlock text={prompt.text} />
        </section>
      ) : null}

      <div className="sv-sec sv-faqwrap">
        <Faq items={faq} a="Questions" b={faqB} bg="#0e0e10">
          <p className="faq-go"><a className="hero2-btn hero2-btn-primary" href={primary.href}>{primary.label}{primary.call ? <CallIcon /> : null}</a></p>
        </Faq>
      </div>

      <section className="sv-sec sv-end" aria-labelledby="tp-end-h">
        <h2 id="tp-end-h">{end.a} <span className="t2">{end.b}</span></h2>
        <p>{end.p}</p>
        {end.links && end.links.length ? (
          <p className="ax-also">Related: {end.links.map(([href, t], i) => <span key={href}>{i ? ", " : ""}<A href={href}>{t}</A></span>)}</p>
        ) : null}
        <div className="sv-cta sv-cta-c"><a className="hero2-btn hero2-btn-primary" href={end.cta.href}>{end.cta.label}<CallIcon /></a></div>
      </section>

      {more && more.items.length ? (
        <nav className="sv-sec sv-more" aria-label={more.label}>
          <p className="mx-k">{more.label}</p>
          <ul>{more.items.map(([href, t]) => <li key={href}><Link prefetch={false} href={href}>{t}</Link></li>)}</ul>
        </nav>
      ) : null}
    </div>
  );
}
