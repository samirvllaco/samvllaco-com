// Sound and haptics for the method tips (owner, 3 Dec 2026: "add sound effect and haptics on this tooltip animations").
// Only for things a visitor starts with a click or tap (never on hover, never on its own), very quiet, drawn with Web
// Audio so there is no file to load. Haptics use navigator.vibrate where it exists (Android); iPhone Safari has no web
// vibration, so it gets the sound only. Nothing plays when the tab is hidden or the visitor asked for reduced motion.
import { sfx } from "./sfx";
const quiet = () => typeof window === "undefined" || document.hidden || matchMedia("(prefers-reduced-motion: reduce)").matches;
const buzz = (p) => { try { if (matchMedia("(pointer: coarse)").matches) navigator.vibrate?.(p); } catch { /* none */ } };

// Sounds come from lib/sfx.js (owner, 3 Dec 2026: "replace my high-pitch sound with a click or clack, soft, smooth"):
// soft clicks and clacks for presses, warm struck notes for results, each play slightly detuned.
export const feel = {
  // a toggle or button press: a soft click
  tick() { if (quiet()) return; try { sfx.click(1); } catch { /* silent */ } buzz(8); },
  // a tap inside a demo (the replay cursor clicking Invite): a rounder clack
  tap() { if (quiet()) return; try { sfx.clack(1); } catch { /* silent */ } buzz(10); },
  // a countdown second: a quieter, lower click
  count() { if (quiet()) return; try { sfx.click(0.8); } catch { /* silent */ } },
  // a result lands (B wins, Invited, the right answer): a rising fifth, struck
  win() { if (quiet()) return; try { sfx.win(); } catch { /* silent */ } buzz([10, 40, 14]); },
  // time is up: one low struck note
  done() { if (quiet()) return; try { sfx.pluck(392, 0, 0.04, 0.4); } catch { /* silent */ } buzz(12); },
};
