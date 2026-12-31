// All sound is made here: wind, a big drum for knocks, a plucked string for ink drops.
let ac = null, out, wind, windF, noise, muted = false, step = 0;
const SCALE = [392, 440, 523.25, 587.33, 659.25, 783.99, 880, 1046.5];
export function wake() {
  if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
  const C = window.AudioContext || window.webkitAudioContext; if (!C) return; try { ac = new C(); } catch { return; }
  const limit = ac.createDynamicsCompressor(); out = ac.createGain(); out.gain.value = muted ? 0 : 0.8; out.connect(limit); limit.connect(ac.destination);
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
export const swish = (f = 1) => { if (ac) burst(1500 + 900 * f, 0.13, 0.22, 'bandpass'); };
export const bell = (n = 1) => { if (ac) for (let i = 0; i < n; i++) { tone(1180, 1174, 1.3, 0.16, 'sine', i * 0.22); tone(1890, 1880, 0.7, 0.07, 'sine', i * 0.22); } };
export const crack = v => { if (ac) { burst(3200, 0.05, 0.5 * v, 'highpass'); knock(6 + 9 * v); } };
export const tell = () => { if (ac) tone(130, 116, 0.18, 0.09, 'triangle'); };
