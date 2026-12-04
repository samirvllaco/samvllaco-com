import fs from "node:fs";
import path from "node:path";
import { TESTIMONIALS } from "./testimonials";
import { workFor } from "./work";

// Real reviews and logos for the proof panel (FaProof) on /free-audit/ and the Send message side of /book/.
// Server only: the logos are read from public/social at build time.
export const PROOF = [1, 0, 7].map((k) => TESTIMONIALS[k]).map(({ quote, project, when, rating }) => ({ quote, project, when, rating: rating || null }));
export const LOGOS = [["netflix", "Netflix"], ["google", "Google"], ["youtube", "YouTube"], ["linkedin", "LinkedIn"]].map(([id, name]) => [id, name, fs.readFileSync(path.join(process.cwd(), "public", "social", `${id}.svg`), "utf8")]);
// Real work under the reviews (owner, 1 Dec 2026: "add our work as well on contact right side"; Loom the same day: "make
// sure the portfolios are not cropped ... use the presentations, not cropped versions"): one project per review tab, its
// "in perspective" presentation slide (4:3, shown whole), linking to the case study.
// Each presentation's own edge colour, so the bands beside the whole shot (never cropped) blend into it.
const EDGE = { "marketing-dashboard": "var(--gray-950)", "mobile-banking": "var(--gray-950)", "mining-news-portal": "var(--white)" };
export const WORKSHOTS = workFor(["marketing-dashboard", "mobile-banking", "mining-news-portal"], 3).map((w) => ({ slug: w.slug, title: w.title, src: `/work/${w.slug}-device-1080.webp?v=1`, bg: EDGE[w.slug], w: 1080, h: 810, alt: w.alt }));
// Work wall beside forms (owner, 4 Dec 2026): the first slide of every shown project plus its next slide, 800 wide.
import { HOVER_SLIDES } from "./hoverSlides";
export const WALL_SHOTS = workFor([], 10).flatMap((w) => [w.small, ...(HOVER_SLIDES[w.slug] || []).slice(0, 1)]).slice(0, 20);
