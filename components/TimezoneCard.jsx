"use client";
import { useEffect, useState } from "react";
import DotGlobe, { TimeStrip } from "./DotGlobe";
import CallIcon from "./CallIcon";
import { CLIENT_CITIES, nearestCity } from "../lib/zones";

// Shared version of the original compact worldwide card, with its live time bars.
// Polish, 9 Dec 2026: the card says when I work in the visitor's own hours, the bars fill in as it scrolls into view, and it
// ends with the one action (same name as everywhere: Discuss your project).
// Owner Loom, 15 Dec 2026: my row is Tirana now, and the second row is the visitor's to choose from the
// cities I actually work with ("we don't have to show a lot. We can make it interactive"). The globe follows the choice.
// `cta` (19 Dec 2026): the card keeps its own action where it stands alone (About). In the ongoing-support section
// that closes the home page the section already carries the action 40px away, so the card hands it over rather than
// putting the same words on screen twice.
export default function TimezoneCard({ cta = true }) {
  const [pick, setPick] = useState(CLIENT_CITIES[0]);
  // Opens on the city closest to the visitor's own zone, so the first read already means something to them.
  useEffect(() => { try { setPick(nearestCity(Intl.DateTimeFormat().resolvedOptions().timeZone)); } catch (e) { /* keep the default */ } }, []);
  return (
    <aside className="proof-world review-timezone" aria-label="Working across time zones">
      <div className="proof-world-info">
        <h3>Working across time zones</h3>
        <TimeStrip pick={pick} onPick={setPick} />
        {cta ? <a className="hero2-btn hero2-btn-light ts-cta" href="/book/">Discuss your project<CallIcon /></a> : null}
      </div>
      <DotGlobe focus={pick} />
    </aside>
  );
}
