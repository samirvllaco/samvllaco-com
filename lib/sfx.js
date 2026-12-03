// The site's sound palette (owner, 3 Dec 2026: "what high rewarding sounds do humans like? replace my high-pitch sound
// with maybe a click or clack, soft, smooth, pitch different"). Drawn with Web Audio, no files.
// What the research says and how it is applied here:
// - Interaction sounds read best as short, soft, real-world clicks and pops, not beeps (Icons8, Material sound);
//   so presses are a few milliseconds of filtered noise (the contact) over a tiny pitched body (the material).
// - Keep them short (under a second), soft, mid range (about 600 Hz to 2 kHz) and not jarring; avoid sounds that
//   repeat identically (Microsoft sound guidelines): every play is detuned by up to ±3%, so a run of clicks feels
//   hand-made instead of machine-gun.
// - Reward moments use a warm, struck tone (a marimba-like pluck: fundamental plus a soft 4x partial, instant attack,
//   quick decay, a low-pass to take the edge off) on consonant intervals that rise (a fifth, a major arpeggio).
// - High frequencies fatigue: everything goes through one gentle low-pass, and levels stay low.
let ctx = null, bus = null;
function audio() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  if (!ctx) {
    ctx = new AC();
    const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 5200; lp.Q.value = 0.5;
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -18; comp.ratio.value = 3;
    lp.connect(comp).connect(ctx.destination); bus = lp;
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}
const jit = () => 1 + (Math.random() * 2 - 1) * 0.03;
let noise = null;
function noiseBuf(c) {
  if (noise) return noise;
  const len = Math.floor(c.sampleRate * 0.05); noise = c.createBuffer(1, len, c.sampleRate);
  const d = noise.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  return noise;
}
function env(g, t, peak, attack, decay) {
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
}
// contact: a burst of noise through a band-pass
function burst(c, t, freq, q, peak, decay) {
  const s = c.createBufferSource(); s.buffer = noiseBuf(c);
  const bp = c.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = freq; bp.Q.value = q;
  const g = c.createGain(); env(g, t, peak, 0.001, decay);
  s.connect(bp).connect(g).connect(bus); s.start(t); s.stop(t + decay + 0.02);
}
// body: a short sine that drops a little in pitch as it rings out
function body(c, t, freq, peak, decay, drop = 0.85) {
  const o = c.createOscillator(); o.type = "sine"; o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(freq * drop, t + decay);
  const g = c.createGain(); env(g, t, peak, 0.002, decay);
  o.connect(g).connect(bus); o.start(t); o.stop(t + decay + 0.02);
}

export const sfx = {
  // a soft click: a key or a toggle (pitch > 1 for "on", < 1 for "off")
  click(pitch = 1, at = 0) {
    const c = audio(); if (!c) return; const t = c.currentTime + at, p = pitch * jit();
    burst(c, t, 3000 * p, 2.2, 0.05, 0.012); body(c, t, 1150 * p, 0.03, 0.03);
  },
  // a rounder clack: a tap on a surface, a drop into place
  clack(pitch = 1, at = 0) {
    const c = audio(); if (!c) return; const t = c.currentTime + at, p = pitch * jit();
    burst(c, t, 1600 * p, 1.6, 0.06, 0.02); body(c, t, 240 * p, 0.07, 0.06, 0.7);
  },
  // a warm struck note for rewards (marimba-like)
  pluck(freq, at = 0, peak = 0.05, decay = 0.32) {
    const c = audio(); if (!c) return; const t = c.currentTime + at, f = freq * (1 + (Math.random() * 2 - 1) * 0.004);
    body(c, t, f, peak, decay, 0.998); body(c, t, f * 4, peak * 0.12, decay * 0.25, 0.999);
    burst(c, t, f * 3, 3, peak * 0.3, 0.008);
  },
  // a rising fifth: something worked
  win(at = 0) { this.pluck(523.25, at); this.pluck(783.99, at + 0.07, 0.045, 0.42); },
  // a major arpeggio: a bigger moment (an unlock, a full set done)
  fanfare(at = 0) { [523.25, 659.25, 783.99, 1046.5].forEach((f, k) => this.pluck(f, at + k * 0.075, 0.045 - k * 0.004, 0.32 + k * 0.08)); },
};
