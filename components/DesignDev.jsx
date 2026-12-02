// Bento cell: design and front end (owner, 28 Nov 2026: "I want to make clear that I am a designer and ship front end,
// show this on the bento, that I design and develop"). Words on the left; on the right one small UI card goes through
// three panes: picked in a design file, written as code, then live in a browser. On phones the panes share one
// stage and wipe from one to the next. BentoRun.jsx plays it as one GSAP
// timeline (selection, code lines typing, the live card, a pointer pressing its button); without GSAP the end state shows.
const CODE = [
  [["t", "<Card>"]],
  [["s", "  "], ["t", "<h3>"], ["x", "Weekly report"], ["t", "</h3>"]],
  [["s", "  "], ["t", "<p>"], ["x", "Signups up 18%"], ["t", "</p>"]],
  [["s", "  "], ["t", "<Button "], ["a", "size"], ["t", "="], ["v", "\"lg\""], ["t", ">"]],
  [["s", "    "], ["x", "View report"]],
  [["s", "  "], ["t", "</Button>"]],
  [["t", "</Card>"]],
];

const Card = ({ live }) => (
  <div className={`dd-card${live ? " dd-card-live" : ""}`}>
    <b>Weekly report</b>
    <span>Signups up 18%</span>
    <em className="dd-btn">View report{live ? <i className="dd-ring" /> : <span className="dd-sel"><i /><i /><i /><i /><s>Button / Primary</s></span>}</em>
  </div>
);

// The bento's big cell (owner, 2 Dec 2026: "this one should be replaced by design, code, SEO, audit, so bentos become
// one less horizontal section", then "bentos should have illustrations like this", grok.com/product/grok). Title,
// label and a line at the top; under them a client's request, the change it makes in code, and a live log of the
// checks that run on the page: design, code, SEO and audit. BentoRun.jsx streams the log with GSAP.
const Tick = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>;
const LOG = [
  ["10:41:07", "Design", "/pricing", "One primary button"],
  ["10:41:05", "Code", "/pricing", "Built from the Figma file"],
  ["10:40:58", "SEO", "/pricing", "Title and meta description"],
  ["10:40:51", "Audit", "/pricing", "Contrast 4.5:1"],
  ["10:40:47", "Audit", "/signup", "Tap targets 44px"],
  ["10:40:40", "SEO", "/", "Fast first paint"],
];

export default function DesignDev() {
  return (
    <div className="bx2-c bx2-a gk gk-a">
      {/* A three.js glass ball with stars inside (owner, 2 Dec 2026, after grok.com/enterprise), behind the cards. */}
      <div className="b3d b3d-orb" data-3d="orb" aria-hidden="true" />
      <header className="gk-h"><h3>Design, code, SEO and audit</h3><span className="gk-k">End to end</span></header>
      <p className="gk-d">One senior designer from first call to handover. I build the front end too, set up SEO and audit what goes live.</p>
      <div className="gk-vis gk-prod" aria-hidden="true">
        <p className="gk-ask">Make pricing one clear choice.</p>
        <div className="gk-card gk-code">
          <p className="gk-file"><span>Pricing.jsx</span><b>+1</b></p>
          <pre><span>{"<Plans>"}</span><span className="is-add">{"+ <Button size=\"lg\">Start free</Button>"}</span><span>{"</Plans>"}</span></pre>
        </div>
        <div className="gk-card gk-log">
          <p className="gk-log-h"><span>Checks</span><span className="gk-live"><i />Live · yourproduct.com</span></p>
          <ol>{LOG.map(([t, k, page, what]) => <li key={t}><time>{t}</time><span className="gk-tag">{k}</span><code>{page}</code><span className="gk-what">{what}</span><b><Tick />Pass</b></li>)}</ol>
        </div>
      </div>
    </div>
  );
}
