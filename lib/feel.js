// Sound and haptics for the method tips (owner, 3 Dec 2026: "add sound effect and haptics on this tooltip animations").
// Only for things a visitor starts with a click or tap (never on hover, never on its own), very quiet, drawn with Web
// Audio so there is no file to load. Haptics use navigator.vibrate where it exists (Android); iPhone Safari has no web
// vibration, so it gets the sound only. Nothing plays when the tab is hidden or the visitor asked for reduced motion.
let ctx = null;
const quiet = () => typeof window === "undefined" || document.hidden || matchMedia("(prefers-reduced-motion: reduce)").matches;
function tone(freq, dur, { gain = 0.035, type = "sine", at = 0, slide = 0 } = {}) {
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === "suspended") ctx.resume();
    const t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(freq * slide, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + dur + 0.02);
  } catch { /* no audio: stay silent */ }
}
const buzz = (p) => { try { if (matchMedia("(pointer: coarse)").matches) navigator.vibrate?.(p); } catch { /* none */ } };

export const feel = {
  // a toggle or button press: a short, soft tick
  tick() { if (quiet()) return; tone(1800, 0.03, { gain: 0.02, type: "triangle" }); buzz(8); },
  // a tap inside a demo (the replay cursor clicking Invite)
  tap() { if (quiet()) return; tone(900, 0.05, { gain: 0.03, type: "triangle", slide: 0.7 }); buzz(10); },
  // a countdown second
  count() { if (quiet()) return; tone(1200, 0.04, { gain: 0.015 }); },
  // a result lands (B wins, Invited, the right answer): two rising notes
  win() { if (quiet()) return; tone(660, 0.12, { gain: 0.03 }); tone(990, 0.18, { gain: 0.03, at: 0.08 }); buzz([10, 40, 14]); },
  // time is up: one low, soft note
  done() { if (quiet()) return; tone(440, 0.16, { gain: 0.025, slide: 0.85 }); buzz(12); },
};
