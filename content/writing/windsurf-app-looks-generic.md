_You asked Cascade for an app, it built one, and it looks like every other AI-built app. That is not your prompt. It is the missing rules._

Windsurf is now Devin Desktop, and its docs moved to docs.devin.ai. The agent you have been prompting, Cascade, is still there. What it builds still looks the same as before: a centered card, gray on gray, one purple gradient, rounded corners on everything.

## Why every Windsurf app looks the same

Cascade writes very good code. When you give it no design decisions, it makes the safest ones, and the safest ones are the same for everybody. Same neutral grays, same default font, same 8px of padding wherever it fits, same shadow on every card.

So the fix is not a better prompt per screen. It is making six decisions once, giving Cascade the exact values, and saving them in a rules file so it reads them on every request.

## 1. Pick one accent color and name it

```
Set the color system for this app. One accent color: #2563EB. Use it only for the primary button, links, the active nav item and focus rings. Everything else uses this neutral scale: #0A0A0A text, #525252 secondary text, #E5E5E5 borders, #FAFAFA page background, #FFFFFF cards. No gradients. No second accent. Define these as CSS variables in one file, replace every hard-coded color in the app with a variable, and list the files you changed.
```

Swap #2563EB for your brand color, then check your text with the contrast checker.

## 2. Change the type

```
Replace the fonts in this app. Use Inter for all UI text. Use exactly these sizes and no others: 12, 14, 16, 20, 24, 32, 48. Body text is 16px with a 24px line height. Headings use weight 600, never 700 or higher. Secondary text is 14px in the secondary text color. List every size you replaced.
```

## 3. Put spacing on one scale

```
Use only these spacing values for padding, margins and gaps: 4, 8, 16, 24, 32, 48, 64. Replace every other value with the nearest one on the scale. Cards get 24px padding. Sections are 64px apart on desktop and 48px on mobile. List the files you changed.
```

## 4. Decide your corners and shadows

```
Set corner radius to 8px on buttons and inputs and 12px on cards and dialogs. Nothing is fully rounded except avatars and status dots. Remove every box shadow from cards and use a 1px border in #E5E5E5 instead. Keep one shadow only, on dialogs and dropdown menus.
```

## 5. Build the screens Cascade skipped

AI-built apps ship the happy path. Real users see the other states first.

```
For every screen that loads data, add three states: an empty state with one sentence on what goes here and one button to add the first item, a loading state with skeleton rows the same height as real rows, and an error state that says what failed and offers Try again. Show me each state by adding a ?state=empty|loading|error switch in development only.
```

## 6. Rewrite the copy

```
Rewrite every button and heading in this app. Buttons are a verb and an object, like "Create invoice", never "Submit" or "Get started". Headings say what is on the screen. Remove filler words, exclamation marks and the words seamless, powerful and effortless. List every string you changed with before and after.
```

## Point at the element, not the file

Devin Desktop has Previews: ask the agent to preview your site and the app opens in the editor or your browser. Click Send element at the bottom right, pick the element on the page, and it goes into your prompt as an @ mention. That is the fastest way to say "this card" without hunting for the component. Use it for every fix above that touches one part of the screen.

## Save your rules so you stop repeating them

Six prompts fix one project. A rules file keeps the next request from undoing them.

From the docs, on 6 Dec 2026:

1. In your project, create the folder .windsurf/rules.
2. Add a file, for example .windsurf/rules/design.md, and paste the block below.
3. For rules you want in every project, use global_rules.md instead.

Each rules file is limited to 12,000 characters, so keep design rules in their own file. Cascade also writes Memories on its own, but those are its notes, not your rules. Decisions you want kept every time belong in a rules file.

```
DESIGN RULES. Follow these in everything you build.
Color: one accent, #2563EB, for primary buttons, links, active nav and focus rings only. Neutrals for everything else. No gradients.
Type: Inter only. Sizes 12, 14, 16, 20, 24, 32, 48 only. Headings weight 600.
Spacing: 4, 8, 16, 24, 32, 48, 64 only.
Corners: 8px on buttons and inputs, 12px on cards and dialogs.
Shadows: none on cards, a 1px border in their place. One shadow on dialogs and menus.
States: every screen that loads data has empty, loading and error states.
Copy: buttons are a verb and an object. No filler words. No exclamation marks.
Before you write code, list which of these rules the request touches.
```

Want a check you can run on demand? Save the same rules as a workflow in .devin/workflows/design-check.md (the older .windsurf/workflows folder still works) and type /design-check after a big change. Workflows only run when you call them.

To write the rules in a minute, answer five questions in the free DESIGN.md generator, and paste its output into your rules file.

## Six prompts in, and then

These six cover what people notice in the first five seconds. They are six of the 25 fixes I wrote up, and the full set of 27 copy-paste prompts is in the book.

Run your live app through the free AI slop checker. It scores how generated it looks from 0 to 100 and names the top three fixes. If you use Cursor too, the same rules work there: see Cursor rules for UI design.

Rather hand it over? I fix the design of AI-built apps.

## Questions people ask

### Why does my Windsurf app look like every other AI app?

Because Cascade fills every design decision you did not make with a safe default, and the defaults are the same for everyone. Set your own color, type, spacing and corners and the app stops looking generated.

### Where do Windsurf rules go?

In the .windsurf/rules folder of your project, one Markdown file per topic. Rules for every project go in global_rules.md. Each file can hold up to 12,000 characters.

### Is Windsurf now Devin Desktop?

The Windsurf docs now redirect to docs.devin.ai, where the editor is called Devin Desktop and Cascade is listed as its legacy agent. The .windsurf rules folder still works.

### What is the difference between Memories and Rules?

Memories are notes Cascade writes for itself and recalls when it thinks they are relevant. Rules are the ones you write. Put design decisions in Rules so they apply every time.
