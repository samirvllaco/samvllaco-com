_You described your app to Stitch, it drew five clean screens, and they look like every other Stitch design you have seen. That is not your prompt. It is the missing rules._

Google Stitch is the AI design canvas from Google Labs. It turns a prompt, a sketch or a screenshot into UI, and it is free to use. Since the March 2026 relaunch it has an infinite canvas, a design agent, voice input and prototypes that click through. The output is tidy. It also looks like nobody chose it.

## Why Stitch designs look the same

Stitch designs from your words. If your words are "a fitness app for runners", every choice you did not make gets made for you, and it gets made the same way for everyone. The color roles in Google's own example DESIGN.md read like a Material theme: surface, surface-container, on-primary, outline. Without your rules, that is the look you get.

Google says so in the relaunch post. Instead of starting with a wireframe, start with "the business objective you're hoping to achieve, what you want your users to feel, or even examples of what's currently inspiring you."

So the fix is not a cleverer prompt per screen. It is deciding your defaults once, saving them as a DESIGN.md, and making every Stitch project use it.

## 1. Pick one accent color and name it

Generated palettes spread color everywhere. One accent, used in four places, is what makes a screen look decided.

```
Set the color system for this project. One accent color: #2563EB. Use it only for the primary button, links, the active tab and focus rings. Everything else uses neutrals: #0A0A0A for text, #525252 for secondary text, #E5E5E5 for borders, #FAFAFA for the page background, #FFFFFF for cards. No gradients. No second accent color. Apply this to every screen on the canvas.
```

Swap #2563EB for your brand color. Then check your text contrast with the contrast checker, because a light accent on white fails more often than people expect.

## 2. Change the type

Type is the fastest way to stop looking like a template. Stitch takes font changes in plain language, so give it exact numbers.

```
Use Geist for all text on every screen. Use exactly these sizes and no others: 12, 14, 16, 20, 24, 32, 48. Body text is 16px with a 24px line height. Headings use weight 600, never 700 or higher. Secondary text is 14px in #525252. Labels on buttons are 14px, weight 500, sentence case.
```

If you already have a brand font, name that one. The point is one family, seven sizes and no exceptions.

## 3. Put spacing on one scale

Generated layouts drift. 12px in one card, 18px in the next. Your eye reads it as cheap before it reads a word.

```
Put every margin, padding and gap on this scale: 4, 8, 16, 24, 32, 48, 64. No value between them. 16px inside cards, 24px between cards, 32px between sections on mobile screens and 64px on desktop screens. Keep the same values on every screen in this project.
```

## 4. Decide corners and shadows once

Three corner sizes on one screen is the most common tell of a generated design.

```
Corners: 8px on buttons and inputs, 12px on cards, 16px on modals and sheets, full round only on avatars and status pills. Shadows: none on cards, which use a 1px #E5E5E5 border instead. One shadow only, 0 8px 24px rgba(0,0,0,0.08), for menus, popovers and modals. Apply this to every screen.
```

## 5. Write real copy before you generate more screens

Stitch can generate up to five screens at once and suggest the next screen from a click. That speed multiplies whatever copy is on the first screen. Placeholder copy on screen one becomes placeholder copy on screen twenty.

```
Rewrite every piece of text on these screens for a real product. Product name: Stride. Users: runners training for their first marathon. Use their words, not marketing words. Buttons say what happens: "Log run", "Start plan", not "Get started" or "Learn more". No lorem ipsum, no "Welcome back, User", no made-up statistics. Keep each headline under 8 words.
```

Change the product name and the users. Real copy also shows you which screens you actually need.

## 6. Use voice for critique, not for decoration

Stitch lets you talk to the canvas, and the agent can critique a design. Ask it for the critique first and the restyle second. Asked for "three different color palettes", it will give you three, and none of them will be your brand.

```
Critique this screen against these rules before changing anything: one accent color, one font, the 4 to 64 spacing scale, 8, 12 and 16px corners. List every place the screen breaks a rule. Then fix only those places. Do not change the layout or add new elements.
```

## Save the rules as a DESIGN.md

Six prompts are a lot to repeat in every project. Stitch saves design rules in a markdown file called DESIGN.md. Google calls it an agent-friendly file to "export or import your design rules to or from other design and coding tools", and you can apply it to a different Stitch project or extract a design system from any URL.

Google's open DESIGN.md format keeps tokens such as the name and colors in YAML frontmatter, and Google's design-md skill for Stitch writes the body in six sections: visual theme and atmosphere, color palette and roles, typography rules, component stylings, layout principles, and notes for Stitch generation. Here is a short one with the rules above:

```
---
name: Stride
colors:
  primary: '#2563EB'
  on-primary: '#FFFFFF'
  surface: '#FAFAFA'
  surface-container: '#FFFFFF'
  on-surface: '#0A0A0A'
  on-surface-variant: '#525252'
  outline-variant: '#E5E5E5'
---

# Design System: Stride

## 1. Visual Theme & Atmosphere
Calm, plain and fast to scan. Lots of white space, one accent color, no decoration that does not carry information.

## 2. Color Palette & Roles
Accent #2563EB only on the primary button, links, the active tab and focus rings. Text #0A0A0A, secondary text #525252, borders #E5E5E5, page #FAFAFA, cards #FFFFFF. No gradients, no second accent.

## 3. Typography Rules
Geist only. Sizes 12, 14, 16, 20, 24, 32, 48. Body 16px on 24px. Headings weight 600, never bolder. Button labels 14px, weight 500, sentence case.

## 4. Component Stylings
Buttons and inputs 8px corners. Cards 12px corners, 1px #E5E5E5 border, no shadow. Modals and sheets 16px corners with the one shadow 0 8px 24px rgba(0,0,0,0.08).

## 5. Layout Principles
Spacing scale 4, 8, 16, 24, 32, 48, 64 and nothing between. 16px inside cards, 24px between cards, 32px between sections on mobile, 64px on desktop.

## 6. Design System Notes for Stitch Generation
Write real copy for runners training for a first marathon. Buttons name the action. No lorem ipsum, no made-up numbers.
```

To write yours in a minute, answer five questions in the free DESIGN.md generator. The DESIGN.md template explains each section.

## Then take it into code

Stitch exports HTML and CSS, supports Tailwind, and sends designs to Google AI Studio and Antigravity. The first version could paste designs into Figma. There is also a Stitch MCP server, so Claude Code, Cursor, Codex and other agents can pull your screens and your design system straight into the build. It needs a Stitch API key, made under Settings and API Keys on stitch.withgoogle.com.

The DESIGN.md is what keeps the code honest. Put the same file in the repo, and the coding agent follows the rules Stitch followed. If you build with Claude Code, here is how to make Claude Code follow your design rules.

To check the result once it is live, run the app through the free AI slop checker. It scores how generated it looks from 0 to 100 and names the top three fixes.

Rather hand it over? A UI design fix for AI-built apps starts from your Stitch screens or your live app.

## Questions people ask

### Why do my Google Stitch designs look generic?

Because Stitch fills every choice you did not make with the same safe default for everyone. Set one accent color, one font, one spacing scale and one set of corners, and save them as a DESIGN.md.

### Is Google Stitch free?

Yes. Stitch is available for free through Google Labs at stitch.withgoogle.com.

### What is DESIGN.md in Stitch?

A markdown file that holds your design rules: colors, type, components and layout. Stitch can import it, export it and apply it to another project, and coding agents can read the same file.

### Can Stitch export to Figma or code?

Stitch exports HTML and CSS with Tailwind support, and sends designs to Google AI Studio and Antigravity. The original 2025 version also pasted designs into Figma.

### Can I use Stitch with Claude Code or Cursor?

Yes, through the Stitch MCP server at stitch.googleapis.com/mcp with a Stitch API key. Google publishes setup steps for Claude Code, Cursor, Codex and Antigravity.
