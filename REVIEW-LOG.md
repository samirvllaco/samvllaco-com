# Review log: ChatGPT review loop (19 Dec 2026)

Owner, 19 Dec 2026: "all night long for all this sites, ask chat gpt for ui ux cx flow review, and then fix them all
with claude, and after fix ask again for other reviews". Each round: ChatGPT (Samir's ChatGPT Pro, browsing the live
site) reviews the path from first visit to inquiry, Claude checks every point against DESIGN.md, CLAUDE.md and
`.claude/rules/`, fixes what fits, publishes, then asks for a fresh review.

Skipped points are listed with the reason, so a later round does not redo the same argument.

## Round 1 (03:45 UTC, live 04:12 UTC)

ChatGPT's verdict: 7.1/10. "Strong design, but it does a better job of showing how much you can do than helping a
founder decide what to buy." 52 points, 11 of them P1.

### Changed
- **Pricing math (P1 #1, #21, #24):** the monthly card said "Four sprint weeks cost $6,000 ... you get the fourth week
  for nothing", but a sprint week is about 23 hours and the month is 75, so four weeks are 92 hours. The card, the
  /pricing/ prose and llms.txt now compare hours at the $65 base rate (75 hours would be $4,875, the month is $4,500).
  "What none of these include: an hourly rate" contradicted the $65 base rate on the same page; it now says an hourly
  meter. The sprint card says "About 23 hours ... at my $65 base rate" (1,500 / 65 is 23.08). Prices unchanged.
- **Projects missing from the /pricing/ intro (P1 #2):** the lede named only the week and the month; it now names the
  fixed-price project from $3,500 too.
- **/faq/ was a 404 (P1 #10):** `/faq` and `/faq/` redirect to the home FAQ (`/#faq`). The 404 page keeps its two
  buttons and adds a line with Services, Pricing, Questions and answers and Discuss your project.
- **Work filters could lead to 0 projects (#44):** a device, look or category option that would show nothing with the
  current filters is disabled and dimmed. The empty state stays as the fallback.
- **Free audit form (#30):** the required fields come first (product address, then email); name is third.
- **About (#38):** "my working hours always overlap with yours" is now "overlap with yours". With Australia in the list,
  "always" was a promise the hours do not keep for every city.
- **Home free tools:** "Explore all five tools" sat over three cards; it is now "See all free tools". The /tools/ meta
  description now names the free UX audit (from the 19 Dec nightly audit).

### Skipped, and why
- **Hero H1 rewrite (#4), "Discuss your project" renamed per page (#5), the four "Discuss scope" labels (#14):** owner
  decisions (15 Dec hero keywords; "one name per action, everywhere", 9 Dec CX audit).
- **"Unlimited queued requests" (#22):** locked by a source contract in `scripts/ux-consistency.test.cjs`.
- **Sound on by default (#48), the brand intro (#49), "Most popular" badge (#20), animation load (#50):** owner choices;
  listed for Samir.
- **Booking calendar blank (#3):** ChatGPT's own browser did not paint the Cal.com frame; in Samir's Chrome the
  calendar and times show. The fallback links already sit under it ("Calendar not showing? Open it directly").
- **Reply and Loom turnaround (#11):** needs Samir's real numbers; not invented.
- **Cal.com event name "15 Min Meeting" (#25):** a setting in Samir's Cal.com account, not in this repo. For Samir.
- **Proof sources for 5.0 / 200+ reviews (#9, trust table):** needs Samir's source links.
- **Primary button contrast on the gradient's light stop (#39):** the button material is the owner's (15 Dec); queued
  for a later round with a measured fix.
- Not checked tonight with the repo's browser scripts (contrast, layout, tablet): this machine cannot download a
  browser. Checked instead with the build, the SEO check, ds-css, test:ux and the live pages in Chrome.

## Round 1, second batch, from the same review (live 04:51 UTC)

- Round 1 went live at 04:12 UTC; production verification passed and samvllaco.com/faq lands on the home FAQ.
- **/pricing/ title and intro overlapped (#42):** the UX browser check also flagged it ("text-overlap", 8px, on main
  before tonight). The intro used a class with no rules, so it sat at gap 0 under the 1.04 line-height title. It now
  uses the shared page-header `.lede`, the same as every other page head: 8px under the title, muted.
- **/book/ named the offer but not its terms (#8, #29):** "Interested in: Trial week" now continues "$1,500 for one
  week, 50% back if it is not a fit." The project and monthly offers carry their own line. All from lib/plans.js.
- **Work cards read as one long link (#45): tried and undone.** Naming each card "Title: See the case study" failed
  the repo's axe check (label-content-name-mismatch: every visible word of a link must be in its name). The cards keep
  their full names.
- **Skipped:** work filter order (#34): Law firms stays first, owner rule of 27 Nov 2026 ("law firms are my target").

## Round 2 (live 04:51 UTC)

ChatGPT Pro hit its usage limit after round 1 (until 07:16 UTC), so round 2 ran on its faster model in a new chat.
It read the live pages' content but could not render mobile layouts or test keyboard and forms; its P3 list is marked
"not confirmed". 25 points.

### Changed
- **Budget started at $5,000 (P1 #1, also open since the 17 Dec nightly audit):** the message form now starts at
  "$1,500 to $5,000". The trial week and sprints are $1,500 and projects start at $3,500. The Cal.com booking form has
  its own list in Samir's Cal.com account and still starts at $5,000.
- **Message box asked for what the fields below already ask (#17):** the placeholder is now "What are you building,
  and what would you like me to help with?"
- **Pricing hard to find (#8):** the Services menu link to /pricing/ said "Design membership"; it now says "Pricing
  and plans", since the page covers the hour, the week, the month and projects.
- **User testing wording (#12):** the UX audit FAQ said testing is part of the audit while the deliverables say "on
  request". The FAQ now says "Yes, on request" and that participants and scope are agreed first.

### Skipped, and why
- **Calendar loading and failure states (#4):** already built (CalFrame: skeleton, then after 8 s a note with "Open the
  calendar" and the email).
- **Free audit confirmation (#2):** the form already shows a success note; a delivery time needs Samir's number.
- **Mining case study, project status labels, proof sources (#6, #7, #13):** need facts only Samir has.
- **Pricing as a top-level nav item (#8):** the header already fails the floating-header width check at 1920 and 2560 on
  /services/ and /resources/; another item would make it worse. The Services menu link was renamed instead.
- **"Best for" lines on the solve cards (#9), Selected work moved below services (#10):** reordering and new
  positioning lines on owner-built sections; listed for Samir.
- **Trial refund procedure (#15):** needs Samir's process.

## Round 3 (live 05:08 UTC), my own pass while ChatGPT Pro is out of usage

Went through /services/ux-audit/ and /free-audit/ live in Chrome, with ChatGPT's round 1 list (#17, #52) as input.

### Changed
- **/services/ux-audit/ led with the law marketing site (round 1 #17):** the page sells audits to SaaS founders, and its
  hero showcase was a law firm landing page. The marketing dashboard case study (a SaaS product) now leads; the law
  site stays in the page's work list, third.
- **Pricing missing from the short footer (round 1 #52):** the short footer's page row (Work, Services, About me,
  Resources) now has Pricing after Services. The long footer's site map already had it.

### Checked, nothing to change
- /free-audit/ live: the product address field now comes first and takes the focus; email beside it.
- /faq redirects to the home FAQ on the live site.

## Round 4 (live 05:23 UTC)

ChatGPT (faster model again; Pro is out of usage until 07:16 UTC) reviewed pages the first rounds skipped: home section
by section, /about/, /work/revenue-attribution/, /work/freelance-marketplace/, /services/saas-product-design/,
/resources/ and /writing/. 30 points; it marked rendering, keyboard and forms as unverified.

### Changed
- **The home design-to-code demo looks like a real sign-in (#2):** the demo form is now announced as "Demo sign in
  card, nothing you type is sent", and its two fields tell 1Password and LastPass not to offer saved logins. It already
  never sent anything (the submit is handled on the page).
- **The scope picture reads as a promised four-week plan (#6):** the illustration's title is now "Example scope ·
  3 phases" on the service pages that show it.

### Skipped, and why
- **Results without project attribution (#1), "Everything below is work that shipped" (#4), marketplace payment states
  (#8), revenue attribution captions (#14):** need Samir's facts; not written from guesses.
- **"Tue 4:00 PM is free" looks like live availability (round 2 #11):** it is live: the booking picture shows Samir's
  real free times from Cal.com in the visitor's time zone (`HowMocks.jsx`, HxPlay).
- **Home process copy (#3), intro rewrite (#9), Ask AI label (#10), toolbox by purpose (#11), About galleries (#13),
  Resources audience switch (#18), Writing section names (#19), newsletter pitch (#20):** owner-built sections and copy
  with dated owner decisions; listed for Samir rather than rewritten overnight.
- **Resources "64 free" vs "All 68" (#17):** the lede already says "plus my own resources at the top"; left as is.

## Round 5 (my own pass, 05:30 UTC)

ChatGPT's file upload is off until its usage resets, so no screenshots could go to it; these come from the 19 Dec
nightly audit and from reading the built HTML.

### Changed
- **"101010 Years of experience" (nightly audit):** the count-up wrote the number three times as text (a width copy, the
  moving copy and the screen reader copy), so Google, AI answers and copied text read "101010". The two visual copies
  are now drawn by CSS from `data-t`; the only real text is the screen reader copy. The built home page now reads
  "10 Years of experience". Same for every CountUp on the site.
- **"Four products30 seconds" (nightly audit):** the showreel tags now carry a hidden ", " between them, so the text
  reads "Four products, 30 seconds". The dot between them on screen is unchanged.

### Checked, nothing to change
- **Touch targets under 44px (round 1 #40):** the controls ChatGPT measured already get a 44px hit area on touch
  screens (state chips, work filter buttons, reel pause, review link), per the 7 Dec adapt pass. Its numbers were the
  drawn sizes on desktop.
- **Case study "Like this work?" with no button (nightly audit):** owner rule of 30 Nov ("no Start a project here, the
  case CTA block below already has it"); the page has "Discuss a similar project" under the hero and in the side card.

## Round 6 (my own pass, 05:50 UTC): /services/ and /about/ in Chrome

### Changed
- **/services/ head:** the links line under the two buttons sat flush against them; it now has 16px above it. Its
  "Explore design membership" link stays as it is: a source contract in `scripts/ux-consistency.test.cjs` holds that
  wording.

### Checked, nothing to change
- /about/: the story, the design pass card and the time zone card read well; "Glad you found me." has no button under
  it, but the page closes with "Tell me what you're building" and the header button is always on screen (owner,
  18 Dec). ChatGPT's "add an action row" (round 4 #12) is left for Samir.
- /services/: the two category cards ("5 services", "3 services") already jump to their lists (round 1 #15 asked for
  this).

## Round 7 (06:00 UTC)

ChatGPT (faster model) reviewed the lead magnet and self-serve pages no round had covered: /tools/, /slop-score/, the
design cost calculator, /fix-ai-slop-ui/, /products/, /resources/ and /writing/ai-slop-ui-fixes/. 25 points; it could
not run a scan, a checkout or the calculator, and marked those as unverified.

### Changed
- **The AI slop UI article described the Slop Score as "12 yes or no questions" (#2):** the tool scans a live site from
  its address. The line now says that. A fact was corrected, so the article's `modified` date is 19 Dec 2026.
- **Ebook preview counts disagreed (#16):** "Pages 1 and 2 of 6" (the flip book's preview pages) sat near "4 of 59 pages
  shown" (the book's pages). The flip book now says "Preview pages 1 and 2 of 6".

### Skipped, and why
- **"36% shorter page" with 9,500px and 5,300px captions (#7):** those numbers give 44%, and the two screenshots give
  48%, so at least one of the three is off. It is a client result; which number is right is for Samir.
- **$5 report not disclosed before the scan (#1):** step 2 of the scan already shows "What you get", free and the $5
  report, per the owner's Slop Score rules of 2 Dec.
- **"Nothing gets rebuilt", "$99 review covers your whole product", review comparison table (#3, #8, #9):** offer
  wording Samir set; listed for him.
- **Calculator carries its numbers into /book/, tool CTAs per tool, planned-product email capture (#5, #6, #11, #18):**
  new features rather than fixes; listed for Samir.

## Round 8 (06:15 UTC), from the repo's own UX browser check

Every pull request tonight ran the repo's "UX quality" check, which also fails on main. Three of its findings were
real and not about the Cal.com frame:

### Changed
- **Compact header cut "Services" while scrolling (floating-header-overlap at 1440, 1920, 2560):** on /services/ and
  /resources/ the 484px floating pill was too narrow for a current page label with a menu chevron, so the label read
  "Servic" and the button stuck out 5px. Those two pages now get 520px; Work, Insights and About keep 484.
- **"Expected one membership card" on /pricing/:** the check looked for exactly one `.membership-card`, but since
  17 Dec the sprint card shares that style. The check now looks at the monthly card (`:not(.membership-sprint)`), so it
  measures what it was written for. Nothing about the page changed.

### Left as is
- **/book/ axe findings (color-contrast, button-name, label-content-name-mismatch):** all inside the Cal.com iframe,
  which the site does not control.
- After round 8 the UX quality check's only findings are the two inside the Cal.com frame on /book/; the header and
  pricing findings that had failed on main are gone.

## Round 9 (own review, 19 Dec 2026, about 06:40 UTC)

Chrome on the Mac stopped answering at about 06:32 UTC, so ChatGPT could not be asked. I reviewed the live site on phone width in a cloud browser instead.

- Fixed: on /free-audit/ the top bar ("Is your UX losing sign-ups? Free UX audit") linked to the page you were already on. It now hides there, the same way it hides on the review thank-you page.
- Fixed: on /services/ the problem cards ended with "Explore all services", a link to the page you were already on. It stays on the home page and is gone from /services/.
- Not changed: the /book/ gap of about 118px between the intro and the tabs on phones. I could not measure it without scripts in this browser, so it waits for a measured check.

## Round 10 (own review, 19 Dec 2026, about 07:10 UTC)

Chrome on the Mac was still not answering, so this round is my own review again.

- Fixed: each row of the "Buy more time, pay less an hour" ladder on /pricing/ links to /book/ with its plan (hourly, sprint week, part time, most of the week, dedicated), but /book/ only knew trial, project and monthly, so it dropped the plan the visitor picked. It now shows "Interested in" with that plan's price and hours from lib/plans.js, opens the message tab, passes the plan into the calendar notes, and the three monthly rows get the monthly budget choices.
- Fixed: "Discuss your project" on the UX audit, SaaS product design and design systems pages now starts the booking notes with that service, the way the "What do you need to solve?" cards already did. The calendar stays the first thing people see; no link changed address.

## Round 11 (own review, 19 Dec 2026, about 07:25 UTC)

Chrome on the Mac was still not answering.

- Fixed: the /tools/ closing button said "Request a free UX review" while the same offer is called "Free UX audit" everywhere else on the site. It now reads "Get a free UX audit".
- Not changed: the /book/ gap of about 118px between the intro and the tabs on phones (seen again in a screenshot). The spacing comes from several stacked rules and needs a measured check in a real browser before I touch it.
