import Link from "next/link";
import CardGo from "./CardGo";
import { TOOLS } from "../lib/tools";

// Home page Resources: only the free tools, each as a card with its screen thumbnail (owner, 28 Nov 2026: "resources
// should be only free tools on homepage with thumbnails"; the tabs with the audit and the ebook were removed the same
// day). Intro on the left like every home section; the whole card is the link.
export default function HomeResources() {
  return (
    <section className="hres" aria-labelledby="hres-h" data-bg="#0e0e10">
      <header className="hres-head">
        <h2 id="hres-h">Free tools <span className="t2">I use on client work</span></h2>
        <p>Quick checks you can run on your own product today. No sign-up and nothing to install.</p>
      </header>
      <ul className="hres-grid">
        {TOOLS.filter((t) => t.menu !== false).map((t) => (
          <li key={t.slug}>
            {/* The free audit is the one tool that ends in a talk with me, so it is the section's lit card (owner, 3 Dec 2026: "apply all"). */}
            <Link prefetch={false} className={`hres-card${t.slug === "free-audit" ? " is-lit" : ""}`} href={t.href || `/tools/${t.slug}/`}>
              <span className="hres-thumb">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/tools/thumb/${t.slug}.webp?v=2`} width="800" height="500" alt="" loading="lazy" decoding="async" />
              </span>
              <span className="hres-body">
                <span className="hres-t">{t.name}<span className="hres-free">Free</span></span>
                <span className="hres-p">{t.text}</span>
                <CardGo>Open the tool</CardGo>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
