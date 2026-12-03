# DESIGN.md (samvllaco.com)

Read this before any UI work on the site. If a request would break a rule here, say so and ask before doing it.

## Buttons

Two button styles only. Both are fully rounded pills with the raised "key" look.

- **Primary:** `hero2-btn hero2-btn-primary`. Blue key, white text. One per screen.
- **Secondary:** `hero2-btn hero2-btn-light`. Graphite key (`--gray-700` to `--gray-800`) with white text, in both modes; never white. Its hover is the same left-to-right wipe and brighten as the primary, visible on the grey. Optional leading icon. <!-- 2026-12-01: "secondary button should be gray not white and should have the hover effect" -->

Do not use `btn-ghost` (blue text on graphite) for page actions. It is not the secondary button.
Two buttons side by side are the same width.
**Buttons follow the text above them (owner, 25 Nov 2026).** Under a centered heading or lede, the button or button row is centered; under left-aligned text it starts at the left edge. A row made only of `hero2-btn` buttons is an `inline-grid`, so it takes the alignment of its parent: give the parent `text-align: center` (or use a centered flex/grid parent) and the row follows. Never leave a row left-aligned under centered text. Buttons never overflow their container on phones. Check: `node scripts/btn-align.cjs` (with `npx serve out -l 4173` running) must report no rows.

**Hover and states (locked, 13 Nov 2026).** A button looks and behaves the same everywhere: in the header, mega menu, cards, footer and popups.
- Hover: the key lifts slightly brighter (`filter: brightness(1.08)`), same color family. Never a flat grey or `--hl` fill.
- Press: the key sinks (`translateY` 1 to 2px) and the ledge shrinks.
- Focus: 3px blue ring, offset 2px.
- Container link styles (`.head-nav a`, `.mega li a`, `.foot-map a`, `.socials a`) must exclude buttons with `:not(.hero2-btn)`. When adding any new link style for a container, add that exclusion.
- Never use `btn btn-primary` or `btn-ghost` in new markup. Use the two classes above.
- **One primary button per screen; the end-of-page CTA block owns Start a project.** Never add a second Start a project to a block that sits beside or just above that CTA block (a sign-off, a card, a summary). Why: two identical buttons close together compete and read as filler (inferred, confirmed in learn-taste). Checked by `scripts/ds-lint.cjs` (limit-per-view). <!-- 2026-11-30: "this button not needed since we have this cta" -->
- **Two hovers, one split.** The two key buttons (`hero2-btn-primary`, `hero2-btn-light`) brighten on hover as above; every other clickable surface (cards, rows, bar buttons, arrows, chips, message buttons) uses the left-to-right wipe in Interaction. <!-- 2026-11-30: learn-taste conflict resolved -->

## Page hero position (owner, 25 Nov 2026)

Every inner page puts its H1 at the same height so nothing jumps when moving between pages: page top 40px, breadcrumbs on one 32px line, 20px gap, then the hero header with 40px top padding on desktop and 16px on phones, and no margin above the H1. The rule lives at the end of `app/globals.css` ("One hero rhythm") and applies to any `header` with an H1 after the breadcrumbs. Do not add top margin or padding to a new hero; the H1 top sits at 241px at 1440 wide and 217px at 390 wide with the top bar showing.

## Icons (locked, 14 Nov 2026)

One icon style everywhere: a filled glyph, Heroicons solid on the 24 grid (filled since 30 Nov 2026; was a 1.8 to 2 stroke line glyph) on the graphite 3D tile used in the Services and Resources menus (radial graphite gradient, top highlight, soft drop shadow, corners about 30% of the size). Sizes 28, 32, 36, 44 px.
- The tile never changes. The glyph color may: white by default, the brand blue on the ebook page (was the book orange until 30 Nov 2026; orange is gone, see Color).
- Classes: `tg-ico` (any size), `pain-ico` (44px cards), `.eb-ico` lists (32px). No outlined colored boxes, emoji or filled colored squares as icon boxes.
- **Joining a Heroicon's paths into one `M0 0Z` path: every later part that opens with a relative `m x y` becomes `M x y`, and if more points follow straight after, they get an `l`. Never swap the letter alone, never paste the parts as they are.** Why: a relative move after `Z` starts from the previous part, and a lone `M` turns the following points into absolute lines; both broke the home and stack icons. Checked by `scripts/icons-check.cjs` (runs before every build; the correct joins are in `scripts/icons-solid.json`, add new icons there). <!-- 2026-12-01: "icon looks broken" -->
- **Icons drawn in CSS (a mask, background or `--m` with an SVG data URL) are filled Heroicons too; only checks, arrows, chevrons, close and plus/minus stay strokes.** Why: 48 outline icons on the ebook page survived the filled pass because they lived in CSS. Checked by `scripts/ds-css.cjs` (outline-icon; stroke icons that are allowed list their selector in `OUTLINE_OK`). <!-- 2026-12-01: "here you still use old style icons" -->

## Type and copy

- **Two weights only: Regular 400 and Medium 500.** Titles, names, buttons, labels and bold words are 500; nothing is 600 or heavier (owner, 30 Nov 2026, /polish "do all"). Why: one weight step reads calmer and keeps hierarchy in size and colour, not in heaviness.

- Body paragraphs are at least 17px (1.0625rem), line height 1.6. Ledes under section titles 17 to 19px. Small grey text only for labels and notes.

- Sans-serif for all titles and body text. No em dashes in copy.
- Script accent (Caveat, class `scr`): only for 2 to 5 words inside a paragraph to direct attention, at most one per paragraph and a few per page. Never in titles, buttons or navigation. Self-hosted in `public/fonts`.
- Titles use the two-tone pattern: first part white, second part gray (`.t2`).
- **The hero title is plain text in its two tones (white, then grey `.t2`): no logos, icons or flipping words inside it.** Why: the first line has to read in one pass (inferred, approved). Checked by `scripts/layout.cjs` (h1: no image, icon or video in a page title). <!-- 2026-12-01: "use normal title remove logos and animations here" -->

- **Every text highlight is neutral grey from a token** (marker strokes and word boxes, site-wide; `var(--gray-500)` for markers, the flat grey box for FAQ highlights), never blue, yellow or another colour. Underlines keep the blue. Why: a coloured highlight competes with the one accent colour (inferred, confirmed). Checked by `scripts/ds-css.cjs` (jsx-color: no new hex strings in .jsx). <!-- 2026-11-30: "this highlight is off use simple grayscale" -->

- **Page titles on phones are 32px (36 line height) and left aligned,** on every inner page, article and case study; the home hero keeps its own size. Why: a 40px centred title on a 390 screen wraps into a ragged block and pushes the page down (inferred). <!-- 2026-12-01: "titles on mobile can be smaller and left aligned page" -->
- **Stats in one row share one format: the number and its unit use the same style and slot as their siblings (a unit word sits in the small label slot, never inline in another size).** Why: one odd stat reads as a mistake (inferred, approved). <!-- 2026-12-01: "12 months should look like others" -->
- **A number never stands alone: every stat says what it counts and its unit ("12 months", "+200% retention").** A score also shows its scale and where good sits: the bands with "You" marked and a benchmark from real data (the Slop Score: hand-made brand sites under 15). Why: a bare number makes people ask what it means; a score means nothing until people know what good looks like (inferred). <!-- 2026-12-02: "add score explainer and standard" --> <!-- 2026-12-02, Loom: "this is a 12... what does this indicate? What comes after 12 should be more clear" -->
- **The line under my name and photo is a business role or result ("Senior product designer · ..."), never a casual label like "My fix".** Why: it has to read business-like, rich and solution-oriented. <!-- 2026-12-02, Loom: "a bit too informal, sound more business and more solution-oriented after the avatar" -->

## Color (learn-taste, 30 Nov 2026)
- **No orange, amber or gold on the site.** Accents, highlights, number badges, glows and buttons use the brand blues: `--blue-300` for text and lines, `--blue-500` for fills, white text on blue. Rating stars stay golden, as before (owner, 30 Nov 2026: "5 stars also can be golden like they were"); with the Slop Score status bands they are the only warm colours. The ebook's cover art and preview pages on the site are blue too (30 Nov 2026); only other tools' logos keep their own colours. Why: one brand colour; orange read as a second brand (inferred, confirmed). Checked by `scripts/ds-css.cjs` (warm). <!-- 2026-11-30: "lets get rid of orange" -->
- **A style taken from a reference keeps its shape and layout and is always recoloured to the brand blues; never copy its palette.** Story covers: the blue glow (`scripts/assets/cover-glow.png`, owner, 2 Dec 2026: "use this as thumbnail for blogs"), made by `scripts/cover.cjs`. Why: "thumbnails should have our brand color". <!-- 2026-11-30: "also use this for thumbnail of blogs", "thumbnails should have our brand color" -->
- **Shine and sparkle accents light up squares that are already there (a white or `--blue-300` core, a faint blue halo), never star shapes or loose dots.** Why: stars read as clip-art; dots belong with the square field (inferred, approved). <!-- 2026-12-01: "shines should not be stars but brighter glowing dots" -->
- **A count next to a label (filter count, tab count) is always the neutral chip: 24 tall, 8px sides, `--surface-raised` with the `--border-subtle` edge, white tabular figures. Never a tinted or light-blue fill.** Why: one chip style everywhere, so a count never reads as a status or an accent (inferred). <!-- 2026-12-02: "this number is also not in our pattern + color looks off" (Work filter count) -->
- **Every embedded third-party widget (Cal.com, forms) is set to the brand colours from the tokens at runtime** (`--blue-500` brand, `--blue-300` emphasis, `--white` text; see `components/CalFrame.jsx`), never left in the vendor's default colour. Why: a stranger's colour inside the page breaks one brand (inferred, approved). <!-- 2026-12-01: "use our brand color here" (Cal.com) -->
- **One blue per card, tooltip or demo: blue marks the one thing it demonstrates (the winning version, the picked step, the main action); its own controls (Run, Play, Start) are a neutral gray key.** Blue gradients use at most 25% `--blue-300` at the top over `--blue-500` to `--blue-550`. Why: "don't use repeating, competing 2 blue CTAs". <!-- 2026-12-03 -->
- **Never a flat, pure blue fill on a surface (a card, a cell, a band).** Blue shows up as light with depth, the way the owner's references do it: a glow rising out of the dark, soft concentric rings with lit edges, a gradient from deep navy into brand blue, chrome with a blue sheen. A solid `--blue-500` panel is the "pure blue" the owner rejected. Buttons keep their blue key. Why: "never use pure blue, I shared you some beautiful images". <!-- 2026-12-03: owner, after a flat --blue-500 bento cell -->

## Content: promises (learn-taste, 30 Nov 2026)
- **Every promise about money or time on the site (refunds, pausing, turnaround, prices) comes from `lib/plans.js`, set by Sam; never copy a reference site's terms.** Today only: `TRIAL_REFUND_PCT` (50% back after the trial week), pause or cancel the monthly plan from `MONTHLY_FROM` ($5,000), 48h turnaround. The ebook page keeps its own money-back line. Why: Sam picked 50%, not Designjoy's 75%; a promise on the site is one he must keep. Checked by `scripts/ds-css.cjs` (promise). <!-- 2026-11-30: "50% back after week one", "from $5,000/mo" -->
- **Each stat gets its own chart drawn from its real before and after: the start and end match the numbers (+200% retention starts at its old value and ends at three times it). Never one curve reused for different stats.** Why: the shape has to show the real change. Checked by `scripts/charts.test.cjs`. <!-- 2026-12-02, Loom: "12 should not stay the same as trusted... it was 100% before, then we made it 200%" -->

## Selling (learn-taste, 2 Dec 2026)
- **A purchase happens where the offer is: the checkout form sits inside the offer card (Stripe embedded, `components/slop/StripePay.jsx`). Never behind an unlock button, never in a dialog or a new tab.** Other buttons that sell the same thing glide to that card. Why: every extra click or popup between wanting it and paying loses buyers (inferred). <!-- 2026-12-02: "it should not be modal, it should be immediately on same screen, not even button to unlock, just add it" -->
- **A page that asks for a payment shows one offer only; other offers (the ebook, the reviews, the trial week) appear only once it is bought.** Why: so the visitor focuses on one thing. <!-- 2026-12-02: "hide this so user only focuses on one thing" -->
- **A paid unlock is sold by giving first: one locked item fully free as a taste, every locked item named for real (its title, impact and time, never filler text), the value counted from the visitor's own data, and the refund line beside the price (`SLOP_REFUND` in `lib/plans.js`). No invented value numbers.** Why: more free first makes the price a no-brainer. <!-- 2026-12-02: "show more free things and then premium to be way more no brainer for only $5" -->
- **A result made for a visitor shows their own things near the top: their site's screenshot, their domain, their numbers.** Why: so they feel special and the report reads as made for them. <!-- 2026-12-02: "add their web screenshot on results so they feel special and customized" -->

## Spacing: the 4-point grid (owner, 15 Nov 2026, locked)

Every margin, padding and gap is a multiple of 4: **4, 8, 12, 16, 20, 24, 28, 32, 36, 40, 48, 56, 64** and up for section rhythm (72, 80, 88, 96, 128).

- Never 3, 5, 6, 7, 9, 10, 14, 18, 22 and so on. Round to the nearest multiple of 4.
- 1px and 2px (and -1, -2) are allowed only as optical nudges (hairlines, icon alignment).
- Close means related, far means separate. **Groups:** a title and its paragraph sit 8px apart at most; the next element after that group starts 16px further away (24px under the paragraph, 8 + 16).
- Card padding 16 (24 or 32 on large cards). Image to title 16. Text to action 24. Between cards 16. Touch targets 44px tall.
- Inside `clamp()`, the px ends are on the grid; the `vw` middle can be fluid.
- Full audit with every old and new value: `SPACING_AUDIT.md`.
- **STRICT, including fluid sizes.** Padding, gap, margin and icon size written in `em`, `%`, `vw` or `clamp()` are wrapped in `round(<value>, 4px)` so the computed px is always on the grid. Verify the computed px at 1440, 1024 and 390 wide, never by eye. Why: "it should strictly follow" (the headline chips came out at 5.3px and 13.2px). Checked by `scripts/ds-lint.cjs` (off-grid, now also on chips, pills, badges and tags). <!-- 2026-11-30: "it should strictly follow" -->

- **Menus, popovers and panels size to their content: `width: max-content` with a `min-width`, capped at the screen width minus 32. Never a fixed width that cuts a label.** Why: the breadcrumb Jump to panel was a fixed 220px and cut "You are here". <!-- 2026-12-01: "looks clipped" -->
- **Panels and popovers use one gap, 20px, between every block and at the edges; an empty or hidden box takes no space.** Why: "make equal spacing everywhere". Checked by `scripts/ds-lint.cjs` (panel-gap, `.ask-panel` and any `[data-panel]`). <!-- 2026-11-30: "when it opens make equal spacing everywhere" -->

- **Cards and panels have the same space on all four sides, measured to the text,** not to the boxes; when the last row has its own bottom padding, the list takes it back (`margin-bottom: -<row padding>`). Why: a heavier bottom reads like a missing row (inferred, confirmed). Checked by `scripts/ds-lint.cjs` (card-padding). <!-- 2026-11-30: "fix padable area using /polish" -->

- **A hairline sits in the middle: the same gap from the content above to the line as from the line to the content below.** Values: article bar 32 and 32; footer lines 40 and 40 (32 on phones); the footer's top line 64 and 64 (48 on phones). Never two lines stacked with an empty band between them: when a section's closing line would sit right above the footer's line, the section drops its own. Why: an uneven line reads as a mistake and splits the wrong group. Checked by `scripts/hairlines.cjs` (run it at 390, 768 and 1440). <!-- 2026-12-01: "spacing from stroke to tldr content is not equal it should be" -->
- **Parts in one row (a number and its title, an icon and its label, a badge and a name) share one vertical centre, measured from the browser, never by eye.** Why: "make sure the alignment vertically is perfect". Checked by `npm run lint:ds` (row-center). <!-- 2026-12-02, senior designer's Loom: "this is not aligned vertically" -->
- **Anything placed inside a card (a screen, a picture, a tag) sits at a fixed px inset on the 4pt grid, never a % offset, and siblings in one row share the same inset and the same crop (all run off the edge, or none do).** Why: % offsets land on fractions that change with the width, and one sibling cropped differently reads as a mistake (inferred, approved). Checked by `npm run lint:ds` (inset-grid). <!-- 2026-12-02: "why is spacing off here", the What I do screens at 38.9 / 29.2px -->

## Nested corners (owner, 29 Nov 2026, after Diego Haz on concentric radius)

Anything rounded inside something rounded (a button in a card, a thumbnail in a tile, a chip in a pill) shares the outer corner's centre, so the gap is the same in the corner as on the sides.

- **Inner radius = outer radius − border − padding.** Count every pixel between the two outer edges, border included. Card 12, border 1, padding 4: 12 − 1 − 4 = **7**. Never give the inner element the same radius as its parent (12 inside 12 leaves 4px on the sides and almost 6px in the corner, which reads as slop).
- **Floor: never below half the outer radius.** With more padding, the subtraction goes to 4, 2, 0 and the corners stop reading as a pair. Stay concentric down to R ÷ 2 (card 12: 6), then hold.
- **Far apart, use the inner element's own radius.** As the gap grows past R ÷ 2, ease back to the inner element's normal radius; it is fully back when the gap reaches 2 × R. At that distance the corners no longer relate.
- In one formula, with R the outer radius, g = border + padding, r the inner element's own radius:
  `g ≤ R/2 → R − g`; `R/2 < g < 2R → R/2 + (r − R/2) × (g − R/2) ÷ (1.5 × R)`; `g ≥ 2R → r`.
- On this site (card 8, inner 6, small 4): a card with 24 or 32 padding is past 2 × 8, so its buttons and images keep their own radius. Tight insets are where it bites: a 4px inset in a 8px box → 4; a 4px inset in a 10px bento cell → 6; a 2px ring round a 4px button → its outer edge is 6.
- Checked by `npm run lint:ds` (nested-radius), within 1px.

## Pill buttons: icon and text padding (owner, 30 Nov 2026, strict, after Diego Haz on pill buttons)
A round end eats space. Equal padding on both sides looks wrong in two ways: the icon sits off-centre in its half circle, and the text side looks tighter than it is (the curve cuts the corners, so a 16px inset reads as about 12). Fix both with these numbers, never by eye.

- **Base.** `--py: 0.5em; --px: 1em;` `padding: var(--py) var(--px);` `--pill: calc(var(--py) + 0.5lh)` (half the button height). `--r` is the radius in use: `var(--pill)` for a full pill, smaller for a rounded button.
- **Gap between icon and text.** `gap: max(var(--py), var(--px) - (1lh - 1cap) / 2)`. Never a fixed number picked by eye.
- **Icon side (concentric).** The icon is `1lh` square and pulls into the round end with `margin-inline-start: calc(var(--py) - var(--px))` (or `-end` when the icon is last). The icon then has the same space (`--py`) on top, bottom and the outer side, so it sits in the centre of the half circle. Write it on `button > :first-child` / `:last-child` so it works mirrored.
- **Text side (optical).** The text gets back the area the curve cut away: `margin-inline-end: calc(var(--r) * (1 - pi / 4) * var(--r) / var(--pill))` (`-start` when the text is first). On a full pill that is `r × 0.215`. Example: radius 20 gives 4px, so a 16px inset becomes 20 and reads as an even 16.
- **Text only.** Both sides get the text-side extra, so a text-only pill is `px + r(1 - π/4)` on each side.
- **Icon only.** A circle: same padding all round, icon `1lh`, width = height.
- **Rounded, not pill.** The same formulas hold with the smaller `--r`; the extras shrink towards 0 as the corner gets squarer. Square buttons use plain padding.
- **Figma.** Same maths in px: icon-side padding = vertical padding (for example 8 all round), text-side padding = horizontal padding + r × 0.215, rounded to the 4px grid only after the sum.
- **Check.** At 400% zoom the icon is centred in its round end (equal space top, bottom and outer edge) and the space from the text to the curve looks equal to the space at the start. Any pill button that fails is a bug, not taste.

## Surfaces

- No visible strokes on cards. Separate with a slightly lighter or darker gray.
- Soft shadows only. No shadow on hover.
- Images and screens follow the theme: dark frames in dark mode, light frames in light mode.
- **Product logos are square 1:1 tiles with transparent rounded corners, cropped inside the tile edge.** Never stretched, never cropped by a parent, never with white or dark corners. Image rules target direct images (`.work-media > img`), never every `img`, so they can't reach a logo inside a badge. Why: white corners and skewed logos look broken. <!-- 2026-11-29: "crop logos perfectly dont show white"; 2026-11-30: "make them in badge 1:1 ratio not croped or skewed" -->
- **Phone and product screens come from the Figma masters exported at 2x**, never cut from 1600px case-study slides; corners are transparent so no white shows round a screen. Why: soft screens and white crops look cheap. <!-- 2026-11-29: "upload higher quality screens", "dont show white crops around mockup" -->
- **Sticky columns and anything clickable that stays on screen sit above every decorative edge fade or blur.** Order, bottom to top: edge blur 40, case fade 64, case side column (contents and hire card) 65, case bar 67, Ask Sam's AI pill 68. Never put a new fade or shade above a clickable element. Why: a faded button looks switched off, and the pitch card has to stay readable (inferred, confirmed in learn-taste). <!-- 2026-11-30: "this shouldn't be hidden and faded" -->
- **Cells in one group never mix styles.** Every cell of a bento or card group shares one visual language; on the dark bento that is dot-grid stages with a hairline, one blue (`--blue-300`) for dots and highlights, and wireframe or outline drawings. Never a white or light pane, and no purple or green dots inside it. Why: "design code live should be same way vector like other top"; a cell in another style reads as pasted in (inferred, confirmed). Checked by `scripts/ds-lint.cjs` (bento-light). <!-- 2026-11-30 -->

- **Every new card list reuses the existing card pattern:** the same thumbnail, "Read the story" following the cursor, and only the category in the meta row. Never a new card style for a new list. Why: "learn the taste from all other". <!-- 2026-11-30: "it should follow the thumbnail read the story learn the taste from all other" -->
- **Every long page ends with the same sign-off** (case studies and articles alike): a hairline with the 96px photo in the middle, the name with the seal, one line, then a line above and below the "More …" row. No "End of …" label. Components: `CaseEnd`, `ArticleEnd` in `components/EndMark.jsx`. Why: consistency between page types. <!-- 2026-11-30: "end of article should be like end of single work for consistency in terms of additional stroke" -->
- **On lists that mix my resources with other people's, mine come first with a "By Sam" tag** (samvllaco.com only). Why: my own products should get the first clicks (inferred, confirmed in learn-taste). <!-- 2026-11-30: "on top resources you add mine" -->

- **Pages that sell me (About, the service pages, landing pages) show real work as the phone and desktop swipe cards from /work/ (`PhoneApps`), not only words.** Why: "I want to be tied and productized". <!-- 2026-11-30: "show scrollable design screens on mobile and desktop on about as well" -->
- **Service cards (What I do) show the service as a simple drawing made in code** (a page with a selected button, a phone-story ad, a before/after; `components/WdArt.jsx`), never project thumbnails. The drawing sits in the same thumbnail panel as the tool cards (`.hres-thumb`: gray-850, hairline ring), its browser window set in from the top left and running off the right and bottom edges like a cropped screen; never floating loose on the card. <!-- 2026-12-01: "use thumbnail, I was wrong, this one looks good" (Slop Score tool card), after an unboxed version was "too much" --> This covers the cards only; the service pages keep showing real work by the rule above. Why: a card sells what I do, and work thumbnails read as the portfolio (inferred, approved). <!-- 2026-12-01: "dont add my work here as thumbnails add ilustrations", then "simple illustraitons" -->
- **A section that explains how working with me goes (How I work, the service pages' "how it works") shows each step as a small product screen drawn in code** (booking, request board, Figma, Loom), not stock photos or icon rows. Why: it makes the service feel like a product (inferred, confirmed). <!-- 2026-11-30: "show the working setup: a board where requests queue up, Loom updates, files in their own Figma" -->

- **Nothing that holds a form clips (no `overflow: hidden` or `clip` on a form's containers).** Images and iframes clip their own corners instead. Why: focus rings, autofill and form edges got cut on /book/. Checked by `scripts/layout.cjs` (clip: no field closer than 6px to a clipping edge). <!-- 2026-12-01: "dont clip forms" -->
- **No dot pattern anywhere: no dotted textures behind sections and no pointer-reactive (magnetic) dots.** The card hover's square field is the only pattern, plus the fine film grain on the page grounds, dark and on white bands (owner, 2 Dec 2026); cards stay clean, plus brand-blue dots inside a chart's fade where the owner asked for them (the Fixes outcome chart: under the line, strongest toward the growth). <!-- 2026-12-01: "on fade add our blue dots strategically" --> Why: "it just doesn't bring any addition". <!-- 2026-12-01 Loom: "remove the magnetic dot pattern forever on all of the places" -->
- **Never use a "+" as a pattern or decoration** (corner marks, crosses where lines meet, cross grids). Lines alone carry the structure. A "+" stays only where it means plus (an expand control, "Sam + the book"). `npm run build` fails on `content: "+"` in CSS (`scripts/ds-css.cjs`, plus-deco).
  <!-- 2026-12-01: "remove plus never use as pattern / decoration" -->
- **The same kind of element seen together has one corner radius. Every icon tile is `--r-sm` 4, and a menu's icon tiles and rows match the tile that opens it.** `--r-inner` 6 stays for media and boxes inside cards. Why: two radii side by side read as two different parts, even when both are on the scale (inferred, approved). Checked by `npm run lint:ds` (tile-radius). <!-- 2026-12-02: "border radiuses should match", the Jump to menu kept 6px tiles under the 4px home crumb -->
- **A picture that explains a method, tool or result shows a real screen: a real product crop, or real UI drawn in code with real tokens and states (for design tokens: a variables table with light and dark modes and the screens they drive). Never a generic illustration.** This widens the How I work rule above to tooltips, cards and charts. Why: real and simple grabs attention, fake doesn't. <!-- 2026-12-02, Loom: "show the real screens... instead of using fake illustrations" -->

- **Never add mascots, characters or creatures unless the owner asks for them.** Why: "who told you to add these mascots? nobody, so don't". <!-- 2026-12-02: clay characters added to the bento -->
- **From a reference, take its material (3D, lighting, depth), not its drawings: our illustrations stay unless the owner asks to replace them.** Why: the Grok-style redraws were "awful"; only the 3D material was kept (inferred, approved in learn-taste). <!-- 2026-12-02: "hide all bento illustrations ... bring back old illustrations", "you can keep 3d material" -->
- **Any metal or 3D material on the site is the AI button's liquid chrome (`--chrome-liquid`), never a second metal.** Why: "make it liquid metal like my AI button". <!-- 2026-12-02 -->
- **A panel opened from a styled button carries that button's material into the panel (the chrome rim, depth, stroke).** Why: when Ask Sam's AI opened, the style changed completely and "we lose that premium feeling". <!-- 2026-12-02 -->
- **Floating controls follow the ground under them: dark like the floating nav bar on the dark page, light only over a white band.** The Ask Sam's AI pill is a dark key with the liquid chrome ring on dark and the silver key over white bands (`html.on-light`). Why: "stay white on white mode but become dark on dark mode to match navigation". <!-- 2026-12-02 -->

## Nothing moves on its own (owner, 2 Dec 2026, layout shift audit, strict)

- **Anything whose content changes keeps its size: a label that swaps words uses `Swap.jsx` (both words in one grid cell), a block that shows one of several texts holds the tallest one with hidden ghost copies in the same cell (Fixes panel), a message that may appear has its slot already (`.fa-note` under form buttons), and changing numbers use `font-variant-numeric: tabular-nums`.** Why: owner asked that content never jumps when fonts, data or a click arrive. <!-- 2026-12-02 layout shift audit -->
- **A problem message shows under its button, never above it.** Why: a button must not move right before it is clicked.
- **Moving things move by transform, never by `left`, `top`, `width` or `margin` while the page is in use.** The floating header bar is anchored at `left: 50%` and pulled back with `translateX(-50%)`; the reading percent pill moves with `translate` in container units. Why: layout properties count as layout shift on every frame.
- **The header's box keeps its load height (`--head-h`) at every scroll position.** Why: the top note folding back in moved the whole page 8px each time you scrolled to the top.
- **A filter that swaps a list remounts the list (`key`)** instead of sliding old cards into new places; rows hidden for one choice keep their space hidden (cost calculator slider).
- Check: `NODE_PATH=$(npm root -g) node scripts/cls.cjs /tmp/cls.json /page/` (slow 4G, cache off, 390 and 1440, every shift with its source, on load and during a slow scroll). Run it after changing a header, form, tab panel or filter.

## Floating parts never touch (owner, 2 Dec 2026, strict)

- **Two floating parts on one picture (the cursor tag, the logo badge, chips, captions, tooltips) never touch or overlap: at least 12px of clear space between them, always.** When the pointer would push the cursor tag into the badge, the tag sits 12px above it (or beside it when there is no room above). Anything new that floats over a picture gets `data-avoid` so the tag keeps clear of it too (`FollowTag.jsx`). Why: a tag glued to the badge reads as one broken shape. <!-- 2026-12-02: "this can't connect together like this, make rule to never connect" -->
- **The floating parts (header bar, Ask Sam's AI pill, to-top) sit the same distance from the screen edge.** Why: "so they look intentional". <!-- 2026-12-02: "navigation top should have less space similar to AI button" -->

## Section title to content (owner, 1 Dec 2026, senior designer's Loom, strict)

- **Every section's intro (its title, or the lede under it) sits `--gap-title` above the section's content: 32px, 24px on phones, the same on every page.** It is measured from the last line's baseline: the intro's last line is trimmed to its ink (`text-box: trim-end cap alphabetic`), so the box gap is the gap the eye sees. Title to lede stays `--gap-intro` (12). Why: "this title can be closer to the section ... distance between title and section should be same on all pages". Checked by `scripts/layout.cjs` (content). <!-- 2026-12-01 Loom: "Distance between title and section should be same on all pages" -->
- **Exceptions are written here with their rule, token, page and why; anything not listed follows `--gap-title`.**

  | Exception | Token | Pages | Why |
  | --- | --- | --- | --- |
  | A button row (or a form) right under an intro | `--gap-content` (40, 32 on phones) | Home trial week, service closing panels, /resources/ closing panel, Insights newsletter band | The button is the section's action, not its content; it keeps the content-to-button distance. |
  | A page head (h1, lede) to the page's first block | its own page-head rules | every page head | The page head opens the page, not a section. |

## Layout (learn-taste, 1 Dec 2026)

- **Index pages (Insights, Resources) browse by titled divisions, never filter chips.** Each division: its title with the count, "See all N" on the right, one row of three; a row skips cards already shown above it. The page title is left aligned with the search right under it; a search swaps the divisions for one result grid. Why: Sam asked for "divisions like this with title" and had to repeat it. <!-- 2026-12-01: "u didnt listen my word about adding multiple title division about categories you added filters categories i wanted divisions like this with title"; "left align blogs and add search" -->
- **Full-page lead forms (free audit, Send message) are split: the form on the left, the proof panel on the right (`FaProof`: reviews, logos and real work stills that cross-fade between projects, linking to each case study), stacked under the form below 1100px.** Newsletter boxes and small inline forms stay single. Why: proof next to the ask helps people send it (inferred, approved). <!-- 2026-12-01: "send message can be like send free audit divided into half" --> <!-- 2026-12-01: "add our work as-well on contact right side"; why (inferred, approved): real work next to the ask builds trust faster than quotes alone -->
- **Case studies mix text and screens all the way down; never a block of images with the text after it.** Why: the screens carry the story where the words talk about them (inferred, approved in learn-taste). <!-- 2026-12-02: "we shouldn't spend all images then put text below, we should have text image mix" -->
- **No closing line, divider or CTA that repeats what the next block (usually the footer) already does.** Why: "footer line already serves the same purpose". <!-- 2026-12-02 -->

## Cards (locked, owner, 1 Dec 2026)

Three kinds of card, each locked to its use. Tokens in `app/globals.css` ("Card system"): `--card-pad` 12px, `--card-pad-text` 24px, `--thumb-ratio` 4/3, `--cover-ratio` 16/9, `--card-title` 1.25rem, `--card-line` .9375rem. The card link is `components/CardGo.jsx`. A new card is one of these three or it is not built.

| Kind | Used for | Look | Action |
| --- | --- | --- | --- |
| Thumbnail card | Work (home carousel, /work, a case study's More work), services (What I do), tools (home, /tools) | `--card-low` panel with a hairline, `--r-card`; a 4:3 thumbnail 12px in, `--r-inner`; title 20/500; one muted line | The whole card is the link; ends with the card link ("See the case study", "See web design", "Open the tool") whose arrow nudges 3px; blue square hover; work thumbnails also carry the follow tag (arrow only) |
| Story card | Articles (Writing, Insights) | Open, no panel: a 16:9 designed cover, `--r-inner`; category, title, one line | The whole card is the link; the follow tag (arrow only) |
| Text card | Cards without a picture (services list, resources) | Panel, 24px in, `--r-card`; optional icon tile; title 20/500; muted text | The whole card is the link; arrow top right; blue square hover |

- Never a big 3D button inside a card: cards end with the card link, so a section keeps one primary button. <!-- 2026-12-01: "Text link + arrow" -->
- Work cards show title, one line and the card link; tag chips are for the filters, not the card face. <!-- 2026-12-01: "Panel, like home" -->
- Cards in a row or grid are 20px apart.
- **Cards in one section are the same size, phones included:** a phone card takes the desktop card's frame and fits the phone in a box as tall as a 4:3 screen at that width. <!-- 2026-12-01: "all same size please" (About work) -->
- **A "see all" link at the right of a section head is always `SeeAll` (`components/SeeAll.jsx`, the `.ig-see` look): quiet grey words, a filled arrow that nudges 2px on hover, no underline, never the blue link colour.** Same on Insights divisions, More work and More articles. Why: one action, one look. <!-- 2026-12-01: "make all work consistent like all insights, no link" -->
- **Every grid of link cards (work, What I do, tools, services) quiets the others when one is hovered: pictures go grey and dim, every word drops to `--gray-500`.** <!-- 2026-12-02: "when we highlight a card, I have a pattern to dehighlight others, why is this not present here" -->
- **When hovering one work card dims the others, every word on a dimmed card dims too (title, line and the card link, `--gray-500`), not only the picture.** Why: a bright "See the case study" on a dimmed card reads as active. <!-- 2026-12-01: "inactive elements see case study button is too light" -->
- The follow tag on every thumbnail is an arrow alone in a 48px rounded box of dark glass (`--r-card`), never a text label ("View case study", "Read the story" are gone). The before and after keeps its left and right arrows the same way. <!-- 2026-12-01: "dont add full text just arrow works better rounded box on all" -->
- The logo badge on a work thumbnail sits on dark glass (`--alpha-black-70`, hairline, white name), never a white pill; thumbnail image rules only target the direct image (`> img`) so the 28px logo inside keeps its size. <!-- 2026-12-01: "logos broken + logo shouldnt have white bg" -->
- Menu tiles in the big menus are a compact pattern of their own, not cards.
<!-- 2026-12-01: "check all thumbnail cards ... make them similar in look and action for consistency or define if they differ how and which use case, tokenize them and lock them" -->

## Client avatars

- Component: `components/ClientAvatars.jsx`. Data: `lib/clients.js` (names, projects, photos in one file).
- An overlapping stack of 40px circles with a 2px ring in the page background, each overlapping the last by 10px. Up to 5 shown.
- A face appears only for an entry with `verified: true` and a real photo in `public/clients/`. Unverified entries are placeholders and never render.
- With no verified entries the hero shows four neutral person icons. Pass `facesOnly` to render nothing instead.
- Never use generated or stock faces as clients. Do not show a name, project or quote that the client has not agreed to.
- Used in: hero trust row (`.hero-trust`). Add to the book page and reviews with `<ClientAvatars facesOnly />` once entries are verified.

### Illustrative avatars (not clients)

- `PeopleStack` in `components/ClientAvatars.jsx`, photos listed in `ILLUSTRATIVE` in `lib/clients.js`, files in `public/people/`.
- Decorative only: no names, no projects, no quotes.
- Never place it in the hero trust row or beside "Trusted by", star ratings, review counts, client counts, logos or testimonials. Those use `ClientAvatars` with verified entries only.
- Used in: book page, "Is this for you?" section, as a picture of the audience.

## Motion and UX principles

Every interaction on the site follows these 20 rules. Tokens live in `app/globals.css` (`--t-instant` 90ms, `--t-fast` 150ms, `--t-base` 250ms, `--t-slow` 450ms, `--ease-out`, `--spring`, `--ease-wind`, `--ease-snap`). All movement sits behind `prefers-reduced-motion: no-preference` and hover effects behind `(hover: hover)`. Use the individual `translate`, `scale` and `rotate` properties so motion never fights an existing `transform`.

### Animation principles
- **Every loop is a perfect loop: the last frame runs into the first with no jump, reverse or seam.** A clip played forward then backward is not a loop. Check a loop by watching three passes before shipping. Why: "animations look terrible, they don't form a perfect loop". <!-- 2026-12-03 -->
- **Generated media (Higgsfield or any AI tool): images may be made without asking; videos never.** A video needs the owner's explicit yes to that video, and it must loop perfectly. "Do all" on a list of ideas is not a yes for a video. Why: "I never said use Higgsfield ... you can create images without confirmation but not videos". <!-- 2026-12-03 -->

1. **Squash and stretch.** Pressed keys squash (`scale: .96 .92`) in 90ms and spring back.
2. **Anticipation wind-up.** Icons use `--ease-wind`: a small pull back, then the move.
3. **Staging the focus.** Hovering one card, nav link or step dims its neighbours to 50 to 60 percent.
4. **Pose to pose.** Define the rest pose and the hover pose only. Let the easing do the in-between.
5. **Follow through.** Release and reveal use `--spring`, so things pass the rest point slightly and settle.
6. **Slow in and slow out.** No linear easing. Entering uses `--ease-out`, leaving uses `--ease-in`.
7. **Moving in arcs.** Arrows and icons move on a curve: x and y get different easings.
8. **Secondary action.** One small supporting movement per interaction (price tag nudge, icon rotate).
9. **Snappy timing.** UI feedback is 90 to 250ms. Only reveals and hero moments go longer. Hover enter and leave transitions take 150ms at most; loops that run while hovered (a drift, a shine) are not transitions. <!-- 2026-12-01: "animations should be quick 150ms max" -->
10. **Exaggerated feedback.** Press is clearly visible, never subtle.
11. **Solid drawing in 3D.** Keep one light direction. Hover is a straight lift, with no shadow change.
12. **Overall appeal.** One personality: soft, springy, calm. No bounce on text blocks.
13. **Demos play once and rest on their end.** An animated demo (How I work scenes, tip stories, case study build-ins) plays its story once when it comes on screen and then holds its finished state; it never loops on scroll and never starts from a blank screen. The first paint and reduced motion show the finished state. Why: replaying from zero "hurts eyes"; the end state is what tells the story. <!-- 2026-12-02: "when you scroll the animation starts from zero and hurts eyes"; 2026-12-03: "all cards on scroll appear as story telling" -->

### UX principles

13. **Fitts's law.** Primary actions are big and near the thumb or cursor path.
14. **Bigger hit areas.** Every control is at least 44 by 44px, even when the icon is smaller.
15. **Hick's law.** Few choices at once: six nav items, one primary button per screen.
16. **Miller's law.** Group lists in chunks of seven or fewer (the 27 steps sit in four groups).
17. **Doherty threshold.** Respond within 400ms. Pressed state is immediate; no 300ms tap delay (`touch-action: manipulation`).
18. **Postel's law.** Be liberal in what inputs accept (spaces, case, pasted links), strict in what is shown.
19. **Jakob's law.** Use patterns people know: logo left, primary action right, underlined links.
20. **Frequency of use.** The more often a control is used, the quieter and faster it is (nav 150ms). Rare moments (book offer, reveals) can be richer.
- **Ambient attention effects run only while the visitor is idle, and stay soft.** Start after 3s with no scroll, pointer move, touch or key; stop on any input; thin (1.5px), slow (about 4s a loop), at most 60% strength, 1.2s in and 0.6s out. Why: "dont understand when stroke animation starts its confusing" and "make animation soft subtle". <!-- 2026-11-29/30: "it should start when we scroll and stop", "only when people stop do nothing", "make animation soft subtle" -->
- **Carousels autoplay only until the first interaction.** The first swipe, click, key or sideways trackpad swipe on any carousel stops autoplay on every carousel for the rest of the visit; hover only pauses. Why: once someone is driving, moving things under them feels like losing control (inferred, confirmed in learn-taste). <!-- 2026-11-30: "stop all autoplay when people slide or interact" -->

- **Pointer-following light and markers glide, they never jump** (owner, 1 Dec 2026: "make circle smaller and less light and more smooth gsap style"): ease toward the pointer each frame (time constant about 110ms, like gsap.quickTo), snap on pointer enter so nothing flies in from the middle. Hover light is small and faint: a 200px circle at 4% white.
- **Anything that rotates (review rotators, tab panels, carousels) keeps room for its tallest item; nothing below it moves on a switch.** Stack every item in one grid cell, the inactive ones hidden. Why: moving content makes people lose their place and click the wrong thing (inferred, approved). <!-- 2026-12-01: "no content shift here" -->
- **Every progress line in a timed tab or rotator is the fixes line: 4px, radius 2, faint track, blue fill (`--blue-550` to `--blue-500`) with a bright head, filled with `clip-path`.** Never a grey or 2px line. Why: one control looks the same everywhere (inferred, approved). Checked by `scripts/ds-css.cjs` (thin-progress). <!-- 2026-12-01: "this lines should be like second image" -->
- **When several things animate on one event, choreograph them (/choreograph):** words rise in reading order with shrinking gaps, decoration (pills, labels) only fades, parts of one object (a chart line and its fill) move together, real numbers count up as the words settle, and a new switch finishes the last one first. Why: separate animations felt jumpy (inferred, approved). <!-- 2026-12-01: "make animation smooth and go through /choreograph" -->

- **A marker (highlight, underline) on scroll-read text draws only once the last word of its phrase is fully read, and clears when the reading point scrolls back before the phrase** (`components/ScrollText.jsx`). Why: read, then marked; a marker ahead of the reading point gives the end away. <!-- 2026-12-01: "show highlights after I see the text and becomes active white not immediately" -->
- **Any animation that ends on a colour ends on the stylesheet's own colour: mix into `currentColor` or clear the inline colour at the end, never a colour read when the page loads.** Why: bands turn from dark to light as you scroll in, and a colour saved early stays white on white. <!-- 2026-12-01: "text not readable" -->
- **Section titles write themselves in with the scroll (samvllaco.com only):** letters fill left to right, each fades in as brand blue (`--blue-500`) and settles to its own colour (`.hr-c`, `components/HeadReveal.jsx`); scrolling back up hides them again. Titles already on screen when the page opens just show. Why: the owner's call (orbix.studio, in brand blue); a title stuck half-drawn at the top can't be read. <!-- 2026-12-01: "animate titles like this https://www.orbix.studio/ on scroll hide and show", "make it blue our branding color" -->

- **Every page enters the same way: blocks rise 24px out of a clip (words never fade or blur), siblings on a wave whose gaps shrink (0, 90, 160, 210, 240ms...), one entrance per container; section titles enter only through the letter fill.** Home: `HomeChoreo`; other pages: `Delight` auto reveal. Why: one choreography site-wide; a blur fade was slow and an even beat read mechanical. <!-- 2026-12-01: /find-animation-opportunities + /choreograph, "do all" -->
- **While something processes for the visitor, their own content keeps moving (their page scrolls under the scan); never a still screen or a bare skeleton once their content exists. AI work wears the liquid-metal ring (the AI face's chrome sweep, `--lm` with `ask-lm`) with a soft AI glow behind it.** Why: it shows the work is happening. <!-- 2026-12-02: "scroll the product always to indicate the scan and add AI gradient glow liquid metallic" -->
- **Milestones in a tool answer with a soft sound and a short buzz (`play` and `buzz` in `lib/delight.js`): a step done, a win, a purchase; progress shows as a count that fills ("3 of 7 checks done").** Sounds play by default only on the Slop Score (owner's choice); everywhere else they follow the site's sound switch. iPhone Safari has no vibration, so haptics are Android only. Why: it makes the flow feel alive and rewarding. <!-- 2026-12-02: "show sounds, animations, haptics, gamification"; answer: "Sounds on here by default" -->
- **Loops sleep off screen:** every CSS loop inside a section, footer or aside pauses while it is out of view (`[data-off]`, set by `WidgetLoops`). Why: loops nobody sees cost battery and smoothness. <!-- 2026-12-01: same audit -->
- **Menus have one entrance and no loops:** the phone menu panel drops in 250ms with its rows already there (no row stagger, no sub-list row animation); the current page in a big menu keeps its blue fill without a looping shine. Why: menus open many times a visit. <!-- 2026-12-01: same audit -->
- **Screens and images never scale or zoom tied to the scroll position; they appear once, on a timer.** Why: a scroll-scrubbed zoom "starts from zero and hurts people's eyes, not smooth". <!-- 2026-12-02 -->

## Interaction (learn-taste, 29 Nov 2026)
- **Never scale anything up on hover; hover is a layer wiping in from the left plus a 3px icon nudge.** Why: a zoom reads as a different product and makes rows jump. Checked by `scripts/ds-css.cjs` (hover-zoom). <!-- 2026-11-29: "dont zoom buttons on hover use our hover effects" -->
- **Green is only for the live and available dot next to Sam and for success ticks; chips, badges, time bars and working-hours markers never use it** (blue instead: white dot, soft blue ring). Why: green means "Sam is online"; a green dot on a time bar reads as a second online signal (inferred, confirmed). Checked by `scripts/ds-css.cjs` (green). <!-- 2026-11-29: "green is not our pattern"; 2026-11-30: "fix colors" on the reviews time bars -->
- **Every new clickable element gets the left-to-right wipe hover the day it is built, except the top nav links, which only roll their label with no fill (owner, 2 Dec 2026: "don't add this hover effect on nav items, left to right brings unnecessary complication"); menu rows inside the dropdowns keep the wipe** (light layer from the left, icon nudges 3px its own way, no zoom). Not a later pass. <!-- 2026-11-30: "left to right hover effects are missing" -->
- **Only menu items that open a dropdown carry a chevron** (down, turns up when open). Single pages carry no icon at all, in the desktop header and the phone menu alike. Why: an arrow promises a dropdown that isn't there. Checked by `scripts/ds-lint.cjs` (nav-chevron). <!-- 2026-11-29: "why work is chevron? but its single page"; 2026-11-30: "no dropdown no chevron", "no dropdown no arrow" -->
- **Hover-video cards and swipe cards never mix on one card.** The All view keeps hover video and click to open; filtered views use swipe cards, where a click on a screen zooms it and the project opens only from the row under the card. Why: a drag would fight the hover video and make a click ambiguous (agreed in chat). <!-- 2026-11-29: "should we do it only when they click desktop because we are interfering with natural hover" -->
- **Sam's verified seal sits after his name wherever his name shows next to his photo** (hire card, footer, Ask Sam's AI, About): the blue seal from the review cards, 20px, 4px gap. <!-- 2026-11-30: "add verified icon here on my name"; scope confirmed in learn-taste -->
- **A menu item that opens a dropdown also links to its hub page** (Services → /services/, Resources → /resources/), and the phone sub-list starts with "All …". Why: people click the label and expect a page (inferred, confirmed). <!-- 2026-11-30: "where is resources single page it should be clickable" -->
- **Every row that scrolls sideways can also be dragged with a mouse** (`data-drag`, handled by `components/DragScroll.jsx`); a drag over 5px cancels the click. Why: on a desktop without a trackpad a row you can't drag reads as broken (inferred, confirmed). Checked by `scripts/ds-lint.cjs` (drag-row). <!-- 2026-11-30: "make this swipable" -->
- **The card hover lives only in the top 10% of the card: a brand-blue wash at the top edge (14% on dark, 8% on a light band), gone by 10%, with one even field of 2px squares on a 4px grid at about a third strength in the same band, rising slowly; the only lights are single squares of that field lighting up and fading (GSAP, `components/GradHover.jsx`).** No sweeping shine, no patches, no round glows, nothing over the words. Enter and leave take 150ms. Never tilted. <!-- 2026-12-01: earlier passes, then "the gradient should be only on top part, only 10% of the card and intensity only 5% on top, this is too much", then "we can have a bit more blue" -->
- **Any list that a scroll animation steps through (process steps, contents, stepped sections) is also clickable and opens with Enter or Space; a click goes to that step and plays on from the current one, never from the start.** Why: "animation should start where they left". Checked by `scripts/ds-lint.cjs` (step-click). <!-- 2026-11-30: "this should also be clickable and animation should start where they left" -->

- **The pointer light and hover glow go only on the lead panel of a group** (the middle fix panel; the whole floating nav bar, never each link); sibling cards and columns stay unlit. Why: light on everything stops marking where the action is (inferred, approved). <!-- 2026-12-01: "light effect should be only in middle not other cards"; "dont add stroke animation on nav items but on nav as whole" -->
- **Header and mega menu links roll their label on hover** (the label slides up and a copy comes in from below, `components/Roll.jsx`), and the edge light runs along the whole nav bar (`components/NavGlow.jsx`), never round one link. <!-- 2026-12-01: "navigation can have this hover effect in blue" (usarion.com), "dont add stroke animation on nav items but on nav as whole" -->
- **Every menu (header, mega menus, phone menu) marks the page you are on with `aria-current="page"` and shows it in the full hover state** (blue fill, bright text). Why: people need to see where they are (inferred, approved). Checked by `scripts/layout.cjs` (current). <!-- 2026-12-01: "active pages when we open big menu should be highlighted like this" -->
- **Each option group in a form fits on one row with short labels** ($5k to $10k; the full value is what gets sent) and message boxes start at 4 lines. Why: a shorter form gets finished more often (inferred, approved). <!-- 2026-12-01: "make this compact usable good ux" -->

- **The keyboard never covers a field.** On touch screens, when a field gets focus and the keyboard opens, the page scrolls the field (with its label and button) into the middle of the space left between the header and the keyboard and its suggestion bar (`components/FormFocus.jsx`, part 3). Fields in fixed panels (Ask Sam's AI) keep their own handling. Why: the visitor must see what they type. <!-- 2026-12-01: "when u click field and keyboard should never cover fields" -->

- **How-it-works screens are live product panels, not static bento pictures** (owner, 30 Nov 2026, Loop reference: "so they see what's happening"): dark canvas with a dot grid, one line from Sam, then one panel mid-action (done ticks, one spinning current step, waiting steps, a cursor acting, a toast). Drawn in code (`HowMocks.jsx`).

- **Interface icons are filled (Heroicons solid, 24px grid)** (owner, 30 Nov 2026, /polish "do all"). Each is one path that starts with `M0 0Z`, which the global rule `svg path[d^="M0 0Z"]` fills with currentColor whatever the container's stroke styles say. Arrows, chevrons, checks, close, plus and minus stay as strokes. New icons: take the solid SVG, join its paths into one `d`, prefix `M0 0Z`. If the solid SVG has more than one path and no `fill-rule="evenodd"`, its parts overlap: add its `d` prefix to the nonzero list at the end of `globals.css`, or the overlap shows as a hole. <!-- 2026-12-01: "icon looks broken" (home) --> Why: one icon style per screen; filled glyphs read faster at small sizes.
- **The blue square hover runs on cards only, never on sections, bands, newsletter strips or CTA panels.** The list lives in `components/GradHover.jsx` (SEL). Why: the effect says "this whole box is one link", and on a section it promises a click that isn't there (inferred, approved). <!-- 2026-12-01: "only cards should have this hover effect, not all sections, CTA etc." -->
- **Tooltips and popovers in one set share one width and one height: text clamps to the same number of lines and any picture box has a fixed size.** Why: a size that changes from tag to tag looks unfinished and makes the page jump (inferred, approved). <!-- 2026-12-01: "make all tooltips on tags smaller and same height" -->
- **A number that changes rolls its digits up with a short vertical motion blur (the Fixes panel `Roll`), never a plain count or a crossfade.** Why: the blur makes the change feel physical and premium, like Apple (inferred, approved). <!-- 2026-12-02, Loom: "slide blur when animating the numbers, just like Apple does" -->
- **Anything on a timer (timed tabs, rotators, autoplay) pauses while hovered or focused and resumes on leave.** Why: nobody can read or click something that moves under them (inferred, approved). <!-- 2026-12-02, Loom: "when we hover, everything stops" -->

- **Disabled controls are flat gray: `--gray-700` fill and `--gray-400` icon on dark (`--gray-100` fill on white bands), no stroke, ring, shine or animation.** Why: "disabled should not have stroke, it should be gray", "this should not be animated on disabled". Checked by `scripts/ds-lint.cjs` (disabled-plain). <!-- 2026-12-02 -->
- **A progress indicator (the reading % pill) hides once it reaches 100%.** Why: at 100% there is nothing left to track and the pill is only noise (inferred, approved in learn-taste). <!-- 2026-12-02: "once 100% completes hide it" -->
- **End-of-sequence prompts (the screen viewer's end, a carousel's end) show on the last item, never as an extra step.** Why: "the user should not slide again to see this". <!-- 2026-12-02 -->
- **Opening an accordion item scrolls the page so the whole answer is in view** (`components/FaqFit.jsx`). Why: "make the FAQ smart". <!-- 2026-12-02 -->
- **Any floating card you can click into (tooltip, popover, rich tip) waits 160ms before another trigger takes it over and 320ms before it closes,** so the pointer can travel into it across other triggers; while the pointer is inside it, it stays open. Why: "I can't interact with the tooltip, the moment I lift my cursor it hides". <!-- 2026-12-03 -->
