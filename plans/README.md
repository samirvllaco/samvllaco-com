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
| 003 | Remove the smooth-scroll library | HIGH | proposed |
| 004 | Cache the section rects instead of measuring every frame | MEDIUM | proposed |
| 005 | One motion token scale | LOW | proposed |

Order: 001 and 002 together (same surface, measured together), then 003 on its own because it changes how
the page feels, then 004, then 005.
