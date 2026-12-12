_You described your app to Base44, it built it in minutes, and it looks like every other Base44 app. That is not your idea. It is the defaults._

Base44 is fast at building working apps. It is not built to make design decisions for you, so it makes safe ones: neutral colors, one standard font, the same card layout everywhere. Safe looks generic.

## Why every Base44 app looks the same

Base44 gives you three ways to change the design, and its own docs name them: the Theme panel for colors and fonts, Select mode for one element, and AI chat for anything bigger. Most people only ever use the chat, one screen at a time, so the app never gets a system. Each screen is restyled on its own and drifts from the next.

The fix is to decide your defaults once, put them where Base44 applies them everywhere, and then let the chat build on top.

## 1. Set your colors in the Theme panel, not the chat

Open the Theme icon at the top of the editor and go to Colors. Base44 uses color roles: background, foreground, primary, secondary, card and popover. Set each one with a hex value, click Apply to preview, then Save & Apply.

Use one accent. A good starting set:

- Primary: #2563EB
- Background: #FAFAFA
- Card: #FFFFFF
- Foreground: #0A0A0A
- Secondary: #F4F4F5

Then tell the chat to respect it:

```
Use the theme colors for everything. Primary #2563EB is only for the main button on each screen, links, the active nav item and focus rings. No gradients anywhere. No second accent color. Replace any hard-coded color in the app with the matching theme color and list the pages you changed.
```

Check your text against your background with the [contrast checker](/tools/contrast-checker/). Base44's docs say the same thing: keep foreground and background high contrast.

## 2. Pick one font, and only one

In the Theme panel, open Fonts. You can search All fonts, use Brand Fonts or upload your own (TTF, OTF, WOFF or WOFF2, up to 5 MB). Pick one family for the whole app.

```
Use one font family for the whole app: Inter. Use only these text sizes: 12, 14, 16, 20, 24, 32, 48. Body text is 16px with a 24px line height. Headings use weight 600, never bolder. Secondary text is 14px in a muted foreground color. Remove every other size and list what you replaced.
```

If the Fonts tab is missing in an older app, Base44's docs say to ask the chat to "Add theme font variables" first.

## 3. Put spacing on one scale

Generic apps space things by feel, so every card has slightly different padding.

```
Use only these spacing values across the whole app: 4, 8, 16, 24, 32, 48 and 64 px. Cards have 24px padding. Sections are 48px apart. Form fields are 16px apart. Do not change any layout, only the spacing values, and list every page you changed.
```

## 4. Decide your corners and shadows

```
Set one corner style for the whole app. Buttons and inputs: 8px radius. Cards and dialogs: 12px radius. Nothing else gets another radius. Remove shadows from cards and use a 1px border in a light neutral instead. Keep one shadow, on dialogs and dropdown menus only: 0 8px 24px rgba(0,0,0,0.12).
```

For a single stubborn element, use Select mode instead of the chat: click Select, click the element, then Design. The toolbar has Corners and Spacing in pixels, plus a field for Tailwind classes.

## 5. Build the screens Base44 skipped

Base44 builds the happy path. Empty lists, loading and errors usually look like an afterthought or do not exist.

```
Go through every page and add the states it is missing. EMPTY: one line saying what will appear here, one line saying why it matters, and one button labelled with a verb and an object. Never "No data". LOADING: a skeleton in the shape of the loaded layout, with fixed heights so nothing jumps. ERROR: say what happened, then how to fix it, for example "Couldn't save. Check your connection and try again." Add a 404 page with one sentence and one button home. Use the theme colors and the spacing scale.
```

## 6. Rewrite the copy

"Welcome to your dashboard." "Get started." "Unlock the power of." Generated copy is as easy to spot as a generated layout.

```
Rewrite every heading, button and label in the app. Headings say what the page is for in 8 words or fewer. Every button is a verb and an object: "Add client", not "Get started" or "Submit". Remove these words everywhere: seamless, powerful, unlock, elevate, effortless, welcome. No exclamation marks. Change only text, not layout or logic. List each string, old next to new.
```

## Save your rules so you stop repeating them

Six prompts fix one app. A saved guideline keeps the next prompt from undoing them.

Base44's AI Controls let you set design guidelines that apply to every prompt, and freeze files or pages you do not want the AI to touch. Paste this in as your design guideline:

```
DESIGN RULES. Follow these in everything you build.
Color: use the theme colors. One accent, primary, for main buttons, links, active nav and focus rings only. No gradients.
Type: one font family. Sizes 12, 14, 16, 20, 24, 32, 48 only. Headings weight 600.
Spacing: 4, 8, 16, 24, 32, 48, 64 only.
Corners: 8px on buttons and inputs, 12px on cards and dialogs.
Shadows: none on cards, a 1px border instead.
States: every page has empty, loading and error states.
Copy: buttons are a verb and an object. No filler words. No exclamation marks.
Before you change anything, say which of these rules the request touches.
```

Once your pages look right, freeze them, so a prompt about one screen cannot restyle the rest.

Two more habits from Base44's own design docs that help: name the scope of each request (whole app, one page or one element), and for bigger changes ask for a plan in Discuss mode before it builds. Design prompts use normal message credits, so one planned change is cheaper than five corrections.

## Six prompts in, and then

These six cover what people notice in the first five seconds. They are six of [the 25 fixes](/writing/ai-slop-ui-fixes/) I wrote up, and [the full set of 27 copy-paste prompts](/fix-ai-slop-ui/) is in the book. To see where your app stands first, the [AI slop UI score](/slop-score/) is free.

To check the result, run your live Base44 app through the free [AI slop checker](/ai-slop-checker/). It scores how generated it looks from 0 to 100 and names the top three fixes. To write your rules in a minute, answer five questions in the free [DESIGN.md generator](/tools/design-md-generator/).

And if you would rather hand it over, [I fix the design of AI-built apps](/services/ai-app-design-fix/).

## Questions people ask

### Why does my Base44 app look like every other Base44 app?

Because most apps are styled one chat prompt at a time and never get a system. Set your colors and font in the Theme panel, put spacing and corners on one scale, and save the rules as a design guideline in AI Controls.

### How do I change colors and fonts in Base44?

Open the Theme icon at the top of the editor. Colors sets the background, foreground, primary, secondary, card and popover roles. Fonts sets the font, including uploaded fonts. Click Save & Apply to apply it everywhere.

### How do I give Base44 design rules it follows every time?

Use AI Controls to set design guidelines that apply to every prompt. Paste your color, type, spacing, corner and copy rules there once.

### Can I edit one button without prompting?

Yes. Click Select, click the element, then Design. You can change its colors, text, font, spacing, corners, opacity and Tailwind classes directly.

### Can Base44 match a design I already have?

Partly. You can attach a screenshot or palette image in the chat, and copy CSS from Figma's Dev mode into Edit Element on a selected element. For a full design system, set the theme and guidelines first so new screens follow it.

### Do these prompts work in Lovable or v0?

The rules do. Where you save them differs, so there is a separate guide for [Lovable](/writing/lovable-app-looks-generic/) and for [v0](/writing/v0-app-looks-generic/).
