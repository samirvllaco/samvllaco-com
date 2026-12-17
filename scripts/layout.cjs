// Layout check (owner, 26 Nov 2026: "do full layout check, make sure we follow it strictly").
// Run with the built site served:  npm run build && npx serve out -l 4173
// then:                           NODE_PATH=$(npm root -g) node scripts/layout.cjs [/page/ ...]
// Rules, from CLAUDE.md "Type and spacing system":
//   edge    every panel, grid or card row inside a section lines up with the 1200px content box: it spans it,
//           starts at its left edge, ends at its right edge, or is a centered text block no wider than 800px.
//   intro   a section title and the lede under it are 8px apart.
//   content the intro and the content below it are --gap-title apart (32px, 24 on phones, from the last line's baseline);
//           the content and its button row, and a button right under an intro, are --gap-content (40px, 32 on phones).
//   gap     standard cards in a row or grid are 16px apart (rows and columns).
//   pad     card padding is on the spacing scale: 4, 8, 12, 16, 20, 24, 32, 40, 48, 64.
//   section consecutive sections are var(--space-section) apart (128px at 1440, 64px on phones).
//   clip    no form field sits inside a container that clips it (focus rings need 6px of room).
//   crop    nothing readable is cut (owner's Loom, 3 Dec 2026: "this crops... make sure on any update this never happens
//           again"): a field, button, heading, label or line of text is never partly outside a box that hides overflow,
//           its own text never overflows a box that hides it (unless it ends in an ellipsis or a line clamp), and a
//           field's line box is never shorter than its text.
//   h1      the page title is plain text: no image, icon or video inside it (owner, 1 Dec 2026).
//   current every header and menu link to the page you are on carries aria-current="page" (owner, 1 Dec 2026).
//   label   a full-width button (300px or wider) centres its label and icon as one group (owner, 9 Dec 2026).
// Prints one line per problem and exits 1 when there are any. Desktop (1440) and phone (390).
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");

const BASE = process.env.BASE || "http://localhost:4173";
const OUT = path.join(__dirname, "..", "out");
function pages() {
  const list = [];
  const walk = (dir, rel) => {
    for (const f of fs.readdirSync(dir)) {
      const p = path.join(dir, f);
      if (fs.statSync(p).isDirectory()) { if (!f.startsWith("_") && !/^(og|fonts|hero|wall|me|ebook)$/.test(f)) walk(p, `${rel}${f}/`); }
      else if (f === "index.html") list.push(rel);
    }
  };
  walk(OUT, "/");
  return list.filter((p) => !/testimonials-preview|_newsletter|slop-score\/r\//.test(p)).sort();
}

function check(vw) {
  const SCALE = [4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96, 128];
  const bad = [];
  const name = (e) => (e.tagName.toLowerCase() + (e.id ? "#" + e.id : "") + "." + (e.className || "").toString().trim().split(/\s+/).filter((c) => !/^is-|^dark-island$/.test(c)).slice(0, 2).join(".")).replace(/\.$/, "");
  const where = (e) => { const s = e.closest("section, footer, header.site-header"); return s && s !== e ? name(s) + " > " : ""; };
  const box = (e) => e.getBoundingClientRect();
  const seen = (e) => { const r = box(e); const s = getComputedStyle(e); return r.width > 1 && r.height > 1 && s.visibility !== "hidden" && s.display !== "none" && +s.opacity !== 0; };
  const floats = (e) => { const p = getComputedStyle(e).position; return p === "absolute" || p === "fixed"; };
  const isCard = (e) => { const s = getComputedStyle(e); const bg = s.backgroundColor; const solid = (bg && !/rgba\(0, 0, 0, 0\)|transparent/.test(bg)) || /gradient/.test(s.backgroundImage); return (solid || s.boxShadow.includes("inset")) && parseFloat(s.borderTopLeftRadius) >= 8 && box(e).height > 60; };
  const cardish = (e) => isCard(e) || (e.children.length === 1 && isCard(e.children[0]) && Math.abs(box(e.children[0]).height - box(e).height) < 4); // li > a.card
  const inCard = (e) => { for (let a = e.parentElement; a && a.tagName !== "SECTION"; a = a.parentElement) if (isCard(a)) return true; return false; };
  // Product shots, sliders and mockups (fixed aspect ratio or a media element) are art, not panels: they may be centered narrower.
  const isMedia = (e) => /^(IMG|VIDEO|PICTURE|CANVAS|IFRAME|FIGURE)$/.test(e.tagName) || getComputedStyle(e).aspectRatio !== "auto";
  const isText = (e) => /^(H1|H2|H3|P|HEADER|BLOCKQUOTE|FIGURE)$/.test(e.tagName) || [...e.children].every((c) => /^(H1|H2|H3|H4|P|SPAN|EM|B|A|BR|SMALL|STRONG)$/.test(c.tagName));

  // The content box: the .wrap padding box, minus its padding.
  const wrap = document.querySelector("main .wrap, .wrap.page, .page") || document.body;
  const ws = getComputedStyle(wrap), wr = box(wrap);
  const C = { l: wr.left + parseFloat(ws.paddingLeft), r: wr.right - parseFloat(ws.paddingRight) };
  const near = (a, b) => Math.abs(a - b) <= 2;

  const secs = [...document.querySelectorAll("main section, .wrap.page > section, .page > section")].filter((s, i, a) => seen(s) && !a.some((o) => o !== s && o.contains(s)) && !s.closest(".site-footer, .site-header, dialog, [hidden], .ask-panel"));

  for (const s of secs) {
    const sr = box(s);
    // Full-bleed sections (wider than the content box) are art direction, not layout: skip their edges.
    const bleed = sr.left < C.l - 4 || sr.right > C.r + 4;
    // Walk layout blocks: children of the section, and children of wrappers that span their parent.
    const blocks = [];
    const walk = (e, d) => {
      for (const c of e.children) {
        if (!seen(c) || floats(c) || /^(SCRIPT|STYLE|SVG|svg|BR|TEMPLATE)$/.test(c.tagName)) continue;
        if (getComputedStyle(c).display.startsWith("inline") && !/^(UL|OL|DIV|A)$/.test(c.tagName)) continue; // words and icons inside text
        blocks.push(c);
        const r = box(c), pr = box(e);
        if (d < 2 && near(r.left, pr.left) && near(r.right, pr.right) && !isCard(c) && !/^(H1|H2|H3|H4|P|BLOCKQUOTE)$/.test(c.tagName)) walk(c, d + 1);
      }
    };
    walk(s, 0);
    if (!bleed) {
      for (const b of blocks) {
        const r = box(b);
        if (r.width < 40) continue;
        if (b.matches(".membership-card")) continue; // the one plan card is a deliberate centered 560px card
        if (b.matches(".tm-rows")) continue; // review rows slide edge to edge with the scroll (owner, 27 Nov 2026)
        if (b.matches(".ig2-tsec > .ig2-h")) continue; // Insights topic head runs out 8px to the search bar's ring, one piece with it (owner, 4 Dec 2026)
        if (b.matches(".bx2-grid")) continue; // the bento grid runs out to the structure rails (owner, 28 Nov 2026: "make sure lines don't overlap")
        if (b.matches(".bb-alt")) continue; // lines up with the calendar card inside the Cal.com frame, not the content box (owner, 27 Nov 2026: "same width")
        // Inside a two-column layout the column edges are the reference, not the content box.
        const par = b.parentElement, pr = box(par);
        const ps = getComputedStyle(par);
        const cols = (ps.display.includes("grid") && ps.gridTemplateColumns.split(" ").length > 1) || (ps.display.includes("flex") && !ps.flexDirection.startsWith("column") && [...par.children].filter(seen).length > 1);
        if (cols) continue;
        const L = Math.max(C.l, pr.left + parseFloat(ps.paddingLeft)), R = Math.min(C.r, pr.right - parseFloat(ps.paddingRight));
        const full = near(r.left, L) && near(r.right, R);
        const left = near(r.left, L), right = near(r.right, R);
        const centered = Math.abs((r.left - L) - (R - r.right)) <= 3;
        if (full || left || right) continue;
        if (centered && (isText(b) || isMedia(b) || (!isCard(b) && r.width <= 820))) continue; // a centered card or panel is never fine
        bad.push(`edge   ${where(b)}${name(b)}  x${Math.round(r.left)}..${Math.round(r.right)} (content ${Math.round(L)}..${Math.round(R)})`);
      }
    }
    // Title to lede: at most 8px, using the shared spacing role.
    for (const h of s.querySelectorAll("h2")) {
      if (!seen(h) || h.closest(".bx-card, .tm-card, details, dialog")) continue;
      let n = h.nextElementSibling;
      while (n && !seen(n)) n = n.nextElementSibling;
      if (!n || n.tagName !== "P") continue;
      const g = box(n).top - box(h).bottom;
      if (g < -2 || g > 10) bad.push(`intro  ${where(h)}${name(h)} -> ${name(n)}  ${Math.round(g)}px (want 0–8)`);
    }
    // Intro to content, and content to its button row: --gap-content.
    const GC = vw < 768 ? 32 : 40;
    const vtop = (e) => { // where an element visibly starts: itself if it paints, else its first painted child
      for (let k = e, i = 0; k && i < 6; i++) {
        const ks = getComputedStyle(k); const paints = !/rgba\(0, 0, 0, 0\)|transparent/.test(ks.backgroundColor) || ks.boxShadow !== "none" || /^(IMG|BUTTON|A|P|H1|H2|H3|UL|OL|LI|DETAILS)$/.test(k.tagName);
        if ((paints || parseFloat(ks.paddingTop) > 0) && box(k).height > 0) return box(k).top; // padding is space the block keeps for its own art
        k = [...k.children].find((c) => seen(c) && !floats(c));
      }
      return box(e).top;
    };
    const nextBlock = (e) => { for (let a = e; a && a !== s; a = a.parentElement) { let n = a.nextElementSibling; while (n && (!seen(n) || floats(n) || /^(SCRIPT|STYLE)$/.test(n.tagName))) n = n.nextElementSibling; if (n) return n; } return null; };
    for (const h of s.querySelectorAll("h2")) {
      if (!seen(h) || inCard(h) || h.closest("details, dialog")) continue;
      let end = h; const hd = h.parentElement;
      if (hd !== s && /^(HEADER)$/.test(hd.tagName) || /-head$|-head /.test((hd.className || "") + " ")) end = hd;
      else { let n = h.nextElementSibling; while (n && !seen(n)) n = n.nextElementSibling; if (n && n.tagName === "P") end = n; }
      const nb = nextBlock(end);
      if (!nb) continue;
      const g = vtop(nb) - box(end).bottom;
      if (g < -2) continue; // side by side
      // Intro to content is --gap-title (32, 24 on phones; owner, 1 Dec 2026); a button row right under the intro keeps --gap-content.
      // A field only makes the block a form row when it is the block's own field. A field inside a card is part of that
      // card's content (the bento's design-to-code demo types into one), and the grid around it is ordinary content, so
      // it keeps the title gap (17 Dec 2026; it was being asked for 40 instead of 32 on the home bento).
      const field = nb.querySelector("input:not([type=range]):not([type=checkbox]):not([type=radio]), textarea");
      const btnRow = nb.matches(".hero2-btn, .btn-row, [class*='-cta'], [class*='-go'], form, button") || (!!field && !inCard(field)) || ([...nb.children].length && [...nb.children].every((c) => c.classList.contains("hero2-btn")));
      // Closing panels (title, line, then the action) keep --gap-content: DESIGN.md › Section title to content, exceptions.
      const want = btnRow || s.matches(".sv-end, .tl-cta, .case-close, .eb-end") ? GC : (vw < 768 ? 24 : 32);
      if (Math.abs(g - want) > 2) bad.push(`content ${where(h)}${name(end)} -> ${name(nb)}  ${Math.round(g)}px (want ${want})`);
    }
    for (const btn of s.querySelectorAll(".hero2-btn")) {
      if (!seen(btn) || inCard(btn)) continue;
      let row = btn.parentElement; if (row === s) continue;
      if (row.firstElementChild !== btn && ![...row.children].every((c) => c.classList.contains("hero2-btn"))) continue;
      let prev = row.previousElementSibling; while (prev && (!seen(prev) || floats(prev))) prev = prev.previousElementSibling;
      if (!prev || /^(H1|H2|H3|P|HEADER)$/.test(prev.tagName) || prev.querySelector(":scope > h2, :scope > h1")) continue; // a button right under its text
      const g = box(row).top - box(prev).bottom;
      if (Math.abs(g - GC) > 2) bad.push(`cta    ${where(row)}${name(prev)} -> ${name(row)}  ${Math.round(g)}px (want ${GC})`);
    }
    // Standard card rows and grids: 16px gaps, padding on the scale.
    for (const g of s.querySelectorAll("*")) {
      if (!seen(g) || g.closest(".site-header, .ask-panel, dialog, .wall") || inCard(g) || isCard(g)) continue;
      const kids = [...g.children].filter((c) => seen(c) && !floats(c));
      if (kids.length < 2 || kids.filter(cardish).length < 2) continue;
      const gs = getComputedStyle(g);
      if (!(gs.display.includes("grid") || gs.display.includes("flex"))) continue;
      if (gs.overflowX === "auto" || gs.overflowX === "scroll") continue; // swipe rows set their own gap
      const rg = parseFloat(gs.rowGap) || 0, cg = parseFloat(gs.columnGap) || 0;
      const rows = new Set(kids.map((k) => Math.round(box(k).top))).size > 1, colsN = new Set(kids.map((k) => Math.round(box(k).left))).size > 1;
      if (g.matches(".bx2-grid")) continue; // shared 1px structural seam, checked in ux-browser.cjs
      const wantGap = 16;
      if ((rows && Math.abs(rg - wantGap) > 0.5) || (colsN && Math.abs(cg - wantGap) > 0.5)) bad.push(`gap    ${where(g)}${name(g)}  ${rows ? rg : "-"}/${colsN ? cg : "-"} (want ${wantGap})`);
    }
    for (const c of s.querySelectorAll("*")) {
      if (!seen(c) || !isCard(c) || inCard(c) || c.closest(".site-header, .ask-panel, dialog, .wall, .fan, .work-media")) continue;
      if (/^(A|BUTTON|LI)$/.test(c.tagName) && box(c).height < 64) continue; // chips and pills
      const cs = getComputedStyle(c);
      const pads = [cs.paddingTop, cs.paddingRight, cs.paddingBottom, cs.paddingLeft].map((v) => Math.round(parseFloat(v)));
      if (pads.every((p) => p === 0)) continue;
      const off = pads.filter((p) => p !== 0 && !SCALE.includes(p));
      if (off.length) bad.push(`pad    ${where(c)}${name(c)}  ${pads.join(" ")}`);
    }
  }
  // The booking band and the footer sit outside the page sections and use the site-wide content box
  // (a plain .wrap: 1200px plus gutters), even on pages whose own wrap is narrower.
  const probe0 = document.createElement("div"); probe0.className = "wrap"; probe0.style.cssText = "position:absolute;left:0;right:0;top:0;height:1px;visibility:hidden"; document.body.appendChild(probe0);
  const pr0 = box(probe0), ps0 = getComputedStyle(probe0); const G = { l: pr0.left + parseFloat(ps0.paddingLeft), r: pr0.right - parseFloat(ps0.paddingRight) }; probe0.remove();
  for (const b of document.querySelectorAll(".book-band > *, .site-footer > .wrap > *")) {
    if (!seen(b) || floats(b) || /^(SCRIPT|STYLE|DIALOG)$/.test(b.tagName) || b.matches(".bb-alt")) continue; // .bb-alt lines up with the Cal.com card instead
    const r = box(b), par = b.parentElement, ps = getComputedStyle(par);
    if (r.width < 40) continue;
    const L = box(par).left + parseFloat(ps.paddingLeft), R = box(par).right - parseFloat(ps.paddingRight);
    if (Math.abs(L - G.l) > 2 || Math.abs(R - G.r) > 2) { bad.push(`edge   ${name(par)} content box x${Math.round(L)}..${Math.round(R)} (site ${Math.round(G.l)}..${Math.round(G.r)})`); break; }
    const full = near(r.left, L) && near(r.right, R), left = near(r.left, L);
    const centered = Math.abs((r.left - L) - (R - r.right)) <= 3;
    const inRow = r.width < (R - L) * 0.6 && !centered; // the footer bottom row: copyright, chat link, links
    if (full || left || inRow || (centered && (isText(b) || isMedia(b) || (!isCard(b) && r.width <= 820)))) continue;
    bad.push(`edge   ${name(par)} > ${name(b)}  x${Math.round(r.left)}..${Math.round(r.right)} (content ${Math.round(L)}..${Math.round(R)})`);
  }
  // Section to section.
  const probe = document.createElement("div"); probe.style.cssText = "position:absolute;height:var(--space-section)"; document.body.appendChild(probe); const S = Math.round(probe.getBoundingClientRect().height); probe.remove();
  // Measured as the space you see: padding counts as space unless the section paints its own background (a band or panel).
  const paints = (e) => { const cs = getComputedStyle(e); return !/rgba\(0, 0, 0, 0\)|transparent/.test(cs.backgroundColor) || /inset/.test(cs.boxShadow) || e.classList.contains("lite"); }; // a hairline border is a divider, not a band
  // The block before a section is whatever sits right above it in the flow: another section, or a wrapper that ends with
  // a button row or a photo. Measured as the space you see: padding counts as space unless the block paints a band or panel.
  const edges = (e) => { const r = box(e), cs = getComputedStyle(e), pt = paints(e) ? 0 : parseFloat(cs.paddingTop), pb = paints(e) ? 0 : parseFloat(cs.paddingBottom); return { top: r.top + pt, bottom: r.bottom - pb, rt: r.top, rb: r.bottom }; };
  const wide = (e) => { const r = box(e); return r.left < C.l - 4 || r.right > C.r + 4; };
  for (const sb of secs) {
    let prev = null;
    for (let a = sb; a && a !== document.body && !prev; a = a.parentElement) {
      let n = a.previousElementSibling;
      while (n && (!seen(n) || floats(n) || /^(SCRIPT|STYLE|TEMPLATE)$/.test(n.tagName) || box(n).height < 2)) n = n.previousElementSibling;
      if (n) prev = n;
      if (a.matches(".wrap, main")) break;
    }
    if (!prev || prev.closest(".site-header") || prev.matches(".crumbs, nav, .ph, .page-head, header") || prev.querySelector("h1")) continue;
    if (wide(sb) || wide(prev)) continue; // full-bleed art sections (the screen wall) set their own space
    const a = edges(prev), b = edges(sb);
    if (b.rt < a.rb - 2) continue; // overlapping (sticky)
    const g = Math.round(b.top - a.bottom);
    // Home rhythm (owner, 5 Dec 2026): a painted light band keeps half the interval outside and half inside it.
    if (sb.closest(".home-rhythm") && (paints(sb) || paints(prev) || sb.matches(".band-light, .solutions") || prev.matches(".band-light, .solutions")) && Math.abs(g - S / 2) <= 2) continue;
    // Policy pages (privacy, terms) are one run of short text sections, set 32px apart on purpose.
    if (/^\/(privacy|terms)\//.test(location.pathname) && prev.matches("section.stack") && sb.matches("section.stack")) continue;
    if (Math.abs(g - S) > 2) bad.push(`section ${name(prev)} -> ${name(sb)}  ${g}px (want ${S})`);
  }
  // clip   forms are never clipped (owner, 1 Dec 2026: "dont clip forms"): no field sits inside a container that
  //        clips (overflow hidden or clip) closer than its 6px focus ring.
  for (const f of document.querySelectorAll("main input:not([type=hidden]):not([type=range]):not([tabindex='-1']), main textarea, main select")) {
    const fr = f.getBoundingClientRect(); if (!fr.width || !fr.height) continue;
    for (let e = f.parentElement; e && e !== document.body; e = e.parentElement) {
      const c = getComputedStyle(e); if (!/hidden|clip/.test(c.overflowX + c.overflowY)) continue;
      // A tab that is not showing (visibility hidden, zero height) clips its fields on purpose: nobody can focus them (9 Dec 2026, the contact tabs).
      if (c.visibility === "hidden") break;
      const er = e.getBoundingClientRect();
      if (fr.left - er.left < 6 || er.right - fr.right < 6 || fr.top - er.top < 6 || er.bottom - fr.bottom < 6) { bad.push(`clip   ${name(e)} clips ${name(f)}`); break; }
    }
  }
  // crop   nothing readable is cut (owner's Loom, 3 Dec 2026: "make sure on any update this never happens again").
  const hides = (c) => /hidden|clip/.test(c.overflowX + c.overflowY);
  const masked = (e) => { for (let a = e; a && a !== document.body; a = a.parentElement) { const c = getComputedStyle(a); if ((c.maskImage || c.webkitMaskImage || "none") !== "none") return true; } return false; };
  const skip = (e) => masked(e) || e.closest("[aria-hidden=true], [hidden], dialog:not([open]), .sr-only, [data-drag], .wl, .loop, .marquee, .ticker, .rv-mask, .hr-l, .site-footer .wall, .tool-track");
  const reads = "main input:not([type=hidden]):not([type=range]):not([type=checkbox]):not([type=radio]), main textarea, main select, main button, main a[class*=btn], main h1, main h2, main h3, main label, main p";
  for (const e of document.querySelectorAll(reads)) {
    if (!seen(e) || skip(e)) continue;
    const r = box(e); if (r.width < 8 || r.height < 8) continue;
    // cut by an ancestor that hides overflow (scroll rows are skipped: they hide on purpose and scroll)
    for (let a = e.parentElement; a && a !== document.body; a = a.parentElement) {
      const c = getComputedStyle(a); if (!hides(c)) continue;
      const ar = box(a); if (ar.width < 2 || ar.height < 2) break;
      const outX = Math.max(0, ar.left - r.left) + Math.max(0, r.right - ar.right), outY = Math.max(0, ar.top - r.top) + Math.max(0, r.bottom - ar.bottom);
      const partX = outX > 1 && outX < r.width - 1, partY = outY > 1 && outY < r.height - 1;
      if (partX || partY) bad.push(`crop   ${where(e)}${name(a)} cuts ${name(e)} by ${Math.round(Math.max(outX, outY))}px`);
      break;
    }
    // its own text overflows a box that hides it
    const c = getComputedStyle(e);
    if (hides(c) && c.textOverflow !== "ellipsis" && c.webkitLineClamp === "none" && !/^(INPUT|TEXTAREA|SELECT)$/.test(e.tagName)) {
      const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); let t, cut = 0;
      while ((t = w.nextNode())) {
        if (!t.textContent.trim() || getComputedStyle(t.parentElement).visibility === "hidden" || t.parentElement.closest("[aria-hidden=true], .sr-only")) continue; // screen-reader-only text is clipped on purpose
        const rg = document.createRange(); rg.selectNodeContents(t);
        for (const q of rg.getClientRects()) cut = Math.max(cut, r.left - q.left, q.right - r.right, r.top - q.top, q.bottom - r.bottom);
      }
      if (cut > 1) bad.push(`crop   ${where(e)}${name(e)} cuts its own text by ${Math.round(cut)}px`);
    }
    // a field shorter than its text
    if (/^(INPUT|SELECT)$/.test(e.tagName)) { const inner = e.clientHeight - parseFloat(c.paddingTop) - parseFloat(c.paddingBottom); if (inner + 1 < parseFloat(c.fontSize)) bad.push(`crop   ${where(e)}${name(e)} is shorter than its text (${Math.round(inner)} < ${c.fontSize})`); }
  }
  // h1     the page title is plain text (owner, 1 Dec 2026: "use normal title remove logos and animations here").
  for (const h of document.querySelectorAll("main h1")) if (h.querySelector("img, svg, video, picture, canvas")) bad.push(`h1     ${name(h)} holds an image or icon`);
  // current the page you are on is marked in every menu (owner, 1 Dec 2026: "active pages ... should be highlighted").
  for (const a of document.querySelectorAll(".head-nav a[href], .mega a[href]")) {
    let u; try { u = new URL(a.getAttribute("href"), location.href); } catch { continue; }
    if (u.origin === location.origin && u.pathname === location.pathname && !u.hash && a.getAttribute("aria-current") !== "page") bad.push(`current ${name(a)} links here without aria-current`);
  }
  // label   a full-width button (300px or wider) centres its label and icon as one group (owner, 9 Dec 2026: "button should be
  //         middle aligned not left"). The group is the text and icons inside it; it must sit within 6px of the button's centre.
  for (const btn of document.querySelectorAll("a[class*='btn'], button[class*='btn'], .btn, .hero2-btn")) {
    if (!seen(btn) || btn.closest(".sr-only, [hidden], dialog:not([open])")) continue;
    const r = box(btn);
    if (r.width < 300) continue;
    const parts = [];
    const tw = document.createTreeWalker(btn, NodeFilter.SHOW_TEXT);
    for (let n = tw.nextNode(); n; n = tw.nextNode()) {
      if (!n.textContent.trim() || n.parentElement.closest(".sr-only")) continue;
      const rg = document.createRange(); rg.selectNodeContents(n);
      for (const q of rg.getClientRects()) if (q.width > 0 && q.height > 0) parts.push(q);
    }
    for (const i of btn.querySelectorAll("svg, img")) if (seen(i) && !i.closest(".sr-only")) parts.push(box(i));
    if (!parts.length) continue;
    const mid = (Math.min(...parts.map((q) => q.left)) + Math.max(...parts.map((q) => q.right))) / 2;
    const off = Math.round(mid - (r.left + r.right) / 2);
    if (Math.abs(off) > 6) bad.push(`label   ${where(btn)}${name(btn)} is ${Math.round(r.width)}px wide and its label sits ${off}px off centre`);
  }
  return bad;
}

(async () => {
  const list = process.argv.slice(2).length ? process.argv.slice(2) : pages();
  const b = await chromium.launch();
  let total = 0, skipped = 0;
  for (const vw of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
    const ctx = await b.newContext({ viewport: vw, reducedMotion: "reduce" });
    for (const u of list) {
      const p = await ctx.newPage();
      try { await p.goto(BASE + u, { waitUntil: "networkidle", timeout: 30000 }); } catch { console.log(`${vw.width} ${u}  did not load`); skipped++; await p.close(); continue; }
      await p.evaluate(async () => {
        document.documentElement.classList.add("is-live");
        for (let y = 0; y < document.body.scrollHeight; y += 400) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 90)); }
        scrollTo(0, 0);
        const st = document.createElement("style");
        st.textContent = "*,*::before,*::after{transition:none!important;animation:none!important}[data-reveal]{transform:none!important;scale:none!important;translate:none!important;opacity:1!important}";
        document.head.appendChild(st);
        document.querySelectorAll("[data-reveal], .is-shown, .rv").forEach((e) => { e.style.transform = "none"; e.style.translate = "none"; e.style.scale = "none"; });
        await new Promise((r) => setTimeout(r, 400));
      });
      const bad = await p.evaluate(check, vw.width);
      for (const x of bad) console.log(`${vw.width} ${u}  ${x}`);
      total += bad.length;
      await p.close();
    }
    await ctx.close();
  }
  console.log(`\n${total} layout problems, ${list.length} pages x 2 sizes${skipped ? `, ${skipped} loads failed (is the server up?)` : ""}`);
  await b.close();
  process.exit(total || skipped ? 1 : 0);
})();
