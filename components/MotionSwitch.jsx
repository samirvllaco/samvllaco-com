"use client";
import { useEffect, useState } from "react";

// "Stop motion" (CX audit, 9 Dec 2026, for ADHD and vestibular readers who never set it in the phone). Saves the choice in
// this browser and reloads, because the carousels, the rotating list and the smooth scroll read the setting at load. The
// boot script in layout.jsx makes every reduced-motion check report "reduce" and `data-motion="off"` stops CSS motion.
const KEY = "sv:motion";
export default function MotionSwitch({ className = "copy-email" }) {
  const [off, setOff] = useState(false);
  useEffect(() => { try { setOff(localStorage.getItem(KEY) === "off"); } catch { /* storage blocked */ } }, []);
  const flip = () => {
    try { if (off) localStorage.removeItem(KEY); else localStorage.setItem(KEY, "off"); } catch { /* storage blocked */ }
    location.reload();
  };
  return (
    <button type="button" className={className} aria-pressed={off} onClick={flip}>
      {off ? "Motion is off. Turn it on" : "Stop motion"}
    </button>
  );
}
