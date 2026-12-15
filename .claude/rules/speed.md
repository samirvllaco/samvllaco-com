---
paths:
  - "app/**"
  - "components/**"
  - "lib/**"
  - "public/**"
  - "content/**"
  - "next.config.mjs"
---
# Speed standard: Lighthouse targets, images, JS, first paint, layout, caching

Moved here from CLAUDE.md on 28 Nov 2026, word for word. These rules load by themselves when a matching file is opened.

## Speed standard: every page stays at 95 to 100

Target on PageSpeed Insights, mobile and desktop, for every page:
Performance 95+, Accessibility 100, Best Practices 100, SEO 100.
Every new section, component or page must keep this. Check it before calling a change done.

### How to check

1. `npm run build`, then `npx serve out -l 4173`.
2. Run Lighthouse on each page you touched, mobile and desktop:
   `lighthouse http://localhost:4173/<page>/ --form-factor=mobile` (add `--preset=desktop` for desktop).
   The container CPU is slower than PageSpeed, so local mobile scores read 10 to 25 points lower. Compare before and after your change, and fix any drop.
3. Accessibility, Best Practices and SEO must be 100 locally. No exceptions.

### Rules

**Images**
- WebP for every image on the page. JPG only for social share (og) images.
- Size to the display: no more than 2x the largest rendered width. Quality 75 to 80.
- Always set `width` and `height`. `loading="lazy"` below the fold.
- The largest image above the fold (the LCP image) is `loading="eager"` with `fetchPriority="high"`, or preloaded with `preload()` from `react-dom`.
- When an image file changes, bump its `?v=` number.

**JavaScript**
- Keep the home page own JS near 10 kB. Check the build output (`○ /  … First Load JS`).
- Anything decorative or below the fold that needs heavy code or data (maps, canvas, big JSON, libraries) loads lazily: `next/dynamic` with `ssr: false`, mounted when it nears the viewport (see `GlobeLazy.jsx`).
- Floating extras (popups, bubbles, easter eggs, smooth scroll) go in `LazyExtras.jsx`, never directly in the layout.
- Links use `prefetch={false}`.
- No new npm package for something a few lines of code can do.

**First paint**
- The first screen paints complete: no entrance fade or slide on above-the-fold content, and nothing above the fold changes size or position after first paint (inline icons keep their space from frame one). Motion above the fold is limited to opacity/transform pops that do not move other elements.
- Speed Index can never be lower than First Contentful Paint. On PageSpeed mobile (slow 4G emulation) FCP is about 1.5 to 2 s even for a tiny page, so mobile Speed Index under 1 s is not reachable; aim for Speed Index within 1 s of FCP on mobile and under 1.2 s on desktop.
- Anything that appears later (popups, widgets) shows after the first scroll, so it never becomes the LCP.
- Intro (owner, 6 Dec 2026): first homepage visit only shows the existing Sam wordmark and square, using the header’s exact chrome outline-to-white keyframes at 1.35s. No portrait, selection frame, rails or percentage counter. Preserve the ten dark columns sliding upward with the existing GSAP expo.inOut easing, .6s duration and .035s stagger; CSS provides the identical exit if GSAP is unavailable. No second header logo load animation after this intro; hover still replays. Skip for repeat visits, non-home routes, hash links, slow connections, reduced motion and without JS. Key or pointer input dismisses it immediately; hard fail-safe at 2.6s.
- Server-render the same first frame the client will show. No layout jump on hydration.
- Ambient motion (CSS loops, cycling icons, rotating badges, marquees, drifts) holds still until the first interaction. `html.is-live` is set by `HeaderScroll` on the first pointer, key, wheel, touch or scroll; CSS animations are paused until then, and JS loops check for `is-live` before ticking.
- No timers that read layout (`getBoundingClientRect`, `offsetWidth`) on an interval. Read layout only on scroll or resize, inside `requestAnimationFrame`.
- The page background on first paint must equal the first `data-bg` section color. No background fade on load.
- Fonts are self-hosted in `public/fonts` with `font-display: swap`. No Google Fonts links.
- CSS stays in its own cached file. Do not turn on `experimental.inlineCss`: it was tested and was slower.
- Critical CSS (owner, 11 Dec 2026: "do 1"): after the build, `scripts/critical-css.cjs` puts the rules each page can use at load into a `<style>` in its head and loads the full stylesheet without blocking. Every page except the home page, where it cost more main-thread time than it saved. A class a script adds after load that is not in the HTML, not in the page's route chunk and not in the script's ALWAYS list is unstyled until the full sheet lands: add it to ALWAYS.

**Layout and accessibility**
- No layout shift: reserve space for images, iframes and anything injected later.
- Text that is visible must keep 4.5:1 contrast at all times, including during animations. Animate text in and out with `transform` inside a clipping box, not with opacity.
- Accessible names must contain the visible text. Prefer visible text plus `sr-only` extras over `aria-label`.
- Touch targets at least 24px, 44px for main controls.

**Layout shift on scroll (CLS fix, 28 Nov 2026: 28% of real loads had poor layout shift)**
- Scrolling is not an input that excuses a shift, so anything that changes size or place in layout while the page scrolls counts against CLS. Move things with transform, clip-path or background only.
- The footer wall's hairline layer keeps its box; ScreenWall moves only its background and clip.
- The booking calendar starts at the height Cal.com settles at (`.book-cal iframe`: 560px wide, `calc(1930px + 62vw)` below 815px) and only grows until the visitor touches it (`CalFrame.jsx`).
- The header keeps its load height (`--head-h`, set by HeaderScroll) while it collapses into pills on wide screens.
- To measure: a script that scrolls the page with `scrollBy` while a `layout-shift` PerformanceObserver logs entries and their sources (see the 28 Nov 2026 commit "CLS").

**Caching**
- `public/_headers` sets long caching for `/_next/static`, `/fonts`, `/hero`, `/work/*` image folders. New image folders get a rule there too. Never long-cache HTML.
- The booking calendar loads only when its frame is about a screen away (`CalFrame.jsx`, IntersectionObserver 800px), never with the page: on throttled 3G it held the About page's load for 15 s (QA, 29 Nov 2026; now 1.9 s). The frame keeps its height before it loads.
- Dead CSS goes (owner, 29 Nov 2026: "faster home page on slow phones"): `node scripts/css-unused.cjs` (after a build) lists rules in `app/globals.css` that can never match (classes found nowhere in the built HTML, JS or source; the old light theme); `--write` removes them. First run removed 1,473 rules (CSS 700 KB to 554 KB, 129 KB to 104 KB gzipped). Checked against every class actually present in the DOM of all pages at 1440 and 390.

**Cloudflare 5xx never reaches a visitor (owner, 3 Dec 2026: "fix forever", Cloudflare's "Something went wrong" page on an article)**
- Pages sometimes answers 500 for a moment (seen on a page and on a script chunk, around a new version going live). Two layers catch it:
  1. `functions/_middleware.js` runs for every path except the asset folders listed in `public/_routes.json` `exclude` (`/_next/*`, `/work/*`, `/me/*`...): a GET that comes back 5xx is fetched again from the static files 200 and 400ms later. Functions (/api, /building, the Slop Score report) are not retried. A new asset-only folder goes in `exclude` (max 100 rules).
  2. `public/sw.js` (registered in `LazyExtras.jsx`, never cached by `_headers`): every same-site GET that fails with 5xx or a network error is tried twice more, and a page that still fails shows the last good copy kept in this browser. It caches nothing else.
- The error screens still reload themselves once every 30 seconds.

## What makes the home page scroll badly (measured, 14 Dec 2026)
Over a four second scroll of the home page: style recalculation 3,500 ms, script 200 ms, layout 50 ms. It is
restyling, not JavaScript. Two things drive it and both have to come down:
- **8,000 CSS rules on every page.** One 962 KB stylesheet. Serving the home page only the 403 KB it can use takes
  the median frame from 400 ms to 250 ms. `scripts/page-css.cjs` does this and verifies clean, but it is not in the
  build: the App Router re-adds its own stylesheet, so keeping it out needs a runtime hack. Read that file first.
- **2,893 elements on the home page**, against 800 or so on every other page. Removing half the page cut restyling
  by only 9%, so element count alone is not the whole story, but it multiplies every rule.
Ruled out by measurement, do not re-test these: Lenis (same without it), `:has()` (95 rules removed, no change),
scroll-driven animations, sticky elements, backdrop-filter, and the site's own scroll handlers.
`content-visibility: auto` on the sections that do not overflow changes the page height by 257 px: not usable here.
Tools used: `scripts/tasks/` has none of these; they were one-off Playwright runs with `Performance.getMetrics`
(RecalcStyleDuration) and the CDP profiler.

## Scroll work: what was removed and what is left (15 Dec 2026)
Removed, all measured, no visual change:
- `--bend` is a registered property with `inherits: false`, and the band's own layer takes it with `--bend: inherit`.
  As a plain inherited variable every write restyled every element in the band: 8ms a write, 846 writes in a nine
  second scroll. Now 0.2ms.
- The title reveal writes `--hr-a` and `--hr-b` on each letter as the front passes it, and only when the value moves.
  Writing one inherited progress number on the title restyled all 40 letters on every frame.
- `SectionColors` and `HomeChoreo` measure where sections sit once and compare against `scrollY`, with a
  ResizeObserver to re-measure. They read 1,700 boxes a scroll between them.
Net effect on the home page: style recalculation 382 ms/s to 369 ms/s. About 3%. The reads and the cheap writes are
worth keeping, but they were not the cost.
What is left, measured over a real wheel scroll of the home page: main thread 76% busy, style recalculation about
half of it, roughly 390 restyles averaging 7ms. /book/ and /writing/ cost a third of that on the same machine.
The difference is the home page itself: 11,898px tall, 2,893 elements, nine sections that all react to scroll.
Do not spend another pass on handlers or libraries. Lenis was A/B tested with a stubbed build: identical. The levers
left are fewer rules per page (`scripts/page-css.cjs`, blocked by the App Router) and less on the home page.

## Measure in a real browser, not in the container (15 Dec 2026)
Two days of work in the container measured style recalculation and moved it by single digits. One run in the owner's
own Chrome, an 11 core Mac, found the real cost in minutes. The container is 2 cores with no GPU: it compresses
everything toward "slow" and hides which part is slow. For anything about how the site feels, drive his Chrome and
measure there (`mcp__claude-in-chrome__javascript_tool`, a rAF loop with `scrollTo`, plus a longtask observer).

Home page, four second scroll, his machine:

| | frames | median | p90 | worst | long tasks |
|---|---|---|---|---|---|
| Before | 62 | 25ms | 124ms | 424ms | 424, 299, 308, 199ms |
| After | 122 to 177 | 9 to 25ms | 67 to 75ms | ~150ms | 55 to 98ms |
| All motion off (the ceiling) | 285 | 8ms | 15ms | 293ms | |

What the gain came from, in order:
- Dropping the smooth scroll library: 73 to 119 frames on its own. It drove the scroll from the main thread, where
  the page's own work already was, so every hitch became a scroll hitch. Native scroll runs on the compositor.
- Replacing nine scrubbed ScrollTriggers on the titles with one shared rAF loop: 83 to 143 frames on its own.
- GSAP itself and the CSS animations: no measurable cost once those two were gone. Do not chase them.
There is still headroom to the 285 ceiling: it is the site's own scroll handlers and the restyles they cause.
