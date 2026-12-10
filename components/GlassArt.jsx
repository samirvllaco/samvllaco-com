import { GLASS_INLINE } from "../lib/glass-inline";

// A glass picture drawn inline so its parts can move on hover (GlassHover.jsx; owner, 10 Dec 2026: "do them all", after
// "I want all of this 3D illustrations animated in hover"). `k` makes the gradient ids unique when the same picture is
// on a page twice. A picture with no inline copy stays an <img>. The card that starts the motion carries data-ga-card.
export default function GlassArt({ src, k = "", className = "" }) {
  const svg = GLASS_INLINE[src.split("?")[0]];
  // eslint-disable-next-line @next/next/no-img-element
  if (!svg) return <img className={className || undefined} src={src} width="800" height="500" alt="" loading="lazy" decoding="async" />;
  return <span className={`ga-wrap${className ? ` ${className}` : ""}`} aria-hidden="true" dangerouslySetInnerHTML={{ __html: k ? svg.split("ga_").join(`ga${k}_`) : svg }} />;
}
