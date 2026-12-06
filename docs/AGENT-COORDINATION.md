# Shared release and agent coordination

Owner direction, 2026-12-06: prioritize UI/UX and qualified-client conversion. Claude owns analytics, performance, SEO/technical benchmarking and Loom. ChatGPT owns visual consistency, interaction accessibility, messaging, proof, pricing presentation and contact journeys. Shared release safety belongs to both.

## Before editing
- Fetch current main and inspect open pull requests and recent commits. Work on separate branches (uiux/* and claude/*); never overwrite another agent's changes or force-push main.
- Use docs/CHANGELOG-CONVERSION.md for significant conversion changes. Read Claude's measured findings when available. A UX hypothesis is not measured uplift. Do not access admin data or credentials.
- Coordinate overlapping paths (especially app/globals.css, app/layout.jsx, lib/plans.js, components/ContactSwitch.jsx, CI): inspect the latest diff; if another agent has an open change on that path, coordinate or leave it alone. Keep the diff scoped. Preserve existing analytics calls, prices, claims and GSAP behavior.

## Release contract
- Prepare all dependent files together in a branch, including tests. Do not publish intermediate component/CSS pairs or untested commits to main.
- Run the Release preflight workflow on a pull request and require its build and source checks to pass. Review relevant browser evidence; fix failures, never relax the design-system baseline to make a build pass.
- Before merging, confirm the PR head and current main have not changed, update/retest if necessary, and merge without force. Do not stack another production merge while the last release is still awaiting production verification unless fixing its confirmed blocker.
- Cloudflare Pages remains the single deployment owner. Do not introduce a parallel deploy mechanism. Confirm the live deployment-revision matches the merged commit and that the public route smoke test succeeds. A GitHub commit or successful CI build alone is not proof of deployment.
- If the live revision is stale, check the production build logs, branch settings and revision before changing any code. If deployment fails, keep the last known good deployment serving; fix the actual cause and retest. Do not roll back another agent's work or change infrastructure credentials without owner approval.
- For enforcement, repository admins should require the Release preflight check on main and restrict direct pushes/bypasses for both agents. Until verified, treat this as an explicit working agreement, not an enforced branch rule.

## Current ownership
- ChatGPT: first impression, navigation clarity, project discovery, case-study proof, pricing and inquiry usability; verified UI regressions.
- Claude: analytics and measurement, performance/Lighthouse, Loom recordings, technical/SEO optimization.
- Both: source contracts, accessibility, build integrity, production revision verification. Avoid duplicated work.
