// All sound is made here: wind, a big drum for knocks, a plucked string for ink drops.
let hush = 0, ac = null, out, wind, windF, noise, muted = false, step = 0;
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

/* the voices of the apparatuses */
const gap = (ms, f) => setTimeout(() => ac && f(), ms);
export const SFX = {
  whoosh: () => burst(1500, 0.28, 0.35, 'bandpass'), boing: () => { tone(120, 66, 0.5, 0.7); tone(250, 380, 0.18, 0.14, 'triangle'); }, clang: () => { for (const [f, v, l] of [[620, 0.3, 1.1], [1480, 0.16, 0.8], [2390, 0.1, 0.5]]) tone(f, f * 0.99, l, v); burst(3200, 0.05, 0.5, 'highpass'); },
  crack: () => { burst(1900, 0.1, 0.9, 'bandpass'); tone(210, 70, 0.14, 0.4, 'square'); }, whistle: () => tone(1500, 420, 0.95, 0.12), chord: () => { [65, 98, 131, 156, 185, 262, 277, 392].forEach((f, i) => tone(f, f * 0.997, 2.4, 0.13, 'triangle', i * 0.012)); burst(900, 0.4, 0.9); },
  grind: () => { for (let i = 0; i < 9; i++) gap(i * 120, () => { tone(74, 66, 0.12, 0.2, 'sawtooth'); burst(700, 0.08, 0.2); }); }, thud: () => { tone(120, 42, 0.4, 0.9); burst(600, 0.12, 0.7); }, creak: () => { tone(180, 320, 0.5, 0.05, 'sawtooth'); tone(300, 210, 0.4, 0.04, 'sawtooth', 0.3); },
  horn: () => { for (const k of [0, 0.22]) { tone(392, 390, 0.17, 0.16, 'square', k); tone(494, 492, 0.17, 0.13, 'square', k); } }, screech: () => { tone(1250, 760, 0.55, 0.07, 'sawtooth'); burst(2800, 0.5, 0.3, 'bandpass'); }, hoot: () => { for (const f of [311, 370, 466]) tone(f, f * 0.99, 0.9, 0.12, 'triangle'); burst(1900, 0.8, 0.2, 'bandpass'); },
  rumble: () => { for (let i = 0; i < 8; i++) gap(i * 110, () => { tone(60 + 12 * (i % 3), 38, 0.2, 0.3); burst(260, 0.14, 0.4); }); }, tock: () => { tone(840, 520, 0.09, 0.3, 'triangle'); burst(1600, 0.04, 0.4, 'bandpass'); }, bell: () => { tone(880, 879, 1.6, 0.16); tone(2428, 2426, 0.9, 0.07); }, snort: () => { burst(420, 0.3, 0.9, 'bandpass'); gap(240, () => burst(360, 0.35, 0.9, 'bandpass')); },
  hiss: () => burst(5200, 0.9, 0.3, 'highpass'), boom: () => { tone(110, 30, 1.1, 1); burst(420, 0.8, 1.2); burst(2200, 0.18, 0.5); }, twang: () => { tone(190, 72, 0.4, 0.34, 'sawtooth'); burst(1500, 0.14, 0.35, 'bandpass'); }, hum: () => { tone(52, 104, 2, 0.2, 'sawtooth'); tone(104, 208, 2, 0.08, 'triangle'); }, splash: () => { burst(1100, 0.4, 0.6, 'bandpass'); burst(3400, 0.25, 0.25, 'highpass'); },
  clack: () => { tone(520, 260, 0.07, 0.35, 'square'); burst(1300, 0.05, 0.5); }, zap: () => { for (let i = 0; i < 7; i++) gap(i * 28, () => { tone(900 + 1700 * Math.random(), 120, 0.07, 0.2, 'sawtooth'); burst(4200, 0.04, 0.4, 'highpass'); }); gap(120, () => tone(70, 32, 1.2, 0.8)); }, buzz: () => { for (let i = 0; i < 7; i++) tone(205 + 20 * (i % 3), 232 - 18 * (i % 2), 0.45, 0.06, 'sawtooth', i * 0.38); }, sting: () => tone(1900, 900, 0.09, 0.14, 'triangle'),
};
export const play = k => { if (!ac || !SFX[k]) return; const t = ac.currentTime; if (k === 'whoosh' && t < hush) return; hush = t + 0.12; SFX[k](); };
