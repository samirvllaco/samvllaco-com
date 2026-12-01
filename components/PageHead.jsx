// Shared page header: breadcrumbs, a two-tone title and one intro line. Used by Work, Writing, About and Contact.
import Crumbs from "./Crumbs";

// badge: a small pill above the title, used on every free tool (owner, 29 Nov 2026: "add a top badge to make it clear
// on all free tools"), the same pill as the free audit page.
export default function PageHead({ crumb, href, a, b, lede, badge, left = false, children }) {
  return (
    <>
      <Crumbs items={[{ name: crumb, href }]} />
      <header className={left ? "ph is-left" : "ph"}>
        {badge ? <p className="fa-badge ph-badge"><i aria-hidden="true" />{badge}</p> : null}
        <h1>{a} <span className="t2">{b}</span></h1>
        {lede ? <p>{lede}</p> : null}
        {children}
      </header>
    </>
  );
}
