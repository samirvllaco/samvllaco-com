import ScansAdmin from "../../../components/ScansAdmin";

// Private list of Slop Score submissions for Sam (owner, 1 Dec 2026). The data comes from the admin API and needs the
// admin token, typed once and kept in this browser only; the page itself holds no data and is never indexed.
export const metadata = { title: "Slop Score submissions", robots: { index: false, follow: false } };

export default function Page() {
  return <div className="wrap page pg"><ScansAdmin /></div>;
}
