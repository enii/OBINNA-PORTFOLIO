// Fit Fight — sound effects, made in the browser (no audio files).
let ctx = null, master = null, muted = false;
try { muted = localStorage.getItem('ff-muted') === '1'; } catch { /* private mode */ }

function init() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain(); master.gain.value = muted ? 0 : 0.5; master.connect(ctx.destination);
  return ctx;
}
export function unlock() { init(); if (ctx && ctx.state === 'suspended') ctx.resume(); }
export function isMuted() { return muted; }
export function setMuted(m) {
  muted = m;
  try { localStorage.setItem('ff-muted', m ? '1' : '0'); } catch { /* ignore */ }
  if (master) master.gain.value = m ? 0 : 0.5;
}

function noise(dur) {
  const b = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * dur), ctx.sampleRate);
  const d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const s = ctx.createBufferSource(); s.buffer = b; return s;
}
function env(g, t, a, peak, d) {
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
}

export function play(name, vol = 1) {
  if (!init() || muted) return;
  const t = ctx.currentTime;
  const out = ctx.createGain(); out.gain.value = vol; out.connect(master);
  if (name === 'whoosh') {
    const n = noise(0.25), f = ctx.createBiquadFilter(), g = ctx.createGain();
    f.type = 'bandpass'; f.Q.value = 1.2; f.frequency.setValueAtTime(500, t); f.frequency.exponentialRampToValueAtTime(2400, t + 0.15);
    env(g, t, 0.03, 0.35, 0.18); n.connect(f).connect(g).connect(out); n.start(t); n.stop(t + 0.25);
  } else if (name === 'hit' || name === 'bighit') {
    const big = name === 'bighit';
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(big ? 140 : 180, t); o.frequency.exponentialRampToValueAtTime(45, t + 0.18);
    env(g, t, 0.005, big ? 1.0 : 0.8, 0.2); o.connect(g).connect(out); o.start(t); o.stop(t + 0.25);
    const n = noise(0.12), f = ctx.createBiquadFilter(), g2 = ctx.createGain();
    f.type = 'lowpass'; f.frequency.value = 2600; env(g2, t, 0.002, 0.6, 0.08);
    n.connect(f).connect(g2).connect(out); n.start(t); n.stop(t + 0.12);
  } else if (name === 'jump') {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'triangle'; o.frequency.setValueAtTime(260, t); o.frequency.exponentialRampToValueAtTime(620, t + 0.12);
    env(g, t, 0.01, 0.25, 0.12); o.connect(g).connect(out); o.start(t); o.stop(t + 0.16);
  } else if (name === 'land') {
    const n = noise(0.1), f = ctx.createBiquadFilter(), g = ctx.createGain();
    f.type = 'lowpass'; f.frequency.value = 500; env(g, t, 0.004, 0.4, 0.08); n.connect(f).connect(g).connect(out); n.start(t); n.stop(t + 0.1);
  } else if (name === 'ko') {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'square'; o.frequency.setValueAtTime(520, t); o.frequency.exponentialRampToValueAtTime(70, t + 0.7);
    env(g, t, 0.01, 0.18, 0.7); o.connect(g).connect(out); o.start(t); o.stop(t + 0.75);
  } else if (name === 'click') {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'triangle'; o.frequency.value = 880; env(g, t, 0.003, 0.2, 0.06); o.connect(g).connect(out); o.start(t); o.stop(t + 0.08);
  } else if (name === 'join') {
    [523, 659, 784].forEach((f, i) => {
      const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'triangle'; o.frequency.value = f;
      env(g, t + i * 0.07, 0.01, 0.15, 0.15); o.connect(g).connect(out); o.start(t + i * 0.07); o.stop(t + i * 0.07 + 0.2);
    });
  }
}
