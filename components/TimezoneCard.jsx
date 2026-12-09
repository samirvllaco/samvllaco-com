import DotGlobe, { TimeStrip } from "./DotGlobe";
import CallIcon from "./CallIcon";

// Shared version of the original compact worldwide card, with its live time bars.
// Polish, 9 Dec 2026: the card says when I work in the visitor's own hours, the bars fill in as it scrolls into view, and it
// ends with the one action (same name as everywhere: Discuss your project).
export default function TimezoneCard() {
  return (
    <aside className="proof-world review-timezone" aria-label="Working across time zones">
      <div className="proof-world-info">
        <h3>Working across time zones</h3>
        <TimeStrip city="Prizren" tz="Europe/Belgrade" />
        <a className="hero2-btn hero2-btn-light ts-cta" href="/book/">Discuss your project<CallIcon /></a>
      </div>
      <DotGlobe />
    </aside>
  );
}
