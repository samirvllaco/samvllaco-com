_Google AI Studio built your app from one sentence. It also picked every color, font and spacing value for you, and it picks the same ones for everyone._

You described the app, Build mode wrote it, and the preview works. Then you opened three other apps from the App Gallery and yours looked like a cousin of all of them.

## Why it happens

Build mode writes a React frontend by default, according to [Google's Build mode docs](https://aistudio.google.com/docs/aistudio-build-mode). You gave it features, not design values, so it filled the gap with its usual ones. Asking it to "make it look more premium" does not fix that, because premium has no numbers in it. You get a new arrangement of the same defaults.

The fix is to give it numbers once and make every later prompt point back to them.

## Where your rules go in AI Studio

Lovable, Bolt and Cursor each have a settings field or rules file that rides along with every prompt. Google's Build mode docs describe no such field. The docs say you steer the app through the chat panel, can make live edits in the Code tab, and can point at part of the screen in Annotation mode. So the rules live in two places:

1. **In your first prompt.** Paste the block below before you describe the app, or as your next message if the app already exists.
2. **In a file in the project.** Ask Build mode to save the same block as `DESIGN.md` in the project root. From then on, start any prompt that changes the look with: "Follow DESIGN.md." If you connect GitHub in the Settings menu, the file also lives in your repository, where Cursor or Claude Code will find it later.

If you are moving a project over from Firebase Studio, check for a `.idx/airules.md` or `GEMINI.md` file. Firebase Studio's Gemini read those files, per [Firebase's docs](https://firebase.google.com/docs/studio/set-up-gemini). Copy any design rules from them into `DESIGN.md`.

## The block to paste

```
DESIGN RULES. Follow these in every change you make, and save them as DESIGN.md in the project root.
Spacing: only 4, 8, 16, 24, 32, 48, 64 pixels. No other values.
Type: one font family, Inter. Sizes 12, 14, 16, 20, 24, 32, 48 only. Body 16px with a 24px line height. Headings weight 600.
Color: one accent, #2563EB, used only for primary buttons, links, the active nav item and focus rings. Text #0A0A0A, secondary text #525252, borders #E5E5E5, page background #FAFAFA, cards #FFFFFF. No gradients.
Corners: 8px on buttons and inputs, 12px on cards. Nothing fully rounded except avatars.
Shadows: none on cards. One shadow only, 0 4px 12px rgba(0,0,0,0.08), for menus and dialogs.
Buttons: one primary button per screen. Secondary buttons are white with a #E5E5E5 border. Height 40px.
Icons: one icon set, 20px, 1.5px stroke. No emoji in the interface.
Layout: content max width 1200px. Left-align text. No centered paragraphs longer than one line.
States: every list and table has an empty state with one sentence and one action. Every button that waits shows a loading state.
Contrast: body text at least 4.5:1 against its background.
```

Change the accent to your brand color and the font to your brand font. Keep every other number as it is unless you have a reason.

## Then fix the 6 places it shows most

Use Annotation mode for each: select the part of the screen, then describe the change in the terms of the block.

1. **The hero.** Select it and write: "Left-align this, remove the gradient, one primary button only."
2. **Cards.** "Cards use 12px corners, no shadow, a 1px #E5E5E5 border, 24px padding."
3. **Buttons.** "Every secondary button is white with a #E5E5E5 border. Height 40px."
4. **Empty screens.** "Add an empty state: one sentence saying what goes here and one button to add the first item."
5. **Icons.** "Replace every emoji with an icon from one set, 20px, 1.5px stroke."
6. **Text.** "Check every text color against DESIGN.md. Secondary text is #525252, not lighter."

After each change, open the Code tab and search for any hex color that is not in the block. If you find one, ask Build mode to replace it.

## Before you share it

Open the app at 375 pixels wide. Look for text that touches the screen edge, buttons smaller than 44 pixels high, and tables that scroll the whole page sideways. Fix those in the chat, then share it or deploy it to Cloud Run as the docs describe.

If the app is past the prototype stage and paying users see it, a block of rules gets you most of the way, not all of it. The DESIGN.md template goes further, and the AI-built app design fix is the done-for-you version.
