# Review log: ChatGPT review loop (19 Dec 2026)

Owner, 19 Dec 2026: "all night long for all this sites, ask chat gpt for ui ux cx flow review, and then fix them all
with claude, and after fix ask again for other reviews". Each round: ChatGPT (Samir's ChatGPT Pro, browsing the live
site) reviews the path from first visit to inquiry, Claude checks every point against DESIGN.md, CLAUDE.md and
`.claude/rules/`, fixes what fits, publishes, then asks for a fresh review.

Skipped points are listed with the reason, so a later round does not redo the same argument.

## Round 1 (03:45 to 05:00 UTC)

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

## Round 1, second batch (05:00 UTC), from the same review

- Round 1 went live at 04:58 UTC; production verification passed and samvllaco.com/faq lands on the home FAQ.
- **/pricing/ title and intro overlapped (#42):** the UX browser check also flagged it ("text-overlap", 8px, on main
  before tonight). The intro used a class with no rules, so it sat at gap 0 under the 1.04 line-height title. It now
  uses the shared page-header `.lede`, the same as every other page head: 8px under the title, muted.
- **/book/ named the offer but not its terms (#8, #29):** "Interested in: Trial week" now continues "$1,500 for one
  week, 50% back if it is not a fit." The project and monthly offers carry their own line. All from lib/plans.js.
- **Work cards read as one long link (#45):** each card link is named "Title: See the case study" with the one-line
  summary as its description; the featured card the same with its headline.
- **Skipped:** work filter order (#34): Law firms stays first, owner rule of 27 Nov 2026 ("law firms are my target").
