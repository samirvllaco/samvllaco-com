// Design resource directory (owner, 30 Nov 2026: "resources can be like this so that we earn from SEO instead of adding only my
// resources", after uxpeak.com/pages/resources). Curated outside tools, grouped in categories; each category also has its own
// page at /resources/<id>/. Descriptions are written fresh, logos are each site's own icon in public/resources/logos/.
export const DIR_CATS = [
 {
  "id": "figma-plugins",
  "name": "Figma plugins",
  "title": "8 best Figma plugins for UI designers",
  "desc": "The Figma plugins I keep installed: icons, photos, contrast checks, flows, tokens and real content.",
  "one": "Figma plugin"
 },
 {
  "id": "design-tools",
  "name": "Design tools",
  "title": "8 best UI/UX design tools",
  "desc": "The tools product designers use to design, prototype, animate and test interfaces.",
  "one": "design tool"
 },
 {
  "id": "ui-resources",
  "name": "UI resources",
  "title": "8 best UI resources and kits",
  "desc": "Component libraries, UI kits and pattern references for building interfaces faster.",
  "one": "UI resource"
 },
 {
  "id": "free-illustrations",
  "name": "Free illustrations",
  "title": "8 best free illustration libraries",
  "desc": "Free illustration libraries for websites, apps and decks, most of them open source.",
  "one": "illustration library"
 },
 {
  "id": "design-systems",
  "name": "Design systems",
  "title": "8 best design systems to learn from",
  "desc": "Public design systems with real guidance, components and tokens worth studying.",
  "one": "design system"
 },
 {
  "id": "design-inspiration",
  "name": "Design inspiration",
  "title": "8 best design inspiration sites",
  "desc": "Where to find good UI, landing pages and real app flows when you're stuck.",
  "one": "inspiration site"
 },
 {
  "id": "free-icons",
  "name": "Free icons",
  "title": "8 best free icon libraries",
  "desc": "Free, open source icon sets for interfaces, with Figma files and code packages.",
  "one": "icon library"
 },
 {
  "id": "fonts-and-color",
  "name": "Fonts and color",
  "title": "8 best free font and color tools",
  "desc": "Free fonts, type scales and colour palette tools for interface design.",
  "one": "font or color tool"
 }
];

export const DIR = [
 {
  "name": "Iconify",
  "text": "Search 200,000+ open source icons and drop them straight into Figma.",
  "url": "https://www.figma.com/community/plugin/735098390272716381",
  "logo": "/resources/logos/iconify.design.webp",
  "cat": "figma-plugins"
 },
 {
  "name": "Unsplash for Figma",
  "text": "Free high-resolution photos placed into any frame in one click.",
  "url": "https://www.figma.com/community/plugin/738454987945972471",
  "logo": "/resources/logos/unsplash.com.webp",
  "cat": "figma-plugins"
 },
 {
  "name": "Stark",
  "text": "Contrast, colour blindness and focus order checks without leaving Figma.",
  "url": "https://www.getstark.co/figma/",
  "logo": "/resources/logos/getstark.co.webp",
  "cat": "figma-plugins"
 },
 {
  "name": "Content Reel",
  "text": "Real names, avatars and text strings to fill mockups with believable content.",
  "url": "https://www.figma.com/community/plugin/731627216655469013",
  "logo": "/resources/logos/contentreel.design.webp",
  "cat": "figma-plugins"
 },
 {
  "name": "Autoflow",
  "text": "Draws user flow arrows between frames so prototypes explain themselves.",
  "url": "https://autoflow.tools/",
  "logo": "/resources/logos/autoflow.tools.webp",
  "cat": "figma-plugins"
 },
 {
  "name": "Tokens Studio",
  "text": "Manage design tokens in Figma and sync them with code through Git.",
  "url": "https://tokens.studio/",
  "logo": "/resources/logos/tokens.studio.webp",
  "cat": "figma-plugins"
 },
 {
  "name": "Lottiefiles for Figma",
  "text": "Turn Figma frames into Lottie animations and preview them in place.",
  "url": "https://lottiefiles.com/plugins/figma",
  "logo": "/resources/logos/lottiefiles.com.webp",
  "cat": "figma-plugins"
 },
 {
  "name": "html.to.design",
  "text": "Import any live website into editable Figma layers.",
  "url": "https://html.to.design/",
  "logo": "/resources/logos/html.to.design.webp",
  "cat": "figma-plugins"
 },
 {
  "name": "Figma",
  "text": "The collaborative interface design tool most product teams use today.",
  "url": "https://www.figma.com/",
  "logo": "/resources/logos/figma.com.webp",
  "cat": "design-tools"
 },
 {
  "name": "Framer",
  "text": "Design and publish responsive websites with motion, no hand-off needed.",
  "url": "https://www.framer.com/",
  "logo": "/resources/logos/framer.com.webp",
  "cat": "design-tools"
 },
 {
  "name": "Webflow",
  "text": "Visual web builder with real HTML and CSS under the hood.",
  "url": "https://webflow.com/",
  "logo": "/resources/logos/webflow.com.webp",
  "cat": "design-tools"
 },
 {
  "name": "Penpot",
  "text": "Open source design and prototyping tool that speaks SVG and CSS.",
  "url": "https://penpot.app/",
  "logo": "/resources/logos/penpot.app.webp",
  "cat": "design-tools"
 },
 {
  "name": "Spline",
  "text": "Make interactive 3D scenes for the web in the browser.",
  "url": "https://spline.design/",
  "logo": "/resources/logos/spline.design.webp",
  "cat": "design-tools"
 },
 {
  "name": "Rive",
  "text": "Build interactive animations with a state machine and ship them to any platform.",
  "url": "https://rive.app/",
  "logo": "/resources/logos/rive.app.webp",
  "cat": "design-tools"
 },
 {
  "name": "ProtoPie",
  "text": "High-fidelity prototypes with sensors, variables and real logic.",
  "url": "https://www.protopie.io/",
  "logo": "/resources/logos/protopie.io.webp",
  "cat": "design-tools"
 },
 {
  "name": "Maze",
  "text": "Unmoderated usability tests on your prototypes with clear reports.",
  "url": "https://maze.co/",
  "logo": "/resources/logos/maze.co.webp",
  "cat": "design-tools"
 },
 {
  "name": "Mobbin",
  "text": "Searchable library of real mobile and web app screens and flows.",
  "url": "https://mobbin.com/",
  "logo": "/resources/logos/mobbin.com.webp",
  "cat": "ui-resources"
 },
 {
  "name": "shadcn/ui",
  "text": "Copy-paste React components built on Radix and Tailwind.",
  "url": "https://ui.shadcn.com/",
  "logo": "/resources/logos/ui.shadcn.com.webp",
  "cat": "ui-resources"
 },
 {
  "name": "Radix UI",
  "text": "Accessible, unstyled primitives for building design systems.",
  "url": "https://www.radix-ui.com/",
  "logo": "/resources/logos/radix-ui.com.webp",
  "cat": "ui-resources"
 },
 {
  "name": "Tailwind UI",
  "text": "Professionally built Tailwind components and page templates.",
  "url": "https://tailwindui.com/",
  "logo": "/resources/logos/tailwindui.com.webp",
  "cat": "ui-resources"
 },
 {
  "name": "Untitled UI",
  "text": "A large Figma UI kit and design system with variables.",
  "url": "https://www.untitledui.com/",
  "logo": "/resources/logos/untitledui.com.webp",
  "cat": "ui-resources"
 },
 {
  "name": "Laws of UX",
  "text": "The psychology principles behind good interfaces, explained in plain words.",
  "url": "https://lawsofux.com/",
  "logo": "/resources/logos/lawsofux.com.webp",
  "cat": "ui-resources"
 },
 {
  "name": "UI Patterns",
  "text": "Common design problems and the patterns that solve them.",
  "url": "https://ui-patterns.com/",
  "logo": "/resources/logos/ui-patterns.com.webp",
  "cat": "ui-resources"
 },
 {
  "name": "Refactoring UI",
  "text": "Practical tactics for better interfaces from the Tailwind team.",
  "url": "https://www.refactoringui.com/",
  "logo": "/resources/logos/refactoringui.com.webp",
  "cat": "ui-resources"
 },
 {
  "name": "unDraw",
  "text": "Open source SVG illustrations you can recolour to match your brand.",
  "url": "https://undraw.co/",
  "logo": "/resources/logos/undraw.co.webp",
  "cat": "free-illustrations"
 },
 {
  "name": "Open Peeps",
  "text": "A hand-drawn library of mix-and-match people.",
  "url": "https://www.openpeeps.com/",
  "logo": "/resources/logos/openpeeps.com.webp",
  "cat": "free-illustrations"
 },
 {
  "name": "Humaaans",
  "text": "Mix and match illustrations of people in any pose.",
  "url": "https://www.humaaans.com/",
  "logo": "/resources/logos/humaaans.com.webp",
  "cat": "free-illustrations"
 },
 {
  "name": "Blush",
  "text": "Customisable illustrations from artists around the world.",
  "url": "https://blush.design/",
  "logo": "/resources/logos/blush.design.webp",
  "cat": "free-illustrations"
 },
 {
  "name": "DrawKit",
  "text": "Free and premium vector illustrations and icon packs.",
  "url": "https://www.drawkit.com/",
  "logo": "/resources/logos/drawkit.com.webp",
  "cat": "free-illustrations"
 },
 {
  "name": "Storyset",
  "text": "Animated and static illustrations you can edit online.",
  "url": "https://storyset.com/",
  "logo": "/resources/logos/storyset.com.webp",
  "cat": "free-illustrations"
 },
 {
  "name": "IRA Design",
  "text": "Gradient illustrations built from mix-and-match parts.",
  "url": "https://iradesign.io/",
  "logo": "/resources/logos/iradesign.io.webp",
  "cat": "free-illustrations"
 },
 {
  "name": "Illlustrations",
  "text": "An open source kit of 100+ bright illustrations.",
  "url": "https://illlustrations.co/",
  "logo": "/resources/logos/illlustrations.co.webp",
  "cat": "free-illustrations"
 },
 {
  "name": "Material Design",
  "text": "Google's open design system with guidance, components and tools.",
  "url": "https://m3.material.io/",
  "logo": "/resources/logos/material.io.webp",
  "cat": "design-systems"
 },
 {
  "name": "Apple HIG",
  "text": "Apple's Human Interface Guidelines for every platform.",
  "url": "https://developer.apple.com/design/human-interface-guidelines/",
  "logo": "/resources/logos/apple.com.webp",
  "cat": "design-systems"
 },
 {
  "name": "Atlassian Design",
  "text": "Foundations, components and content guidance from Atlassian.",
  "url": "https://atlassian.design/",
  "logo": "/resources/logos/atlassian.design.webp",
  "cat": "design-systems"
 },
 {
  "name": "Carbon",
  "text": "IBM's open source design system for products and websites.",
  "url": "https://carbondesignsystem.com/",
  "logo": "/resources/logos/carbondesignsystem.com.webp",
  "cat": "design-systems"
 },
 {
  "name": "Polaris",
  "text": "Shopify's design system for building admin experiences.",
  "url": "https://polaris.shopify.com/",
  "logo": "/resources/logos/polaris.shopify.com.webp",
  "cat": "design-systems"
 },
 {
  "name": "GOV.UK Design System",
  "text": "Tested, accessible patterns from the UK government.",
  "url": "https://design-system.service.gov.uk/",
  "logo": "/resources/logos/gov.uk.webp",
  "cat": "design-systems"
 },
 {
  "name": "Storybook",
  "text": "Build and document UI components in isolation.",
  "url": "https://storybook.js.org/",
  "logo": "/resources/logos/storybook.js.org.webp",
  "cat": "design-systems"
 },
 {
  "name": "Design Systems Repo",
  "text": "A big list of public design systems to learn from.",
  "url": "https://designsystemsrepo.com/",
  "logo": "/resources/logos/designsystemsrepo.com.webp",
  "cat": "design-systems"
 },
 {
  "name": "Dribbble",
  "text": "Shots from designers worldwide, and a place to hire them.",
  "url": "https://dribbble.com/",
  "logo": "/resources/logos/dribbble.com.webp",
  "cat": "design-inspiration"
 },
 {
  "name": "Behance",
  "text": "Full case studies and portfolios from creatives.",
  "url": "https://www.behance.net/",
  "logo": "/resources/logos/behance.net.webp",
  "cat": "design-inspiration"
 },
 {
  "name": "Awwwards",
  "text": "Award-winning websites judged on design and development.",
  "url": "https://www.awwwards.com/",
  "logo": "/resources/logos/awwwards.com.webp",
  "cat": "design-inspiration"
 },
 {
  "name": "Land-book",
  "text": "A gallery of landing pages sorted by type and style.",
  "url": "https://land-book.com/",
  "logo": "/resources/logos/land-book.com.webp",
  "cat": "design-inspiration"
 },
 {
  "name": "Godly",
  "text": "Astronomically good web design, curated and searchable.",
  "url": "https://godly.website/",
  "logo": "/resources/logos/godly.website.webp",
  "cat": "design-inspiration"
 },
 {
  "name": "SaaS Landing Page",
  "text": "Landing page examples from SaaS products.",
  "url": "https://saaslandingpage.com/",
  "logo": "/resources/logos/saaslandingpage.com.webp",
  "cat": "design-inspiration"
 },
 {
  "name": "Page Flows",
  "text": "Recorded user flows from real apps, step by step.",
  "url": "https://pageflows.com/",
  "logo": "/resources/logos/pageflows.com.webp",
  "cat": "design-inspiration"
 },
 {
  "name": "Muzli",
  "text": "A search engine and daily feed for design inspiration.",
  "url": "https://muz.li/",
  "logo": "/resources/logos/muz.li.webp",
  "cat": "design-inspiration"
 },
 {
  "name": "Lucide",
  "text": "Clean, consistent open source icons with a React package.",
  "url": "https://lucide.dev/",
  "logo": "/resources/logos/lucide.dev.webp",
  "cat": "free-icons"
 },
 {
  "name": "Heroicons",
  "text": "Hand-crafted SVG icons from the makers of Tailwind CSS.",
  "url": "https://heroicons.com/",
  "logo": "/resources/logos/heroicons.com.webp",
  "cat": "free-icons"
 },
 {
  "name": "Phosphor",
  "text": "Flexible icon family in six weights for any interface.",
  "url": "https://phosphoricons.com/",
  "logo": "/resources/logos/phosphoricons.com.webp",
  "cat": "free-icons"
 },
 {
  "name": "Tabler Icons",
  "text": "Over 5,000 free MIT-licensed SVG icons.",
  "url": "https://tabler.io/icons",
  "logo": "/resources/logos/tabler.io.webp",
  "cat": "free-icons"
 },
 {
  "name": "Remix Icon",
  "text": "Neutral open source icons in line and fill styles.",
  "url": "https://remixicon.com/",
  "logo": "/resources/logos/remixicon.com.webp",
  "cat": "free-icons"
 },
 {
  "name": "Material Symbols",
  "text": "Google's variable icon font with fill, weight and grade axes.",
  "url": "https://fonts.google.com/icons",
  "logo": "/resources/logos/fonts.google.com.webp",
  "cat": "free-icons"
 },
 {
  "name": "Iconoir",
  "text": "A clean, open source icon library with 1,500+ icons.",
  "url": "https://iconoir.com/",
  "logo": "/resources/logos/iconoir.com.webp",
  "cat": "free-icons"
 },
 {
  "name": "Font Awesome",
  "text": "The classic icon set with a large free tier.",
  "url": "https://fontawesome.com/",
  "logo": "/resources/logos/fontawesome.com.webp",
  "cat": "free-icons"
 },
 {
  "name": "Google Fonts",
  "text": "Free, open source fonts ready for the web.",
  "url": "https://fonts.google.com/",
  "logo": "/resources/logos/fonts.google.com.webp",
  "cat": "fonts-and-color"
 },
 {
  "name": "Fontshare",
  "text": "Free quality fonts from the Indian Type Foundry.",
  "url": "https://www.fontshare.com/",
  "logo": "/resources/logos/fontshare.com.webp",
  "cat": "fonts-and-color"
 },
 {
  "name": "Typescale",
  "text": "Preview a type scale and copy the CSS.",
  "url": "https://typescale.com/",
  "logo": "/resources/logos/typescale.com.webp",
  "cat": "fonts-and-color"
 },
 {
  "name": "Coolors",
  "text": "Generate and save colour palettes in seconds.",
  "url": "https://coolors.co/",
  "logo": "/resources/logos/coolors.co.webp",
  "cat": "fonts-and-color"
 },
 {
  "name": "Realtime Colors",
  "text": "Preview a palette and fonts on a real page before you commit.",
  "url": "https://www.realtimecolors.com/",
  "logo": "/resources/logos/realtimecolors.com.webp",
  "cat": "fonts-and-color"
 },
 {
  "name": "Radix Colors",
  "text": "An accessible colour system with light and dark scales.",
  "url": "https://www.radix-ui.com/colors",
  "logo": "/resources/logos/radix-ui.com.webp",
  "cat": "fonts-and-color"
 },
 {
  "name": "Accessible Palette",
  "text": "Build colour scales with consistent contrast.",
  "url": "https://accessiblepalette.com/",
  "logo": "/resources/logos/accessiblepalette.com.webp",
  "cat": "fonts-and-color"
 },
 {
  "name": "Huemint",
  "text": "AI colour palettes previewed on real layouts.",
  "url": "https://huemint.com/",
  "logo": "/resources/logos/huemint.com.webp",
  "cat": "fonts-and-color"
 }
];
