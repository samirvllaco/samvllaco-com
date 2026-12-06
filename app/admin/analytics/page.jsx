import AnalyticsAdmin from "../../../components/AnalyticsAdmin";

// Private business numbers for Sam (owner, 6 Dec 2026). Real counts from the same anonymous summary Claude reads. The page holds
// no data: it needs the admin token (the one /admin/scans/ uses, kept in this browser only) and is never indexed.
export const metadata = { title: "Business analytics", robots: { index: false, follow: false } };

export default function Page() {
  return <div className="wrap page pg"><AnalyticsAdmin /></div>;
}
