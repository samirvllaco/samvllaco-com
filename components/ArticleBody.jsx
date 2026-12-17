import SamNote from "./SamNote";
import Link from "next/link";
import CopyBlock from "./CopyBlock";
import CompareTable from "./CompareTable";
import { parseInline } from "../lib/md";

function Inline({ nodes }) {
  return nodes.map((n, i) => {
    if (n.t === "text") return n.text;
    if (n.t === "code") return <code key={i}>{n.text}</code>;
    if (n.t === "b") return <strong key={i}><Inline nodes={n.kids} /></strong>;
    if (n.t === "i") return <em key={i}><Inline nodes={n.kids} /></em>;
    if (n.href.startsWith("/")) return <Link prefetch={false} key={i} href={n.href}><Inline nodes={n.kids} /></Link>;
    return <a key={i} href={n.href} target="_blank" rel="noopener noreferrer"><Inline nodes={n.kids} /><span className="sr-only"> (opens in a new tab)</span></a>;
  });
}
const T = ({ text }) => <Inline nodes={parseInline(text)} />;

// Renders the parsed article. The first image is the cover and is shown in the page header, so it is skipped here.
export default function ArticleBody({ blocks, post }) {
  return blocks.map((b, i) => {
    if (b.t === "note") return <SamNote key={i} cat={post?.category} />;
    if (b.t === "h2") return <h2 key={i} id={b.id}><T text={b.text} /></h2>;
    if (b.t === "h3") return <h3 key={i} id={b.id}><T text={b.text} /></h3>;
    if (b.t === "p") return <p key={i}><T text={b.text} /></p>;
    if (b.t === "quote") return <blockquote key={i}><p><T text={b.text} /></p></blockquote>;
    if (b.t === "ul") return <ul key={i}>{b.items.map((x) => <li key={x}><T text={x} /></li>)}</ul>;
    if (b.t === "ol") return <ol key={i}>{b.items.map((x) => <li key={x}><T text={x} /></li>)}</ol>;
    if (b.t === "table") return (
      <div key={i} className="art-table" role="region" aria-label="Comparison table" tabIndex={0}>
        <table>
          <thead><tr>{b.head.map((h, j) => <th key={j} scope="col"><T text={h} /></th>)}</tr></thead>
          <tbody>{b.rows.map((r, ri) => <tr key={ri}>{r.map((c, ci) => ci === 0 ? <th key={ci} scope="row"><T text={c} /></th> : <td key={ci}><T text={c} /></td>)}</tr>)}</tbody>
        </table>
      </div>
    );
    // ":::compare" tables: the same rows, with my column held at the end and one other shown at a time on a phone.
    if (b.t === "compare") return <CompareTable key={i} head={b.head.map((h) => <T key={h} text={h} />)} rows={b.rows.map((r) => r.map((c, ci) => <T key={ci} text={c} />))} mine={b.mine} />;
    if (b.t === "code") return <CopyBlock key={i} text={b.text} />;
    // eslint-disable-next-line @next/next/no-img-element
    if (b.t === "photo") return <figure key={i} className="art-fig"><img src={b.src} width="1400" height="788" alt={b.alt} loading="lazy" decoding="async" /></figure>;
    if (b.t === "img") {
      const n = Number(b.ref.replace("IMG", ""));
      if (n === 1 && post.coverIsFirst) return null;
      const [file, w, h] = post.images[n - 1];
      // eslint-disable-next-line @next/next/no-img-element
      return <figure key={i} className="art-fig"><img src={`${post.imageDir}${file}`} width={w} height={h} alt={b.alt} loading="lazy" decoding="async" /></figure>;
    }
    return null;
  });
}
