// Critical CSS for every built page (speed pass, 11 Dec 2026; owner: "make sure speed on all pages is 99+").
// The site ships one 983 KB stylesheet and each page uses about a tenth of it, yet nothing painted until all of it
// had arrived (Lighthouse: 1.2 to 1.3 s of render blocking on every page). After `next build` this script puts the
// rules a page can use at load into a <style> in its <head> and lets the full, cached stylesheet load without
// blocking (media="print" until it has loaded). The file itself is unchanged, so `speed.md` "CSS stays in its own
// cached file" still holds; this is not `experimental.inlineCss`, which inlined all of it and was slower.
// A rule counts as usable when every class and id its selector needs is in the page's HTML. Classes scripts add before
// or at first paint (js, no-intro, is-*, has-*, on-* ...) always count. What only a later state needs (a hover, an
// opened menu, a class added after load) arrives with the full stylesheet.
//   node scripts/critical-css.cjs            all pages in out/
//   node scripts/critical-css.cjs / /work/   only these (for a quick test)
const fs = require("fs"), path = require("path"), postcss = require("postcss");
const OUT = path.join(__dirname, "..", "out");
const only = process.argv.slice(2).filter((a) => a.startsWith("/"));
// The home page keeps the blocking stylesheet: with about 2,860 elements, applying the full sheet a second time cost it
// more main-thread time than the earlier paint won back (measured 11 Dec 2026, owner chose "all pages except home").
const SKIP = new Set((process.env.CRITICAL_SKIP ?? "/").split(",").filter(Boolean));
const ALWAYS = /^(js|no-js|hero-done|fonts-in|no-intro|intro-[\w-]+|is-[\w-]+|has-[\w-]+|on-[\w-]+|head-[\w-]+|mega-open|nav-hover|to-top|dl-toasts|hw-hl)$/; // the last three are rendered by scripts after load

// Selector with every :not(...), :is(...), :where(...), :has(...) and attribute selector cut out: what is left must exist.
const strip = (sel) => {
  let out = "", i = 0;
  while (i < sel.length) {
    const m = /^:(not|is|where|has|nth-[\w-]+|lang|dir|host|host-context|state)\(/.exec(sel.slice(i));
    if (m) { let d = 1; i += m[0].length; while (i < sel.length && d) { if (sel[i] === "(") d++; else if (sel[i] === ")") d--; i++; } continue; }
    if (sel[i] === "[") { while (i < sel.length && sel[i] !== "]") i++; i++; continue; }
    out += sel[i++];
  }
  return out;
};
const need = new Map(); // selector -> [classes and #ids it needs]
const needs = (sel) => { let n = need.get(sel); if (!n) { n = (strip(sel).match(/[.#]-?[A-Za-z_][\w-]*/g) || []); need.set(sel, n); } return n; };

const cssDir = path.join(OUT, "_next", "static", "css");
const sheets = new Map(); // href -> postcss root
for (const f of fs.readdirSync(cssDir)) if (f.endsWith(".css")) sheets.set(`/_next/static/css/${f}`, postcss.parse(fs.readFileSync(path.join(cssDir, f), "utf8")));

const critical = (root, has) => {
  const usable = (sel) => needs(sel).every((t) => has.has(t) || (t[0] === "." && ALWAYS.test(t.slice(1))));
  const frames = [], used = [];
  const walk = (node) => {
    const keep = [];
    for (const n of node.nodes || []) {
      if (n.type === "rule") {
        const sels = n.selectors.filter(usable);
        if (!sels.length) continue;
        const c = n.clone(); if (sels.length !== n.selectors.length) c.selectors = sels;
        keep.push(c); c.walkDecls(/^animation(-name)?$/, (d) => used.push(d.value));
      } else if (n.type === "atrule") {
        if (/keyframes$/.test(n.name)) { frames.push(n); continue; }
        if (/^(font-face|property|charset|import|namespace)$/.test(n.name) || !n.nodes) { keep.push(n.clone()); continue; }
        const kids = walk(n); if (kids.length) { const c = n.clone({ nodes: [] }); c.append(kids); keep.push(c); }
      }
    }
    return keep;
  };
  const kept = walk(root), text = used.join(" ");
  for (const k of frames) if (new RegExp(`(^|[\\s,])${k.params.replace(/[^\w-]/g, "")}([\\s,]|$)`).test(text)) kept.push(k.clone());
  return postcss.root().append(kept).toString();
};

// Parts a page's own script renders after hydration (a form note, a FAQ aside) are not in the HTML. Their class names
// are read from the page's route chunks (app/**/page-*.js, layout-*.js), not from the shared ones, which name every
// class on the site.
const chunkClasses = new Map();
const fromChunk = (src) => {
  let set = chunkClasses.get(src);
  if (!set) {
    set = new Set(); chunkClasses.set(src, set);
    const f = path.join(OUT, decodeURIComponent(src.split("?")[0]));
    if (fs.existsSync(f)) for (const m of fs.readFileSync(f, "utf8").matchAll(/["'`]([A-Za-z][\w -]{1,80})["'`]/g)) for (const c of m[1].split(" ")) if (/^[a-z][a-z0-9]*(-[a-z0-9]+)+$/.test(c)) set.add("." + c);
  }
  return set;
};
const pages = [];
(function find(d) { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); if (fs.statSync(p).isDirectory()) { if (f !== "_next") find(p); } else if (f.endsWith(".html")) pages.push(p); } })(OUT);
let done = 0, before = 0, after = 0;
for (const file of pages) {
  const url = "/" + path.relative(OUT, file).replace(/index\.html$/, "");
  if (only.length && !only.includes(url)) continue;
  if (SKIP.has(url)) continue;
  let html = fs.readFileSync(file, "utf8");
  if (html.includes("data-critical")) continue;
  const links = [...html.matchAll(/<link rel="stylesheet" href="([^"]+)"[^>]*>/g)].filter((m) => sheets.has(m[1]));
  if (!links.length) continue;
  const has = new Set();
  const body = html.replace(/<script[\s\S]*?<\/script>/g, " "); // class names inside the RSC payload are not on the page
  for (const m of body.matchAll(/\sclass="([^"]*)"/g)) for (const c of m[1].split(/\s+/)) if (c) has.add("." + c);
  for (const m of body.matchAll(/\sid="([^"]*)"/g)) has.add("#" + m[1]);
  for (const m of html.matchAll(/<script[^>]+src="(\/_next\/static\/chunks\/app\/[^"]+\.js)"/g)) for (const c of fromChunk(m[1])) has.add(c);
  let css = "";
  for (const m of links) { css += critical(sheets.get(m[1]), has); before += sheets.get(m[1]).source.input.css.length; }
  after += css.length;
  css = css.replace(/<\/style/gi, "<\\/style");
  const first = links[0][0];
  html = html.replace(first, `<style data-critical="">${css}</style>${first}`);
  for (const m of links) html = html.replace(m[0], m[0].replace("<link ", `<link media="print" onload="this.media='all'" `).replace(/\/?>$/, "/>") + `<noscript>${m[0]}</noscript>`);
  fs.writeFileSync(file, html);
  done++;
}
console.log(`critical css: ${done} pages, about ${Math.round(after / done / 1024)} KB inline per page instead of ${Math.round(before / done / 1024)} KB blocking`);
