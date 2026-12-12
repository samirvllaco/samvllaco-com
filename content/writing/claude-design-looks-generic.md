_You asked Claude Design for a dashboard, it drew one in a minute, and it looks like every other AI mockup. That is not your prompt. It is the missing design system._

Claude Design is fast. It is also polite: when you give it nothing to follow, it picks safe colors, safe type and safe spacing. Safe is what generic looks like.

## Why Claude Design screens look the same

Claude Design is built to follow a design system. Anthropic's own setup guide lists "attach or import the design system" as the first step, before you describe a single screen, and the tutorial marks it "recommended".

Skip that step and Claude has to invent your brand on every artboard. It does a reasonable job, which is the problem. Reasonable is shared by everyone who skipped the same step.

So the fix is not a cleverer prompt per screen. It is deciding your defaults once, saving them as a design system, and then asking for the screens AI tools usually skip.

## 1. Pick one accent color and name it

Give Claude one accent and exact values for everything else.

```
Set the color system for this design. One accent color: #2563EB. Use it only for primary buttons, links, the selected nav item and focus rings. Neutrals: #0A0A0A for text, #525252 for secondary text, #E5E5E5 for borders, #FAFAFA for the page background, #FFFFFF for cards. No gradients. No second accent. Apply this to every artboard and list any element you changed.
```

Swap #2563EB for your brand color, then check text contrast with the contrast checker. Light accents on white fail more often than people expect.

## 2. Change the type

```
Use Inter for all text. Use only these sizes: 12, 14, 16, 20, 24, 32, 48. Body text 16px with a 24px line height. Headings weight 600, never bolder. Secondary text 14px in #525252. Replace every other size on every artboard.
```

If you have a brand font, name it instead. One family, seven sizes, no exceptions.

## 3. Put spacing on one scale

```
Audit every margin, padding and gap on every artboard. Replace each with the nearest value from this scale: 4, 8, 16, 24, 32, 48, 64. Use 16px inside cards, 24px between cards and 48px between page sections. Nothing in between.
```

Uneven spacing is the first thing people read as cheap, before they read a word.

## 4. Decide corners and shadows

```
Corners: 8px on buttons and inputs, 12px on cards and dialogs, 999px only on avatars and status pills. No shadows on cards; use a 1px #E5E5E5 border instead. One shadow is allowed, on menus and dialogs only: 0 8px 24px rgba(0,0,0,0.12).
```

Three different radii and a soft shadow on everything is the most common tell of a generated screen.

## 5. Ask for the screens it skipped

Anthropic's own tutorial says it: ask for the empty, error and loading states first. A mockup with only the happy path looks finished and is not.

```
For every artboard, add three more artboards next to it: the empty state with one sentence that says what goes here and one primary button, the loading state with skeletons in the shape of the real content, and the error state that says what went wrong and how to fix it. Name each artboard "Screen name / Empty", "/ Loading" and "/ Error".
```

Clear artboard names also matter later. The same tutorial tells you to name artboards and components clearly before you hand them to Claude Code.

## 6. Rewrite the copy

```
Rewrite every label, heading and button on every artboard. Buttons say what happens: "Save invoice", not "Submit". No "Welcome back!", no "Unlock", no "Seamless". Sentence case everywhere. Every number has a unit. Keep each heading under eight words.
```

Generated copy is where a screen stops looking designed and starts sounding like a template.

## Save the rules as a design system

Six prompts work for one design. To stop repeating them, save them as a design system so every new design starts on brand.

In Claude, a design system can come from a GitHub repo, your design files or plain uploads. Anthropic says Claude then builds with your real components, checks its own output against the system and corrects it before you see it. If you work in Claude Code, `/design-sync` pulls your design system in from the codebase, and `/design` creates and edits design projects from the terminal.

If you have no design system yet, start with a one-page file. Paste this into a DESIGN.md and upload it as your design system source:

```
DESIGN RULES
Color: one accent #2563EB on primary buttons, links, selected nav and focus rings only. Text #0A0A0A, secondary #525252, borders #E5E5E5, background #FAFAFA, cards #FFFFFF. No gradients.
Type: Inter. Sizes 12, 14, 16, 20, 24, 32, 48. Body 16/24. Headings 600.
Spacing: 4, 8, 16, 24, 32, 48, 64 only.
Corners: 8px controls, 12px cards and dialogs, 999px avatars and pills.
Shadows: none on cards, 1px border instead. Menus and dialogs only: 0 8px 24px rgba(0,0,0,0.12).
States: every screen has empty, loading and error versions.
Copy: buttons name the action. Sentence case. No hype words.
```

Teams get one more control: an admin can approve a single standard design system and lock edits, so nobody drifts back to the defaults. You can also set an organization default that applies to new designs, and each person can set their own.

To write that file in a minute, answer five questions in the free DESIGN.md generator. For a longer version with the reasons behind each rule, see the DESIGN.md template.

## Moving from claude.ai/design before 14 December

Claude Design now lives inside Claude as an artifact type, and the standalone claude.ai/design site closes on 14 December 2026. In each old project, choose "Move to Claude", or download it as a ZIP. Chats and comments do not come with it, and a move cannot be undone. A design system made on the old site has to be migrated before it shows up in the + > Design system menu, so move that first.

## Then hand it to code

When the design is right, Export has "Handoff to Claude Code", with "Send to local coding agent" and "Send to Claude Code Web", plus export to Lovable, v0, Replit and others. The rules travel with the design only if they are in the design system, so set that up before you hand off. For the coding side, here is how to keep Claude Code UI design on track, and the anti AI slop UI skill that enforces the same rules in code.

## Six prompts in, and then

These six cover what people notice in the first five seconds. They are six of the 25 fixes, and the full set of 27 copy-paste prompts is in the book. To see where a live app stands, the free AI slop checker scores it from 0 to 100 and names the top three fixes.

Rather hand it over? I fix the design of AI-built apps.

## Questions people ask

### Why does Claude Design output look generic?

Because without a design system it has to choose colors, type and spacing for you, and it chooses safe ones. Attach a design system first, which is the first step in Anthropic's own setup guide.

### How do I make Claude Design follow my brand?

Set up a design system from a GitHub repo, design files or uploads. Claude builds with those components and checks its output against them. In Claude Code, `/design-sync` pulls it in from your codebase.

### Is Claude Design free?

Anthropic's help center lists it on Free, Pro, Max, Ultra, Team and Enterprise plans. It uses the same usage limits as the rest of Claude, not a separate allowance.

### What happens to my claude.ai/design projects?

The standalone site closes on 14 December 2026. Use "Move to Claude" in each project or download it as a ZIP before then. Chats and comments are not moved.

### Can I export Claude Design to code?

Yes. Export includes "Handoff to Claude Code", standalone HTML, a ZIP, PDF and PowerPoint, and connectors to tools such as Lovable, v0 and Replit.
