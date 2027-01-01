// All sound is made here: wind, a big drum for knocks, a plucked string for ink drops.
let ac = null, mist, out, wind, windF, noise, muted = false, step = 0;
const SCALE = [392, 440, 523.25, 587.33, 659.25, 783.99, 880, 1046.5];
export function wake() {
  if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
  const C = window.AudioContext || window.webkitAudioContext; if (!C) return; try { ac = new C(); } catch { return; }
  const limit = ac.createDynamicsCompressor(); out = ac.createGain(); out.gain.value = muted ? 0 : 0.8; mist = ac.createBiquadFilter(); mist.type = 'lowpass'; mist.frequency.value = 18000; out.connect(mist); mist.connect(limit); limit.connect(ac.destination);
  noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = noise.getChannelData(0); let b = 0; for (let i = 0; i < d.length; i++) { b = 0.86 * b + 0.14 * (Math.random() * 2 - 1); d[i] = b * 2.2; }
  const s = ac.createBufferSource(); s.buffer = noise; s.loop = true; windF = ac.createBiquadFilter(); windF.type = 'bandpass'; windF.Q.value = 0.8; wind = ac.createGain(); wind.gain.value = 0; s.connect(windF); windF.connect(wind); wind.connect(out); s.start();
}
export const setMuted = m => { muted = m; if (ac) out.gain.setTargetAtTime(m ? 0 : 0.8, ac.currentTime, 0.03); };
export const pause = p => { if (ac) p ? ac.suspend() : ac.resume(); };
export function blow(speed, air) { if (!ac) return; const t = ac.currentTime, v = Math.min(1, speed / 28); wind.gain.setTargetAtTime(v * v * (air ? 0.55 : 0.3), t, 0.12); windF.frequency.setTargetAtTime(260 + 900 * v, t, 0.15); }
function tone(f0, f1, len, vol, type = 'sine', at = 0) { const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + len * 0.6); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + len); o.connect(g); g.connect(out); o.start(t); o.stop(t + len + 0.05); }
function burst(freq, len, vol, type = 'lowpass') { const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime; s.buffer = noise; f.type = type; f.frequency.value = freq; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len); s.connect(f); f.connect(g); g.connect(out); s.start(t, Math.random()); s.stop(t + len + 0.05); }
export const knock = f => { if (!ac) return; const v = Math.min(1, f / 16); tone(95 + 50 * Math.random(), 48, 0.16 + 0.25 * v, 0.12 + 0.55 * v); burst(500 + 900 * v, 0.09 + 0.08 * v, 0.12 + 0.3 * v); };
export const drum = () => { if (!ac) return; tone(150, 58, 0.9, 0.9); tone(76, 40, 1.1, 0.6); burst(1400, 0.08, 0.5); };
export const pluck = () => { if (!ac) return; const f = SCALE[step++ % SCALE.length]; tone(f, f * 0.998, 0.5, 0.17, 'triangle'); tone(f * 2, f * 2, 0.18, 0.06, 'triangle'); };
export const calm = () => { step = 0; };
export const poof = () => { if (ac) burst(2400, 0.35, 0.5, 'bandpass'); };
export const leap = () => { if (ac) { tone(180, 420, 0.2, 0.18, 'triangle'); burst(900, 0.12, 0.18); } };
export const finish = best => { if (!ac) return; const n = best ? [392, 523.25, 659.25, 783.99] : [440, 392, 329.63]; n.forEach((f, i) => tone(f, f * 0.997, 0.8, 0.18, 'triangle', i * 0.13)); if (best) drum(); };

/* ---- Fallstudie: materials, slow motion and the drums underneath ---- */
export const muffle = on => { if (ac) mist.frequency.setTargetAtTime(on ? 420 : 18000, ac.currentTime, on ? 0.04 : 0.09); };
export const gong = (v = 1) => { if (!ac) return; for (const [k, a, l] of [[1, 0.5, 4.5], [1.48, 0.3, 3.6], [2.09, 0.24, 3], [2.56, 0.16, 2.2], [3.9, 0.1, 1.4], [5.3, 0.06, 0.8]]) tone(98 * k, 97 * k, l, a * v); burst(2600, 0.5, 0.35 * v, 'bandpass'); drum(); };
export const bell = (n = 0) => { if (!ac) return; const f = SCALE[n % SCALE.length] * 1.5; tone(f, f, 1.6, 0.16); tone(f * 2.76, f * 2.76, 0.9, 0.07); tone(f * 5.4, f * 5.4, 0.3, 0.04); };
export const crack = () => { if (!ac) return; burst(1900, 0.1, 0.9, 'bandpass'); tone(210, 70, 0.14, 0.4, 'square'); setTimeout(() => ac && burst(900, 0.16, 0.5, 'bandpass'), 45); };
export const shatter = () => { if (!ac) return; burst(5200, 0.28, 0.55, 'highpass'); for (let i = 0; i < 5; i++) { const f = 1900 + Math.random() * 3200; tone(f, f * 0.98, 0.16 + Math.random() * 0.2, 0.05, 'sine', Math.random() * 0.16); } };
export const rip = () => { if (ac) burst(3400, 0.22, 0.5, 'bandpass'); };
export const boom = () => { if (!ac) return; tone(110, 30, 1.1, 1); burst(420, 0.8, 1.2); burst(2200, 0.18, 0.5); };
export const boing = () => { if (!ac) return; tone(120, 68, 0.5, 0.8); tone(240, 360, 0.16, 0.14, 'triangle'); burst(800, 0.06, 0.35); };
export const twang = p => { if (!ac) return; tone(160 + 160 * p, 70 + 60 * p, 0.28, 0.3, 'sawtooth'); burst(1500 + 1500 * p, 0.16, 0.35, 'bandpass'); };
export const stamp = () => { if (!ac) return; tone(140, 52, 0.25, 0.7); burst(700, 0.06, 0.6); };
export const combo = n => { if (!ac) return; const f = SCALE[Math.min(7, n % 8)] * (n > 7 ? 2 : 1); tone(f, f * 0.998, 0.45, 0.15, 'triangle'); };
let beatAt = 0, beat = 0, heat = 0, on = false, note = 3;
/** intensity 0..1, called every frame; notes are placed a little ahead on the audio clock */
export function music(playing, intensity) {
  if (!ac || ac.state !== 'running') return; heat += (intensity - heat) * 0.03; const t = ac.currentTime; if (!playing) { on = false; return; } if (!on || beatAt < t - 0.4) { on = true; beatAt = t + 0.08; beat = 0; }
  while (beatAt < t + 0.14) {
    const s = beat % 16, bar = Math.floor(beat / 16), d = beatAt - t, hit = (f, v, l = 0.34) => tone(f, f * 0.52, l, v, 'sine', d);
    if (s === 0) hit(92, 0.34, 0.6); if (s === 10 || (s === 6 && heat > 0.18)) hit(80, 0.2); if (heat > 0.3 && s % 4 === 2) hit(190, 0.07, 0.1); if (heat > 0.5 && (s === 3 || s === 13 || s === 14)) hit(128, 0.16, 0.2); if (heat > 0.75 && s % 2) hit(240, 0.06, 0.08);
    if ([0, 3, 6, 8, 11, 14][(bar * 5 + s) % 6] === s || (heat > 0.4 && s % 4 === 0)) { note = Math.max(0, Math.min(7, note + Math.floor(Math.random() * 4) - (note > 4 ? 2 : 1))); const f = SCALE[note] / 2; tone(f, f * 0.996, 0.7, 0.045 + 0.03 * heat, 'triangle', d); tone(f * 2.01, f * 2, 0.16, 0.014, 'sawtooth', d); }
    beat++; beatAt += 60 / (88 + 26 * heat) / 4;
  }
}
