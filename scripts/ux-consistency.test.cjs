// Source contracts; browser and API integration tests remain separate.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const read = p => fs.readFileSync(path.join(__dirname, "..", p), "utf8");
test("free scan does not require email on client or server", () => {
  const ui = read("components/slop/SlopScan.jsx"), api = read("slopscore/src/api.js");
  assert.match(ui, /onSubmit=\{scan\}/);
  assert.match(ui, /JSON\.stringify\(\{ url, token: ts\.token, stream: true \}\)/);
  assert.doesNotMatch(api, /!owner && !EMAIL\.test\(String\(body\.email/);
  assert.match(api, /if \(body\.email && !EMAIL\.test/);
  assert.match(api, /if \(!owner\) \{ const bad = await turnstile/);
  assert.match(read("components/slop/SlopResult.jsx"), /Email me/);
});
test("public offer is shared, existing route catalog retained", () => {
  const services = read("lib/services.js");
  assert.match(services, /export const PUBLIC_SERVICES/);
  assert.match(services, /export const SERVICE_PATHS/);
  for (const f of ["app/services/page.jsx","components/ServicesMenu.jsx","components/MobileMenu.jsx","components/Footer.jsx","slopscore/src/ask.js"]) assert.match(read(f), /PUBLIC_SERVICES as SERVICES/);
});
test("portfolio labels and design contracts agree", () => {
  for (const f of ["lib/work.js","lib/work-studies.js"]) assert.doesNotMatch(read(f), /\bconcept\b/i);
  assert.match(read("DESIGN.md"), /4px `--r-sm` radius/);
  assert.match(read("app/globals.css"), /--interaction-rim:/);
  assert.match(read("scripts/ds-lint.cjs"), /if \(strict && groups.size\) process.exitCode = 1/);
  assert.match(JSON.parse(read("package.json")).scripts.prebuild, /node slopscore\/build\.mjs/);
});

test("progress is real and sound requires consent", () => {
  const scan = read("components/slop/SlopScan.jsx");
  assert.doesNotMatch(scan, /secs \/ EXPECT|step >= 3 && secs/);
  assert.match(scan, /Math\.round\(at \/ STEPS\.length \* 100\)/);
  assert.match(read("slopscore/src/api.js"), /stage = "save";\s*await send\(\{ t: "step", i: 4 \}\)/);
  assert.match(read("lib/delight.js"), /return load\("sound", false\) === true/);
});
test("theme aliases and shared interaction tokens are scoped", () => {
  const css = read("app/globals.css");
  assert.match(css, /\.band-light \{\s*--surface-page: var\(--page\);/);
  assert.match(css, /--interaction-wipe-key:/);
  assert.match(css, /--interaction-rim-hover:/);
  assert.match(css, /--chrome-motion:/);
});

test("tool routes and spectral thumbnails share one configuration", () => {
  const config = read("lib/tools.js");
  assert.match(config, /export const toolHref/);
  assert.match(config, /export const toolThumb/);
  const slugs = [...config.matchAll(/\bslug:\s*"([^"]+)"/g)].map(m => m[1]);
  assert.ok(slugs.length > 0);
  for (const slug of slugs) assert.ok(fs.existsSync(path.join(__dirname, "..", "public", "tools", "thumb", slug + "-spectral.svg")), slug + " missing spectral artwork");
  for (const f of ["app/tools/page.jsx", "components/HomeResources.jsx", "components/ResourcesMenu.jsx", "components/ToolsMenu.jsx"]) {
    assert.match(read(f), /toolThumb\(t\)/);
    assert.match(read(f), /toolHref\(t\)/);
  }
});
test("mobile services and keyboard menu behavior follow shared contracts", () => {
  assert.match(read("components/MobileMenu.jsx"), /SERVICES\.flatMap\(\(g\) => \[\{ head: g\.title \}/);
  const menu = read("components/MegaShell.jsx");
  assert.match(menu, /inert=\{!open \|\| !shown \|\| !on\}/);
  assert.match(menu, /onKeyDown=\{handleKey\}/);
  assert.match(menu, /focusFirst\.current/);
  assert.match(read("app/globals.css"), /\.fx-res-c::before, \.spectral-card-rim, \.sv-step::before/);
});

test("no design service price is published anywhere on the site", () => {
  // Owner, 19 Dec 2026: "remove all pricing i switch to uxsub for pricing stuff dont mention here". This replaces the
  // engagement-options contract of 5 to 18 Dec 2026. What is guarded: the price tokens are gone from lib/plans.js, no
  // page or component imports them, /pricing/ and the design cost calculator no longer exist anywhere the site points
  // to, and the chat is told in plain words never to name a figure. Products keep their prices on purpose (the $5 Slop
  // Score report, the $12.99 book, the $49 and $99 reviews), so this checks the service tokens, not every "$".
  const plans = read("lib/plans.js");
  for (const k of ["PROJECT_FROM", "PROJECT_WEEK", "SPRINT_WEEK", "TRIAL_WEEK", "TRIAL_REFUND_PCT", "MONTHLY_FROM", "HOURLY", "TIERS", "EAA_AUDIT_PRICE", "MANAGED_FROM"]) {
    assert.doesNotMatch(plans, new RegExp(`export const ${k}\\b`), `${k} must not come back: service prices are off the site`);
  }
  const walk = (dir) => fs.readdirSync(path.join(__dirname, "..", dir), { withFileTypes: true })
    .flatMap((e) => e.isDirectory() ? walk(`${dir}/${e.name}`) : /\.jsx?$/.test(e.name) ? [`${dir}/${e.name}`] : []);
  for (const f of [...walk("app"), ...walk("components")]) {
    const src = read(f);
    if (!/lib\/plans/.test(src)) continue;
    const named = /import \{([^}]*)\} from "[^"]*lib\/plans"/.exec(src);
    if (!named) continue;
    for (const name of named[1].split(",").map((x) => x.trim())) {
      assert.ok(["usd", "BUDGETS", "PRICED", "MONTHLY_TERMS", "SLOP_REPORT_PRICE", "SLOP_REFUND", "LADDER"].includes(name),
        `${f} imports ${name} from lib/plans: only the product prices and the wording helpers are left`);
    }
  }
  assert.ok(!fs.existsSync(path.join(__dirname, "..", "app/pricing")), "/pricing/ is deleted");
  assert.ok(!fs.existsSync(path.join(__dirname, "..", "app/tools/design-cost-calculator")), "the cost calculator is deleted");
  for (const f of ["app/sitemap.js", "public/llms.txt", "components/Footer.jsx", "components/MobileMenu.jsx", "components/ServicesMenu.jsx"]) {
    assert.doesNotMatch(read(f), /\/pricing\/|design-cost-calculator/, `${f} still points at a deleted page`);
  }
  assert.match(read("public/_redirects"), /^\/pricing\/\s+\/services\/ 301$/m);
  assert.match(read("app/page.jsx"), /<Engagements \/>/);
  assert.doesNotMatch(read("components/Engagements.jsx"), /\$[0-9]|usd\(/);
  assert.match(read("slopscore/src/ask.js"), /NEVER state, estimate, guess or imply a price/);
});
test("inquiries preserve context, accessible errors and confirmed success", () => {
  const contact = read("components/ContactSwitch.jsx"), audit = read("components/FreeAuditForm.jsx");
  assert.match(contact, /q\.get\("offer"\)/);
  assert.match(contact, /Interested in:/);
  for (const [ui, event] of [[contact, "contact_submitted"], [audit, "free_review_requested"]]) {
    assert.match(ui, /err\.startsWith\("Email needs"\)/);
    assert.match(ui, /aria-describedby/);
    assert.ok(ui.includes('if (r.ok && j.ok) { conversion("' + event + '")'));
    assert.match(ui, /href="\/privacy\/"/);
  }
});
test("aggregate conversion payloads exclude personal information and honor privacy signals", () => {
  const helper = read("lib/conversion.js"), api = read("slopscore/src/api.js");
  assert.match(helper, /JSON\.stringify\(body\)/);
  assert.match(helper, /path: location\.pathname/); // the pathname only: no query, hash or full URL
  assert.doesNotMatch(helper, /location\.(search|href|hash)/);
  assert.match(helper, /globalPrivacyControl/);
  assert.match(helper, /doNotTrack/);
  assert.match(api, /CONVERSION_TYPES\.includes\(b\.type\)/);
  assert.match(api, /b\.id = null/);
});


test("embedded booking success is counted once, without forwarding booking data", async () => {
  const { bookingSuccessListener } = await import("../lib/booking-success.mjs");
  const frame = {}, calls = [];
  const listener = bookingSuccessListener(() => frame, (...args) => calls.push(args));
  const event = { source: frame, origin: "https://cal.com", data: { originator: "CAL", type: "bookingSuccessfulV2", data: { email: "private@example.com" } } };
  listener({ ...event, source: {} });
  listener({ ...event, origin: "https://example.com" });
  listener({ ...event, data: { originator: "CAL", type: "__dimensionChanged" } });
  assert.equal(calls.length, 0);
  listener(event);
  listener({ ...event, data: { originator: "CAL", type: "bookingSuccessful" } });
  assert.deepEqual(calls, [[]]);
  for (const file of ["lib/conversion.js", "slopscore/src/api.js"]) assert.match(read(file), /"booking_submitted"/);
  assert.match(read("components/CalFrame.jsx"), /conversion\("booking_submitted"\)/);
});


test("form help and errors reserve stable space without an empty overlapping alert", () => {
  const css = read("app/globals.css");
  assert.match(css, /\.fa-note > \* \{ grid-area: 1 \/ 1; align-self: start; \}/);
  assert.match(css, /\.fa-note > \.fa-err:empty \{ min-height: 0; height: 0; \}/);
  for (const file of ["components/FreeAuditForm.jsx", "components/ContactSwitch.jsx"]) {
    const source = read(file);
    assert.match(source, /className="fa-err" role="alert"/);
    assert.match(source, /className="fa-err is-off" aria-hidden="true"/);
  }
});


test("booking frame validates provider origin and height before applying messages", () => {
  const s = read("components/CalFrame.jsx");
  assert.match(s, /!isBookingOrigin\(e\.origin\)/);
  assert.match(s, /Number\.isFinite\(d\.data\?\.iframeHeight\)/);
  assert.match(s, /d\.data\.iframeHeight <= 5000/);
  assert.doesNotMatch(s, /postMessage\([^\n]+, "\*"\)/);
});


test("menu current location and hover use distinct shared states", () => {
  const css = read("app/globals.css");
  assert.match(css, /--interaction-menu-fill: var\(--alpha-white-12\)/);
  assert.match(css, /--interaction-menu-current: var\(--blue-300\)/);
  assert.doesNotMatch(css, /\.head-nav \.mega a\[aria-current="page"\]:not\(\.mx-tools-row a\) \{[^}]*linear-gradient/);
  assert.match(read("components/ServicesMenu.jsx"), /href=\{href\} aria-current=\{path === href \? "page" : undefined\}/);
  assert.match(read("components/MegaShell.jsx"), /"mega-services": \["\/services\/"\]/);
});

test("client proof keeps full quotes, shows them all at once, and keeps local time separate", () => {
  const s = read("components/Testimonials.jsx");
  // Rewritten 19 Dec 2026: the carousel (one active slide, a 6.5s timer, pause and next controls) became a grid, so
  // the old contract's one-at-a-time assertions are gone. What still has to hold: quotes are never trimmed, every
  // review on the home page is visible without an interaction, and the time zone card is its own component.
  assert.match(s, /<blockquote>&ldquo;\{t\.quote\}&rdquo;<\/blockquote>/);
  assert.doesNotMatch(s, /slice\(0,\s*\d+\)\s*\+|substring|line-clamp|truncate/);
  assert.doesNotMatch(s, /setInterval|is-active|aria-roledescription="carousel"/);
  assert.match(s, /SHOWN\.map/);
  assert.doesNotMatch(s, /proof-more|proof-editorial|proof-grid|proof-reasons/);
  // The card moved to the closing section and hands its action to that section there; About keeps its own.
  assert.match(read("components/Engagements.jsx"), /<TimezoneCard cta=\{false\} \/>/);
  assert.match(read("app/about/page.jsx"), /p\.id === "where" \? <TimezoneCard \/>/);
  const card = read("components/TimezoneCard.jsx");
  assert.match(card, /className="proof-world review-timezone"/);
  // Owner Loom, 15 Dec 2026: Tirana, never Prizren, and the second row is the visitor's to pick from the client
  // cities; the globe follows the choice.
  assert.doesNotMatch(card, /Prizren|Europe\/Belgrade/);
  assert.match(card, /<TimeStrip pick=\{pick\} onPick=\{setPick\} \/>/);
  assert.match(card, /<DotGlobe focus=\{pick\} \/>/);
  assert.match(read("lib/zones.js"), /name: "Tirana", tz: "Europe\/Tirane"/);
  assert.doesNotMatch(read("components/DotGlobe.jsx"), /rgba\(98, 193, 253/);
  assert.match(read("components/Faq.jsx"), /<ContactWorkPreview items=\{PREVIEWS\} \/>[\s\S]*\{children\}/);
  assert.match(read("components/ContactWorkPreview.jsx"), /prefers-reduced-motion/);
});

test("homepage section rhythm has one responsive spacing owner", () => {
  assert.match(read("app/page.jsx"), /home-rhythm/);
  const css = read("app/globals.css");
  assert.match(css, /--home-section-space: 128px/);
  assert.match(css, /--home-section-space: 96px/);
  assert.match(css, /--home-section-space: 64px/);
  assert.match(css, /\.home-rhythm > section:not\(\.hero2\)/);
  assert.match(read("scripts/ux-browser.cjs"), /sectionRhythm/);
});

 test("contact reel continuously wraps through covers and individual public screens", () => {
  assert.match(read("components/Faq.jsx"), /w\.screens/);
  assert.match(read("components/Faq.jsx"), /w\.moreScreens/);
  const s = read("components/ContactWorkPreview.jsx");
  assert.match(s, /\(i \+ 1\) % items.length/);
  assert.match(s, /visibilitychange/);
  assert.match(s, /Pause project preview/);
  assert.doesNotMatch(s, /setFinished/);
});

test("bento structural dividers have one owner and no duplicate closing stroke", () => {
  const css = read("app/globals.css");
  assert.match(css, /\.home-rhythm > \.bx2 \+ section \{\s*border-top: 0;\s*border-image: none;/);
  assert.match(css, /\.home-rhythm > \.bx2 > \.bx2-grid \{\s*gap: 1px;/);
  assert.match(read("scripts/ux-browser.cjs"), /bento-seams/);
});


test("contact inquiry places required message first and validates URL intent", () => {
  const source = read("components/ContactSwitch.jsx");
  assert.ok(source.indexOf('name="message"') >= 0 && source.indexOf('className="fa-wide contact-options"') > source.indexOf('name="message"'));
  assert.match(source, /Object\.hasOwn\(INTENTS, asked\)/); // the allow-list lives in lib/intent.js since 10 Dec 2026
  assert.match(source, /disabled=\{!intentReady\}/);
  assert.match(source, /focus\(\{ preventScroll: true \}\)/);
});


test("first-visit loader reuses the brand signature and preserves upward column reveal", () => {
  const layout = read("app/layout.jsx");
  const css = read("app/globals.css");
  // The mark is handed to React as raw HTML, so it is class= here, not className=. React must not reconcile this
  // subtree: the boot script fills it before hydration (DESIGN.md, 18 Dec 2026).
  assert.match(layout, /class="intro-logo">Sam<\/span>/);
  assert.match(layout, /class="lqm-in"/);
  assert.match(layout, /className="lqm intro-lqm"/);
  // The exit fades the host. Fading .intro-logo left the metal canvas on screen after the intro had gone.
  assert.match(layout, /tl\.to\("\.intro-lqm",\{opacity:0/);
  assert.doesNotMatch(layout, /tl\.to\("\.intro-logo"/);
  // The intro mark mounts from the boot script, not from React: hydration lands at about the length of the intro.
  assert.match(layout, /m\.mountIntro\(/);
  assert.doesNotMatch(layout, /className="intro-(photo|frame|handle|pct|rail|tag)"/);
  assert.match(layout, /length: 10[\s\S]*className="intro-col"/);
  assert.match(layout, /yPercent:-100,duration:\.6,ease:"expo\.inOut",stagger:\.035/);
  assert.match(css, /\.intro-logo \{ animation: brand-chrome-load 1\.35s/);
  assert.match(css, /\.intro-logo::after \{ animation: brand-square-load 1\.35s/);
  assert.match(layout, /prefers-reduced-motion: reduce/);
});


test("outcome graphs own their layout row and every method state reserves space", () => {
  const styles = read("app/globals.css"), source = read("components/Fixes.jsx");
  assert.match(styles, /\.fx-chart \{ position: relative; align-self: stretch;/);
  assert.match(styles, /\.fx-out \{[^}]*grid-template-rows: auto auto minmax\(168px, 1fr\)/);
  assert.match(source, /className="fx-methods"/);
  assert.match(source, /className="fx-how fx-ghost"/);
  assert.match(source, /if \(!live \|\| held \|\| motionReduced \|\| reduced\(\)\) return;/);
  assert.match(read("scripts/ux-motion.cjs"), /checkFixesGeometry/);
});


test("graphite bento keeps neutral visuals and respects user interaction and reduced motion", () => {
  const styles = read("app/globals.css");
  const play = read("components/BentoPlay.jsx");
  const run = read("components/BentoRun.jsx");
  assert.match(styles, /--bx-blue: var\(--gray-350\)/);
  assert.match(styles, /--bento-motion: \.65s cubic-bezier/);
  assert.doesNotMatch(run, /PUBLIC_PROOF|bd-dots|you-on/, "Clients cell is removed for good (owner, 7 Dec 2026)");
  assert.match(play, /export function CodePlay/);
  assert.match(play, /seen && live && !document\.hidden && !touched\.current && !reduced\(\)/);
  assert.match(play, /r\.addEventListener\("focusin", cancel\)/);
});


test("service offers retain intent and reviews retain their original evidence", () => {
  const detail = read("app/services/[id]/page.jsx"), group = read("components/ServiceGroup.jsx"), data = read("lib/testimonials.js");
  assert.match(detail, /offer: "audit"/);
  assert.match(detail, /offer: "project"/);
  assert.ok(detail.includes('href={o.offer === "audit" ? "/free-audit/" : `/book/?offer=${o.offer}`}'));
  assert.match(detail, /reviewForService\(id\)/);
  assert.match(detail, /quote\.rating \?/);
  assert.doesNotMatch(detail + group, /TESTIMONIALS\[.*%|aria-label="Rated 5 out of 5"/);
  assert.match(data, /TESTIMONIALS\.find\(item => item\.project === REVIEW_PROJECT\[id\]\)/);
  assert.match(detail, /work\.length \? <a[^>]*href="#sv-work"/);
});

test("the home page offers ongoing work without naming a price", () => {
  const home = read("app/page.jsx"), engagement = read("components/Engagements.jsx"), footer = read("components/Footer.jsx");
  assert.doesNotMatch(home, /hero-price-note|usd\(PROJECT_FROM\)/);
  // One compact section since 19 Dec 2026: no cards, no price, no "membership". It sends people to the services.
  // Matched against the code with comments stripped, so the note explaining what was removed does not trip it.
  const code = engagement.replace(/^\s*\/\/.*$/gm, "");
  assert.match(code, /href="\/services\/"/);
  assert.doesNotMatch(code, /engagement-price|membership|standalone/i);
  assert.match(footer, /<details className="fo-directory">[\s\S]*<summary>Explore all pages[\s\S]*<FootMap \/>/);
  assert.match(footer, /<a href=\{href\}/);
  assert.match(footer, /INDUSTRIES\.map/);
});
test("international pages use real editorial records, canonical routes and existing service links", () => {
  const markets=read("lib/markets.js"), sitemap=read("app/sitemap.js"), country=read("app/locations/[country]/page.jsx"), city=read("app/locations/[country]/[city]/page.jsx");
  assert.match(markets,/export const MARKET_PATHS/);
  assert.match(sitemap,/\.\.\.MARKET_PATHS/);
  for(const source of [country,city]) { assert.match(source,/generateStaticParams/); assert.match(source,/canonical:url/); assert.match(source,/areaServed/); assert.doesNotMatch(source,/LocalBusiness|streetAddress/); assert.match(source,/svcHref/); }
  assert.match(read("components/Footer.jsx"),/\["International design services", "\/locations\/"\]/);
  assert.match(read("app/services/page.jsx"),/href="\/locations\/"/);
});

test("shared spacing roles cannot collide with the compact media card inset", () => {
  const css = read("app/globals.css");
  const declarations = name => [...css.matchAll(new RegExp(name + ":\\s*([^;{}]+);", "g"))].map(m => m[1].trim());
  assert.deepEqual(declarations("--card-pad"), ["24px", "16px"]);
  assert.deepEqual(declarations("--card-pad-media"), ["12px"]);
  assert.deepEqual(declarations("--gap-intro"), ["8px", "var(--home-heading-space)"]);
  assert.deepEqual(declarations("--gap-grid"), ["16px", "var(--home-card-gap)"]);
  assert.match(css, /--home-card-pad: var\(--card-pad\)/);
  assert.match(css, /padding: var\(--card-pad-media\)/);
  assert.match(read("scripts/ux-motion.cjs"), /checkSharedSpacing/);
});

test("thumbnail cards share the title and action rhythm and text cards inherit responsive padding", () => {
  const css = read("app/globals.css");
  assert.match(css, /--card-pad-text: var\(--card-pad\)/);
  assert.match(css, /--card-media-title-gap: 16px/);
  assert.match(css, /padding: var\(--card-media-title-gap\) var\(--card-pad-media\) var\(--card-pad-media\)/);
  assert.match(css, /> \.card-go \{ margin-top: calc\(var\(--gap-action\) - var\(--gap-intro\)\);/);
});


test("mobile AI compacts the empty state without focusing an editable control on open", () => {
  const css = read("app/globals.css"), ui = read("components/AskSam.jsx");
  const mobile = css.slice(css.indexOf("/* Full-screen mobile AI:"), css.indexOf("/* Responsive bento:"));
  assert.match(mobile, /gap: 8px;/);
  assert.match(mobile, /grid-template-columns: 48px minmax\(0, 1fr\)/);
  assert.match(mobile, /\.ask-orb \.ask-ball\.ai-sphere \{ width: 48px; \}/);
  assert.match(mobile, /:has\(\.ask-form input:focus\) \.ask-chips \{ display: none; \}/);
  assert.match(mobile, /font-size: 1rem/);
  assert.match(ui, /if \(mobile\) \{\s*\/\/ Focus a non-editable control:[^\n]*\n\s*el\.querySelector\("\.ask-x"\)\?\.focus/);
  assert.match(read("scripts/ux-browser.cjs"), /mobile-ai-compact/);
});


test("footer wall reveal stays opaque and About uses opt-in chrome accents", () => {
  const css = read("app/globals.css");
  assert.match(css, /\.site-footer:has\(\.wall\) > \.wrap::after \{\s*display: block;/);
  assert.match(read("components/FootParallax.jsx"), /panel\.getBoundingClientRect\(\)\.top - offset/);
  assert.match(css, /--footer-row-space: 24px/);
  assert.match(read("app/about/page.jsx"), /const AB = "chrome"/);
  assert.match(read("components/MarkerText.jsx"), /s\.color === "chrome"/);
  assert.doesNotMatch(css, /\.ab-text span\.is-now \{ color: var\(--blue-300\)/);
  assert.match(read("scripts/ux-motion.cjs"), /footer-about-chrome/);
});

test("outcome controls respect manual selection and proof shows fractional ratings", () => {
  const f = read("components/Fixes.jsx"), t = read("components/RatingStars.jsx");
  assert.match(f, /const pick = \(k\) => \{ setHeld\(true\)/);
  assert.match(f, /Pause rotation/);
  assert.match(f, /Resume rotation/);
  assert.match(t, /value - i/);
  assert.match(t, /data-fill=\{Math\.round\(fraction \* 100\)\}/);
  assert.match(read("app/services/page.jsx"), /Get to know me/);
  assert.match(read("components/PageHead.jsx"), /<h1>/);
});

test("comparison preview and focus use shared dimensions and user-controlled motion", () => {
  const ui = read("components/CompareSlider.jsx");
  assert.match(ui, /onFocus=\{interact\}/);
  assert.match(ui, /onLostPointerCapture=\{up\}/);
  assert.match(ui, /entry\.intersectionRatio >= 0\.6/);
  assert.match(ui, /!touched\.current && seen && !document\.hidden && !mq\.matches/);
  assert.match(read("app/globals.css"), /\.cp2-card \{[^}]*width: min\(100%, 224px\)/);
  assert.match(read("app/globals.css"), /\.cmp-knob:focus-visible \{ outline: 3px solid var\(--blue-300\); outline-offset: -4px/);
});


test("live owner review is opt-in, revision-aware and non-disruptive", () => {
  const layout = read("app/layout.jsx");
  assert.match(layout, /get\("live"\)/);
  assert.match(layout, /mode==="0"/);
  assert.match(layout, /if\(!enabled\)return/);
  assert.match(layout, /cache:"no-store"/);
  assert.match(layout, /next===current\|\|document.hidden\|\|editing\(\)/);
  assert.match(layout, /sv:live-review-attempt:/);
  assert.match(layout, /location.reload\(\)/);
});


test("About reading words reuse the AI liquid chrome material with motion and contrast fallbacks", () => {
  const css = read("app/globals.css");
  const chrome = css.slice(css.indexOf("/* 1 Reading point:"), css.indexOf("/* 2 The portrait's layers"));
  assert.match(chrome, /conic-gradient\(from var\(--ask-a\), var\(--chrome-liquid\)\)/);
  assert.match(chrome, /animation: ask-spin/);
  assert.match(chrome, /prefers-reduced-motion: no-preference/);
  assert.match(chrome, /forced-colors: none/);
  assert.match(chrome, /-webkit-background-clip: text/);
});


test("decorative motion defers expensive work and batches geometry on startup", () => {
  const hover = read("components/GradHover.jsx"), reveal = read("components/Delight.jsx");
  const caseVideo = read("components/CaseHeroVideo.jsx"), caseMotion = read("components/CaseMotion.jsx");
  assert.match(hover, /const ready = \(\) => pending \|\|/);
  assert.match(hover, /ready\(\)\.then/);
  assert.match(reveal, /const positions = candidates\.map\(e => \[e, e\.getBoundingClientRect\(\)\.top\]\)/);
  assert.match(caseVideo, /live && allowed && \(visible \|\| playing\)/);
  assert.match(caseVideo, /const live = useLive\(false\)/);
  assert.match(caseVideo, /mq\.addEventListener\("change", sync\)/);
  assert.match(caseVideo, /fetchPriority="high"/);
  assert.match(caseMotion, /onLive\(\(\) => loadPlugins\("ScrollTrigger"\)/);
});


test("conversion proof shares real ratings and avoids implied client matches", () => {
  const hero = read("components/HeroReviews.jsx"), panel = read("components/FaProof.jsx"), bento = read("components/Bento.jsx");
  assert.match(hero, /href="\/#reviews"/);
  assert.match(hero, /PUBLIC_PROOF\.rating/);
  assert.match(panel, /const featured = work\[0\]/);
  assert.doesNotMatch(panel, /work\[i % work\.length\]/);
  assert.match(bento, /Availability on request/);
  assert.doesNotMatch(bento, /bx2-cl\b|bd-wrap|PUBLIC_PROOF\.clients/, "Clients cell is removed for good (owner, 7 Dec 2026)");
});


test("sitewide motion follows client navigation and public UI audits use generated sitemap", () => {
  const loops = read("components/WidgetLoops.jsx"), audit = read("scripts/ux-all-pages.cjs");
  assert.match(loops, /const pathname = usePathname\(\)/);
  assert.match(loops, /\}, \[pathname\]\)/);
  assert.match(loops, /secs\.forEach\(s => s\.removeAttribute\("data-off"\)\)/);
  assert.match(audit, /out\/sitemap\.xml/);
  assert.match(audit, /\[390,1440\]/);
  assert.match(audit, /checks\.length!==report\.expected/);
});


test("shared process scenes and form focus remain safe across route changes", () => {
  const scene = read("components/HxPlay.jsx"), focus = read("components/FormFocus.jsx");
  assert.match(scene, /const pathname = usePathname\(\)/);
  assert.match(scene, /\}, \[pathname\]\)/);
  assert.match(scene, /abort\.abort\(\)/);
  assert.match(scene, /signal: abort\.signal/);
  assert.match(scene, /Math\.min\(di, days\.length - 1\)/);
  assert.match(focus, /document\.activeElement !== initial/);
  assert.match(focus, /behavior: reduced\(\) \? "instant" : "smooth"/);
});


test("all-page QA isolates route errors and keeps the internal preview accessible", () => {
  const audit = read("scripts/ux-all-pages.cjs"), preview = read("app/testimonials-preview/page.jsx");
  assert.match(audit, /await page.waitForLoadState\("load"/);
  assert.match(audit, /stack:e.stack/);
  assert.match(audit, /await page.close\(\)/);
  assert.match(preview, /<h1 className="sr-only">Client testimonials preview<\/h1>/);
  assert.match(preview, /index: false, follow: false/);
});

test("brand avatar stops hover motion when the preference changes or tab is hidden", () => {
  const brand = read("components/BrandFace.jsx");
  assert.match(brand, /mq.addEventListener\("change", sync\)/);
  assert.match(brand, /mq.matches \|\| document.hidden/);
  assert.match(brand, /document.removeEventListener\("visibilitychange", sync\)/);
});


test("homepage uses one closing booking experience rather than a duplicate gallery and CTA", () => {
  const home = read("app/page.jsx"), booking = read("components/BookBand.jsx"), css = read("app/globals.css");
  assert.doesNotMatch(home, /className="home-close"/);
  assert.doesNotMatch(css, /\.home-close-card/);
  assert.match(booking, /Your next product/);
  assert.match(booking, /free 15-minute call/);
  assert.match(booking, /<CalFrame/);
  assert.match(home, /<HeroReviews/);
});


test("work intro uses the shared heading and lede without one-off verb chips", () => {
  const work = read("components/WhatIDo.jsx"), css = read("app/globals.css");
  assert.doesNotMatch(work, /wd-chip|wd-nw|<Chip/);
  assert.doesNotMatch(css, /\.wd-chip|\.wd-nw/);
  assert.match(work, /<WorkLoop items=\{ITEMS\}/);
  assert.match(work, /<span className="t2">sign-up<\/span>/);
});


test("release verification checks every public smoke route during edge propagation", () => {
  const workflow = read(".github/workflows/production-verification.yml");
  assert.match(workflow, /const results = await Promise.all\(routes.map\(check\)\)/);
  assert.match(workflow, /revision === expected/);
  assert.match(workflow, /if \(!matched\) throw new Error/);
  assert.match(workflow, /html.includes\('id="main"'\)/);
});

test("startup work is reduced without removing portfolio content or chrome motion", () => {
  const sections = read("components/SectionColors.jsx"), loop = read("components/WorkLoop.jsx"), layout = read("app/layout.jsx");
  // Sections are measured in page coordinates and the measurement is reused until a ResizeObserver says the page
  // changed shape (17 Dec 2026). Measuring every section on every scroll frame forced a layout flush each time and was
  // most of the style work during a scroll. The reads must stay out of the frame that writes classes and properties.
  assert.match(sections, /const geometry = \(\) => \{/);
  assert.match(sections, /new ResizeObserver\(stale\)/);
  assert.match(sections, /const rects = geometry\(\);/);
  assert.match(sections, /const foot = rects.get\(b\).bottom - y;/);
  assert.doesNotMatch(sections.split("const apply = () => {")[1] || "", /getBoundingClientRect/);
  assert.match(loop, /const all = expanded && n > 1/);
  assert.match(loop, /initialScroll.current/);
  assert.match(layout, /min-width: 768px\) and \(pointer: fine\)/);
  assert.match(layout, /h.classList.add\("intro-css","intro-out"\)/);
});


test("hero review link derives its accessible name from visible text", () => {
  const hero = read("components/HeroReviews.jsx"), stars = read("components/RatingStars.jsx");
  assert.doesNotMatch(hero, /aria-label=/);
  assert.match(hero, /showValue=\{false\} decorative/);
  assert.match(hero, /PUBLIC_PROOF.reviewCount\} reviews/);
  assert.match(stars, /aria-hidden=\{decorative \|\| undefined\}/);

});


test("decorative case and bento motion waits for interaction or viewport proximity", () => {
  const hero = read("components/CaseHero.jsx"), aside = read("components/CaseAside.jsx"), bento = read("components/BentoRun.jsx");
  assert.match(hero, /onLive\(\(\) => Promise.all\(\[loadPlugins\("ScrollTrigger"\), settled\]/);
  assert.match(hero, /stopLive\(\); cancelSettle\(\)/);
  assert.match(aside, /onLive\(\(\) => loadGsap\(\)/);
  assert.match(bento, /rootMargin: "600px 0px"/);
  assert.match(bento, /onceNear\(\(\) => loadGsap\(\)/);
  assert.match(bento, /onceNear\(\(\) => \{ if \(!gone\) offLive = onLive\(go\)/);
});


test("global reveal observer ignores unrelated text mutations and cancels queued work on cleanup", () => {
  const reveal = read("components/Delight.jsx");
  assert.match(reveal, /node\.nodeType !== 1/);
  assert.match(reveal, /node\.matches\(selector\) \|\| node\.querySelector\(selector\)/);
  assert.match(reveal, /if \(!pending.size \|\| scanFrame\) return/);
  assert.match(reveal, /node => node.isConnected/);
  assert.match(reveal, /cancelAnimationFrame\(scanFrame\); pending.clear\(\)/);
});
