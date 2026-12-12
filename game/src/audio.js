// audio.js — tiny WebAudio synth: card snaps, hits, blocks, coins and a low
// ember drone under everything. No audio files, nothing loads off disk.

let ctx = null;
let enabled = true;

function ensure() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null) {
  if (!enabled || !ensure()) return;
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  amp.gain.setValueAtTime(gain, t);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(amp).connect(ctx.destination);
  osc.start(t); osc.stop(t + dur + 0.02);
}

function noise(dur, gain = 0.1, freq = 900) {
  if (!enabled || !ensure()) return;
  const t = ctx.currentTime;
  const len = Math.floor(ctx.sampleRate * dur);
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource(); src.buffer = buffer;
  const filter = ctx.createBiquadFilter(); filter.type = 'bandpass'; filter.frequency.value = freq;
  const amp = ctx.createGain(); amp.gain.value = gain;
  src.connect(filter).connect(amp).connect(ctx.destination);
  src.start(t);
}

export const sfx = {
  card: () => noise(0.09, 0.07, 2400),
  hit: () => { noise(0.16, 0.16, 500); tone(120, 0.18, 'triangle', 0.14, 55); },
  block: () => tone(320, 0.14, 'square', 0.05, 210),
  burn: () => noise(0.3, 0.08, 1400),
  coin: () => { tone(1180, 0.09, 'sine', 0.09); setTimeout(() => tone(1560, 0.14, 'sine', 0.09), 70); },
  heal: () => tone(520, 0.35, 'sine', 0.08, 780),
  hurt: () => tone(200, 0.22, 'sawtooth', 0.07, 90),
  win: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.4, 'triangle', 0.1), i * 130)),
  lose: () => [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.5, 'triangle', 0.1), i * 180)),
  click: () => tone(700, 0.05, 'sine', 0.05),
};

export function toggleSound() {
  enabled = !enabled;
  if (enabled) sfx.click();
  return enabled;
}
