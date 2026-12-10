"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { save, play, soundOn } from "../lib/delight";

// The speaker, with waves when sound is on and a cross when it is off. The hero showreel uses it too.
export function SoundIcon({ on }) {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
      {on ? <path d="M0 0ZM13.5 4.06c0-1.336-1.616-2.005-2.56-1.06l-4.5 4.5H4.508c-1.141 0-2.318.664-2.66 1.905A9.76 9.76 0 0 0 1.5 12c0 .898.121 1.768.35 2.595.341 1.24 1.518 1.905 2.659 1.905h1.93l4.5 4.5c.945.945 2.561.276 2.561-1.06V4.06ZM18.584 5.106a.75.75 0 0 1 1.06 0c3.808 3.807 3.808 9.98 0 13.788a.75.75 0 0 1-1.06-1.06 8.25 8.25 0 0 0 0-11.668.75.75 0 0 1 0-1.06ZM15.932 7.757a.75.75 0 0 1 1.061 0 6 6 0 0 1 0 8.486.75.75 0 0 1-1.06-1.061 4.5 4.5 0 0 0 0-6.364.75.75 0 0 1 0-1.06Z" /> : <path d="M0 0ZM13.5 4.06c0-1.336-1.616-2.005-2.56-1.06l-4.5 4.5H4.508c-1.141 0-2.318.664-2.66 1.905A9.76 9.76 0 0 0 1.5 12c0 .898.121 1.768.35 2.595.341 1.24 1.518 1.905 2.659 1.905h1.93l4.5 4.5c.945.945 2.561.276 2.561-1.06V4.06ZM17.78 9.22a.75.75 0 1 0-1.06 1.06L18.44 12l-1.72 1.72a.75.75 0 1 0 1.06 1.06l1.72-1.72 1.72 1.72a.75.75 0 1 0 1.06-1.06L20.56 12l1.72-1.72a.75.75 0 1 0-1.06-1.06l-1.72 1.72-1.72-1.72Z" />}
    </svg>
  );
}

export default function SoundToggle() {
  const [on, setOn] = useState(false);
  const path = usePathname();
  // Re-read the visitor’s explicit sound preference on each page.
  useEffect(() => { setOn(soundOn()); }, [path]);
  function flip() {
    const next = !on;
    setOn(next);
    save("sound", next);
    if (next) play("on", true);
  }
  return (
    <button type="button" className="snd" aria-pressed={on} onClick={flip} aria-label={on ? "Turn sounds off" : "Turn sounds on"} title={on ? "Sounds on" : "Sounds off"}>
      <SoundIcon on={on} />
    </button>
  );
}
