# 003 — The two remaining scroll costs are design decisions, not bugs

Severity: HIGH (cost) · Category: Purpose & frequency · Status: needs the owner's call

After 001 and 002 shipped, the same scripted 4 second scroll was traced with each remaining piece of
scroll motion switched off at runtime. Two controls, two runs each, local build:

| state | style recalcs | elements recalculated | style time |
| --- | --- | --- | --- |
| as it ships now | 741 / 735 | 62,083 / 62,005 | 2,400 / 2,629 ms |
| title reveal off | 327 / 333 | 62,741 / 60,271 | 2,066 / 2,205 ms |
| smooth scroll off | 597 / 595 | 65,943 / 59,868 | 2,428 / 2,598 ms |

- **The scrubbed title reveal costs about 55% of every style recalc during a scroll.** Killing its
  ScrollTriggers more than halves the recalc count. It does not halve the style *time*, because 001 made
  each of those recalcs cheap, but it is still the largest single source of scroll work on the page.
- **The smooth-scroll library costs about 19% of them**, and on the owner's own Mac, measured on 14 Dec,
  it alone took a 4 second scroll from 73 frames to 119.

Neither is a defect. Both were asked for:

- `components/HeadReveal.jsx` implements "animate titles like this, orbix.studio, on scroll hide and show"
  (owner, 1 Dec 2026).
- `components/SmoothScroll.jsx` implements "super subtle, almost unnoticeable" inertia (owner, 27 Nov
  2026), lerp 0.2, mouse and trackpad only.

Against that sit two later statements from the same owner, in December: the site "feels laggy on scroll",
said twice.

## The two things that can be decided

**A. Smooth scroll.** Scrolling is the single most frequent thing anyone does on this site, and the
audit's own frequency rule is that the most frequent interaction gets no animation at all. Removing it is
`components/LazyExtras.jsx` line 27 plus three call sites that currently reach for `window.__smooth`
(`FaqFit.jsx:25`, `HowIWorkMotion.jsx:134` and `:152`) and would need `window.scrollTo({ top, behavior:
"smooth" })` instead. `CaseAside.jsx:108` already falls back on its own. One commit, trivially reversible.

**B. The title reveal.** Options, cheapest first: leave it (it is his signature and it is now much cheaper
per recalc); drop it to the first h2 on a page only; or keep the letters but write one property instead of
two, by deriving the chrome drain from the fade in CSS, which halves the tween count.

Do not take either of these without the owner choosing. They change how the site feels, and he reverted
an unrequested batch of scroll changes on 14 Dec.
