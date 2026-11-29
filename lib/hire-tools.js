// "Hire a <tool> designer" pages at /hire/<id>/ (29 Nov 2026). Lovable has its own article, so it is not here.
// Tool facts (where each tool keeps its rules) repeat what the tool articles on this site already checked.
export const HIRE_TOOLS = [
  {
    id: "cursor-designer", tool: "Cursor", article: ["/writing/cursor-rules-for-ui-design/", "Cursor rules for UI design"],
    lede: "A Cursor designer takes the app you built in Cursor and gives it the decisions the editor could not make: one spacing scale, one type scale, one accent color and every missing state. Then they leave rules in your repo so Cursor keeps following them.",
    points: [["Why Cursor apps drift", "Cursor writes each screen on its own, so the 13px gaps and the third filled button come back on the next page you ask for."], ["What a designer changes", "Spacing, type, color, hierarchy, states and the words on buttons. Your components, routes and data stay."], ["What stays behind", "A rule in the .cursor/rules folder, scoped to your UI files, with exact values Cursor reads when it touches a component."]],
  },
  {
    id: "v0-designer", tool: "v0", article: ["/writing/v0-app-looks-generic/", "v0 app looks generic: 6 fixes"],
    lede: "A v0 designer takes what v0 generated and makes it yours. Every v0 app starts from the same starter, so the job is choosing the color, type, spacing and layout that the starter chose for everyone, and adding the states it left out.",
    points: [["Why v0 apps look alike", "They begin from the same component starter, so the defaults are identical until someone changes them."], ["What a designer changes", "The accent, the font, the spacing scale, the card layouts and the copy, screen by screen."], ["What stays behind", "Your rules saved as an Instruction, v0's saved prompt, so the next generation starts from your decisions."]],
  },
  {
    id: "bolt-designer", tool: "Bolt", article: ["/writing/bolt-app-looks-generic/", "Bolt app looks generic"],
    lede: "A Bolt designer redesigns the app Bolt shipped for you in an afternoon, without rebuilding it. Bolt made every design decision the same way it does for everyone. A designer makes them for your product and your users.",
    points: [["Why Bolt apps look alike", "The tool picks the most common layout, color and spacing for each part, and common means shared with every other Bolt app."], ["What a designer changes", "One spacing and type system, one accent color, real empty, loading and error states, clearer words."], ["What stays behind", "A block of design rules in Bolt's project knowledge, which goes with your prompts from then on."]],
  },
  {
    id: "replit-designer", tool: "Replit", article: ["/writing/replit-md-design-rules/", "The replit.md design section"],
    lede: "A Replit designer makes an app built with Replit Agent look like a product someone chose. The app works. What it lacks is a design section in the rules file Agent already reads, and the screens redesigned to match it.",
    points: [["Why Replit apps look generic", "Agent keeps a replit.md file for your project, and by default it says nothing about design."], ["What a designer changes", "The main screens, redesigned on one scale for spacing and type, one accent color and complete states."], ["What stays behind", "About ten lines of design rules in replit.md, which Agent reads on your requests."]],
  },
  {
    id: "claude-code-designer", tool: "Claude Code", article: ["/writing/claude-code-ui-design/", "Claude Code UI design"],
    lede: "A Claude Code designer gives your project the design rules Claude Code needs and redesigns the screens it has already built. Claude Code builds a working settings page in a minute. It also builds it to look like the last five.",
    points: [["Why Claude Code UI repeats itself", "With no rules, it reaches for the same font, the same soft color and the same row of rounded cards each time."], ["What a designer changes", "The screens you have, moved to one spacing, type and color system with every state designed."], ["What stays behind", "A DESIGN.md in the project root and one line in CLAUDE.md telling Claude Code to read it before any UI work."]],
  },
];
export const hireTool = (id) => HIRE_TOOLS.find((t) => t.id === id);
