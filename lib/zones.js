// Where Sam works from, and the client cities a visitor can compare against (owner Loom, 15 Dec 2026:
// "they can see like 10 more different countries in the USA, Canada, Australia as well, because this is
// the client I work with" and "can you say Tirana instead of Prizren").
export const HOME = { name: "Tirana", tz: "Europe/Tirane", lat: 41.33, lon: 19.82 };

export const CLIENT_CITIES = [
  { name: "New York", tz: "America/New_York", lat: 40.71, lon: -74.01, country: "United States" },
  { name: "Chicago", tz: "America/Chicago", lat: 41.88, lon: -87.63, country: "United States" },
  { name: "Austin", tz: "America/Chicago", lat: 30.27, lon: -97.74, country: "United States" },
  { name: "Miami", tz: "America/New_York", lat: 25.76, lon: -80.19, country: "United States" },
  { name: "San Francisco", tz: "America/Los_Angeles", lat: 37.77, lon: -122.42, country: "United States" },
  { name: "Toronto", tz: "America/Toronto", lat: 43.65, lon: -79.38, country: "Canada" },
  { name: "Vancouver", tz: "America/Vancouver", lat: 49.28, lon: -123.12, country: "Canada" },
  { name: "Sydney", tz: "Australia/Sydney", lat: -33.87, lon: 151.21, country: "Australia" },
  { name: "Melbourne", tz: "Australia/Melbourne", lat: -37.81, lon: 144.96, country: "Australia" },
  { name: "London", tz: "Europe/London", lat: 51.51, lon: -0.13, country: "United Kingdom" },
  { name: "Dubai", tz: "Asia/Dubai", lat: 25.2, lon: 55.27, country: "United Arab Emirates" },
];

export const CITY_GROUPS = CLIENT_CITIES.reduce((acc, c) => {
  const g = acc.find((x) => x.country === c.country);
  if (g) g.cities.push(c); else acc.push({ country: c.country, cities: [c] });
  return acc;
}, []);

// The city whose zone is closest to the visitor's own, so the card opens on something that means
// something to them. Falls back to New York.
export function nearestCity(tz) {
  if (!tz) return CLIENT_CITIES[0];
  const exact = CLIENT_CITIES.find((c) => c.tz === tz);
  if (exact) return exact;
  const off = (z) => { try { const d = new Date(); const s = new Intl.DateTimeFormat("en-US", { timeZone: z, timeZoneName: "longOffset" }).formatToParts(d).find((p) => p.type === "timeZoneName")?.value || "GMT+0"; const m = /GMT([+-])(\d{1,2})(?::(\d{2}))?/.exec(s); return m ? (m[1] === "-" ? -1 : 1) * (+m[2] + (+(m[3] || 0)) / 60) : 0; } catch (e) { return 0; } };
  const mine = off(tz);
  let best = CLIENT_CITIES[0], bestD = 99;
  for (const c of CLIENT_CITIES) { const d = Math.abs(off(c.tz) - mine); if (d < bestD) { best = c; bestD = d; } }
  return best;
}
