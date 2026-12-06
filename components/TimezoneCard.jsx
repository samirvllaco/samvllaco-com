import DotGlobe, { TimeStrip } from "./DotGlobe";

// Shared version of the original compact worldwide card, with its live time bars.
export default function TimezoneCard() {
  return (
    <aside className="proof-world review-timezone" aria-label="Working across time zones">
      <div className="proof-world-info">
        <h3>Working across time zones</h3>
        <TimeStrip city="Prizren" tz="Europe/Belgrade" />
      </div>
      <DotGlobe />
    </aside>
  );
}
