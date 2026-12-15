// NOT WIRED INTO THE BUILD. Kept only for the measurement in its header and in .claude/rules/speed.md.
// Tried twice. On a synthetic scroll it looked like a 35% win; under a real wheel scroll, measured three times
// against the live build, it made style recalculation slightly WORSE (350 to 382 ms/s). Do not wire it in again
// without measuring a real wheel scroll first (15 Dec 2026).
// Measured on the home page, 2 cores, no GPU: serving only the rules a page can use (403 KB of 962 KB) and parking
// the router's own sheet took the median scroll frame from 400 ms to 250 ms and style recalculation from 4,292 ms
// to 3,267 ms over a four second scroll. A computed-style diff of 60 pages against the normal build, in five states
// at 1440 and 390 px, found no missing rule.
// The App Router also owns stylesheet injection and re-adds its own <link> on hydration and on every client
// navigation, so using this would mean parking that sheet at runtime and bringing it back on navigation intent.
// That worked, and it still bought nothing.
// One stylesheet per page (speed pass, 14 Dec 2026; owner: "optimize everything for super smooth load").
// The site shipped one 985 KB stylesheet, about 10,000 rules, on every page. Style recalculation, not script, was
// what made the home page scroll at three frames a second: with 2,893 elements one restyle cost 78 ms and a scroll
// triggers several a second. Serving a page only the rules it can use measured a median frame of 183 ms instead of
// 500 ms, with the same layout.
// A rule is kept when every class and id its selector needs is either in the page's HTML, in ALWAYS (classes a
// script adds), or named in one of the JavaScript chunks that page loads. That last set is the safety net: it is
// where a dialog, an open menu or a hover state gets its class from. Pages that end up with the same rules share
// one file, so the cache is shared too.
//   node scripts/page-css.cjs           after critical-css.cjs
//   node scripts/page-css.cjs /work/    one page, for a quick look
const fs = require("fs"), path = require("path"), crypto = require("crypto"), postcss = require("postcss");
const OUT = path.join(__dirname, "..", "out");
const only = process.argv.slice(2).filter((a) => a.startsWith("/"));
const ALWAYS = /^(js|no-js|hero-done|fonts-in|no-intro|intro-[\w-]+|is-[\w-]+|has-[\w-]+|on-[\w-]+|head-[\w-]+|mega-open|nav-hover|to-top|dl-toasts|hw-hl)$/;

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
const need = new Map();
const needs = (sel) => { let n = need.get(sel); if (!n) { n = (strip(sel).match(/[.#]-?[A-Za-z_][\w-]*/g) || []); need.set(sel, n); } return n; };

const subset = (root, has) => {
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

const chunkClasses = new Map();
const fromChunk = (src) => {
  let set = chunkClasses.get(src);
  if (!set) {
    set = new Set(); chunkClasses.set(src, set);
    const f = path.join(OUT, decodeURIComponent(src.split("?")[0]));
    if (fs.existsSync(f)) for (const m of fs.readFileSync(f, "utf8").matchAll(/["'`]([A-Za-z][\w -]{1,120})["'`]/g))
      for (const c of m[1].split(" ")) if (/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/.test(c) && c.length > 1) set.add("." + c);
  }
  return set;
};

const cssDir = path.join(OUT, "_next", "static", "css");
const sheets = new Map();
for (const f of fs.readdirSync(cssDir)) if (f.endsWith(".css") && !f.startsWith("p.")) sheets.set(`/_next/static/css/${f}`, postcss.parse(fs.readFileSync(path.join(cssDir, f), "utf8")));

const pages = [];
(function find(d) { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); if (fs.statSync(p).isDirectory()) { if (f !== "_next") find(p); } else if (f.endsWith(".html")) pages.push(p); } })(OUT);

const written = new Map(); // hash -> href
let done = 0, before = 0, after = 0;
for (const file of pages) {
  const url = "/" + path.relative(OUT, file).replace(/index\.html$/, "");
  if (only.length && !only.includes(url)) continue;
  let html = fs.readFileSync(file, "utf8");
  if (/<link [^>]*data-page-css/.test(html)) continue;   // the boot script names the attribute too, so match the tag
  const links = [...html.matchAll(/<link [^>]*rel="stylesheet" href="([^"]+)"[^>]*>/g)].filter((m) => sheets.has(m[1]));
  if (!links.length) continue;

  const has = new Set();
  // The whole document, scripts included. React's payload inside <script> names the classes the page renders after
  // hydration: /locations/ builds its step list there, and leaving it out dropped that list's spacing (14 Dec 2026).
  for (const m of html.matchAll(/\sclass=\\?"([^"\\]*)\\?"/g)) for (const c of m[1].split(/\s+/)) if (c) has.add("." + c);
  for (const m of html.matchAll(/\sid=\\?"([^"\\]*)\\?"/g)) has.add("#" + m[1]);
  for (const m of html.matchAll(/"className":"([^"]*)"/g)) for (const c of m[1].split(/\s+/)) if (c) has.add("." + c);
  // Any class-shaped word anywhere in the page or in a chunk it loads: the safety net for a state built in code.
  for (const m of html.matchAll(/["'`]([A-Za-z][\w -]{1,120})["'`]/g))
    for (const c of m[1].split(" ")) if (/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/.test(c) && c.length > 1) has.add("." + c);
  for (const m of html.matchAll(/"(\/_next\/static\/chunks\/[^"]+\.js)"/g)) for (const c of fromChunk(m[1])) has.add(c);

  let css = "";
  for (const m of links) { css += subset(sheets.get(m[1]), has); before += sheets.get(m[1]).source.input.css.length; }
  after += css.length;
  const hash = crypto.createHash("sha1").update(css).digest("hex").slice(0, 16);
  let href = written.get(hash);
  if (!href) { href = `/_next/static/css/p.${hash}.css`; fs.writeFileSync(path.join(OUT, href.slice(1)), css); written.set(hash, href); }

  // The page sheet replaces the global one. The inline critical CSS paints first and is dropped the moment the
  // sheet is in, so no rule is ever matched twice.
  // The page sheet is all this page needs. The full sheet is for where the reader goes next: the router renders the
  // next route into this same document, so it has to be here before a client-side navigation. IntentPrefetch brings
  // it in on the same signal it already uses to prefetch, a pointer or focus resting on a link, and it is a superset
  // of this page's rules, so landing changes nothing on screen.
  html = html.replace(links[0][0], `<link rel="stylesheet" href="${href}" data-page-css="" data-full-css="${links[0][1]}" media="print" onload="this.media='all';var s=document.querySelector('style[data-critical]');if(s)s.remove()"/><noscript><link rel="stylesheet" href="${href}"/></noscript>`);
  for (const m of links.slice(1)) html = html.replace(m[0], "");
  // critical-css.cjs already turned the global link non-blocking; its own <noscript> copy must go too.
  html = html.replace(new RegExp(`<noscript><link [^>]*href="${links[0][1].replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"[^>]*></noscript>`, "g"), "");
  fs.writeFileSync(file, html);
  done++;
}
console.log(`page css: ${done} pages, ${written.size} distinct sheets, about ${Math.round(after / done / 1024)} KB a page instead of ${Math.round(before / done / 1024)} KB`);
