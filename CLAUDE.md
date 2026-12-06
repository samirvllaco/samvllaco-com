# CLAUDE.md (samvllaco.com)

Read DESIGN.md before any UI work, including its Spectral Chrome material specification before adding or changing reflective borders, hover effects, navigation strokes or illustrations.

## Where the rules are (split on 28 Nov 2026 so small jobs do not load every design rule)
The detailed rules live in `.claude/rules/`. Each file loads by itself when you open a file it covers (`app/`, `components/`, `lib/`, `public/`, `content/`). Before any change to a page, a component, copy, prices or styles, make sure you have read all six; if they did not load, open them yourself:
- `.claude/rules/speed.md`: Speed standard: Lighthouse targets, images, JS, first paint, layout, caching.
- `.claude/rules/design-system.md`: One theme, type and spacing, layout check, feel consistency, buttons.
- `.claude/rules/offer-and-slop-score.md`: Offer and prices, Slop Score, Ask Sam's AI, the offer ladder.
- `.claude/rules/pages-2026-11-27.md`: Owner decisions of 27 Nov 2026: hero, services menu, industries, articles, home, about, work, reviews.
- `.claude/rules/pages-2026-11-28.md`: Owner decisions of 28 Nov 2026: footers, menus, articles, case studies, Slop Score page, white bands.
- `.claude/rules/business-intelligence.md`: Owner brief of 6 Dec 2026: read the anonymous analytics (analytics MCP or `scripts/tasks/analytics.py`) before any major UI, UX, SEO or conversion change; what is and is not measured.

New owner rules go into the matching file in `.claude/rules/` (with the date), not into this file. Keep this file short.

## Always
- Every page stays at PageSpeed 95 to 100 (Performance 95+, Accessibility 100, Best Practices 100, SEO 100). How to check and the rules: `.claude/rules/speed.md`.
- Sam speaks as I, me and my, never we, our or us.
- Follow [shared release and agent coordination](docs/AGENT-COORDINATION.md), owner direction 6 Dec 2026. Publish small, coherent, checked PRs; group dependent changes in one release, never intermediate pushes to main. Claude owns analytics, performance and Loom; ChatGPT owns UI/UX and conversion.
- Design system is enforced (owner, 29 Nov 2026): `docs/COMPONENTS.md` says when and how to use each component and token. Use semantic tokens (`--content-tertiary`, `--surface-card`, `--action-primary`...), never a raw colour. `npm run build` fails on new raw colours or off-scale corners (`scripts/ds-css.cjs`); run `npm run lint:ds:strict` with the local server for blocking browser checks before merging. Use `npm run lint:ds` only for exploratory reports; run `npm run test:ux` for source contracts. DESIGN.md is authoritative when older historical rules disagree.
- When Sam shares a page as a reference, build its full structure in one pass: every section in its order, its labels, its pricing and trust parts and its motion, taking the style and feel, not a copy (owner, 30 Nov 2026: "too many things not finished"). Then compare it with the reference section by section before calling it done. For an effect (a hover, a texture, a light), put a screenshot of yours next to the reference and match density, size, brightness and placement before shipping (owner, 1 Dec 2026: "why this was not done", after a faint first pass).
- `scripts/tasks/` holds scripts for the scheduled tasks. They are not part of the site; a run that only uses them does not need the design rules.

## SEO (owner, 13 Nov 2026)
- Google Search Console is verified with the meta tag in `app/layout.jsx` (`verification.google`); do not remove it. Sitemap is submitted there.
- After a deploy that adds or renames pages, run `sh scripts/indexnow.sh` to tell Bing. The key file is `public/<key>.txt`; do not delete it.
- Share images: `node scripts/og.cjs` (with `npx serve out -l 4173` running) rebuilds `public/og/*.jpg`. New case studies need it.

## Git
- Work on a separate branch and merge only after Release preflight passes. Verify production before the next release. See the shared release contract above.
- Commit messages are plain: no Co-Authored-By, Claude-Session or other trailers (owner, 13 Nov 2026).
- The default branch is `main`, not `master`. Push with `git push origin "$(git branch --show-current)"`.

## Scripts and data files (lessons of 28 Nov 2026)
- Run any new or changed script first on one small input under `timeout 60`. Only then run it at full size. A script that fetches many sites gets a per-request timeout and a cap on how many it fetches.
- Before parsing a log or data file, count its line shapes (fields per row, line prefixes) and print 3 samples of each. Do not assume one format.
- When moving or summarising rules, copy the words. Never add a rule that is not in the source, and check old against new line by line.
