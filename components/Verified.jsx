// Sam's verified seal (owner, 30 Nov 2026: "add verified icon here on my name"; DESIGN.md › Interaction: after his name
// wherever his name sits next to his photo). The blue seal from the review cards, 4px after the name.
export default function Verified({ size = 20 }) {
  return (
    <svg className="vseal" viewBox="0 0 24 24" width={size} height={size} role="img" aria-label="Verified">
      <path fill="var(--seal-blue, #3b9bff)" d="M12 1.800l2.500 1.800 3.100-.100 1 2.900 2.500 1.800-1 2.900 1 2.900-2.500 1.800-1 2.900-3.100-.100L12 21.400l-2.500-1.800-3.100.100-1-2.900L2.900 15l1-2.900-1-2.900 2.500-1.800 1-2.900 3.100.100L12 1.800Z" />
      <path fill="none" stroke="#fff" strokeWidth="2.200" strokeLinecap="round" strokeLinejoin="round" d="m8.300 12.200 2.500 2.500 4.900-5.200" />
    </svg>
  );
}
