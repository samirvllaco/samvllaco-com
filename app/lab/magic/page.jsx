import MagicBento from "../../../components/MagicBento";

// Preview only (owner, 3 Dec 2026): the magic bento from /reanimate, not linked and not indexed, until it is placed.
export const metadata = { title: "Magic bento preview", robots: { index: false, follow: false } };

export default function MagicLab() {
  return (
    <main className="wrap page" style={{ paddingTop: 128, paddingBottom: 128 }}>
      <h1 className="ph-t" style={{ marginBottom: 40 }}>Magic bento preview</h1>
      <MagicBento />
    </main>
  );
}
