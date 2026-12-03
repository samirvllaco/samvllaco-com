// Builds the bento's three.js scenes into one small file: node scripts/bento3d/build.mjs
// three is tree-shaken into it; bump OUT's number when the code changes (long cached under /vendor).
import { build } from "esbuild";
const OUT = "public/vendor/bento3d-5.js";
await build({ entryPoints: ["scripts/bento3d/index.js"], bundle: true, minify: true, format: "esm", target: "es2020", outfile: OUT, legalComments: "none" });
console.log("built", OUT);
