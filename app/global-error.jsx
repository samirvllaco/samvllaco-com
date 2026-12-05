"use client";
import PageRecovery from "../components/PageRecovery";
export default function GlobalError({ error }) {
  return <html lang="en"><body style={{margin:0,background:"#0e0e10"}}><PageRecovery error={error}/></body></html>;
}
