// What I do card pictures, drawn in code (owner, 1 Dec 2026: "dont add my work here as thumbnails, add illustrations",
// then "simple illustrations"): one idea per card, a few big shapes, grey bars for words, the brand blue for the one
// thing that matters. Colours come from CSS classes (`.wa-*` in globals.css). Every picture is 400 x 300 (the 4:3 stage).

const Win = () => (
  <>
    <rect className="wa-win" x="0.5" y="0.5" width="399" height="299" rx="10" />
    <g className="wa-dim wa-dots"><circle cx="20" cy="20" r="4" /><circle cx="34" cy="20" r="4" /><circle cx="48" cy="20" r="4" /></g>
  </>
);

// Web UI/UX design: a clean page, its button picked like a layer in a design file, the pointer on it.
export function WebArt() {
  return (
    <svg className="wa wa-web" viewBox="0 0 400 300" aria-hidden="true">
      <Win />
      <rect className="wa-bar1" x="72" y="94" width="150" height="14" rx="5" />
      <rect className="wa-bar1" x="72" y="116" width="110" height="14" rx="5" />
      <rect className="wa-bar3" x="72" y="142" width="130" height="7" rx="3.5" />
      <rect className="wa-img" x="240" y="86" width="92" height="120" rx="8" />
      <path className="wa-curve" d="M240 194 C 270 190 304 170 332 128 L332 198 Q332 206 324 206 L248 206 Q240 206 240 198 Z" />
      <rect className="wa-blue" x="72" y="170" width="92" height="28" rx="6" />
      <g className="wa-sel">
        <rect className="wa-sel-box" x="66" y="164" width="104" height="40" rx="8" />
        <rect className="wa-handle" x="62" y="160" width="8" height="8" rx="2" /><rect className="wa-handle" x="166" y="160" width="8" height="8" rx="2" />
        <rect className="wa-handle" x="62" y="200" width="8" height="8" rx="2" /><rect className="wa-handle" x="166" y="200" width="8" height="8" rx="2" />
        <path className="wa-cur" d="M150 190 l18 11 -8 2 -4 7.6 Z" />
      </g>
    </svg>
  );
}

// Ad design: one ad in front of its taller story version. The ad's button is HTML (`.wd-ad-cta b`) so the click
// timeline can press it.
export function AdArt() {
  return (
    <svg className="wa wa-ads" viewBox="0 0 400 300" aria-hidden="true">
      <rect className="wa-win" x="0.5" y="0.5" width="399" height="299" rx="10" />
      <rect className="wa-card wa-back" x="80" y="44" width="120" height="212" rx="12" />
      <rect className="wa-img" x="92" y="74" width="96" height="120" rx="6" />
      <rect className="wa-card" x="140" y="64" width="190" height="196" rx="12" />
      <circle className="wa-blue" cx="160" cy="84" r="7" />
      <rect className="wa-bar2" x="174" y="80" width="64" height="8" rx="4" />
      <rect className="wa-img" x="152" y="102" width="166" height="96" rx="8" />
      <path className="wa-curve" d="M152 186 C 200 184 260 170 318 120 L318 190 Q318 198 310 198 L160 198 Q152 198 152 190 Z" />
      <rect className="wa-bar1" x="152" y="208" width="120" height="8" rx="4" />
    </svg>
  );
}

// UX audits: the same page before and after, for the drag slider. Before: a crowded, four-line headline and a tiny
// grey button. After: one short headline and one clear blue button.
function Page({ after }) {
  return (
    <svg className={`wa wa-audit${after ? " is-after" : ""}`} viewBox="0 0 400 300" role="img"
      aria-label={after ? "After: one short headline and one clear blue button" : "Before: a crowded four-line headline and a tiny grey button"}>
      <Win />
      {after ? (
        <>
          <rect className="wa-bar1" x="72" y="100" width="170" height="16" rx="5" />
          <rect className="wa-bar1" x="72" y="124" width="120" height="16" rx="5" />
          <rect className="wa-bar3" x="72" y="152" width="140" height="7" rx="3.5" />
          <rect className="wa-blue" x="72" y="180" width="104" height="30" rx="6" />
          <rect className="wa-img" x="262" y="92" width="72" height="118" rx="8" />
          <path className="wa-curve" d="M262 198 C 284 194 312 176 334 136 L334 202 Q334 210 326 210 L270 210 Q262 210 262 202 Z" />
        </>
      ) : (
        <>
          <rect className="wa-bar2" x="72" y="84" width="220" height="10" rx="4" />
          <rect className="wa-bar2" x="72" y="100" width="196" height="10" rx="4" />
          <rect className="wa-bar2" x="72" y="116" width="230" height="10" rx="4" />
          <rect className="wa-bar2" x="72" y="132" width="150" height="10" rx="4" />
          <rect className="wa-bar3" x="72" y="154" width="250" height="5" rx="2.5" /><rect className="wa-bar3" x="72" y="165" width="220" height="5" rx="2.5" /><rect className="wa-bar3" x="72" y="176" width="240" height="5" rx="2.5" />
          <rect className="wa-grey" x="72" y="194" width="42" height="12" rx="3" />
          <rect className="wa-img wa-img-dim" x="294" y="196" width="40" height="40" rx="4" />
        </>
      )}
    </svg>
  );
}
export const AuditBefore = () => <Page />;
export const AuditAfter = () => <Page after />;
