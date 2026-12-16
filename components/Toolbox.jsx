import fs from "fs";
import path from "path";
import ToolTrack from "./ToolTrack";
import ToolAll from "./ToolAll";
import ToolRows from "./ToolRows";
import { TOOL_USE } from "../lib/toolUse";

// Tools row that scrolls left to right. A tile shows the tool's logo when its official SVG is saved
// as public/tools/<id>.svg; tools without a file are left out.
const TOOLS = [
  ["figma", "Figma"], ["figjam", "FigJam"], ["photoshop", "Photoshop"], ["illustrator", "Illustrator"], ["after-effects", "After Effects"],
  ["framer", "Framer"], ["webflow", "Webflow"], ["spline", "Spline"], ["blender", "Blender"], ["lottie", "Lottie"],
  ["notion", "Notion"], ["miro", "Miro"], ["maze", "Maze"], ["hotjar", "Hotjar"], ["claude", "Claude"],
  ["chatgpt", "ChatGPT"], ["cursor", "Cursor"], ["github", "GitHub"], ["tailwind", "Tailwind"], ["storybook", "Storybook"],
];

// Bento tools cell: the words and "See all" on the left, the tools drifting sideways on the right.
export default function Toolbox({ cell = false }) {
  const svg = (id) => { try { return fs.readFileSync(path.join(process.cwd(), "public", "tools", `${id}.svg`), "utf8"); } catch { return ""; } };
  // Only tools with a real logo file are shown.
  const SHOWN = TOOLS.filter(([id]) => svg(id));
  const groups = [
    { label: "Design and research tools", ids: ["figma","figjam","photoshop","illustrator","after-effects","spline","blender","lottie","miro","maze","hotjar"] },
    { label: "Development, AI and collaboration tools", ids: ["framer","webflow","github","tailwind","storybook","claude","chatgpt","cursor","notion"] },
  ];
  // Each tile carries what I do with the tool, which the line under the rows reads out (owner Loom, 15 Dec 2026).
  const tile = ([id, name], k) => (
    <li key={k} data-use={TOOL_USE[id] || ""} data-name={name}>
      <span className="tb-ico" aria-hidden="true" dangerouslySetInnerHTML={{ __html: svg(id) }} />
      <span className="tb-name">{name}</span>
    </li>
  );
  return (
    <div className={cell ? "bx2-c bx2-t bx2-te tb" : "bx2-c bx2-t tb"}>
      <div className="bx2-txt">
        <p className="bx2-k">Toolbox</p>
        <h3>Everyday toolbox</h3>
        <p>Tools I use to research, design and build your product.</p>
        <ToolAll count={SHOWN.length} quiet={cell}>
          <ul className="tb-grid">{SHOWN.map(([id, name]) => <li key={id}><span className="tb-ico" aria-hidden="true" dangerouslySetInnerHTML={{ __html: svg(id) }} /><span className="tb-name">{name}</span></li>)}</ul>
        </ToolAll>
      </div>
      {/* The tools drift sideways again (owner, 28 Nov 2026: "make them scroll like before"): swipe, drag or scroll by hand. */}
      {cell ? (
        // Two rows that drift opposite ways in the bento cell (Loom feedback, 4 Dec 2026: "smaller, so more fit").
        <ToolRows count={SHOWN.length}>
          {groups.map(({ label, ids }, k) => ({ label, row: ids.map(id => SHOWN.find(t => t[0] === id)).filter(Boolean), k })).filter(g => g.row.length).map(({ label, row, k }) => (
            <ToolTrack key={k} reverse={k === 1} label={label}>
              <ul className="tb-track" aria-label={label}>{row.map((t) => tile(t, t[0]))}</ul>
              <ul className="tb-track" aria-hidden="true">{row.map((t) => tile(t, `${t[0]}-2`))}</ul>
            </ToolTrack>
          ))}
        </ToolRows>
      ) : (
      <ToolTrack>
          <ul className="tb-track" aria-label="Some of my tools">{SHOWN.map((t) => tile(t, t[0]))}</ul>
          <ul className="tb-track" aria-hidden="true">{SHOWN.map((t) => tile(t, `${t[0]}-2`))}</ul>
        </ToolTrack>
      )}
    </div>
  );
}
