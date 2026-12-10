"use client";
import { useEffect } from "react";
import { keepIntent } from "../lib/intent";

// Remembers which "What do you need to solve?" card was clicked (lib/intent.js). Any link inside the card counts: the
// title, the picture's card, Discuss scope.
export default function IntentKeep() {
  useEffect(() => {
    const on = (e) => { const card = e.target.closest?.("[data-intent]"); if (card && e.target.closest("a")) keepIntent(card.dataset.intent); };
    document.addEventListener("click", on, true);
    return () => document.removeEventListener("click", on, true);
  }, []);
  return null;
}
