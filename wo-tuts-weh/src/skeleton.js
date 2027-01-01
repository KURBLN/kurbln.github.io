// The figure as pure maths: joints, forward kinematics, limb solving, photo landmarks -> pose, balance.
// Units are head-heights. +y up, +z the way the figure faces, +x the figure's own left.
import { Vector3 as V, Quaternion as Q, Euler, Matrix4, MathUtils } from 'three';

const D = MathUtils.DEG2RAD, R = MathUtils.RAD2DEG;
export const FOOT_H = 0.28;
export const PROPS = { torso: 1, shoulders: 1, hips: 1, arms: 1, legs: 1, head: 1, bulk: 1, form: 0 };
// form runs from 0, the male build, to 1, the female build; the other values are the usual differences in proportion
export const FIGURES = { male: { ...PROPS }, female: { torso: 0.97, shoulders: 0.88, hips: 1.06, arms: 0.95, legs: 1, head: 0.98, bulk: 0.93, form: 1 } };
export const PROP_RANGE = [0.75, 1.3];

const side = s => (s === 'L' ? 1 : -1);
// kind decides how the three sliders map to rotation axes
export const JOINTS = {
  pelvis: { parent: null, kind: 'mass', label: 'Pelvis' },
  chest: { parent: 'pelvis', kind: 'mass', label: 'Ribcage' },
  neck: { parent: 'chest', kind: 'mass', label: 'Neck' },
  head: { parent: 'neck', kind: 'mass', label: 'Head' },
};
for (const s of ['L', 'R']) {
  const w = s === 'L' ? 'Left ' : 'Right ';
  Object.assign(JOINTS, {
    ['arm' + s]: { parent: 'chest', kind: 'limb', side: side(s), label: w + 'upper arm' },
    ['fore' + s]: { parent: 'arm' + s, kind: 'elbow', side: side(s), label: w + 'forearm' },
    ['hand' + s]: { parent: 'fore' + s, kind: 'hand', side: side(s), label: w + 'hand' },
    ['thigh' + s]: { parent: 'pelvis', kind: 'limb', side: side(s), label: w + 'thigh' },
    ['shin' + s]: { parent: 'thigh' + s, kind: 'knee', side: side(s), label: w + 'shin' },
    ['foot' + s]: { parent: 'shin' + s, kind: 'foot', side: side(s), label: w + 'foot' },
  });
}
export const NAMES = Object.keys(JOINTS);

export const SLIDERS = {
  mass: [['Bend forward', -90, 90], ['Tilt to its left', -60, 60], ['Turn to its left', -90, 90]],
  limb: [['Swing forward', -70, 180], ['Raise outward', -45, 120], ['Roll inward', -90, 90]],
  elbow: [['Bend', 0, 150]],
  knee: [['Bend', 0, 150]],
  hand: [['Curl to palm', -90, 80], ['Side to side', -30, 30], ['Twist', -120, 120]],
  foot: [['Point toes', -30, 60], ['Roll outward', -30, 30], ['Turn out', -40, 40]],
};
const ORDER = { mass: 'YXZ', limb: 'XZY', elbow: 'XZY', knee: 'XZY', hand: 'YXZ', foot: 'YXZ' };

/** Slider degrees -> local rotation. */
export function toQuat(name, v) {
  const { kind, side: s } = JOINTS[name], [a, b = 0, c = 0] = v.map(x => x * D);
  const e = {
    mass: [a, c, -b], limb: [-a, -(s * c), s * b], elbow: [-a, 0, 0], knee: [a, 0, 0],
    hand: [b, s * c, -s * a], foot: [a, s * c, s * b],
  }[kind];
  return new Q().setFromEuler(new Euler(...e, ORDER[kind]));
}
/** Local rotation -> slider degrees. */
export function fromQuat(name, q) {
  const { kind, side: s } = JOINTS[name], e = new Euler().setFromQuaternion(q, ORDER[kind]);
  return {
    mass: [e.x, -e.z, e.y], limb: [-e.x, s * e.z, -s * e.y], elbow: [-e.x], knee: [e.x],
    hand: [-s * e.z, e.x, s * e.y], foot: [e.x, s * e.z, s * e.y],
  }[kind].map(x => x * R);
}

export const lengths = p => ({ arm: 1.35 * p.arms, fore: 1.1 * p.arms, thigh: 1.85 * p.legs, shin: 1.75 * p.legs });
export const hipHeight = p => FOOT_H + 3.6 * p.legs;

export const blankPose = (p = PROPS) => ({ root: new V(0, hipHeight(p), 0), q: Object.fromEntries(NAMES.map(n => [n, new Q()])) });
export const clonePose = P => ({ root: P.root.clone(), q: Object.fromEntries(NAMES.map(n => [n, P.q[n].clone()])) });
export function poseFrom(def, p = PROPS) {
  const P = blankPose(p), low = [...Object.keys(def.floor || {}), ...Object.keys(def.plant || {}).filter(n => n.startsWith('hand'))], touch = () => { for (const [n, [on, at]] of Object.entries(def.touch || {})) reach(P, p, n, touchPoint(fk(P, p)[on], on, at, p)); };
  const rigid = Math.abs(def.thighL?.[0] ?? 0) < 12 && Math.abs(def.thighR?.[0] ?? 0) < 12, lower = (n, by) => { const v = fromQuat(n, P.q[n]); v[0] += by; P.q[n] = toQuat(n, v); };
  for (const [n, v] of Object.entries(def)) if (JOINTS[n]) P.q[n] = toQuat(n, v);
  const ground = () => { if (def.plant?.sit) P.root.y -= seat(P, p); else dropToFloor(P, p, low); }; touch(); ground();
  // hands that belong on the floor but hang above it: bend further down, from the hips, or as one board in a push-up
  for (let i = 0; i < 24 && low.length; i++) {
    const W = fk(P, p), spot = n => (def.floor?.[n] ? new V(P.root.x + def.floor[n][0] * p.shoulders, 0.13, P.root.z + def.floor[n][1]) : W[n].p.clone().setY(0.13)), L = lengths(p);
    if (!low.some(n => W[n.replace('hand', 'arm')].p.distanceTo(spot(n)) > (L.arm + L.fore) * 0.985)) break;
    const way = low.some(n => spot(n).z < P.root.z - 0.5) ? -1 : 1; lower('pelvis', way * (rigid ? 1 : 2.5)); if (!rigid) for (const n of ['thighL', 'thighR']) lower(n, way * 2.5); ground();
  }
  if (def.plant) settle(P, p, def.plant, low);
  if (def.floor) { const o = P.root; for (const [n, [x, z]] of Object.entries(def.floor)) reach(P, p, n, new V(o.x + x * p.shoulders, 0.13, o.z + z)); } // counted from the pelvis
  for (const n of low) press(P, p, n); touch(); for (const [n, [on]] of Object.entries(def.touch || {})) lay(P, p, n, on); for (const [n, [way, curl]] of Object.entries(def.palm || {})) face(P, p, n, way, curl);
  if (def.air) P.root.y += def.air;
  return P;
}

/** A spot on a block, moved with the proportions so that a hand on the hip stays on the hip. */
function touchPoint(w, on, [x, y, z], p) { const b = on === 'chest' ? [p.shoulders, p.torso] : on === 'pelvis' ? [p.hips, 1] : on === 'head' ? [p.head, p.head] : [1, p.legs]; return new V(x * b[0], y * b[1], z * (on === 'head' ? p.head : 0.5 + p.bulk / 2)).applyQuaternion(w.q).add(w.p); }

/** Turn a hand that touches something so that its palm lies on it, or faces the other hand when both hold the same thing. */
function lay(P, p, n, on) {
  const W = fk(P, p), s = JOINTS[n].side, o = n === 'handL' ? 'handR' : 'handL', fore = W[JOINTS[n].parent].q, F = new V(0, -1, 0).applyQuaternion(fore), h = W[n].p.clone().addScaledVector(F, 0.32), local2 = (b, y) => new V(0, y, 0).applyQuaternion(W[b].q).add(W[b].p);
  const line = { chest: [0.3, 1.35], pelvis: [-0.1, 0.45], head: [0.1, 0.5] }[on.replace(/[LR]$/, '')] || [0, on.startsWith('thigh') ? -1.85 : -1.75], a = local2(on, line[0]), b = local2(on, line[1]), ab = b.clone().sub(a), c = a.clone().addScaledVector(ab, MathUtils.clamp(h.clone().sub(a).dot(ab) / ab.lengthSq(), 0, 1));
  const size = { chest: 0.62, pelvis: 0.6, head: 0.5 }[on] || 0.34, both = W[o].p.distanceTo(W[n].p) < 0.62 && W[n].p.distanceTo(c) > size + 0.22;
  const to = (both ? W[o].p.clone().addScaledVector(new V(0, -1, 0).applyQuaternion(W[JOINTS[o].parent].q), 0.32) : c).sub(h).normalize(), l = to.clone().applyQuaternion(fore.clone().invert()), r = Math.hypot(l.x, l.z);
  let twist = r > 0.2 ? s * Math.atan2(s * l.z, -s * l.x) * R : 45; if (twist < -150) twist += 360; twist = MathUtils.clamp(twist, -95, 110);
  const t = s * twist / R, N = new V(-s * Math.cos(t), 0, s * Math.sin(t)), along = -l.y, into = Math.max(0.05, l.dot(N)), curl = MathUtils.clamp(Math.atan2(-along, into) * R, -70, 60);
  P.q[n] = toQuat(n, [curl, 0, twist]);
}
/** Turn the forearm until the palm looks the way asked for: U, D up and down in the room; F, B, I, O front, back, inward, outward of the trunk. */
function face(P, p, n, way, curl) {
  const W = fk(P, p), s = JOINTS[n].side, d = { U: [0, 1, 0], D: [0, -1, 0], F: [0, 0, 1], B: [0, 0, -1], I: [-s, 0, 0], O: [s, 0, 0] }[way], v = new V(...d); if (!'UD'.includes(way)) v.applyQuaternion(W.chest.q);
  const l = v.applyQuaternion(W[JOINTS[n].parent].q.clone().invert()); let twist = s * Math.atan2(s * l.z, -s * l.x) * R; if (twist < -150) twist += 360; P.q[n] = toQuat(n, [curl, 0, MathUtils.clamp(twist, -110, 110)]);
}
/** Lay a hand that stands on the floor flat, palm down, fingers ahead, or backwards when it props the body up from behind. */
function press(P, p, n) {
  const W = fk(P, p), s = JOINTS[n].side, c = W.chest.q, w = W[n].p; if (w.y > 0.4) return;
  const f = new V(0, 0, 1).applyQuaternion(c).add(new V(0, 1, 0).applyQuaternion(c)).setY(0); if (f.lengthSq() < 0.05) f.set(0, 0, 1); f.normalize(); const out = w.clone().sub(W.chest.p).setY(0); if (out.dot(f) < -0.5) f.copy(out.normalize());
  const y = f.negate(), x = new V(0, s, 0); P.q[n] = local(W[JOINTS[n].parent].q, basis(x, y, new V().crossVectors(x, y)));
}
const seat = (P, p) => { const A = fk(P, p), W = A.pelvis; return Math.min(...LOW.pelvis.map(v => new V(...v).applyQuaternion(W.q).add(W.p).y), A.thighL.p.y - 0.3, A.thighR.p.y - 0.3); };
/** Put the named feet and hands on the floor, then slide the pelvis until the weight sits over the base. */
function settle(P, p, plant, low0 = []) {
  const { sit, still, ...ends } = plant; // still: the pose holds by itself, only bring the hands and feet down
  const turn = Object.fromEntries(['footL', 'footR'].map(n => [n, fromQuat(n, P.q[n])[2] / R]));
  const set = () => {
    if (sit) P.root.y -= seat(P, p);
    if (sit) for (const s of ['L', 'R']) if (!ends['foot' + s]) { // a resting leg lies on the floor, not in it
      const T = fk(P, p), h = T['thigh' + s].p, u = T['shin' + s].p.clone().sub(h), len = u.length(), rise = 0.22 - h.y;
      if (u.y < rise) { const to = u.clone().setY(0).setLength(Math.sqrt(Math.max(0, len * len - rise * rise))).setY(rise); P.q['thigh' + s] = local(T.pelvis.q, new Q().setFromUnitVectors(u.normalize(), to.normalize()).multiply(T['thigh' + s].q)); }
      const n = 'foot' + s, W = fk(P, p), dip = Math.min(...footPoints(W, n).map(v => v.y), W[n].p.y - 0.15); if (dip < 0) { const q = P.q[n].clone(); reach(P, p, n, W[n].p.clone().setY(W[n].p.y - dip)); P.q[n] = q; }
    }
    for (const [n, mode] of Object.entries(ends)) {
      const W = fk(P, p), at = W[n].p.clone();
      if (n.startsWith('foot')) {
        // the toes go where the knee points, plus the turn-out asked for; the sole lies flat or the heel lifts as far as the ankle needs
        const sq = W[JOINTS[n].parent].q, x = new V(1, 0, 0).applyQuaternion(sq), yaw = Math.atan2(-x.z, x.x) + JOINTS[n].side * turn[n], down = new V(0, -1, 0).applyQuaternion(sq);
        const lean = Math.atan2(-(down.x * Math.sin(yaw) + down.z * Math.cos(yaw)), -down.y), pitch = mode === 'ball' ? MathUtils.clamp(lean - 0.7, 0.7, 1.2) : 0;
        const q = new Q().setFromEuler(new Euler(pitch, yaw, 0, 'YXZ'));
        P.q[n] = local(W[JOINTS[n].parent].q, q);
        at.y = -Math.min(...FOOT_PTS.map(([x, z]) => new V(x, -FOOT_H, z).applyQuaternion(q).y));
      } else at.y = 0.12;
      reach(P, p, n, at);
    }
  };
  for (let i = 0; i < 14; i++) {
    set();
    if (sit || still) continue;
    const b = balance(P, p); if (!b.base.length) { dropToFloor(P, p, low0); continue; }
    const m = b.base.reduce((a, q) => [a[0] + q[0] / b.base.length, a[1] + q[1] / b.base.length], [0, 0]);
    const keep = fk(P, p); P.root.x += (m[0] - b.com.x) * 0.7; P.root.z += (m[1] - b.com.z) * 0.7;
    for (const n in ends) reach(P, p, n, keep[n].p);
    dropToFloor(P, p, low0);
  }
  set(); if (!sit) dropToFloor(P, p, low0);
  for (const n of ['footL', 'footR']) if (ends[n]) { // the knee has settled: point the toes after it once more, on the spot
    const W = fk(P, p), x = new V(1, 0, 0).applyQuaternion(W[JOINTS[n].parent].q), e = new Euler().setFromQuaternion(W[n].q, 'YXZ'); P.q[n] = local(W[JOINTS[n].parent].q, new Q().setFromEuler(new Euler(e.x, Math.atan2(-x.z, x.x) + JOINTS[n].side * turn[n], 0, 'YXZ')));
  }
  const c = centreOfMass(fk(P, p)); P.root.x -= c.x; P.root.z -= c.z;
}

const offset = (n, p, P) => {
  const { side: s } = JOINTS[n], L = lengths(p);
  switch (n.replace(/[LR]$/, '')) {
    case 'chest': return new V(0, 0.6 * p.torso, 0);
    case 'neck': return new V(0, 1.6 * p.torso, -0.08);
    case 'head': return new V(0, 0.46, 0.13);
    case 'arm': { // the shoulder girdle rides up as the arm lifts
      const up = new V(0, -1, 0).applyQuaternion(P.q[n]).y;
      const k = MathUtils.smoothstep(up, -0.4, 0.95);
      return new V(s * (0.78 - 0.12 * k) * p.shoulders, (1.4 + 0.22 * k) * p.torso, 0);
    }
    case 'fore': return new V(0, -L.arm, 0);
    case 'hand': return new V(0, -L.fore, 0);
    case 'thigh': return new V(s * 0.36 * p.hips, 0, 0);
    case 'shin': return new V(0, -L.thigh, 0);
    case 'foot': return new V(0, -L.shin, 0);
  }
};

/** World position and rotation of every joint. */
export function fk(P, p = PROPS) {
  const W = { pelvis: { p: P.root.clone(), q: P.q.pelvis.clone() } };
  for (const n of NAMES.slice(1)) {
    const a = W[JOINTS[n].parent];
    W[n] = { p: offset(n, p, P).applyQuaternion(a.q).add(a.p), q: a.q.clone().multiply(P.q[n]) };
  }
  return W;
}

const FOOT_PTS = [[-0.13, -0.24], [0.13, -0.24], [0.2, 0.6], [-0.2, 0.6], [0.14, 0.82], [-0.14, 0.82]];
export const footPoints = (W, n) => FOOT_PTS.map(([x, z]) => new V(x, -FOOT_H, z).applyQuaternion(W[n].q).add(W[n].p));

const LOW = { pelvis: [[0, -0.34, 0.1], [0.4, -0.1, -0.44], [-0.4, -0.1, -0.44]], chest: [[0, 1, -0.46], [0, 1, 0.5]], head: [[0, 0.4, -0.46], [0, 0.78, 0], [0, 0.1, 0.42]] };
/** Height of the lowest point of the figure. */
export function lowest(P, p, skip = []) {
  const W = fk(P, p), ys = [];
  for (const s of ['L', 'R']) {
    ys.push(...footPoints(W, 'foot' + s).map(v => v.y), W['shin' + s].p.y - 0.2); if (skip.includes('arms')) { ys.push(W['thigh' + s].p.y - 0.3); continue; }
    ys.push(W['fore' + s].p.y - 0.14);
    if (!skip.includes('hand' + s)) ys.push(new V(0, -0.7, 0).applyQuaternion(W['hand' + s].q).add(W['hand' + s].p).y); ys.push(W['arm' + s].p.y - 0.28, W['thigh' + s].p.y - 0.3);
  }
  for (const n in LOW) for (const v of LOW[n]) ys.push(new V(...v).applyQuaternion(W[n].q).add(W[n].p).y);
  return Math.min(...ys);
}
export function dropToFloor(P, p = PROPS, skip) { P.root.y -= lowest(P, p, skip); return P; }

/** A pose between two others, 0..1. It never dips into the floor on the way. */
export function blend(A, B, k, p = PROPS, skip) {
  const P = { root: A.root.clone().lerp(B.root, k), q: Object.fromEntries(NAMES.map(n => [n, A.q[n].clone().slerp(B.q[n], k)])) }, low = lowest(P, p, skip), floor = Math.min(0, lowest(A, p, skip), lowest(B, p, skip));
  if (low < floor) P.root.y += floor - low; return P;
}

/** Mirror the pose left to right. */
export function mirror(P) {
  const M = { root: new V(-P.root.x, P.root.y, P.root.z), q: {} };
  for (const n of NAMES) {
    const o = /[a-z][LR]$/.test(n) ? n.slice(0, -1) + (n.endsWith('L') ? 'R' : 'L') : n, q = P.q[n];
    M.q[o] = new Q(q.x, -q.y, -q.z, q.w);
  }
  return M;
}

const basis = (x, y, z) => new Q().setFromRotationMatrix(new Matrix4().makeBasis(x, y, z));
const perp = (v, axis) => v.clone().addScaledVector(axis, -v.dot(axis));

/** World rotation of an upper limb pointing along u, with the lower limb along f, so the hinge axis is right. */
function limbQuat(u, f, isArm, parentQ) {
  const rest = new V(0, -1, 0).applyQuaternion(parentQ);
  const swing = new Q().setFromUnitVectors(rest, u).multiply(parentQ);
  const n = new V().crossVectors(isArm ? f : u, isArm ? u : f); // length = sine of the bend
  // a nearly straight limb has no reliable hinge, so fall back to the plain swing
  const x = perp(n.add(new V(1, 0, 0).applyQuaternion(swing).multiplyScalar(0.1 * Math.max(0, 1 - n.length() / 0.1))), u);
  if (x.lengthSq() < 1e-8) return swing;
  x.normalize();
  const y = u.clone().negate();
  return basis(x, y, new V().crossVectors(x, y));
}
const local = (parentQ, worldQ) => parentQ.clone().invert().multiply(worldQ).normalize();

function setLimb(P, W, upper, lower, u, f) {
  const isArm = upper.startsWith('arm'), pq = W[JOINTS[upper].parent].q;
  const wu = limbQuat(u, f, isArm, pq);
  P.q[upper] = local(pq, wu);
  const l = f.clone().applyQuaternion(wu.clone().invert());
  const a = Math.atan2(isArm ? l.z : -l.z, -l.y);
  P.q[lower] = new Q().setFromAxisAngle(new V(1, 0, 0), (isArm ? -1 : 1) * MathUtils.clamp(a, 0, 2.62));
}

/** Two-bone reach: put the wrist or ankle at target, keeping the elbow or knee on its present side. */
export function reach(P, p, end, target) {
  const lower = JOINTS[end].parent, upper = JOINTS[lower].parent, isArm = upper.startsWith('arm');
  const L = lengths(p), a = isArm ? L.arm : L.thigh, b = isArm ? L.fore : L.shin, keep = fk(P, p);
  for (let i = 0; i < (isArm ? 10 : 1); i++) { // the shoulder shifts with the arm, so settle it
    const W = fk(P, p), S = W[upper].p, to = target.clone().sub(S);
    const min = Math.sqrt(a * a + b * b + 2 * a * b * Math.cos(2.6));
    const d = MathUtils.clamp(to.length(), min, a + b - 1e-4), dir = to.normalize();
    let pole = perp(keep[lower].p.clone().sub(keep[upper].p), dir);
    // a knee only bends forward and an elbow back; on a nearly straight limb the limb's own front decides
    const front = perp(new V(0, 0, isArm ? -1 : 1).applyQuaternion(keep[upper].q), dir); pole.addScaledVector(front, Math.max(0, 0.25 - pole.dot(front)));
    if (pole.length() < 1e-4) pole = perp(new V(0, 0, isArm ? -1 : 1), dir);
    pole.normalize();
    const c = (a * a + d * d - b * b) / (2 * a * d);
    const u = dir.clone().multiplyScalar(c).addScaledVector(pole, Math.sqrt(Math.max(0, 1 - c * c)));
    const f = dir.clone().multiplyScalar(d).addScaledVector(u, -a).normalize();
    setLimb(P, W, upper, lower, u.normalize(), f);
  }
  if (!isArm) P.q[end] = local(fk(P, p)[lower].q, keep[end].q); // feet keep their angle to the floor
  return P;
}

/** Turn one block about its joint so a grabbed point heads for the target. */
export function aim(P, p, name, grabbed, target) {
  const W = fk(P, p), o = W[name].p, a = grabbed.clone().sub(o).normalize(), b = target.clone().sub(o).normalize();
  const par = JOINTS[name].parent, pq = par ? W[par].q : new Q();
  P.q[name] = local(pq, new Q().setFromUnitVectors(a, b).multiply(W[name].q));
  const { kind } = JOINTS[name];
  if (kind === 'elbow' || kind === 'knee') P.q[name] = toQuat(name, [MathUtils.clamp(fromQuat(name, P.q[name])[0], 0, 150)]);
  return P;
}

/* ---------- photo landmarks (33-point body model) ---------- */
const LM = { L: { sh: 11, el: 13, wr: 15, pk: 17, ix: 19, hip: 23, kn: 25, an: 27, he: 29, toe: 31 }, R: { sh: 12, el: 14, wr: 16, pk: 18, ix: 20, hip: 24, kn: 26, an: 28, he: 30, toe: 32 } };
export const MATCH = [['armL', 11], ['armR', 12], ['foreL', 13], ['foreR', 14], ['handL', 15], ['handR', 16], ['thighL', 23], ['thighR', 24], ['shinL', 25], ['shinR', 26], ['footL', 27], ['footR', 28]];

/**
 * world: 33 metric landmarks (x right, y down, z away). Returns { pose, props, missing }.
 * Bone directions come from the photo; bone lengths are averaged left/right and kept in human range.
 */
export function solveLandmarks(world, base = PROPS) {
  const pt = i => new V(world[i].x, -world[i].y, -world[i].z), seen = (...is) => is.every(i => (world[i].visibility ?? 1) > 0.35);
  const mid = (a, b) => pt(a).add(pt(b)).multiplyScalar(0.5), dist = (a, b) => pt(a).distanceTo(pt(b));
  const missing = [], hip = mid(23, 24), sh = mid(11, 12);

  const avg = (...xs) => { const k = xs.filter(Boolean); return k.length ? k.reduce((a, b) => a + b) / k.length : null; };
  const m = {
    torso: hip.distanceTo(sh) / 2, shoulders: dist(11, 12) / 1.56, hips: dist(23, 24) / 0.8,
    arms: avg(...['L', 'R'].map(s => seen(LM[s].sh, LM[s].el, LM[s].wr) && (dist(LM[s].sh, LM[s].el) + dist(LM[s].el, LM[s].wr)) / 2.45)),
    legs: avg(...['L', 'R'].map(s => seen(LM[s].hip, LM[s].kn, LM[s].an) && (dist(LM[s].hip, LM[s].kn) + dist(LM[s].kn, LM[s].an)) / 3.6)),
  };
  const unit = m.legs ? (m.torso * 2 + m.legs * 3.6) / 5.6 : m.torso, p = { ...base };
  for (const k in m) if (m[k]) p[k] = MathUtils.clamp(m[k] / unit, 0.85, 1.18);

  const P = blankPose(p), up = sh.clone().sub(hip).normalize();
  const frame = (x, y) => { const X = x.normalize(), Y = perp(y, X).normalize(); return basis(X, Y, new V().crossVectors(X, Y)); };
  // spine direction wins over the shoulder and hip lines, which slide on the trunk
  const along = (x, y) => { const Y = y.normalize(), X = perp(x, Y).normalize(); return basis(X, Y, new V().crossVectors(X, Y)); };
  P.q.pelvis = frame(pt(23).sub(pt(24)), up).slerp(along(pt(23).sub(pt(24)), up.clone()), 0.65);
  let W = fk(P, p);
  const scale = 1 / unit, shWorld = sh.clone().sub(hip).multiplyScalar(scale).add(P.root);
  const target2 = v => v.sub(hip).multiplyScalar(scale).add(P.root), target = i => target2(pt(i)), rise = shWorld.sub(W.chest.p);
  P.q.chest = local(W.pelvis.q, along(pt(11).sub(pt(12)), rise));
  W = fk(P, p);
  if (seen(7, 8, 9, 10)) {
    const hq = frame(pt(7).sub(pt(8)), mid(2, 5).sub(mid(9, 10)));
    const nq = W.chest.q.clone().slerp(hq, 0.5), now = new V(0, 0.46, 0.13).applyQuaternion(nq).normalize();
    const want = target2(mid(7, 8)).sub(new V(0, 0.2, 0).applyQuaternion(hq)).sub(W.neck.p).normalize(), lean = new Q().setFromUnitVectors(now, want), a = 2 * Math.acos(Math.min(1, Math.abs(lean.w)));
    nq.premultiply(new Q().slerp(lean, a > 0.8 ? 0.8 / a : 1));
    P.q.neck = local(W.chest.q, nq); P.q.head = local(nq, hq);
  } else missing.push('head');

  // aim from where the block joint really is, so small errors in the trunk do not run down the limb
  const limb = (upper, lower, mid, end, len) => { const X = fk(P, p), u = target(mid).sub(X[upper].p).normalize(), k = X[upper].p.clone().addScaledVector(u, len); setLimb(P, X, upper, lower, u, target(end).sub(k).normalize()); };
  for (const s of ['L', 'R']) {
    const l = LM[s], w = s === 'L' ? 'left ' : 'right ', dir = (a, b) => pt(b).sub(pt(a)).normalize();
    if (seen(l.sh, l.el, l.wr)) {
      limb('arm' + s, 'fore' + s, l.el, l.wr, lengths(p).arm);
      if (seen(l.ix, l.pk)) {
        const y = mid(l.ix, l.pk).sub(pt(l.wr)).normalize().negate(), z = perp(dir(l.pk, l.ix), y).normalize();
        const q = local(fk(P, p)['fore' + s].q, basis(new V().crossVectors(y, z), y, z)), v = fromQuat('hand' + s, q);
        SLIDERS.hand.forEach(([, lo, hi], i) => { v[i] = MathUtils.clamp(v[i], lo, hi); });
        P.q['hand' + s] = toQuat('hand' + s, v);
      }
    } else missing.push(w + 'arm');
    if (seen(l.hip, l.kn, l.an)) {
      limb('thigh' + s, 'shin' + s, l.kn, l.an, lengths(p).thigh);
      if (seen(l.he, l.toe)) {
        const q = fk(P, p)['shin' + s].q, z = dir(l.he, l.toe), x = perp(new V(1, 0, 0).applyQuaternion(q), z).normalize();
        const lq = local(q, basis(x, new V().crossVectors(z, x), z)), v = fromQuat('foot' + s, lq);
        v[0] = MathUtils.clamp(v[0], -40, 75); v[1] = MathUtils.clamp(v[1], -30, 30); v[2] = MathUtils.clamp(v[2], -40, 40);
        P.q['foot' + s] = toQuat('foot' + s, v);
      }
    } else missing.push(w + 'leg');
  }
  dropToFloor(P, p);
  return { pose: P, props: p, missing };
}

/** Weak-perspective fit: how the front-facing camera must sit so joints land on their photo positions. */
export function fitCamera(W, image, toStage) {
  const pts = MATCH.filter(([, i]) => (image[i].visibility ?? 1) > 0.35).map(([n, i]) => [W[n].p, toStage(image[i])]);
  if (pts.length < 4) return null;
  const N = pts.length, c = pts.reduce((a, [p]) => a.add(p), new V()).divideScalar(N);
  const m = pts.reduce((a, [, t]) => [a[0] + t[0] / N, a[1] + t[1] / N], [0, 0]);
  let num = 0, den = 0;
  for (const [p, t] of pts) { const x = p.x - c.x, y = c.y - p.y; num += x * (t[0] - m[0]) + y * (t[1] - m[1]); den += x * x + y * y; }
  const s = num / den;
  return s > 0 ? { scale: s, centre: c, at: m } : null;
}

/* ---------- readings an artist can use ---------- */
// Share of body weight, and where along each block it sits (rounded from standard segment tables)
const MASS = [['head', 0.07, [0, 0.3, 0.05]], ['chest', 0.3, [0, 0.95, 0]], ['pelvis', 0.16, [0, 0.12, 0]]];
for (const s of ['L', 'R']) MASS.push(['arm' + s, 0.028, 'fore' + s, 0.45], ['fore' + s, 0.016, 'hand' + s, 0.43], ['hand' + s, 0.006, [0, -0.3, 0]], ['thigh' + s, 0.13, 'shin' + s, 0.42], ['shin' + s, 0.045, 'foot' + s, 0.43], ['foot' + s, 0.0125, [0, -0.15, 0.2]]);
export function centreOfMass(W) {
  const c = new V(); let t = 0;
  for (const [n, m, at, k] of MASS) {
    const v = typeof at === 'string' ? W[n].p.clone().lerp(W[at].p, k) : new V(...at).applyQuaternion(W[n].q).add(W[n].p);
    c.addScaledVector(v, m); t += m;
  }
  return c.divideScalar(t);
}
const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
export function hull(pts) {
  const s = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const half = list => { const h = []; for (const p of list) { while (h.length > 1 && cross(h.at(-2), h.at(-1), p) <= 0) h.pop(); h.push(p); } h.pop(); return h; };
  return s.length < 3 ? s : [...half(s), ...half([...s].reverse())];
}
const segDist = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = MathUtils.clamp(((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1); return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy); };

/** Does the weight fall inside whatever touches the floor? */
export function balance(P, p) {
  const W = fk(P, p), com = centreOfMass(W), touch = [], feet = {};
  const add = v => v.y < 0.12 && touch.push([v.x, v.z]);
  for (const s of ['L', 'R']) {
    const f = footPoints(W, 'foot' + s), down = f.filter(v => v.y < 0.12);
    if (down.length) feet[s] = down.reduce((a, v) => a.add(v), new V()).divideScalar(down.length);
    down.forEach(add);
    for (const [n, r] of [['shin', 0.24], ['fore', 0.18], ['arm', 0.3], ['thigh', 0.32]]) add(W[n + s].p.clone().setY(W[n + s].p.y - r));
    add(new V(0, -0.5, 0).applyQuaternion(W['hand' + s].q).add(W['hand' + s].p).add(new V(0, -0.06, 0)));
  }
  for (const n in LOW) for (const v of LOW[n]) add(new V(...v).applyQuaternion(W[n].q).add(W[n].p));
  if (!touch.length) return { state: 'air', com, base: [] };
  const h = hull(touch), c = [com.x, com.z];
  const inside = h.length > 2 && h.every((a, i) => cross(a, h[(i + 1) % h.length], c) >= 0);
  const out = inside ? 0 : Math.min(...h.map((a, i) => segDist(c, a, h[(i + 1) % h.length])));
  let left = null;
  if (feet.L && feet.R) { const d = feet.L.clone().sub(feet.R).setY(0); left = MathUtils.clamp(com.clone().sub(feet.R).setY(0).dot(d) / (d.lengthSq() || 1), 0, 1); }
  else if (feet.L) left = 1; else if (feet.R) left = 0;
  return { state: out < 0.06 ? 'steady' : 'falling', out, com, base: h, left };
}

const RIM = { front: [[0, 0.5, 0.34], [0, 0.35, 0.32]], back: [[0, 0.4, -0.34], [0, 0.35, -0.34]], left: [[0.54, 0.42, 0], [0.56, 0.38, 0]], right: [[-0.54, 0.42, 0], [-0.56, 0.38, 0]] };
/** How far each side of the waist is squeezed or stretched, as a fraction of its rest length. */
export function wedge(W, p) {
  const out = {};
  for (const k in RIM) {
    const [c, l] = RIM[k], a = new V(c[0], c[1] * p.torso, c[2]).applyQuaternion(W.chest.q).add(W.chest.p), b = new V(l[0], l[1] * p.torso, l[2]).applyQuaternion(W.pelvis.q).add(W.pelvis.p);
    const rest = Math.hypot(c[0] - l[0], (0.6 + c[1] - l[1]) * p.torso, c[2] - l[2]);
    const below = a.clone().sub(b).dot(new V(0, 1, 0).applyQuaternion(W.pelvis.q)); // negative once the masses overlap
    out[k] = { a, b, ratio: (below < 0 ? 0 : a.distanceTo(b)) / rest };
  }
  return out;
}

/* ---------- saving ---------- */
const r4 = x => Math.round(x * 1e6) / 1e6;
export const packPose = P => ({ root: P.root.toArray().map(r4), q: Object.fromEntries(NAMES.map(n => [n, P.q[n].toArray().map(r4)])) });
/** Rebuild a pose from untrusted JSON; returns null when it is not one. */
export function unpackPose(o) {
  const num = (a, n) => Array.isArray(a) && a.length === n && a.every(x => typeof x === 'number' && Number.isFinite(x) && Math.abs(x) < 100);
  if (!o || !num(o.root, 3) || !o.q || typeof o.q !== 'object') return null;
  const P = blankPose(); P.root.fromArray(o.root);
  for (const n of NAMES) { if (!num(o.q[n], 4)) return null; const q = new Q().fromArray(o.q[n]); if (q.length() < 0.1) return null; P.q[n] = q.normalize(); }
  return P;
}
export function cleanProps(o) {
  const p = { ...PROPS };
  if (o && typeof o === 'object') for (const k in p) if (Number.isFinite(o[k])) p[k] = MathUtils.clamp(o[k], ...(k === 'form' ? [0, 1] : PROP_RANGE));
  return p;
}
