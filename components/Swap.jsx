// A label that changes without changing width (layout shift audit, 2 Dec 2026): both words sit in one grid cell, the
// box takes the wider one, and only the current word shows, so a button never shrinks or grows under the pointer.
export default function Swap({ on, a, b }) {
  return (
    <span className="swap">
      <span className={on ? "is-off" : undefined} aria-hidden={on || undefined}>{a}</span>
      <span className={on ? undefined : "is-off"} aria-hidden={on ? undefined : true}>{b}</span>
    </span>
  );
}
