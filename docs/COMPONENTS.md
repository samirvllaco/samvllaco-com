# Components and tokens: when and how to use each (owner, 29 Nov 2026)

The design system is enforced, not only described:
- `npm run build` runs `scripts/ds-css.cjs` first. The build fails if `app/globals.css` gains a raw colour or a corner off the radius scale (counts in `scripts/ds-baseline.json` may only go down).
- `npm run lint:ds` (with `npx serve out -l 4173` running) also runs `scripts/ds-lint.cjs` in the browser: one primary button per section, no one-off buttons, radii on the scale, spacing on the 4px grid. Every finding says why the rule exists.

## Tokens: two layers
1. **Primitives** (`--gray-950`, `--blue-500`, `--green-450`...): raw values with no meaning. Only token definitions use them.
2. **Semantic roles**: what components use.

| Role | Use for | Never for |
| --- | --- | --- |
| `--content-primary` | headings, body text, labels that matter | disabled or helper text |
| `--content-secondary` | supporting text next to a heading | headings |
| `--content-tertiary` | captions, meta, eyebrows (4.5:1 on every surface) | headings, buttons |
| `--surface-page` | the page | cards |
| `--surface-card` | cards and panels | the page |
| `--surface-raised` | a box inside a card, hover fills | the page |
| `--surface-sunken` | wells, inputs on cards | cards |
| `--border-subtle` | card edges and dividers | focus rings |
| `--border-default` | inputs, stronger edges | dividers |
| `--action-primary` / `--action-primary-ink` | the one primary button | links, icons |
| `--accent-highlight` | focus, selection, the lit state, progress | body text |
| `--status-live` | the live and available dot only | decoration |

White bands swap the roles behind the scenes, so a component never needs a light variant of its own.

## Buttons
| Component | When | Limits |
| --- | --- | --- |
| `hero2-btn hero2-btn-primary` | the single next step of a section (Start a project, Check my site) | one per section; text plus arrow icon; side by side buttons share one width |
| `hero2-btn hero2-btn-light` | the second choice (See my work) | never alone as the main call |
| `head-cta` | the header call only | one, in the header |
| `sd-btn` | arrows that step a carousel or deck | 44 x 44, icon only, with an aria-label |
| chip (`button` with `aria-pressed`, `role="tab"` or `role="radio"`) | filters, options, tabs | never a call to action |
| `fp-copy` | copy a prompt or code block | dark secondary; copied state fills blue |
Hover: shared wipe timing (`--interaction-duration`, `--interaction-ease`), with a 3px icon nudge. Cards use `--interaction-rim` for the thin spectral chrome edge; top navigation keeps its rolling text and spectral accent. Never obscure text. Keyboard focus is independently visible; reduced motion disables nonessential animation. Press: scale .97 for 100ms. Standard action keys use 4px corners.

## Cards and layout
- `--gap-title` (32, 24 on phones): a section intro to its content, measured from the last line's baseline. `--gap-content` (40, 32): between content groups and from content to its button row. Exceptions: DESIGN.md › Section title to content.
- Cards: `--r-card` 8, padding 24 (32 for big panels), 20px between cards, edges `--border-subtle`.
- Boxes inside cards and media: `--r-inner` 6. Chips, buttons, small parts: `--r-sm` 4. Bento: `--r-bento` 10.
- Spacing only 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96, 128.
- Section intro: eyebrow, title, lede 12px apart; 40px to the content (32 on phones).

## Motion
- Ease-out (`--ease-out`) for entering and leaving; under 300ms for UI; never from scale(0).
- Anything opened by a trigger (menus, popovers, the AI panel, sheets) grows from its trigger, not its centre.
- Reduced motion keeps fades, drops movement.

## Strict verification
Run `npm run lint:ds:strict` with the exported site served at port 4173 and Playwright/Chromium installed. It checks page-load success, computed weights, prose sizing, all four padding sides and applicable row/column gaps at six viewport sizes; any reported issue fails strict mode. `npm run lint:ds` remains the legacy report during remediation. Use `npm run test:ux` for source-level contract checks. See DESIGN.md for the authoritative rules.

### Browser QA evidence
Run `npm run audit:ux` with the built site served on localhost:4173, Playwright, Chromium and `@axe-core/playwright` installed. It saves full-page desktop/tablet/mobile screenshots and a JSON report in `artifacts/ux/` for representative routes. It checks accessibility, viewport overflow, keyboard focus and page errors. Use `UX_STRICT=1` to exit nonzero on findings. Screenshots are evidence, not approval; inspect them before accepting a new visual baseline.
