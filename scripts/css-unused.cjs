// Finds (and with --write removes) CSS rules in app/globals.css whose selectors can never match anything on the site
// (owner, 29 Nov 2026: "faster home page on slow phones"). A class counts as used when its name appears anywhere in the
// built HTML or JS (so classes built in code like `is-${x}` stay when their prefix appears), or in any source file.
// Rules under :root[data-theme="light"] are dead (one theme since 22 Nov 2026). Run after `npm run build`.
//   node scripts/css-unused.cjs          report only
//   node scripts/css-unused.cjs --write  remove the dead rules from app/globals.css
const fs = require("fs"), path = require("path"), postcss = require("postcss");
const ROOT = path.join(__dirname, ".."), OUT = path.join(ROOT, "out");
let text = "";
(function walk(d) { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); const st = fs.statSync(p); if (st.isDirectory()) walk(p); else if (/\.(html|js|txt|json)$/.test(f) && !/\.css$/.test(f)) text += fs.readFileSync(p, "utf8"); } })(OUT);
for (const dir of ["components", "app", "lib", "slopscore/src", "content"]) (function walk(d) { if (!fs.existsSync(d)) return; for (const f of fs.readdirSync(d)) { const p = path.join(d, f); if (fs.statSync(p).isDirectory()) walk(p); else if (/\.(jsx?|mjs|md|html)$/.test(f)) text += fs.readFileSync(p, "utf8"); } })(path.join(ROOT, dir));
const words = new Set(text.match(/[A-Za-z_][\w-]*/g));
const used = (cls) => words.has(cls) || /^(is|has|on|no)-/.test(cls) || [...cls.matchAll(/-/g)].some((m) => words.has(cls.slice(0, m.index + 1)) && cls.slice(0, m.index + 1).length > 3 && text.includes(cls.slice(0, m.index + 1) + "${"));
const css = fs.readFileSync(path.join(ROOT, "app", "globals.css"), "utf8");
const rootAst = postcss.parse(css);
let dead = 0, bytes = 0; const sample = [];
const alive = (sel) => {
  if (/\[data-theme="light"\]/.test(sel)) return false;
  const classes = (sel.replace(/:(not|is|where|has)\([^)]*\)/g, "").match(/\.[A-Za-z_][\w-]*/g) || []).map((c) => c.slice(1));
  return classes.every(used);
};
rootAst.walkRules((r) => {
  if (r.parent && r.parent.type === "atrule" && /keyframes/.test(r.parent.name)) return;
  const sels = r.selectors || [];
  const keep = sels.filter(alive);
  if (keep.length === sels.length) return;
  if (!keep.length) { dead++; bytes += r.toString().length; if (sample.length < 25) sample.push(r.selector.slice(0, 90)); if (process.argv.includes("--write")) r.remove(); }
  else if (process.argv.includes("--write")) r.selectors = keep;
});
if (process.argv.includes("--write")) {
  rootAst.walkAtRules((a) => { if (/media|supports|container/.test(a.name) && a.nodes && !a.nodes.length) a.remove(); });
  fs.writeFileSync(path.join(ROOT, "app", "globals.css"), rootAst.toString());
}
console.log(sample.join("\n"));
console.log(`${dead} dead rules, about ${Math.round(bytes / 1024)} KB${process.argv.includes("--write") ? " removed" : ""}`);
