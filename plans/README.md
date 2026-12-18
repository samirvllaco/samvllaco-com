# Animation plans (audit of 17 Dec 2026, at c0464bc0)

Measured on the live site with CDP tracing and a setProperty counter over a scripted 4 second scroll
(40 wheel steps, 1500x900). Numbers in the plans are from those runs, not estimates.

What the scroll actually costs today: **757 style recalcs, 82,046 elements recalculated, ~2.6 s of style
work in a 4 s scroll.** Of 2,113 inline style writes in that window, 2,040 are three custom properties:
`--bend` (981), `--hr-b` (584), `--hr-a` (475). None of the three is registered with `@property`, so
every write invalidates the whole subtree under the element it is written on.

What is NOT the problem, so nobody re-tests it: at rest the page runs **1** CSS animation, and 6 after a
scroll. 88 of 92 hover-transform rules are already gated by `(hover: hover)`. There are 208
reduced-motion blocks. `transition: all` appears zero times.

| # | Plan | Severity | Status |
| --- | --- | --- | --- |
| 001 | Register the three scroll-written custom properties | HIGH | DONE |
| 002 | Stop writing --bend on frames where it did not move | HIGH | DONE |
| 003 | The two remaining scroll costs are design decisions | HIGH | needs the owner's call |
| 004 | Cache the section rects instead of measuring every frame | MEDIUM | DONE |
| 005 | One motion token scale, and drop the unused bouncy curve | LOW | DONE |

001 and 002 are live. After them, measured on the built site: `--bend` writes fell from 987 to 34 in a
4 second scroll, and elements recalculated fell from 71,949 and 72,126 (live, before) to 62,083 and
62,005 (after), about 14%.

What is left is in 003, and it is not a defect list: the scrubbed title reveal is 55% of the remaining
style recalcs and the smooth-scroll library is 19%, and the owner asked for both. 004 is small (layout is
only 5 to 11 ms/s today). 005 is housekeeping: `--ease-wind` is defined and used zero times.

## 004 and 005, done 19 Dec 2026

004: `HomeChoreo` held each waiting title's document top and compared it against `scrollY`, instead of calling
`getBoundingClientRect` on every waiting section on every scroll frame. The tops are taken again on resize and
through a `ResizeObserver` on the page, so content that grows above a section still opens it on time. Measured on the
built site over the same 40-step scroll: **538 rect reads before, 362 after**, a third fewer forced layouts.

005: `--ease-wind` was already gone (17 Dec). What was left was two scales in two places: `--t-base` (250ms) and
`--t-slow` (450ms) were read by nothing and are deleted; `--t-instant`, `--t-fast` and `--ease-snap` moved up into the
one `:root` with the other eases. `--spring` stays, it has 48 uses. No rendered motion changed, and the kept tokens
were checked in the browser.

003 is still the owner's call and nothing in it was taken.
