"use client";
import { useEffect, useState } from "react";

export default function OverlapExample({ city, zone }) {
  const [example, setExample] = useState("");
  useEffect(() => {
    if (!zone) return;
    const date = new Date();
    const hour = zone.startsWith("Australia/") ? 8 : zone.startsWith("America/") ? 16 : 13;
    date.setUTCHours(hour, 0, 0, 0);
    const at = (timeZone) => new Intl.DateTimeFormat("en", { hour: "numeric", minute: "2-digit", timeZone }).format(date);
    setExample(`${at(zone)} in ${city} is ${at("Europe/Tirane")} in Tirana today.`);
  }, [city, zone]);
  return <p className="fa-small">{example ? `Example call time. ${example}` : "Compare your local time with mine in Tirana."} <a href="/book/">See available times</a>.</p>;
}
