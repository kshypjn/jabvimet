// Background music: plays /music.m4a (generated with Lyria) when present, otherwise a gentle generative
// santoor-style synth. Tap sounds are synthesised.
let ctx, master, musicGain, sfxGain, musicTimer, on = true;
let trackEl, trackGain, trackMode = null; // 'file' | 'synth'
const TRACK_VOL = 0.8;
const NOTES = [0, 2, 4, 7, 9]; // Bhupali-ish pentatonic (S R G P D)
const BASE = 261.63;
const f = (step) => BASE * Math.pow(2, (NOTES[((step % 5) + 5) % 5] + 12 * Math.floor(step / 5)) / 12);

export function initAudio() {
  if (ctx) return;
  ctx = new (window.AudioContext || window.webkitAudioContext)();
  master = ctx.createGain(); master.gain.value = 0.9; master.connect(ctx.destination);
  const verb = ctx.createConvolver(); verb.buffer = impulse(2.4); const vg = ctx.createGain(); vg.gain.value = 0.35;
  verb.connect(vg); vg.connect(master);
  musicGain = ctx.createGain(); musicGain.gain.value = 0.0; musicGain.connect(master); musicGain.connect(verb);
  sfxGain = ctx.createGain(); sfxGain.gain.value = 0.55; sfxGain.connect(master); sfxGain.connect(verb);
}
function impulse(sec) {
  const len = ctx.sampleRate * sec, b = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); }
  return b;
}
function pluck(freq, t, { dur = 1.6, vol = 0.18, type = 'triangle', dest = musicGain, bright = 3200 } = {}) {
  const o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain(), lp = ctx.createBiquadFilter();
  o.type = type; o.frequency.value = freq; o2.type = 'sine'; o2.frequency.value = freq * 2.005;
  lp.type = 'lowpass'; lp.frequency.setValueAtTime(bright, t); lp.frequency.exponentialRampToValueAtTime(600, t + dur);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
  const g2 = ctx.createGain(); g2.gain.value = 0.35;
  o.connect(lp); o2.connect(g2); g2.connect(lp); lp.connect(g); g.connect(dest);
  o.start(t); o2.start(t); o.stop(t + dur + 0.05); o2.stop(t + dur + 0.05);
}
// santoor-like tremolo pair
function santoor(step, t, vol = 0.1) { pluck(f(step), t, { vol, dur: 2.2 }); pluck(f(step), t + 0.07, { vol: vol * 0.6, dur: 1.8 }); }

let drone;
function startDrone() {
  if (drone) return;
  drone = [];
  [BASE / 2, BASE * 0.75, BASE / 2 * 1.002].forEach((fr, i) => {
    const o = ctx.createOscillator(), g = ctx.createGain(), lp = ctx.createBiquadFilter();
    o.type = 'sawtooth'; o.frequency.value = fr; lp.type = 'lowpass'; lp.frequency.value = 700;
    g.gain.value = 0.018 - i * 0.004; o.connect(lp); lp.connect(g); g.connect(musicGain); o.start(); drone.push(o);
  });
}
export function startMusic() {
  initAudio(); if (ctx.state === 'suspended') ctx.resume();
  if (trackMode) return;
  trackMode = 'file';
  trackEl = new Audio('/music.m4a');
  trackEl.loop = true; trackEl.preload = 'auto';
  trackGain = ctx.createGain(); trackGain.gain.value = 0; trackGain.connect(master);
  try { ctx.createMediaElementSource(trackEl).connect(trackGain); } catch (e) { /* plays unrouted */ }
  const fallback = () => { if (trackMode !== 'file') return; trackMode = 'synth'; trackEl.pause(); startSynth(); };
  trackEl.addEventListener('error', fallback, { once: true });
  trackEl.play().then(() => {
    trackGain.gain.cancelScheduledValues(ctx.currentTime);
    trackGain.gain.linearRampToValueAtTime(on ? TRACK_VOL : 0, ctx.currentTime + 2.5);
  }).catch(fallback);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { ctx.suspend(); if (trackMode === 'file') trackEl.pause(); }
    else { ctx.resume(); if (trackMode === 'file') trackEl.play().catch(() => {}); }
  });
}
function startSynth() {
  startDrone();
  musicGain.gain.cancelScheduledValues(ctx.currentTime);
  musicGain.gain.linearRampToValueAtTime(on ? 0.75 : 0, ctx.currentTime + 2);
  if (musicTimer) return;
  let step = 5, next = ctx.currentTime + 0.5;
  const phrase = () => {
    while (next < ctx.currentTime + 1.5) {
      const r = Math.random();
      step += r < 0.4 ? 1 : r < 0.75 ? -1 : r < 0.88 ? 2 : -2;
      step = Math.max(2, Math.min(12, step));
      santoor(step, next, 0.08);
      if (Math.random() < 0.18) santoor(step + 2, next + 0.25, 0.05);
      next += [0.5, 0.5, 0.75, 1, 1.5][Math.floor(Math.random() * 5)];
    }
  };
  musicTimer = setInterval(phrase, 300);
}
const musicLevel = () => (trackMode === 'file' ? [trackGain, TRACK_VOL] : [musicGain, 0.75]);
export function setSound(v) {
  on = v; if (!ctx) return;
  const t = ctx.currentTime;
  const [mg, lvl] = musicLevel();
  if (mg) { mg.gain.cancelScheduledValues(t); mg.gain.linearRampToValueAtTime(v ? lvl : 0, t + 0.6); }
  sfxGain.gain.cancelScheduledValues(t); sfxGain.gain.linearRampToValueAtTime(v ? 0.55 : 0, t + 0.3);
}
export const soundOn = () => on;
export function duckMusic(sec = 4) {
  if (!ctx || !on) return; const t = ctx.currentTime;
  const [mg, lvl] = musicLevel(); if (!mg) return;
  mg.gain.cancelScheduledValues(t); mg.gain.linearRampToValueAtTime(lvl * 0.16, t + 0.3); mg.gain.linearRampToValueAtTime(lvl, t + sec);
}

const now = () => (ctx ? ctx.currentTime : 0);
export const sfx = {
  chime() { if (!ctx) return; const t = now(); [9, 11, 13].forEach((s, i) => pluck(f(s), t + i * 0.07, { vol: 0.12, dur: 1.4, type: 'sine', dest: sfxGain, bright: 6000 })); },
  bell() {
    if (!ctx) return; const t = now();
    [1, 2.76, 5.4, 8.93].forEach((m, i) => pluck(620 * m, t, { vol: 0.16 / (i + 1), dur: 2.6 - i * 0.4, type: 'sine', dest: sfxGain, bright: 9000 }));
  },
  drum(n = 4) {
    if (!ctx) return; const t0 = now();
    for (let i = 0; i < n; i++) {
      const t = t0 + i * 0.18 + (i % 2 ? 0.04 : 0);
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.setValueAtTime(i % 2 ? 180 : 95, t); o.frequency.exponentialRampToValueAtTime(i % 2 ? 140 : 55, t + 0.2);
      g.gain.setValueAtTime(0.5, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
      o.connect(g); g.connect(sfxGain); o.start(t); o.stop(t + 0.35);
    }
  },
  pop() { if (!ctx) return; const t = now(); pluck(880, t, { vol: 0.12, dur: 0.25, type: 'sine', dest: sfxGain }); pluck(1320, t + 0.06, { vol: 0.08, dur: 0.3, type: 'sine', dest: sfxGain }); },
  tweet() {
    if (!ctx) return; const t0 = now();
    for (let i = 0; i < 3; i++) {
      const t = t0 + i * 0.13, o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(2600, t); o.frequency.exponentialRampToValueAtTime(4200, t + 0.06); o.frequency.exponentialRampToValueAtTime(3000, t + 0.1);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.07, t + 0.01); g.gain.exponentialRampToValueAtTime(0.001, t + 0.11);
      o.connect(g); g.connect(sfxGain); o.start(t); o.stop(t + 0.12);
    }
  },
  clink() { if (!ctx) return; const t = now(); [2093, 2637, 3136].forEach((fr, i) => pluck(fr, t + i * 0.05, { vol: 0.07, dur: 1.2, type: 'sine', dest: sfxGain, bright: 9000 })); },
  honk() {
    if (!ctx) return; const t0 = now();
    for (const [st, len] of [[0, 0.18], [0.24, 0.32]]) for (const fr of [415, 523]) {
      const o = ctx.createOscillator(), g = ctx.createGain(), lp = ctx.createBiquadFilter();
      o.type = 'square'; o.frequency.value = fr; lp.type = 'lowpass'; lp.frequency.value = 1800;
      g.gain.setValueAtTime(0, t0 + st); g.gain.linearRampToValueAtTime(0.06, t0 + st + 0.01); g.gain.setValueAtTime(0.06, t0 + st + len); g.gain.linearRampToValueAtTime(0, t0 + st + len + 0.04);
      o.connect(lp); lp.connect(g); g.connect(sfxGain); o.start(t0 + st); o.stop(t0 + st + len + 0.06);
    }
  },
  whoosh() {
    if (!ctx) return; const t = now(); const len = 0.6 * ctx.sampleRate, b = ctx.createBuffer(1, len, ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / len);
    const s = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), g = ctx.createGain();
    bp.type = 'bandpass'; bp.frequency.setValueAtTime(400, t); bp.frequency.exponentialRampToValueAtTime(2400, t + 0.5); g.gain.value = 0.25;
    s.buffer = b; s.connect(bp); bp.connect(g); g.connect(sfxGain); s.start(t);
  },
  fire() {
    if (!ctx) return; const t = now(); const len = 1.2 * ctx.sampleRate, b = ctx.createBuffer(1, len, ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() < 0.004 ? (Math.random() * 2 - 1) : (Math.random() * 2 - 1) * 0.15) * (1 - i / len);
    const s = ctx.createBufferSource(), lp = ctx.createBiquadFilter(), g = ctx.createGain();
    lp.type = 'lowpass'; lp.frequency.value = 1800; g.gain.value = 0.6; s.buffer = b; s.connect(lp); lp.connect(g); g.connect(sfxGain); s.start(t);
  },
  // short melodies (gramophone / piano)
  tune(kind = 'piano') {
    if (!ctx) return; duckMusic(6); const t0 = now();
    const mel = kind === 'piano' ? [7, 9, 10, 9, 7, 5, 7, 4, 5, 7, 9, 7] : [5, 7, 9, 7, 9, 10, 9, 7, 5, 4, 5, 7];
    mel.forEach((s, i) => {
      pluck(f(s), t0 + i * 0.32, { vol: 0.14, dur: kind === 'piano' ? 2 : 0.9, type: kind === 'piano' ? 'triangle' : 'square', dest: sfxGain, bright: kind === 'piano' ? 3500 : 1600 });
      if (i % 4 === 0) pluck(f(s - 5), t0 + i * 0.32, { vol: 0.08, dur: 2, type: 'triangle', dest: sfxGain, bright: 1500 });
    });
    return mel.length * 0.32;
  },
};
