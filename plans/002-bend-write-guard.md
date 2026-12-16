# 002 — Stop writing --bend on frames where it did not move

Severity: HIGH · Category: Performance

## The problem

`components/SectionColors.jsx` eases a `--bend` depth onto every white band so its foot curves and
straightens with the scroll. `setBend` re-targets a GSAP `quickTo` on every scroll frame and its
`onUpdate` writes the property on every tick:

```js
if (g && !o.to) o.to = g.quickTo(o, "v", { duration: 0.6, ease: "power3.out", onUpdate: () => b.style.setProperty("--bend", `${o.v.toFixed(1)}px`) });
if (o.to) o.to(px);
```

The value it is re-targeted to is `Math.round(depth * (1 - k))`, where `k` is clamped 0 to 1. Outside the
0.6vh window where a band's foot crosses the screen, `k` is pinned at 0 or 1, so `px` is the **same
integer** frame after frame. The tween is restarted toward a value it already holds, and the property is
written anyway. Counted live: **981 writes in a 4 second scroll**, the largest single writer on the page.

## The fix

Two guards in `setBend`, in `components/SectionColors.jsx`:

1. Skip re-targeting when the target has not changed:

```js
if (o.target === px) return;
o.target = px;
```

Set `o.target = px` in the initialiser too, where `o` is first created.

2. Skip the write when the rounded string has not changed, which covers the tail of the ease where
`power3.out` produces the same tenth of a pixel many frames running:

```js
onUpdate: () => { const s = `${o.v.toFixed(1)}px`; if (s === o.last) return; o.last = s; b.style.setProperty("--bend", s); }
```

## Scope

`setBend` only. Do not change the bend geometry, the easing, the duration, or when `askGsap` fires. The
curve must look exactly the same; this plan removes writes, not motion.

## Verification

1. Scroll past a white band slowly: the foot must still curve and straighten exactly as before, with no
   stepping or snapping. This is a feel check, do it on a recording frame by frame.
2. Count the writes again with a `setProperty` counter over the same 4 second scroll. `--bend` should
   fall from ~981 to roughly the number of frames where a band foot is actually inside its window.
3. `npm run build`, `node scripts/layout.cjs /`, `npm run -s test:ux`.
