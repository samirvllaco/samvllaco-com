// Design system linter (owner, 29 Nov 2026, after Emil Kowalski's "a linter for your design system": "apply this and
// update so we are consistent"). Runs on the built site and on the CSS, and explains each rule instead of only blocking.
// Run with `npx serve out -l 4173` running: NODE_PATH=$(npm root -g) node scripts/ds-lint.cjs [/page/ ...]
//   limit-per-view   more than 1 primary button in one section (the header call does not count).
//   raw-button       a <button> or button-looking link outside the button system (hero2-btn, head-cta and the
//                    listed component classes).
//   one-off-radius   a corner that is not on the radius scale (4, 6, 8, 10, round dots, pills under 22px).
//   off-grid         padding or gap on a button or card that is not on the 4px grid.
//   bento-light      a light background (luminance over 0.6) on anything inside the dark bento .bx2 (30 Nov 2026).
//   nav-chevron      a menu item that opens no dropdown but shows a chevron or arrow (30 Nov 2026).
//   (off-grid also covers chips, pills, badges and tags since 30 Nov 2026, and runs at 1440, 1024 and 390.)
//   drag-row         (1440 only) a row in main that scrolls sideways but can't be dragged with a mouse (30 Nov 2026).
//   panel-gap        a panel (.ask-panel, [data-panel]) whose gap or edge padding is not 20px (30 Nov 2026).
//   step-click       a list whose items light up as the current step (.is-cur) but can't be clicked (30 Nov 2026).
//   card-padding     a card or panel whose space below its last text differs from the space above its first text (30 Nov 2026).
//   raw-color        (CSS) a new hex colour in a component block that has a token (--accent, --text, --muted, --line).
const { chromium } = require("playwright");
const fs = require("fs"), path = require("path");
const OUT = path.join(__dirname, "..", "out");
const WHY = {
  "type-weight": "Use only the approved computed font weights 400 and 500.",
  "type-prose": "Prose uses at least 17px and 1.6 line height.",
  "component-grid": "All four padding sides and applicable layout gaps follow the 4pt grid.",
  "page-load": "The route did not load; it cannot be considered verified.",
  "limit-per-view": "Two primary buttons compete and the reader can't tell which one moves them forward. Keep one hero2-btn-primary per section; make the other the secondary button.",
  "raw-button": "A one-off button looks almost like ours but not quite, and it drifts. Use hero2-btn (primary or secondary), sd-btn for arrows, or a listed component class.",
  "one-off-radius": "Corners off the scale read as a different product. Use --r-sm 4, --r-inner 6, --r-card 8 or --r-bento 10.",
  "off-grid": "Spacing off the 4px grid makes rows that almost line up. Use 4, 8, 12, 16, 20, 24, 32, 40, 48.",
  "bento-light": "Cells in one group never mix styles: the dark bento uses dot-grid stages, one blue and outline drawings, never a white or light pane (DESIGN.md, Surfaces).",
  "nav-chevron": "Only menu items that open a dropdown carry a chevron; a single page has no icon, because an arrow promises a dropdown that isn't there (DESIGN.md, Interaction).",
  "drag-row": "Every row that scrolls sideways can also be dragged with a mouse; add data-drag (DragScroll) or use the swipe cards. Without it a mouse user sees a row they can't move (DESIGN.md, Interaction).",
  "panel-gap": "Panels use one gap, 20px, between every block and at the edges; empty boxes take no space (DESIGN.md, Spacing).",
  "step-click": "A list that a scroll animation steps through is also clickable: each item is a button or link, and a click plays on from the current step (DESIGN.md, Interaction).",
  "card-padding": "Cards and panels have the same space on all four sides, measured to the text; when the last row has its own bottom padding, the list takes it back (DESIGN.md, Spacing).",
  "round-button": "Every button is square-cornered at --r-sm 4, never a circle or full pill once it is 22px or larger (design-system.md, Radius: \"no round buttons\"). Hover fills count: set the radius on the button, not only on its hover.",
  "row-center": "Parts in one row (number and title, icon and label, badge and name) share one vertical centre (DESIGN.md, Spacing). Measured from the browser; off by more than 1px reads as sloppy.",
  "inset-grid": "Anything placed inside a card sits at a fixed px inset on the 4pt grid, never a % offset (DESIGN.md, Spacing). Use 4, 8, 12, 16, 20, 24, 32 or 40.",
  "card-dim": "Every grid of link cards quiets the others when one is hovered: pictures grey and dim, words to --gray-500 (DESIGN.md, Cards).",
  "tile-radius": "Icon tiles of one size share one corner radius, --r-sm 4 (DESIGN.md, Surfaces). Two radii side by side read as two different parts.",
  "nested-radius": "Nested corners must share a centre: inner radius = outer radius - border - padding, never below half the outer radius, back to the inner element's own radius once the gap reaches 2x the outer radius (DESIGN.md, Nested corners). Same radius inside and out leaves a fat gap in the corner.",
};
const strict = process.argv.includes("--strict");
let pages = process.argv.slice(2).filter(x => x !== "--strict");
if (!pages.length) {
  const all = [];
  (function walk(d) { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); if (fs.statSync(p).isDirectory()) { if (!/^(_next|fonts|og|hero|me|vendor|tools\/thumb)/.test(path.relative(OUT, p) + "/")) walk(p); } else if (f === "index.html") all.push("/" + path.relative(OUT, d).replace(/\\/g, "/") + (d === OUT ? "" : "/")); } })(OUT);
  pages = [...new Set(all.map((p) => p.replace(/^\/\//, "/")))].filter((p) => !/404|slop-score\/r/.test(p));
}
const BTN_OK = [".dsp-kit" /* the design-system demo kit: its controls are the demo (3 Dec 2026) */, ".dp", ".bp", ".dp2", ".bp2", ".cp2" /* bento Code cell: the Design card as it ships, a real form (7 Dec 2026) */, ".tb-more" /* bento Design and Build demos and the toolbox header link (4 Dec 2026) */, ".hero2-btn", ".pa-arrow", ".head-cta", ".sd-btn", ".mega-btn", ".mm-btn", ".mm-x", ".ask-pill", ".ask-send", ".ask-x", ".ask-clear", ".ask-chips button", ".case-fab button", ".case-fab a", ".faq button", ".fx-tab", ".wf-chip", ".wf-toggle", ".to-top", ".copy-email", ".at-btn", ".bw-tab", ".cs-tab", ".hp-copy", ".hire-copy", ".tg-ico", ".bg-gauge", ".gk-bar", ".bd-you", ".sx-track", ".ph-badge", ".fx-tabs button", ".fx-how button", ".tg-btn", "[aria-pressed]", "[role=tab]", "[role=radio]", "[role=switch]", "[aria-checked]", ".fp-copy", ".fb-btn", ".pin", ".globe-tools button", ".lv-btn" /* LoopVideo pause and play, the 44px control the portfolio-video-editor skill asks for (6 Dec 2026) */];
(async () => {
  const b = await chromium.launch();
  const found = [];
  const widths = [{ width: 1440, height: 900 }, { width: 1024, height: 800 }, { width: 390, height: 844 }, ...(strict ? [{ width: 320, height: 720 }, { width: 768, height: 1024 }, { width: 1920, height: 1080 }] : [])];
  for (const vw of widths) {
    const ctx = await b.newContext({ viewport: vw });
    for (const u of pages) {
      const p = await ctx.newPage();
      try { const response = await p.goto("http://localhost:4173" + u, { waitUntil: "load", timeout: 30000 }); if (!response || !response.ok()) throw new Error(`HTTP ${response?.status() || "no response"}`); } catch (err) { found.push({ rule: "page-load", u, w: vw.width, where: u, what: String(err.message).slice(0, 160) }); await p.close(); continue; }
      await p.waitForTimeout(300);
      const r = await p.evaluate((BTN_OK) => {
        const out = [];
        const vis = (e) => { const s = getComputedStyle(e); return e.offsetWidth > 0 && s.display !== "none" && s.visibility !== "hidden" && !e.closest("[hidden], [inert], .mega, .site-header, dialog:not([open]), .ask-panel, .sr-only"); };
        // limit-per-view
        for (const sec of document.querySelectorAll("main section, main > header, footer .fo-top, .book-band")) {
          const pr = [...sec.querySelectorAll(".hero2-btn-primary")].filter(vis).filter((e) => e.closest("section, main > header, footer .fo-top, .book-band") === sec);
          if (pr.length > 1) out.push(["limit-per-view", (sec.id || sec.className || sec.tagName).toString().slice(0, 50), pr.map((e) => e.textContent.trim().slice(0, 24)).join(" + ")]);
        }
        // raw-button
        for (const e of document.querySelectorAll("main button")) {
          if (!vis(e) || BTN_OK.some((s) => e.matches(s) || e.closest(s))) continue;
          const s = getComputedStyle(e);
          if (s.backgroundColor === "rgba(0, 0, 0, 0)" && s.boxShadow === "none" && s.borderStyle === "none") continue; // text and icon buttons
          out.push(["raw-button", (e.className || "button").toString().slice(0, 50), e.textContent.trim().slice(0, 30)]);
        }
        // round-button: no button or link 22px or larger is a circle or full pill, on the page or in floating panels.
        for (const e of document.querySelectorAll("button, a, [role=button]")) {
          const r = e.getBoundingClientRect(); if (r.width < 22 || r.height < 22 || e.closest(".globe-tools, svg, .bd-you")) continue; // dots stay round
          const v = getComputedStyle(e).borderTopLeftRadius, rad = parseFloat(v) || 0;
          if (v.includes("%") ? rad >= 25 : rad >= Math.min(r.width, r.height) / 2 - 1) out.push(["round-button", (e.className || e.tagName).toString().slice(0, 40) || e.getAttribute("aria-label"), `${v} on ${Math.round(r.width)}x${Math.round(r.height)}`]);
        }
        // one-off-radius and off-grid on buttons and cards
        const ok = new Set([0, 4, 6, 8, 10]);
        for (const e of document.querySelectorAll("main :is(a, button, li, article, figure, div)")) {
          if (!vis(e)) continue;
          const s = getComputedStyle(e), rad = parseFloat(s.borderTopLeftRadius) || 0, h = e.offsetHeight;
          const isBox = s.backgroundColor !== "rgba(0, 0, 0, 0)" || s.boxShadow !== "none" || s.borderStyle !== "none";
          if (!isBox) continue;
          // The interactive radius specimen intentionally demonstrates seven explicit radius values.
          const radiusSpecimen = (e.matches(".dp2-card > button.dp2-btn[data-part=btn]") && [0,4,8,12,16,20,24].includes(rad)) || (e.matches(".cp2-card > .cp2-btn") && rad === 20);
          if (!radiusSpecimen && rad && Number.isInteger(rad) && !ok.has(rad) && !(rad >= h / 2 - 1 && h < 22) && !s.borderTopLeftRadius.includes("%") && rad < 9999) out.push(["one-off-radius", (e.className || e.tagName).toString().slice(0, 50), `${rad}px`]);
          if (Math.abs(e.offsetWidth - e.offsetHeight) > 1) for (const k of ["paddingTop", "paddingRight", "paddingBottom", "paddingLeft", "rowGap", "columnGap"]) { const v = parseFloat(s[k]); if (v > 2 && Math.abs(v - Math.round(v / 4) * 4) > 0.05 && (e.matches("a, button") || e.matches("[class*=card]"))) { out.push(["off-grid", (e.className || e.tagName).toString().slice(0, 50), `${k} ${v}px`]); break; } }
        }
        // off-grid on chips, pills, badges and tags (spans included): padding and gap must land on the 4px grid,
        // including sizes written in em that scale with the screen (DESIGN.md, Spacing).
        for (const e of document.querySelectorAll("main :is([class*=chip], [class*=pill], [class*=badge], [class*=tag]):not(svg, path)")) {
          if (!vis(e) || Math.abs(e.offsetWidth - e.offsetHeight) <= 1) continue;
          const s = getComputedStyle(e);
          const isBox = s.backgroundColor !== "rgba(0, 0, 0, 0)" || s.boxShadow !== "none" || s.borderStyle !== "none";
          if (!isBox) continue;
          for (const k of ["paddingTop", "paddingRight", "paddingBottom", "paddingLeft", "rowGap", "columnGap"]) { if (/Gap$/.test(k) && !/flex|grid/.test(s.display)) continue; const v = parseFloat(s[k]); if (v > 2 && Math.abs(v - Math.round(v / 4) * 4) > 0.05) { out.push(["off-grid", (e.className || e.tagName).toString().slice(0, 50), `${k} ${Math.round(v * 10) / 10}px`]); break; } }
        }
        // bento-light: no light pane inside the dark bento (logos and photos are images and are skipped).
        for (const e of document.querySelectorAll(".bx2 *:not(img, svg, svg *, picture, video)")) {
          if (!vis(e)) continue;
          const m = getComputedStyle(e).backgroundColor.match(/rgba?\(([\d.]+), ([\d.]+), ([\d.]+)(?:, ([\d.]+))?\)/);
          if (!m || (m[4] !== undefined && +m[4] < 0.5)) continue;
          const L = (0.2126 * m[1] + 0.7152 * m[2] + 0.0722 * m[3]) / 255;
          if (L > 0.6 && e.offsetWidth > 40 && e.offsetHeight > 40) out.push(["bento-light", (e.className || e.tagName).toString().slice(0, 40), `background ${getComputedStyle(e).backgroundColor}`]);
        }
        // nav-chevron: header and phone-menu items that open no dropdown must carry no chevron or arrow.
        for (const e of document.querySelectorAll(".site-header nav :is(a, button), .mm-sheet nav :is(a, button)")) {
          if (e.closest(".mm-sub, .mega")) continue;
          if (e.hasAttribute("aria-expanded") || e.hasAttribute("aria-controls")) continue;
          if (e.querySelector("svg")) out.push(["nav-chevron", (e.className || e.tagName).toString().slice(0, 40), e.textContent.trim().slice(0, 24)]);
        }
        // row-center: short single-line parts in one flex row share a vertical centre.
        for (const row of document.querySelectorAll("main *")) {
          const s = getComputedStyle(row); if (s.display !== "flex" && s.display !== "inline-flex") continue;
          if (s.flexDirection !== "row" || /baseline|start|end/.test(s.alignItems) || s.flexWrap === "wrap" || !vis(row)) continue; /* top or bottom aligned on purpose */
          if (Math.abs(row.getBoundingClientRect().height - row.offsetHeight) > 0.5) continue; /* tilted or scaled: rects skew */
          const kids = [...row.children].filter((k) => vis(k) && getComputedStyle(k).position !== "absolute");
          if (kids.length < 2 || kids.length > 4 || row.offsetHeight > 64) continue;
          const c = kids.map((k) => { const r = k.getBoundingClientRect(); return [r.top + r.height / 2, r.height]; });
          if (c.some(([, h]) => h < 12 || h > 48)) continue; /* superscript counts and dots excluded */
          const spread = Math.max(...c.map((x) => x[0])) - Math.min(...c.map((x) => x[0]));
          if (spread > 1.5) out.push(["row-center", (row.className || row.tagName).toString().slice(0, 40), `centres ${Math.round(spread * 10) / 10}px apart`]);
        }
        // inset-grid: absolutely placed parts inside a card sit on the 4pt grid.
        for (const e of document.querySelectorAll("main :is([class*=card], .wd-vis, .work-media, .wc-media) *")) {
          if (!vis(e) || e.offsetWidth < 40 || e.offsetHeight < 20 || e.closest("[data-track]")) continue; /* data-track: frames content, so it follows the content, not the grid */
          const s = getComputedStyle(e); if (s.position !== "absolute" || s.translate !== "none" || s.transform !== "none") continue;
          for (const k of ["left", "top"]) { const v = parseFloat(s[k]); if (!isNaN(v) && v > 0 && v < 200 && Math.abs(v - Math.round(v / 4) * 4) > 0.5) { out.push(["inset-grid", (e.className || e.tagName).toString().slice(0, 40), `${k} ${Math.round(v * 10) / 10}px`]); break; } }
        }
        // tile-radius: same-size icon tiles in view share one radius.
        { const tiles = {}; for (const el of document.querySelectorAll(".tg-ico, .crumb-home > a, .pa-ico")) { if (!vis(el)) continue; const r = getComputedStyle(el).borderTopLeftRadius, w = Math.round(el.getBoundingClientRect().width); (tiles[w] = tiles[w] || {})[r] = (el.className || el.tagName).toString().slice(0, 30); }
          for (const [w, g] of Object.entries(tiles)) if (Object.keys(g).length > 1) out.push(["tile-radius", `${w}px tiles`, Object.entries(g).map(([r, c]) => `${c} ${r}`).join(" vs ")]); }
        // nested-radius: a rounded box tightly inside a rounded box (gap under 2x the outer radius on all four sides).
        for (const inner of document.querySelectorAll("main *")) {
          if (!vis(inner)) continue;
          const si = getComputedStyle(inner), ri = parseFloat(si.borderTopLeftRadius) || 0;
          const box = si.backgroundColor !== "rgba(0, 0, 0, 0)" || si.boxShadow !== "none" || si.backgroundImage !== "none" || inner.tagName === "IMG";
          if (!box || ri >= 9999 || si.borderTopLeftRadius.includes("%") || !Number.isInteger(ri)) continue; // container-unit mockups scale; checked by hand
          let outer = inner.parentElement, so = null, R = 0;
          for (let k = 0; outer && k < 3; k++, outer = outer.parentElement) { so = getComputedStyle(outer); R = parseFloat(so.borderTopLeftRadius) || 0; if (R && (so.backgroundColor !== "rgba(0, 0, 0, 0)" || so.boxShadow !== "none") ) break; R = 0; }
          if (!R || R >= 9999 || so.overflow === "hidden" && ri === 0) continue;
          const a = outer.getBoundingClientRect(), b = inner.getBoundingClientRect();
          const gl = b.left - a.left, gt = b.top - a.top, gr = a.right - b.right, gb = a.bottom - b.bottom;
          const g = Math.min(gl, gt); if (g < 0 || Math.abs(gl - gt) > 2 || g >= 2 * R) continue;
          const own = ri, want = g <= R / 2 ? R - g : R / 2 + (own - R / 2) * (g - R / 2) / (1.5 * R);
          // Own radius r is the inner element's token radius (what it would have alone); estimate it as its current
          // radius when it is on the scale, else the inner token (6).
          const r = [4, 6, 8, 10].includes(ri) ? ri : 6;
          const want2 = g <= R / 2 ? R - g : R / 2 + (r - R / 2) * (g - R / 2) / (1.5 * R);
          if (Math.abs(ri - want2) > 1 && !(g > R / 2 && ri === r && Math.abs(r - want2) <= 2)) out.push(["nested-radius", `${(inner.className || inner.tagName).toString().slice(0, 40)} in ${(outer.className || outer.tagName).toString().slice(0, 30)}`, `outer ${R}, gap ${Math.round(g)}, inner ${ri} (want ${Math.round(want2)})`]);
        }
        // drag-row: sideways rows must be draggable with a mouse (checked at desktop width only).
        if (innerWidth >= 1200) for (const e of document.querySelectorAll("main *:not(pre, code, table, svg, svg *)")) {
          if (!vis(e) || e.scrollWidth <= e.clientWidth + 4 || e.closest("table, pre, .pa-stage, [data-drag], [data-drag-own], .ask-chips")) continue;
          if (!/auto|scroll/.test(getComputedStyle(e).overflowX)) continue;
          out.push(["drag-row", (e.className || e.tagName).toString().slice(0, 40), `${e.scrollWidth}px wide in ${e.clientWidth}px`]);
        }
        // step-click: items that light up as the current step must be clickable.
        for (const li of document.querySelectorAll("main .is-cur")) {
          const list = li.parentElement; if (!list || list.dataset.stepChecked) continue; list.dataset.stepChecked = "1";
          const items = [...list.children].filter((c) => c.tagName === "LI");
          const dead = items.filter((c) => !c.matches("[role=button], a, button") && !c.querySelector("a, button"));
          if (dead.length) out.push(["step-click", (list.className || list.tagName).toString().slice(0, 40), `${dead.length} of ${items.length} steps not clickable`]);
        }
        // card-padding: space above the first text vs below the last text inside a padded card (media at an edge skips it).
        for (const e of document.querySelectorAll("main :is([class*=card], [class*=grp], [class*=panel], [class*=box]):not(svg, svg *)")) {
          if (!vis(e) || e.offsetHeight < 80) continue;
          const s = getComputedStyle(e), pt = parseFloat(s.paddingTop), pb = parseFloat(s.paddingBottom);
          if (pt < 16 || pb < 16 || (s.backgroundColor === "rgba(0, 0, 0, 0)" && s.boxShadow === "none" && s.backgroundImage === "none")) continue;
          if (e.querySelector(":scope > :is(img, picture, video, figure):first-child, :scope > :is(img, picture, video, figure):last-child")) continue;
          const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); let top = Infinity, bot = -Infinity, n;
          while ((n = w.nextNode())) { if (!n.textContent.trim() || !vis(n.parentElement)) continue; const r = document.createRange(); r.selectNodeContents(n); for (const q of r.getClientRects()) { if (!q.height) continue; top = Math.min(top, q.top); bot = Math.max(bot, q.bottom); } }
          // Controls at the foot (buttons, fields) count as content too.
          for (const c of e.querySelectorAll("a.hero2-btn, .hire-msg a, button, input, textarea, select")) { if (!vis(c)) continue; const q = c.getBoundingClientRect(); top = Math.min(top, q.top); bot = Math.max(bot, q.bottom); }
          /* filled panels inside the card (rows with their own background) are the visible edge, not their text (contrast checker rows, 4 Dec 2026) */
          for (const c of e.querySelectorAll(":scope > * > li, :scope > ul > li, :scope > ol > li")) { if (!vis(c) || getComputedStyle(c).backgroundColor === "rgba(0, 0, 0, 0)") continue; const q = c.getBoundingClientRect(); top = Math.min(top, q.top); bot = Math.max(bot, q.bottom); }
          if (!isFinite(top)) continue;
          const r = e.getBoundingClientRect(), gt = top - r.top, gb = r.bottom - bot;
          if (Math.abs(gt - gb) > 6 && gb > gt) out.push(["card-padding", (e.className || e.tagName).toString().slice(0, 40), `top ${Math.round(gt)}px, bottom ${Math.round(gb)}px`]);
        }
        // panel-gap: computed even while the panel is closed.
        for (const e of document.querySelectorAll(".ask-panel, [data-panel]")) {
          const s = getComputedStyle(e);
          // Fullscreen mobile chat uses the page inset; safe-area padding may be larger.
          const fullscreen = e.id === "ask-panel" && matchMedia("(max-width: 767px)").matches;
          const bad = ["rowGap", "paddingTop", "paddingLeft", "paddingRight", "paddingBottom"].filter((k) => {
            const v = parseFloat(s[k]);
            return fullscreen ? (k === "rowGap" ? v !== 16 : v < 16) : v !== 20;
          });
          if (bad.length) out.push(["panel-gap", (e.className || e.tagName).toString().slice(0, 40), bad.map((k) => `${k} ${s[k]}`).join(", ")]);
        }
        // disabled-plain (learn-taste, 2 Dec 2026: "disabled should not have stroke, it should be gray", "should not be
        // animated on disabled"): a disabled control runs no animation (its own or a pseudo-element's) and has no ring.
        const anims = document.getAnimations().filter((x) => x.playState === "running");
        for (const e of document.querySelectorAll("button:disabled, input:disabled, [aria-disabled='true']")) {
          if (!e.getClientRects().length) continue;
          const s = getComputedStyle(e), why = [];
          if (anims.some((x) => x.effect && x.effect.target === e)) why.push("animation running");
          if (s.boxShadow !== "none") why.push(`box-shadow ${s.boxShadow.slice(0, 40)}`);
          if (parseFloat(s.borderTopWidth) > 0 && !/rgba\(\d+, \d+, \d+, 0\)|transparent/.test(s.borderTopColor)) why.push(`border ${s.borderTopWidth}`);
          for (const ps of ["::before", "::after"]) { const q = getComputedStyle(e, ps); if (q.content !== "none" && q.display !== "none" && q.animationName !== "none" && q.animationPlayState === "running") why.push(`${ps} animates`); }
          if (why.length) out.push(["disabled-plain", (e.className || e.tagName).toString().slice(0, 40) || e.getAttribute("aria-label"), why.join(", ")]);
        }
        // Check computed typography and component spacing in real rendered UI, not just declared CSS.
        for (const e of document.querySelectorAll("main :is(h1,h2,h3,h4,p,button,a,label,summary), .site-header :is(a,button), .site-footer :is(a,p), .ask-panel :is(p,button,label)")) {
          if (!e.getClientRects().length || e.closest("[hidden],[inert],dialog:not([open]),.sr-only,svg,[data-ds-demo],.dsp-kit,.wd-vis,.bx2-canvas")) continue;
          if (!Array.from(e.childNodes).some(n => n.nodeType === 3 && n.textContent.trim())) continue;
          const s = getComputedStyle(e);
          if (s.visibility === "hidden" || s.display === "none") continue;
          if (!["400","500"].includes(s.fontWeight)) out.push(["type-weight", (e.className || e.tagName).toString().slice(0,50), s.fontWeight]);
          if (e.matches("p.lede, p.hero2-sub, .case-body > p") && (parseFloat(s.fontSize) < 17 || (parseFloat(s.lineHeight) && parseFloat(s.lineHeight)/parseFloat(s.fontSize) < 1.59))) out.push(["type-prose", (e.className || e.tagName).toString().slice(0,50), s.fontSize + " / " + s.lineHeight]);
        }
        for (const e of document.querySelectorAll("main :is([class*=card],[class*=panel],[class*=group],[class*=chip],button,input,select,textarea,summary), .site-header :is(a,button), .site-footer :is(a,button)")) {
          if (!e.getClientRects().length || e.closest("[hidden],[inert],svg,[data-ds-demo],.dsp-kit,.wd-vis,.bx2-canvas")) continue;
          const s = getComputedStyle(e);
          if (s.visibility === "hidden" || s.display === "none") continue;
          for (const k of ["paddingTop","paddingRight","paddingBottom","paddingLeft","rowGap","columnGap"]) {
            if (/Gap$/.test(k) && !/flex|grid/.test(s.display)) continue;
            const v = parseFloat(s[k]);
            if (v > 2 && Math.abs(v - Math.round(v / 4) * 4) > .05) out.push(["component-grid",(e.className || e.tagName).toString().slice(0,50),k + " " + s[k]]);
          }
        }
        return out;
      }, BTN_OK);
      for (const [rule, where, what] of r) found.push({ rule, u, w: vw.width, where, what });
      // card-dim: hover the first card of each grid of picture link cards; the second card must change.
      if (vw.width >= 1024) {
        const grids = await p.$$eval("main :is(ul, ol, div)", (els) => els.map((g, i) => { const kids = [...g.children].filter((k) => k.offsetWidth > 120 && (k.matches("a[href]") || k.querySelector(":scope > a[href]:not(.hero2-btn)")) && k.querySelector("img, svg:not(.hero2-btn svg)") /* offer cards with their own button are not link cards (EAA plans, 4 Dec 2026) */); if (kids.length < 2 || kids.length !== g.children.length || g.closest(".hero-show, .hire-msg")) return null; /* a showcase and message choices, not card grids */ g.dataset.dimProbe = i; return i; }).filter((x) => x !== null));
        for (const gi of grids.slice(0, 8)) {
          const g = `[data-dim-probe="${gi}"]`;
          const snap = () => p.$eval(g, (el) => { const k = el.children[1]; const t = k.querySelector("h3, [class*=title], [class*=-t]") || k; const im = k.querySelector("img, svg"); return [getComputedStyle(t).color, getComputedStyle(im).filter, getComputedStyle(k).opacity, getComputedStyle(im).opacity].join("|"); });
          try { const before = await snap(); await p.hover(`${g} > :first-child`, { timeout: 3000 }); await p.waitForTimeout(900); const after = await snap(); await p.mouse.move(1, 1);
            if (before === after) found.push({ rule: "card-dim", u, w: vw.width, where: await p.$eval(g, (el) => (el.className || el.tagName).toString().slice(0, 40)), what: "hovering a card leaves the others unchanged" }); } catch {}
        }
      }
      await p.close();
    }
    await ctx.close();
  }
  await b.close();
  const key = (f) => `${f.rule}|${f.where}|${f.what}`;
  const groups = new Map();
  for (const f of found) { const k = key(f); if (!groups.has(k)) groups.set(k, { ...f, pages: new Set() }); groups.get(k).pages.add(`${f.u}@${f.w}`); }
  const byRule = {};
  for (const g of groups.values()) (byRule[g.rule] ||= []).push(g);
  for (const [rule, list] of Object.entries(byRule)) {
    console.log(`\n✖ ${rule} (${list.length})\n  ${WHY[rule]}`);
    for (const g of list.slice(0, 40)) console.log(`  - ${g.where}: ${g.what}  [${[...g.pages].slice(0, 3).join(", ")}${g.pages.size > 3 ? ` +${g.pages.size - 3}` : ""}]`);
  }
  console.log(`\n${groups.size} design system problems, ${pages.length} pages x ${widths.length} sizes`);
  if (strict && groups.size) process.exitCode = 1;
})();
