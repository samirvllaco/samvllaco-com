import fs from "node:fs";
import path from "node:path";
import { TESTIMONIALS } from "./testimonials";
import { workFor } from "./work";

// Real reviews and logos for the proof panel (FaProof) on /free-audit/ and the Send message side of /book/.
// Server only: the logos are read from public/social at build time.
export const PROOF = [1, 0, 7].map((k) => TESTIMONIALS[k]).map(({ quote, project, when, rating }) => ({ quote, project, when, rating: rating || null }));
export const LOGOS = [["netflix", "Netflix"], ["google", "Google"], ["youtube", "YouTube"], ["linkedin", "LinkedIn"]].map(([id, name]) => [id, name, fs.readFileSync(path.join(process.cwd(), "public", "social", `${id}.svg`), "utf8")]);
// Real work under the reviews (owner, 1 Dec 2026: "add our work as well on contact right side"): one project per review
// tab, the case study's 800px still, linking to the case study.
export const WORKSHOTS = workFor(["marketing-dashboard", "mobile-banking", "law-firm-website"], 3).map((w) => ({ slug: w.slug, title: w.title, src: w.small, w: w.smallW || 800, h: Math.round((w.smallW || 800) * w.h / w.w), alt: w.alt }));
