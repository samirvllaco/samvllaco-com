// A small Markdown reader for the articles in content/writing. It covers what those files use:
// headings, paragraphs, lists, quotes, tables, fenced code and images. No package needed.
export const slugify = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export function parseMd(src) {
  const lines = src.replace(/\r/g, "").split("\n");
  const out = [];
  let i = 0;
  let compare = false;
  while (i < lines.length) {
    const l = lines[i];
    if (!l.trim()) { i++; continue; }
    if (l.startsWith("```")) {
      const buf = [];
      i++;
      while (i < lines.length && !lines[i].startsWith("```")) buf.push(lines[i++]);
      i++;
      out.push({ t: "code", text: buf.join("\n") });
      continue;
    }
    // ":::compare" on its own line turns the table that follows into the side-by-side comparison, where one column is
    // mine and the reader picks one other column at a time on a phone. Everything else about the table is unchanged.
    if (l.trim() === ":::compare") { compare = true; i++; continue; }
    // A table: a header row, a |---| row, then body rows. The first column reads as the row label.
    if (l.trim().startsWith("|") && /^\s*\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)*\|?\s*$/.test(lines[i + 1] || "")) {
      const cells = (r) => r.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
      const head = cells(l), rows = [];
      i += 2;
      while (i < lines.length && lines[i].trim().startsWith("|")) rows.push(cells(lines[i++]));
      if (compare) {
        compare = false;
        // My column is the one named after me, and the last one if the table does not name it.
        let mine = head.findIndex((h) => /working with me|sam vllaco/i.test(h));
        if (mine < 1) mine = head.length - 1;
        out.push({ t: "compare", head, rows, mine });
      } else out.push({ t: "table", head, rows });
      continue;
    }
    const h = l.match(/^(#{2,3}) (.+)$/);
    if (h) { out.push({ t: h[1].length === 2 ? "h2" : "h3", text: h[2], id: slugify(h[2]) }); i++; continue; }
    const img = l.match(/^!\[(.*)\]\((.+)\)$/);
    if (img) { out.push({ t: "img", alt: img[1], ref: img[2] }); i++; continue; }
    if (l.startsWith("> ")) { out.push({ t: "quote", text: l.slice(2) }); i++; continue; }
    if (/^(- |\d+\. )/.test(l)) {
      const ordered = /^\d/.test(l);
      const items = [];
      while (i < lines.length && /^(- |\d+\. )/.test(lines[i])) items.push(lines[i++].replace(/^(- |\d+\. )/, ""));
      out.push({ t: ordered ? "ol" : "ul", items });
      continue;
    }
    out.push({ t: "p", text: l });
    i++;
  }
  return out;
}

// Inline marks: `code`, **bold**, _italic_ and [text](url). Returns a tree of { t, text | kids, href }.
export function parseInline(s) {
  const out = [];
  const re = /(`[^`]+`)|(\*\*[^*]+\*\*)|(\[[^\]]+\]\([^)]+\))|(_[^_]+_)/;
  let rest = s;
  while (rest) {
    const m = rest.match(re);
    if (!m) { out.push({ t: "text", text: rest }); break; }
    if (m.index) out.push({ t: "text", text: rest.slice(0, m.index) });
    const tok = m[0];
    if (m[1]) out.push({ t: "code", text: tok.slice(1, -1) });
    else if (m[2]) out.push({ t: "b", kids: parseInline(tok.slice(2, -2)) });
    else if (m[3]) { const k = tok.match(/^\[([^\]]+)\]\(([^)]+)\)$/); out.push({ t: "a", href: k[2], kids: parseInline(k[1]) }); }
    else out.push({ t: "i", kids: parseInline(tok.slice(1, -1)) });
    rest = rest.slice(m.index + tok.length);
  }
  return out;
}
