import fs from "node:fs";
import path from "node:path";
import { TESTIMONIALS } from "./testimonials";

// Real reviews and logos for the proof panel (FaProof) on /free-audit/ and the Send message side of /book/.
// Server only: the logos are read from public/social at build time.
export const PROOF = [1, 0, 7].map((k) => TESTIMONIALS[k]).map(({ quote, project, when, rating }) => ({ quote, project, when, rating: rating || null }));
export const LOGOS = [["netflix", "Netflix"], ["google", "Google"], ["youtube", "YouTube"], ["linkedin", "LinkedIn"]].map(([id, name]) => [id, name, fs.readFileSync(path.join(process.cwd(), "public", "social", `${id}.svg`), "utf8")]);
