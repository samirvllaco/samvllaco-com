// What the visitor said they need (owner, 10 Dec 2026: "we should remember what they click and save it on message
// response or prefill it in form"). A click on a "What do you need to solve?" card keeps its key for this visit
// (sessionStorage, this browser only, nothing is sent anywhere). /book/ reads it: the form shows it, ticks the matching
// need, the message carries it and the calendar's notes field starts with it. `said` is the card's own title, `label` the
// offer's name, `need` the matching choice in the form (none when no choice fits).
export const INTENTS = {
  trial: { label: "Trial week" },
  project: { label: "Fixed-scope project" },
  monthly: { label: "Monthly design membership" },
  audit: { label: "UX audit", said: "Fix confusing UX", need: "UX audit" },
  sprint: { label: "Product design sprint", said: "Design your next feature", need: "SaaS product design or redesign" },
  system: { label: "Design system", said: "Make your UI consistent", need: "Design system" },
  build: { label: "Design to launch", said: "Go from design to launch" },
  // The hours ladder on /pricing/ (components/Tiers.jsx) links each row here; without these keys /book/ dropped the
  // row a visitor picked (review round 10, 19 Dec 2026).
  hourly: { label: "Hourly design work" },
  week: { label: "Sprint week" },
  parttime: { label: "Monthly, part time", month: true },
  most: { label: "Monthly, most of the week", month: true },
  dedicated: { label: "Monthly, dedicated", month: true },
};
const KEY = "sv:intent";
export const keepIntent = (key) => { if (!Object.hasOwn(INTENTS, key)) return; try { sessionStorage.setItem(KEY, key); } catch { /* storage blocked */ } };
export const readIntent = () => { try { const k = sessionStorage.getItem(KEY); return Object.hasOwn(INTENTS, k) ? k : ""; } catch { return ""; } };
export const intentLine = (key) => { const i = INTENTS[key]; return i ? (i.said ? `${i.said} (${i.label})` : i.label) : ""; };
