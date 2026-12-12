_You described your app to Rork, it built a real iPhone app in minutes, and it looks like every other Rork app on TestFlight. That is not your idea. It is the choices nobody made._

Rork turns a plain-English description into a working mobile app. New iPhone projects are native Swift and SwiftUI, Android projects are Kotlin with Jetpack Compose, and web projects are React. You can test in the browser or a simulator, install on your phone, and publish to the App Store from the same chat. The app works. It also looks like nobody chose it.

## Why Rork apps look the same

Rork designs from your words. "A habit tracker for nurses" leaves the color, the type, the spacing and the copy open, and every open choice gets the same safe answer for everyone.

Rork knows this. Its Design mode asks a short batch of style questions before it draws, then shows three or four screens with one look across all of them, and writes no code until you press Build. Its prompting guide says to describe the feel, the target user and the mood, not only the features.

So the fix is not a better prompt for each screen. It is answering those questions with exact values once, and keeping them in the DESIGN.md that Rork reads on every later change.

## 1. Pick one accent color and name it

Generated apps put the brand color on everything: tab bar, cards, headers, icons. One accent, used in four places, is what makes a screen look decided.

```
Set the color system for this app. One accent color: #2563EB. Use it only for the primary button, links, the selected tab icon and toggles. Everything else is neutral: #0A0A0A for text, #6B6B6B for secondary text, #E5E5E5 for separators, #F7F7F7 for the screen background, #FFFFFF for cards. No gradients. No second accent color. Support dark mode with the same roles. Apply this to every screen.
```

Swap #2563EB for your brand color, then check text on it with the contrast checker. A light accent on white fails more often than people expect.

## 2. Use the platform's type, at fixed sizes

Rork builds native SwiftUI on iPhone, so the system font is a strength, not a default to escape. The generic look comes from random sizes and weights, not from SF Pro.

```
Use the iOS system font with Dynamic Type text styles only: Large Title for the first screen title, Title 2 for section headers, Headline for card titles, Body for content, Subheadline for secondary text, Caption for metadata. No custom point sizes. Headings use semibold, never bold or heavy. Button labels use sentence case.
```

If you have a brand font, name it and keep the same text styles. One family, a fixed set of sizes, no exceptions.

## 3. Put spacing on one scale

Generated layouts drift: 12 points in one card, 18 in the next. The eye reads it as cheap before it reads a word.

```
Put every padding and gap on this scale: 4, 8, 16, 24, 32, 48. Nothing between them. 16 points of screen margin on iPhone. 16 inside cards, 8 between list rows, 24 between sections, 32 above the first section. Keep the same values on every screen.
```

## 4. Decide corners, cards and icons once

Three corner sizes on one screen is the most common tell of a generated app. Mixed icon styles are the second.

```
Corners: 12 points on cards and buttons, 20 on sheets, full round only on avatars and status pills. Cards have no shadow; separate them with the #F7F7F7 background. Use SF Symbols only, regular weight, one size per context: 17 points in lists, 22 in the tab bar. No emoji as icons. No illustrations unless I ask.
```

## 5. Write real copy before you build more screens

Every new screen inherits the words on the first one. Placeholder copy on screen one becomes placeholder copy on screen twenty.

```
Rewrite every piece of text in the app for a real product. App name: Shiftly. Users: hospital nurses tracking habits across night shifts. Use their words, not marketing words. Buttons say what happens: "Log habit", "Start shift", not "Get started" or "Continue". Empty states say what to do next in one sentence. No made-up statistics, no "Welcome back, User". Keep each title under 6 words.
```

Change the app name and the users. Real copy also shows which screens you actually need.

## 6. Point at one element, not the whole app

Rork lets you select an element in the preview and describe the change, and it keeps a version history you can restore. Use that for fixes. Asking the whole app to "look more premium" redraws everything and undoes the rules above.

```
Check this screen against the rules before changing anything: one accent color, system text styles only, the 4 to 48 spacing scale, 12 and 20 point corners, SF Symbols only. List every place it breaks a rule. Then fix only those places. Do not change the layout or add new elements.
```

## Keep the rules in .rork/DESIGN.md

You do not have to repeat six prompts. When you pick a design in Design mode and press Build, Rork saves the look to .rork/DESIGN.md: the direction, colors, type and screen decisions. It reads that file on later changes, so new screens keep the same look. Open it under More, then Code, in the .rork folder.

So make sure the file holds your rules, not the defaults. After the first design, paste this into the chat:

```
Update .rork/DESIGN.md so it states these rules exactly, then follow it on every change:

Color: one accent #2563EB, only on the primary button, links, the selected tab icon and toggles. Text #0A0A0A, secondary #6B6B6B, separators #E5E5E5, background #F7F7F7, cards #FFFFFF. Same roles in dark mode. No gradients.
Type: iOS system font, Dynamic Type styles only: Large Title, Title 2, Headline, Body, Subheadline, Caption. Headings semibold.
Spacing: 4, 8, 16, 24, 32, 48. Screen margin 16.
Shape: 12 point corners on cards and buttons, 20 on sheets. No card shadows. SF Symbols only.
Copy: real words for hospital nurses on night shifts. Buttons name the action.
```

To write your own rules in a minute, answer five questions in the free DESIGN.md generator. The DESIGN.md template explains each section.

## Start from a reference, not from nothing

Rork's Design mode can look up an app you name on the web, and you can attach screenshots. Rork's FAQ also says you can paste Figma frames into the chat as images, or drag in a bulk export of all your screens. That is a reference, not an import: Rork redraws from the picture. A designed screen with real spacing and real copy is still the fastest way to a Rork app that does not look generated.

To check the result once it runs, put the web version or screenshots through the free AI slop checker. It scores how generated it looks from 0 to 100 and names the top three fixes.

Rather hand it over? A mobile app design pass starts from your Rork project or your TestFlight build.

## Questions people ask

### Why does my Rork app look generic?

Because Rork fills every choice you did not make with the same safe default. Set one accent color, the system text styles, one spacing scale and one set of corners, and keep them in .rork/DESIGN.md.

### Does Rork build native apps?

Yes. New iPhone projects are Swift with SwiftUI, Android projects are Kotlin with Jetpack Compose, and web projects use React with Vite. Rork used to build Expo React Native apps, and those older projects still work.

### What is DESIGN.md in Rork?

A file Rork writes at .rork/DESIGN.md when you press Build on a design you picked in Design mode. It holds the direction, colors, type and screen decisions, and Rork reads it on later changes.

### Can I import a Figma design into Rork?

Not as layers. You paste Figma frames into the chat as images, or drag in exported screens, and Rork uses them as a reference.

### How much does Rork cost?

Rork's FAQ lists a free plan and paid plans from $20 to $1,800 a month. The free plan gives 5 design credits a day and covers Design mode only. Building and publishing need Rork Max, which starts at $20 a month for 100 credits, and the App Store also needs an Apple Developer account at $99 a year. Prices and credits vary by region.
