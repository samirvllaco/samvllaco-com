# UX writing: 100 rules for every word on samvllaco.com

Owner, 4 Dec 2026: "do full UX audit, use 100 UX writing principles and fix everything: buttons, titles, paragraphs".
Every button, title, paragraph, label and error on the site follows these. `node scripts/ux-copy.cjs` (after a build)
checks the ones a script can check (marked ✓); the rest are checked by reading. Sam's voice rules from CLAUDE.md
still apply: I, me and my, never we, our or us; no em dashes; plain words, no sales framing.

## Voice and tone
1. Write as Sam, one person: I, me, my. ✓ (no "we", "our", "us" in Sam's voice; client quotes keep their own words)
2. Talk to one reader: you, your.
3. Sound like a senior designer on a call: calm, direct, a little warm.
4. Confident, never loud: no exclamation marks. ✓
5. No hype words: revolutionary, game-changing, world-class, cutting-edge, next-level, best-in-class. ✓
6. No filler adverbs: simply, just, really, very, actually, basically, truly. ✓ (in titles and buttons)
7. No corporate verbs: leverage, utilize, empower, elevate, unlock, synergy, streamline, robust, seamless. ✓
8. Say what you mean once; no hedging stacks ("might possibly", "could potentially"). ✓
9. Never blame the reader ("you forgot", "you failed"); describe what happened and the fix.
10. Humour only where nothing is at stake (empty states, a 404), never in errors, prices or terms.

## Clarity
11. One idea per sentence.
12. Sentences under 25 words; paragraphs under 60. ✓ (25 is a flag, 35 is a failure)
13. Common words over clever ones: "use" not "utilize", "help" not "facilitate", "start" not "commence". ✓
14. Active voice: say who does what ("I design the flow", not "the flow is designed").
15. Lead with the point, then the detail.
16. Concrete over abstract: "a signup flow that takes 3 steps", not "an optimized onboarding experience".
17. Name the thing the way buyers name it: "UX audit", "dashboard", "landing page", "design system".
18. One term per thing across the site (a "case study" is never also a "project page" or "showcase").
19. Explain jargon on first use or don't use it.
20. Numbers as digits: 3 steps, 48h, $5,000, 10+ years. ✓ (no "three steps" in UI labels)
21. Write out the unit or symbol a buyer expects: $1,500, 30-min, 1 to 2 weeks.
22. No double negatives.
23. Put conditions before the instruction ("If it isn't a fit, you get 50% back").
24. Avoid "etc." and "and more": list what is there. ✓
25. No vague quantifiers when the number is known ("many clients" → "573 clients").

## Concision
26. Cut every word that doesn't change the meaning.
27. No throat-clearing openers: "In today's world", "When it comes to", "It's important to note". ✓
28. No "Welcome to" headings. ✓
29. Delete redundant pairs: "each and every", "first and foremost", "end result", "free gift". ✓
30. Don't repeat the heading in the first line under it.
31. One fact shows once per page (DESIGN.md).
32. Labels are nouns or short phrases, not sentences.
33. Microcopy fits one line at 390px where it can.
34. Never explain the interface ("click the button below to"). ✓ ("click here", "below", "above" in links)
35. Prefer a list once there are 3+ parallel items.

## Buttons and links
36. A button says what happens: verb + object ("Start a project", "Get the free audit"). ✓ (no "Submit", "Click here", "Learn more", "Read more", "Go", "OK" alone)
37. Two to four words; never wrap at 390px.
38. Sentence case. ✓
39. The same action has the same words everywhere ("Start a project", "See my work", "Book a call").
40. The primary button names the outcome, the secondary names the alternative.
41. One primary button per section (ds-lint).
42. Links describe their destination; never "here" or "this". ✓
43. External links say where they go when it isn't obvious; new tabs are announced to screen readers.
44. Destructive or paid actions name the cost ("Unlock for $5", "Pay $49").
45. After an action, a neutral close: "Close", "Back to home", never "Done".
46. Free things say free on the button or right next to it.
47. Arrows only on buttons that move you forward (DESIGN.md).
48. Never two buttons that read the same with different targets.
49. Button text matches the page it opens (the H1 there echoes it).
50. Loading states keep the label width: "Sending" keeps the button's size.

## Titles and headings
51. A title says what the reader gets, not what the section is ("Questions founders ask first", not "FAQ"). 
52. Sentence case for every heading. ✓
53. No full stop at the end of a heading. ✓
54. H1 under 60 characters; H2 under 50 where possible. ✓ (flag)
55. One H1 per page. ✓
56. Headings scan as a story when read alone.
57. Put the keyword buyers search near the front of the H1 and the page title.
58. No clever titles that hide the topic.
59. Numbered list articles say the number in the title ("25 fixes", "15 examples").
60. A heading never ends in a colon or a question it doesn't answer right below.

## Paragraphs and body
61. The first sentence answers "why should I care?".
62. Short paragraphs: 1 to 3 sentences on marketing pages.
63. Front-load the words that carry the meaning in each line.
64. Bold only the one phrase a skimmer needs, at most once per paragraph.
65. Use the reader's words for their pain (from calls and objections), not design words.
66. Show proof right after a claim: a number, a client review or a case study.
67. Every claim is true and Sam confirmed it (CLAUDE.md, rules files). No invented numbers, reviews or clients.
68. Regulated words carry their limits: "designed under HIPAA", never "HIPAA certified"; no legal advice.
69. Prices come only from lib/plans.js.
70. No walls of text: break after 60 words. ✓
71. Parallel lists: every item starts the same way (all verbs or all nouns).
72. No orphan words on titles: balance the lines (text-wrap: balance).
73. Avoid "simple", "easy", "obvious": what is easy for me may not be for the reader. ✓
74. Time and effort are concrete: "30 minutes", "in 48h", "1 to 2 weeks".
75. End sections on the next step, not a summary.

## Forms, errors and states
76. Labels above fields, short and specific ("Work email").
77. Placeholders show an example, never the label ("you@company.com").
78. Mark the optional fields, not the required ones.
79. Errors say what went wrong and how to fix it, in one line.
80. Errors appear next to the field, in words, not only in colour.
81. Never "Invalid input": say "Add a full URL, like https://yoursite.com".
82. Success messages say what happens next ("I reply within a day").
83. Empty states say what will be here and how to fill it.
84. Loading text names the step ("Checking spacing…").
85. Confirm before anything that can't be undone or costs money.
86. Never ask for data you don't use.
87. Privacy promise right at the field that collects it ("No spam. Leave anytime.").
88. Keep form copy the same tone as the page.

## Accessibility and inclusion
89. Accessible names contain the visible text (speed.md).
90. Alt text says what the image shows and why it's there; decorative images get alt="".
91. Never rely on colour alone to carry meaning.
92. Plain language a non-native reader understands (most buyers read English as a second language).
93. No idioms that don't translate ("ballpark", "hit the ground running").
94. Gender-neutral: they, people, users.
95. Write link and button text that makes sense out of context (screen reader lists).

## Trust and SEO
96. Put what buyers search in the words they search: UI/UX designer, UX audit, SaaS, fintech, HIPAA, payments, Y Combinator.
97. Meta descriptions: 120 to 160 characters, one clear promise and the next step. ✓
98. Page titles: under 60 characters, keyword first, "| Sam Vllaco" last. ✓
99. Every page states who it is for in its first screen.
100. When in doubt, cut it.
