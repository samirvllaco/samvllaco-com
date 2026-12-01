// Text roll on hover (owner, 1 Dec 2026: "navigation can have this hover effect in blue", after usarion.com): the label
// slides up out of view and a copy rises from below in 600ms. The copy is CSS content, so screen readers read the label once.
export default function Roll({ children }) {
  return <span className="roll" data-t={children}><span>{children}</span></span>;
}
