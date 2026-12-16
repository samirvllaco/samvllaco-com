# 001 — Register the three custom properties the scroll writes

Severity: HIGH · Category: Performance · Commit at audit: c0464bc0

## The problem

During a 4 second scroll of the home page, these three custom properties are written 2,040 times:

| Property | Writes | Written by | Written on |
| --- | --- | --- | --- |
| `--bend` | 981 | `components/SectionColors.jsx` `setBend`, a GSAP `quickTo` onUpdate | each `.band-light` |
| `--hr-b` | 584 | `components/HeadReveal.jsx`, one tween per letter | each `.hr-c` (228 of them) |
| `--hr-a` | 475 | same | same |

None is registered with `@property`. An unregistered custom property is inherited and untyped, so the
engine cannot know who depends on it: each write invalidates style for the element **and its whole
subtree**. `.band-light` holds a full page band, which is why the trace shows ~97 elements recalculated
per recalc.

Traced, live, 4 s scroll: 757 `UpdateLayoutTree` events, 82,046 elements, 2,619 ms of style work.

## The fix

Add to `app/globals.css`, next to the other `@property` blocks:

```css
@property --bend { syntax: "<length>"; inherits: false; initial-value: 0px; }
@property --hr-a { syntax: "<number>"; inherits: false; initial-value: 1; }
@property --hr-b { syntax: "<number>"; inherits: false; initial-value: 0; }
```

`inherits: false` is the point: it limits the invalidation to the element written.

Because of that, the pseudo-elements that read these values no longer inherit them, so pull them through
explicitly. This is required, not optional, and without it the effects break:

```css
.band-light::before { --bend: inherit; }
.hr-c::before, .hr-c::after { --hr-a: inherit; --hr-b: inherit; }
```

Consumers that must keep working: `.band-light` clip-path (globals.css:5877), `.band-light::before`
bottom and border-radius (6238, 6240), `.hr-c` color-mix (8904), `.hr-c` pseudo background-position
(8926) and opacity (8931).

## Measured result

Injected on the live site and traced twice against two control runs:

| run | elements recalculated |
| --- | --- |
| as-is | 82,046 |
| fixed | 64,908 |
| as-is | 77,692 |
| fixed | 65,276 |

About 17% fewer elements recalculated, reproducible. Total style *time* in the container is too noisy to
read (2,619 / 2,653 / 3,229 / 2,558 ms), so do not claim a time saving from a container measurement.

## Scope

Only the `@property` blocks and the two `inherit` lines. Do not touch SectionColors.jsx or
HeadReveal.jsx in this plan: that is 002.

## Verification

1. `npm run build`, then `node scripts/ds-css.cjs` and `node scripts/layout.cjs /`.
2. Scroll past a white band: the curved foot under it must still bend and straighten.
3. Scroll a section title into view: letters must still come in left to right with the chrome sweep
   draining into the letter colour. If a title appears flat white with no sweep, the `inherit` line is
   missing or misspelled.
4. Re-run the trace and confirm elements recalculated drops by roughly a sixth.
