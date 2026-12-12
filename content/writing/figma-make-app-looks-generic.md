_You described the app, Figma Make built it, and it looks like every other Make app. That is not your prompt. It is the empty rules file._

## Why every Figma Make app looks the same

Every Figma Make file comes with a file called Guidelines.md, in a folder called guidelines. Figma's own help page says it is the set of guidelines Make always looks at first.

It starts empty. So the first thing Make reads about your design is nothing, and it fills the gap with the safest choices it knows. Safe means common. Common means the same soft gradient, the same three feature cards and the same pale grey text as the last app you saw.

The fix is not a better prompt for each screen. It is writing your defaults into Guidelines.md once, so every prompt starts from them.

## 1. Pick one accent color and give Make the value

Paste this into guidelines/Guidelines.md:

```
## Color
- One accent: #2563EB. Use it only for the primary button, links, the active nav item and focus rings.
- Text #0A0A0A. Secondary text #525252. Borders #E5E5E5. Page #FAFAFA. Cards #FFFFFF.
- No gradients. No second accent color.
- Status colors only for status: success #15803D, warning #B45309, error #B91C1C.
```

Swap #2563EB for your brand color, then run it through the contrast checker. A light accent on white fails more often than people expect.

## 2. Set the type

```
## Type
- One family: Inter. Weights 400 and 600 only.
- Sizes: 12, 14, 16, 20, 24, 32, 48. Nothing in between.
- Body text 16px, line height 1.5. Headings weight 600, line height 1.2.
```

Five sizes that look almost alike is the quickest tell. Fewer sizes with clear jumps reads as designed.

## 3. Put spacing on one scale

```
## Spacing
- Only 4, 8, 16, 24, 32, 48, 64.
- Items that belong together sit 8 apart. Separate groups sit 24 or more apart.
- Page padding 16 on mobile, 32 on desktop.
```

If you see 13px in one place and 18px in another, nobody picked the numbers. This rule picks them.

## 4. Decide corners, borders and shadows

```
## Shape
- Radius 8 on buttons and inputs, 12 on cards. No other radius.
- Cards get a 1px #E5E5E5 border and no shadow.
- One icon set, 1.5px stroke.
```

## 5. Design the screens Make skipped

A first draft covers the day where the data exists and nothing fails. Your new users start on the empty screen.

```
## States
- Every list ships with empty, loading and error states.
- Empty states say what the list is for and give one button to fill it.
- Errors say what went wrong and how to fix it. Never "Something went wrong".
- Buttons have hover, pressed, focus, disabled and loading states.
```

## 6. Rewrite the words

```
## Copy
- Buttons say what they do: "Create invoice", not "Submit".
- One filled button per screen. Everything else is outline or text.
- The hero headline names the outcome and who it is for. Under it goes a real screenshot.
```

## Split the rules once they grow

Figma's help page recommends several short guideline files over one long one. Keep Guidelines.md as the overview and point it at the rest:

```
# Guidelines
Read color.md, type.md and spacing.md before any UI change.
Read states.md before building a list, form or table.
```

Then add those files to the guidelines folder with right click, Create file.

## Six rules in, and then

These six cover what people notice in the first five seconds. They are six of the 25 fixes I wrote up, and the full set of 27 copy-paste prompts is in the book. To see where your app stands first, the AI slop UI score is free, and the DESIGN.md generator writes a rules file from five answers.

Rather hand it over? I fix the design of AI-built apps.

## Questions people ask

### Why does my Figma Make app look like every other Make app?

Because its Guidelines.md starts empty. Make has no design decisions to follow, so it uses the most common ones. Write your color, type, spacing and states into that file and the look changes on every prompt after.

### Where is Guidelines.md in Figma Make?

In the guidelines folder of every Make file. Make adds it, empty, when you create something.

### Can I use more than one guidelines file?

Yes. Figma recommends several short files over a few large ones. Use Guidelines.md as an overview that tells Make which file to read when.

### Do these rules work in Lovable, v0 or Cursor?

The rules do. Where you save them differs, so there is a guide for Lovable, v0 and Cursor.
