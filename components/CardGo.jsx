// The one card link (owner, 1 Dec 2026: "make them similar in look and action for consistency"): a short text link
// with an arrow that nudges 3px on hover, at the foot of every thumbnail card. A span inside a card that is itself a
// link; an <a> when the card is not (`href`). Styles: `.card-go` in globals.css, "Card system".
const Arrow = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
);
export default function CardGo({ children, href }) {
  return href ? <a className="card-go" href={href}>{children}<Arrow /></a> : <span className="card-go">{children}<Arrow /></span>;
}
