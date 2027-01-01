// A walk cycle worked out from the feet up. The foot on the floor travels back at one even speed and rolls from heel to
// toe, the free foot swings through without touching, and the pelvis rides as high as the legs allow. phase 0..1 is one
// full cycle, two steps. At 0 the left heel meets the floor. The figure walks on the spot; travel() is the way it covers.
import { Vector3 as V, Quaternion as Q, Euler } from 'three';
import * as S from './skeleton.js';

const D = Math.PI / 180, TAU = Math.PI * 2, HEEL = -0.24, TOE = 0.82, LAND = 0.6, mod = x => ((x % 1) + 1) % 1, wave = x => Math.cos(x * TAU);
/** step: heel to heel, in leg lengths. ride: how much of the rise over the standing leg shows. dip: give in the knee on landing, in heads. lift: height of the free foot. arms, sway, twist, hips: degrees. */
export const WALKS = {
  Normal: { step: 0.66, ride: 0.85, dip: 0.09, lift: 0.1, lean: 3, chest: 1, arms: 26, elbow: 12, twist: 7, hips: 4, sway: 0.13, apart: 0.17, out: 7, head: 0, bend: 0.9985, secs: 1.1, heel: 18, push: 46 },
  Tired: { step: 0.46, ride: 0.7, dip: 0.07, lift: 0.03, lean: 8, chest: 20, arms: 11, elbow: 9, twist: 4, hips: 3, sway: 0.2, apart: 0.22, out: 11, head: 18, bend: 0.993, secs: 1.6, heel: 7, push: 30 },
  Proud: { step: 0.72, ride: 0.95, dip: 0.1, lift: 0.16, lean: -3, chest: -9, arms: 38, elbow: 16, twist: 9, hips: 5, sway: 0.13, apart: 0.16, out: 9, head: -5, bend: 0.9988, secs: 1.05, heel: 22, push: 50 },
  Sneaking: { step: 0.56, ride: 0.5, dip: 0.04, lift: 0.5, lean: 20, chest: 20, arms: 16, elbow: 82, twist: 5, hips: 2, sway: 0.18, apart: 0.16, out: 5, head: -20, bend: 0.87, secs: 2.4, heel: -14, push: 24 },
};
/** The drawings an animator sets first, twice per cycle. */
export const KEYS = [['Contact', 0], ['Down', 0.08], ['Passing', 0.29], ['Up', 0.4]];
export const keyAt = t => { const h = mod(t) * 2 % 1 / 2; let best = KEYS[0][0], d = 1; for (const [n, k] of [...KEYS, [KEYS[0][0], 0.5]]) if (Math.abs(h - k) < d) { d = Math.abs(h - k); best = n; } return best; };

/** Smooth, never past its keys: [[place, value], ...] round one turn. */
function track(keys) {
  const n = keys.length, at = i => keys[((i % n) + n) % n][0] + Math.floor(i / n), val = i => keys[((i % n) + n) % n][1], slope = i => (val(i + 1) - val(i)) / (at(i + 1) - at(i));
  const m = i => { const a = slope(i - 1), b = slope(i); return a * b <= 0 ? 0 : 2 * a * b / (a + b); };
  return t => { t = mod(t); let i = n - 1; while (i > 0 && at(i) > t) i--; const w = at(i + 1) - at(i), u = (t - at(i)) / w, u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * val(i) + (u3 - 2 * u2 + u) * w * m(i) + (3 * u2 - 2 * u3) * val(i + 1) + (u3 - u2) * w * m(i + 1); };
}

function plan(style, p) {
  const o = WALKS[style], leg = 3.6 * p.legs, step = o.step * leg, way = step * 2; // one cycle covers two steps
  const pitch = track(o.heel > 0 ? [[0, -o.heel], [0.09, 0], [0.36, 0], [LAND, o.push], [0.67, o.push + 6], [0.82, 4], [0.94, -o.heel]] : [[0, -o.heel], [0.1, 0], [0.42, 0], [LAND, o.push], [0.67, o.push + 4], [0.85, 12]]);
  // ankle against the spot where the flat foot would have it, once rolled over heel or toe
  const roll = (a, pivot) => { const c = Math.cos(a), s = Math.sin(a); return [pivot - pivot * c + S.FOOT_H * s, 0]; };
  const down = t => { const a = pitch(t) * D; return 0.5 * way * LAND - way * t + roll(a, a < 0 ? HEEL : TOE)[0]; };
  const e = 1e-3, v0 = (down(LAND) - down(LAND - e)) / e * 0.55, v1 = (down(e) - down(0)) / e * 0.4, z0 = down(LAND), z1 = down(0), span = 1 - LAND;
  const foot = t => {
    t = mod(t); const a = pitch(t) * D, c = Math.cos(a), s = Math.sin(a), low = Math.min(...[HEEL, TOE].map(z => -S.FOOT_H * c - z * s)); // lowest point of the sole under the ankle
    if (t < LAND) return { z: down(t), y: -low, a };
    const u = (t - LAND) / span, u2 = u * u, u3 = u2 * u; return { z: (2 * u3 - 3 * u2 + 1) * z0 + (u3 - 2 * u2 + u) * span * v0 + (3 * u2 - 2 * u3) * z1 + (u3 - u2) * span * v1, y: -low + o.lift * Math.sin(Math.PI * u) ** 2, a };
  };
  return { o, way, foot, leg, height: () => 0 };
}

/** Everything but the legs. */
function trunk(pl, t, p) {
  const { o } = pl, P = S.blankPose(p), swing = wave(t), late = wave(t - 0.04), tilt = o.hips * Math.sin((t - 0.02) * TAU), turn = -o.twist * swing;
  const set = (n, ...v) => { P.q[n] = S.toQuat(n, v); };
  // the hip drops on the side of the free leg; the ribs lean and turn the other way; the head looks ahead
  set('pelvis', o.lean, -tilt, turn); set('chest', o.chest + 1.5 * wave(2 * t - 0.2), tilt * 1.5, -turn * 2.3); set('neck', o.head / 2 + (o.chest > 9 ? -4 : 0), -tilt * 0.25, turn * 0.65); set('head', o.head / 2, -tilt * 0.25, turn * 0.65);
  for (const [s, k] of [['L', -1], ['R', 1]]) { const f = k * swing, g = k * late; set('arm' + s, o.arms * f + (o.elbow > 60 ? 24 : (o.lean + o.chest) * 0.85 - 2), o.elbow > 60 ? 14 : 7, 8); set('fore' + s, o.elbow + o.arms * 0.3 * (1 + g)); set('hand' + s, 8 + 6 * g, 0, 0); set('thigh' + s, 78, 2, 0); set('shin' + s, 90); }
  P.root.set(o.sway * Math.sin((t + 0.02) * TAU) * p.hips, pl.height(t), 0); return P;
}
const sole = (pl, t, s, p) => { const k = s === 'L' ? 1 : -1, f = pl.foot(s === 'L' ? t : t + 0.5); return { at: new V(k * pl.o.apart * p.hips, f.y, f.z), q: new Q().setFromEuler(new Euler(f.a, k * pl.o.out * D, 0, 'YXZ')) }; };

const kept = new Map();
function ready(style, p) {
  const key = style + JSON.stringify(p); let pl = kept.get(key); if (pl) return pl;
  // the hips ride over the standing leg as over a spoke: as high as both legs allow, smoothed, flattened, and with a dip as the weight lands
  pl = plan(style, p); const N = 64, W1 = 2, room = [], { o } = pl;
  for (let i = 0; i < N; i++) { let top = Infinity; for (const half of [0, 0.5]) { const t = i / N / 2 + half, P = trunk(pl, t, p), W = S.fk(P, p); for (const s of ['L', 'R']) { const h = W['thigh' + s].p, f = sole(pl, t, s, p).at; top = Math.min(top, f.y + Math.sqrt((pl.leg * o.bend) ** 2 - (h.x - f.x) ** 2 - (h.z - f.z) ** 2) - h.y); } } room.push(top); }
  const at = (a, i) => a[((i % N) + N) % N], span = [...Array(W1 * 2 + 1).keys()].map(k => k - W1), low = room.map((_, i) => Math.min(...span.map(k => at(room, i + k)))), soft = low.map((_, i) => span.reduce((a, k) => a + at(low, i + k) * (W1 + 1 - Math.abs(k)), 0) / (W1 + 1) ** 2), base = Math.min(...soft);
  const line = soft.map((v, i) => base + (v - base) * o.ride - o.dip * (0.5 + 0.5 * wave(i / N - 0.18)) ** 4);
  pl.height = t => { const x = mod(t * 2) * N, i = Math.floor(x), u = x - i, [a, b, c, d] = [-1, 0, 1, 2].map(k => at(line, i + k)); return b + 0.5 * u * (c - a + u * (2 * a - 5 * b + 4 * c - d + u * (3 * (b - c) + d - a))); };
  if (kept.size > 40) kept.clear(); kept.set(key, pl); return pl;
}

/** The figure at one moment of the cycle. */
export function walk(style, t, p = S.PROPS) {
  const pl = ready(style, p), P = trunk(pl, t, p);
  for (const s of ['L', 'R']) { const f = sole(pl, t, s, p), n = 'foot' + s; S.reach(P, p, n, f.at); P.q[n] = S.fk(P, p)['shin' + s].q.invert().multiply(f.q).normalize(); }
  return P;
}
/** Heads covered by one cycle. */
export const travel = (style, p = S.PROPS) => ready(style, p).way;
