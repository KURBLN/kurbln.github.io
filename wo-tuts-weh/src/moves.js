// The exercises as movement: key poses, the way through them and the time each step takes. No words in here.
// A pose line: legs, trunk, left arm, right arm. Trunk: pelvis, ribcage, neck, head (bend forward, tilt left, turn left).
// Arm: [swing forward, raise outward, roll inward, elbow, curl, where the palm looks] or on(block, x, y, z, from): the wrist goes there.
// Everything is written for the left side; the right side is the mirror image.
import * as S from './skeleton.js';
import { Vector3 as V, Quaternion as Q } from 'three';

const D = Math.PI / 180, leg = (f, o, r, k, p = 0, u = 0, t = 8) => [f, o, r, k, p, u, t];
const on = (to, x, y, z, from = [30, 24, 20, 90], palm = null) => ({ to, x, y, z, from, palm }), down = (x, z, from = [70, 10, 0, 10]) => ({ floor: true, x, z, from });
const SIDE = { L: 1, R: -1 };
function def([l, r, plant = {}], t, left, right) {
  const d = { pelvis: t.slice(0, 3), chest: t.slice(3, 6), neck: t.slice(6, 9), head: t.slice(9, 12) }, touch = {}, floor = {}, palm = {};
  for (const [s, g] of [['L', l], ['R', r]]) { d['thigh' + s] = g.slice(0, 3); d['shin' + s] = [g[3]]; d['foot' + s] = g.slice(4); }
  for (const [s, a0] of [['L', left], ['R', right]]) {
    let a = a0; const o = s === 'L' ? 'R' : 'L';
    if (a.floor) { floor['hand' + s] = [a.x, a.z]; a = [...a.from, -60, 0, 90]; }
    else if (a.to) { const mass = /^(pelvis|chest|head)$/.test(a.to), b = mass ? a.to : a.to.endsWith('*') ? a.to.slice(0, -1) + o : a.to + s, flip = mass || b.endsWith(s) ? SIDE[s] : -SIDE[s]; touch['hand' + s] = [b, [a.x * flip, a.y, a.z]]; if (a.palm) palm['hand' + s] = [a.palm, 0]; a = [...a.from, 16, 0, 0]; }
    d['arm' + s] = a.slice(0, 3); d['fore' + s] = [a[3]]; if (typeof a[5] === 'string') { palm['hand' + s] = [a[5], a[4]]; a = a.slice(0, 5); } d['hand' + s] = a.slice(4); if (!d['hand' + s].length) d['hand' + s] = [8];
  }
  if (Object.keys(plant).length) d.plant = plant; if (Object.keys(touch).length) d.touch = touch; if (Object.keys(floor).length) d.floor = floor; if (Object.keys(palm).length) d.palm = palm;
  return d;
}

/* ---- where the body starts from ---- */
const FLAT = { footL: 'flat', footR: 'flat' }, FOUR = { still: true, handL: 'floor', handR: 'floor' };
const HOOK = [leg(54, 7, 0, 108), leg(54, 7, 0, 108), { sit: true, ...FLAT }], ONE = k => [k, leg(54, 7, 0, 108), { sit: true, footR: 'flat' }];
const REST = [-7, 26, 0, 2, 0, 'D'], OUT = [-7, 74, 0, 2, 0, 'U'], ARM4 = [66, 4, 0, 44, -72, 0, 90], KNEES4 = [leg(76, 6, 0, 88, 56, 0, 0), leg(76, 6, 0, 88, 56, 0, 0)];
const BELLY = on('pelvis', 0.34, 0.42, 0.42, [-10, 24, 30, 60]);
const LIE = (n = 4, h = 2, more = {}) => [-90, 0, 0, more.chest ?? 0, 0, 0, n, 0, more.turn ? more.turn * 0.4 : 0, h, 0, more.turn ? more.turn * 0.6 : 0];
const SIDEWAYS = [leg(84, -4, 0, 88, 6, 0, 0), leg(84, 0, 0, 88, 6, 0, 0), { sit: true }], LYING = [0, -84, 0, 0, 0, 0, 4, 0, 0, 2, 0, 0], UNDER = [88, 0, 0, 8];
const LOTUS = [leg(82, 52, -46, 132, 30, 0, 0), leg(78, 52, -46, 122, 30, 0, 0), { sit: true }], UPRIGHT = [-4, 0, 0, 6, 0, 0, 2, 0, 0, 2, 0, 0], LAP = on('thigh', 0.06, -1.05, 0.44, [24, 18, 10, 40]);
const LONG = (l, r = 8) => [leg(88, 9, 0, 3, l, 0, 0), leg(88, 9, 0, 3, r, 0, 0), { sit: true }], BEHIND = s => down(s * 0.95, -1.35, [-40, 16, 0, 8]);

/* ---- small changes made after a pose stands ---- */
const turnY = a => new Q().setFromAxisAngle(new V(0, 1, 0), a * D), world = (P, p, n) => S.fk(P, p)[n];
/** Turn the pelvis round the spine and leave the ribcage where it is; the legs go with it and a little further. */
const rollHips = (a, extra) => (P, p) => { P.q.pelvis.multiply(turnY(a)); P.q.chest.premultiply(turnY(-a)); for (const s of ['L', 'R']) { const W = S.fk(P, p), q = new Q().setFromAxisAngle(new V(0, 0, 1), -extra * D).multiply(W['thigh' + s].q); P.q['thigh' + s] = W.pelvis.q.clone().invert().multiply(q).normalize(); } };
const put = (n, f) => (P, p) => { S.reach(P, p, n, f(S.fk(P, p), p)); };
const spot = (W, n, x, y, z) => new V(x, y, z).applyQuaternion(W[n].q).add(W[n].p);

/**
 * keys: poses, each a definition or [definition, change]. way: [pose, seconds to get there, seconds to stay].
 * fix: joints that stay on their spot; hold: joints the whole figure is lined up by. reps: suggested number. both: done left and right.
 * eye: [degrees round, degrees up]. near: the camera comes close to these joints. half: the side that works is the right one in the lines below.
 */
export const MOVES = {
  pelvicTilt: { keys: [def(HOOK, [-76, 0, 0, -18, 0, 0, 6, 0, 0, 4, 0, 0], BELLY, BELLY), def(HOOK, [-104, 0, 0, 17, 0, 0, 10, 0, 0, 4, 0, 0], BELLY, BELLY)], hold: ['neck'], fix: ['footL', 'footR'], way: [[1, 2, 5], [0, 2, 1]], reps: 10, eye: [80, 5], near: ['pelvis', 'chest', 'head', 'shinL'] },
  kneeRolls: { keys: [def(HOOK, LIE(), OUT, OUT), [def(HOOK, LIE(4, 2, { turn: -24 }), OUT, OUT), rollHips(34, 26)], [def(HOOK, LIE(4, 2, { turn: 24 }), OUT, OUT), rollHips(-34, -26)]], hold: ['neck'], fix: ['footL', 'footR', 'handL', 'handR'], loose: true, way: [[1, 3, 2], [0, 2.5, 0.4], [2, 3, 2], [0, 2.5, 0.4]], reps: 10, eye: [24, 34] },
  kneeHug: { keys: [def(HOOK, LIE(), REST, REST), def(ONE(leg(122, 4, 0, 128, 10, 0, 0)), LIE(8, 6), on('shin', 0.1, -0.5, 0.36, [70, 20, 30, 70]), on('shin*', 0.1, -0.34, 0.36, [70, 20, 30, 70]))], hold: ['neck'], fix: ['footR'], way: [[1, 3, 10], [0, 3, 1]], reps: 5, both: true, eye: [70, 12] },
  bridge: { keys: [def(HOOK, LIE(), REST, REST), def([leg(18, 8, 0, 92), leg(18, 8, 0, 92), { still: true, ...FLAT }], [-118, 0, 0, 10, 0, 0, 40, 0, 0, 20, 0, 0], [-16, 14, 0, 4, 0, 'D'], [-16, 14, 0, 4, 0, 'D'])], hold: ['neck'], fix: ['footL', 'footR', 'handL', 'handR'], way: [[1, 3, 5], [0, 3, 1]], reps: 10, eye: [68, 8] },
  catCow: { keys: [def([leg(56, 6, 0, 88, 56, 0, 0), leg(56, 6, 0, 88, 56, 0, 0), FOUR], [55, 0, 0, 48, 0, 0, 24, 0, 0, 24, 0, 0], ARM4, ARM4), def([leg(92, 6, 0, 90, 56, 0, 0), leg(92, 6, 0, 90, 56, 0, 0), { still: true }], [89.5, 0, 0, -12, 0, 0, -22, 0, 0, -28, 0, 0], [70, 6, 0, 70], [70, 6, 0, 70])], hold: ['shinL', 'shinR'], fix: ['handL', 'handR', 'footL', 'footR'], way: [[0, 3.5, 1], [1, 3.5, 1]], reps: 10, eye: [66, 7] },
  birdDog: { keys: [def([...KNEES4, FOUR], [77, 0, 0, 9, 0, 0, -12, 0, 0, -18, 0, 0], ARM4, ARM4), def([leg(76, 6, 0, 88, 56, 0, 0), leg(-10, 4, 0, 4, 20, 0, 0), { still: true, handR: 'floor' }], [77, 0, 0, 7, 0, 0, -8, 0, 0, -14, 0, 0], [166, 6, 0, 4, 0, 'I'], ARM4)], hold: ['shinL'], fix: ['handR', 'footL'], way: [[1, 3, 5], [0, 3, 1]], reps: 6, both: true, eye: [58, 9] },
  childPose: { keys: [def([...KNEES4, FOUR], [77, 0, 0, 9, 0, 0, -12, 0, 0, -18, 0, 0], ARM4, ARM4), def([leg(143, 12, 0, 150, 58, 0, 0), leg(143, 12, 0, 150, 58, 0, 0)], [78, 0, 0, 20, 0, 0, 10, 0, 0, 6, 0, 0], [150, 8, 0, 100], [150, 8, 0, 100])], hold: ['shinL', 'shinR'], fix: ['handL', 'handR'], way: [[1, 4, 20], [0, 4, 2]], reps: 3, eye: [66, 10] },
  cobra: { keys: [def([leg(4, 5, 0, 2, 58, 0, 0), leg(4, 5, 0, 2, 58, 0, 0), { still: true }], [86, 0, 0, -44, 0, 0, -12, 0, 0, -14, 0, 0], down(0.85, 1.5, [30, 20, 0, 50]), down(-0.85, 1.5, [30, 20, 0, 50])), def([leg(0, 5, 0, 2, 58, 0, 0), leg(0, 5, 0, 2, 58, 0, 0)], [88, 0, 0, -6, 0, 0, -8, 0, 0, -10, 0, 0], [-40, 30, 0, 120], [-40, 30, 0, 120])], hold: ['pelvis'], fix: ['handL', 'handR'], way: [[0, 3, 3], [1, 3, 1]], reps: 8, eye: [62, 10] },
  crossConnect: { keys: [def(HOOK, LIE(), REST, REST), def([leg(114, 2, 0, 100, 0, 0, 0), leg(54, 6, 0, 108), { sit: true, footR: 'flat', still: true }], [-90, 0, 0, 7, 0, 6, 12, 0, 0, 10, 0, 0], [6, 40, 0, 2, 0, 'D'], on('thigh*', 0.0, -1.5, 0.42, [90, 6, 20, 40]))], hold: ['neck'], fix: ['footR'], way: [[1, 3, 5], [0, 3, 1]], reps: 6, both: true, eye: [64, 14] },
  openBook: { keys: [def(SIDEWAYS, LYING, [84, -8, 0, 8], UNDER), def(SIDEWAYS, [0, -84, 0, 0, 0, 14, 4, 0, 4, 2, 0, 12], [8, 88, 0, 6, 0, 'F'], UNDER), def(SIDEWAYS, [0, -84, 0, -4, 0, 52, 0, 0, 12, 0, 0, 26], [-14, 96, 0, 6, 0, 'F'], UNDER)], hold: ['pelvis'], fix: ['handR'], swing: ['armL', 1, 2], way: [[1, 2, 0], [2, 2.5, 4], [1, 2, 0], [0, 2, 1]], reps: 6, both: true, eye: [-64, 26] },
  sideReach: { keys: [def(SIDEWAYS, LYING, [84, -8, 0, 8], [88, -4, 0, 60]), def([leg(92, -6, 0, 88, 6, 0, 0), leg(64, 0, 0, 86, 6, 0, 0), { sit: true }], [10, -84, 0, 0, 0, -14, 2, 0, 0, 4, 0, 2], [100, 12, 0, 3], [88, -4, 0, 60])], hold: ['pelvis'], fix: ['handR'], way: [[1, 4, 2], [0, 4, 1]], reps: 5, both: true, eye: [-20, 22] },
  threadNeedle: { keys: [def([...KNEES4, FOUR], [77, 0, 0, 9, 0, 0, -12, 0, 0, -18, 0, 0], ARM4, ARM4), def([...KNEES4, { still: true, handR: 'floor' }], [77, 0, 0, 8, 0, 40, -4, 0, 12, -6, 0, 26], [-6, 92, 0, 4, 0, 'F'], ARM4), def([leg(84, 6, 0, 88, 56, 0, 0), leg(84, 6, 0, 88, 56, 0, 0), { still: true }], [86, 0, 0, 19, 8, -44, 6, 0, -12, 6, 0, -14], [70, -36, 0, 60, 0, 'U'], [50, 20, 0, 110])], hold: ['shinL', 'shinR'], fix: ['handR', 'footL', 'footR'], low: { 2: 'handL' }, swing: ['armL', 1], way: [[1, 2.5, 1.5], [0, 2, 0], [2, 2.5, 3], [0, 2, 0.5]], reps: 6, both: true, eye: [34, 12] },
  quadRock: { keys: [def([...KNEES4, FOUR], [77, 0, 0, 9, 0, 0, -12, 0, 0, -18, 0, 0], ARM4, ARM4), def([leg(60, 6, 0, 96, 56, 0, 0), leg(60, 6, 0, 96, 56, 0, 0), FOUR], [85, 0, 0, 4, 0, 0, -14, 0, 0, -22, 0, 0], ARM4, ARM4), def([leg(108, 8, 0, 112, 58, 0, 0), leg(108, 8, 0, 112, 58, 0, 0), FOUR], [84, 0, 0, 6, 0, 0, 0, 0, 0, -6, 0, 0], [110, 6, 0, 26, -60, 0, 90], [110, 6, 0, 26, -60, 0, 90])], hold: ['shinL', 'shinR'], fix: ['handL', 'handR', 'footL', 'footR'], way: [[1, 2.5, 2], [2, 3.5, 2]], reps: 8, eye: [68, 9] },
  clam: { keys: [def([leg(50, -2, 0, 88, 20, 0, 0), leg(50, 0, 0, 88, 20, 0, 0), { sit: true }], LYING, [40, -8, 20, 60], [120, 0, 0, 110]), [def([leg(50, 32, -36, 88, 20, 0, 0), leg(50, 0, 0, 88, 20, 0, 0), { sit: true }], LYING, [40, -8, 20, 60], [120, 0, 0, 110])]], hold: ['pelvis'], fix: ['footL'], way: [[1, 2.5, 5], [0, 2.5, 1]], reps: 10, both: true, eye: [14, 18] },
  figure4: { keys: [def(HOOK, LIE(), REST, REST), [def([leg(96, 52, -52, 100, 10, 0, 0), leg(104, 4, 0, 96, 10, 0, 0), { sit: true, still: true }], LIE(10, 8), on('thigh*', 0.16, -1.2, -0.34, [70, 10, 10, 40]), on('thigh', 0.16, -1.2, -0.34, [70, 20, 10, 40])), put('footL', W => spot(W, 'thighR', 0, -1.5, 0.48))]], hold: ['neck'], fix: [], way: [[1, 4, 20], [0, 4, 2]], reps: 3, both: true, eye: [52, 20] },
  hipFlexor: { half: true, keys: [def([leg(92, 8, -4, 92), leg(2, 6, 0, 92, 48, 0, 0), { footL: 'flat', still: true }], [-2, 0, 0, 2, 0, 0, 2, 0, 0, 0, 0, 0], on('thigh', 0.06, -1.5, 0.42, [50, 16, 10, 30]), on('pelvis', 0.74, 0.5, 0.02, [-22, 52, 20, 95])), def([leg(104, 8, -4, 116), leg(-30, 6, 0, 76, 48, 0, 0), { footL: 'flat', still: true }], [-8, 0, 0, 4, 0, 0, 2, 0, 0, 0, 0, 0], on('thigh', 0.06, -1.5, 0.42, [50, 16, 10, 30]), on('pelvis', 0.74, 0.5, 0.02, [-22, 52, 20, 95]))], hold: ['shinR'], fix: ['footL', 'footR'], way: [[1, 4, 20], [0, 3, 2]], reps: 3, both: true, eye: [-62, 8] },
  hamstring: { keys: [def(ONE(leg(88, 2, 0, 100, 0, 0, 0)), LIE(10, 8), on('thigh', 0.08, -1.25, -0.36, [70, 14, 10, 40]), on('thigh*', 0.08, -1.1, -0.36, [70, 14, 10, 40])), def(ONE(leg(88, 2, 0, 24, -6, 0, 0)), LIE(10, 8), on('thigh', 0.08, -1.25, -0.36, [70, 14, 10, 40]), on('thigh*', 0.08, -1.1, -0.36, [70, 14, 10, 40]))], hold: ['neck'], fix: ['footR'], way: [[1, 4, 20], [0, 3, 2]], reps: 3, both: true, eye: [72, 10] },
  heelSlide: { keys: [def(ONE(leg(-2, 6, 0, 2, 0, 0, 0)), LIE(), REST, REST), def([leg(64, 6, 0, 122), leg(54, 7, 0, 108), { sit: true, ...FLAT }], LIE(), REST, REST)], hold: ['neck'], fix: ['footR'], way: [[1, 3, 1], [0, 3, 1]], reps: 10, both: true, eye: [70, 14] },
  legRaise: { keys: [def(ONE(leg(-2, 6, 0, 2, -6, 0, 0)), LIE(), REST, REST), def([leg(13, 5, 0, 1, -10, 0, 0), leg(54, 7, 0, 108), { sit: true, footR: 'flat', still: true }], LIE(), REST, REST)], hold: ['neck'], fix: ['footR'], air: { 1: 'footL' }, way: [[1, 2, 5], [0, 2.5, 1]], reps: 10, both: true, eye: [72, 8] },
  overhead: { keys: [def(HOOK, LIE(), [24, 4, 10, 8, 0, 'D'], [24, 4, 10, 8, 0, 'D']), def(HOOK, LIE(), [90, 2, 0, 4, 0, 'I'], [90, 2, 0, 4, 0, 'I']), def(HOOK, LIE(), [158, 8, 0, 10, 0, 'I'], [158, 8, 0, 10, 0, 'I'])], hold: ['pelvis'], fix: ['footL', 'footR'], way: [[1, 2, 0], [2, 2.5, 5], [1, 2, 0], [0, 2, 1]], reps: 8, eye: [66, 12] },
  sideRotation: { keys: [def(SIDEWAYS, LYING, [4, 2, 56, 90, 0, 'I'], [120, 0, 0, 110]), def(SIDEWAYS, LYING, [4, 2, -38, 90, 0, 'I'], [120, 0, 0, 110])], hold: ['pelvis'], fix: [], way: [[1, 2.5, 2], [0, 3, 1]], reps: 10, both: true, eye: [6, 20] },
  obliqueSit: { half: true, keys: [def([leg(90, 2, 0, 90, 10, 0, 0), leg(60, 10, 0, 96, 10, 0, 0), { sit: true }], [0, -36, 0, 4, 16, 4, 0, 8, 0, 0, 10, 4], [88, 4, 0, 5], down(-2.3, 0.1, [0, 46, 0, 4])), def([leg(90, 2, 0, 90, 10, 0, 0), leg(60, 10, 0, 96, 10, 0, 0), { sit: true }], [0, -36, 0, -4, 10, 8, -6, 4, 10, -8, 4, 16], [160, 24, 0, 6], down(-2.3, 0.1, [0, 46, 0, 4]))], hold: ['handR'], fix: ['handR', 'footL', 'footR'], way: [[1, 4, 2], [0, 4, 1]], reps: 5, both: true, eye: [14, 12] },
  chinNod: { keys: [def(HOOK, LIE(1, -11), REST, REST), def(HOOK, LIE(2, 12), REST, REST)], hold: ['pelvis'], fix: [], way: [[1, 2, 5], [0, 2, 1]], reps: 5, eye: [62, 12], near: ['head', 'chest'] },
  headTurn: { keys: [def(HOOK, LIE(), REST, REST), def(HOOK, LIE(4, 2, { turn: 62 }), REST, REST), def(HOOK, LIE(4, 2, { turn: -62 }), REST, REST)], hold: ['pelvis'], fix: [], way: [[1, 3, 5], [0, 2, 0.5], [2, 3, 5], [0, 2, 0.5]], reps: 5, eye: [34, 40], near: ['head', 'chest'] },
  anklePump: { keys: [def(LONG(-24, -24), [-16, 0, 0, 14, 0, 0, 4, 0, 0, 2, 0, 0], BEHIND(1), BEHIND(-1)), def(LONG(50, 50), [-16, 0, 0, 14, 0, 0, 4, 0, 0, 2, 0, 0], BEHIND(1), BEHIND(-1))], hold: ['pelvis'], fix: ['handL', 'handR'], way: [[1, 1.6, 0.6], [0, 1.6, 0.6]], reps: 10, eye: [58, 12], near: ['footL', 'footR', 'shinL', 'shinR', 'pelvis'] },
  ankleCircle: { keys: [[-26, 0], [6, 26], [46, 0], [6, -26]].map(([a, b]) => def([leg(88, 9, 0, 3, a, b, 0), leg(104, 8, 0, 96), { sit: true, footR: 'flat' }], [-16, 0, 0, 14, 0, 0, 6, 0, 0, 4, 0, 0], BEHIND(1), BEHIND(-1))), hold: ['pelvis'], fix: ['handL', 'handR', 'footR'], way: [[1, 1, 0], [2, 1, 0], [3, 1, 0], [0, 1, 0]], flow: true, reps: 10, both: true, eye: [40, 16], near: ['footL', 'shinL', 'shinR', 'footR'] },
  toeTuck: { keys: [def([leg(4, 9, 0, 101, -22, 0, 0), leg(4, 9, 0, 101, -22, 0, 0), { footL: 'ball', footR: 'ball', still: true }], [2, 0, 0, 2, 0, 0, 2, 0, 0, 2, 0, 0], LAP, LAP), def([leg(50, 9, 0, 150, -24, 0, 0), leg(50, 9, 0, 150, -24, 0, 0), { footL: 'ball', footR: 'ball', still: true }], [4, 0, 0, 2, 0, 0, 2, 0, 0, 4, 0, 0], LAP, LAP)], hold: ['shinL', 'shinR'], fix: [], way: [[1, 4, 20], [0, 3, 2]], reps: 3, eye: [66, 8], near: ['footL', 'footR', 'shinL', 'pelvis', 'head'] },
  towelCalf: { band: true, keys: [def([leg(88, 8, 0, 3, 14, 0, 0), leg(104, 8, 0, 96), { sit: true, footR: 'flat' }], [2, 0, 0, 14, 0, 0, 6, 0, 0, 4, 0, 0], [62, 4, 4, 24, 0, 'I'], [62, 4, 4, 24, 0, 'I']), def([leg(88, 8, 0, 2, -28, 0, 0), leg(104, 8, 0, 96), { sit: true, footR: 'flat' }], [-4, 0, 0, 10, 0, 0, 6, 0, 0, 4, 0, 0], [30, 6, 4, 62, 0, 'I'], [30, 6, 4, 62, 0, 'I'])], hold: ['pelvis'], fix: ['footR'], way: [[1, 3, 20], [0, 3, 2]], reps: 3, both: true, eye: [62, 12] },
  elbowBend: { keys: [def(LOTUS, UPRIGHT, [34, 10, 0, 6, 0, 'U'], LAP), def(LOTUS, UPRIGHT, [34, 10, 0, 138, 0, 'B'], LAP)], hold: ['pelvis'], fix: ['handR'], way: [[1, 2, 3], [0, 2.5, 3]], reps: 10, both: true, eye: [66, 8], near: ['handL', 'foreL', 'armL', 'head', 'pelvis'] },
  forearmTurn: { keys: [def(LOTUS, UPRIGHT, [16, 8, 0, 92, 0, 'U'], LAP), def(LOTUS, UPRIGHT, [16, 8, 0, 92, 0, 'D'], LAP)], hold: ['pelvis'], fix: ['handR'], way: [[1, 2, 2], [0, 2, 2]], reps: 10, both: true, eye: [66, 14], near: ['handL', 'foreL', 'armL', 'head'] },
  wristStretch: { keys: [def(LOTUS, UPRIGHT, [78, -2, 0, 4, 0, 'D'], LAP), def(LOTUS, UPRIGHT, [78, -2, 0, 4, 62, 'D'], on('hand*', 0.0, -0.34, 0.1, [66, -6, 40, 50])), def(LOTUS, UPRIGHT, [78, -2, 0, 4, -58, 'D'], on('hand*', 0.1, -0.5, 0.06, [72, -6, 40, 40]))], hold: ['pelvis'], fix: [], way: [[1, 2, 15], [0, 1.5, 0.5], [2, 2, 15], [0, 1.5, 0.5]], reps: 2, both: true, eye: [72, 10], near: ['handL', 'handR', 'foreL', 'armL', 'head'] },
};
export const IDS = Object.keys(MOVES);

/** Seconds one turn takes, and the whole exercise. */
export const turnTime = m => m.way.reduce((s, [, go, stay]) => s + go + stay, 0);
export const fullTime = (id, reps = MOVES[id].reps) => turnTime(MOVES[id]) * reps * (MOVES[id].both ? 2 : 1);

const mid = (W, l) => l.reduce((a, n) => a.add(W[n].p), new V()).divideScalar(l.length);
const setWorld = (P, p, n, q) => { const W = S.fk(P, p); P.q[n] = W[S.JOINTS[n].parent].q.clone().invert().multiply(q).normalize(); };
/** Fingers that would point through the mat lie flat on it. */
function level(P, p, n) { const W = S.fk(P, p)[n], f = new V(0, -1, 0).applyQuaternion(W.q), to = f.clone().setY(Math.max(f.y, -0.06)).normalize(); setWorld(P, p, n, new Q().setFromUnitVectors(f, to).multiply(W.q)); }
/** An elbow that would go through the mat swings out to the side until it lies on it; shoulder and hand stay. */
function rest(P, p) {
  for (const n of ['handL', 'handR']) { const h = S.fk(P, p)[n]; if (h.p.y < 0.13) { const q = h.q.clone(); S.reach(P, p, n, h.p.clone().setY(0.14)); setWorld(P, p, n, q); } if (h.p.y < 0.5 && new V(0, -0.7, 0).applyQuaternion(h.q).y + h.p.y < -0.05) level(P, p, n); }
  for (const s of ['L', 'R']) { const W = S.fk(P, p), a = W['arm' + s], e = W['fore' + s].p, h = W['hand' + s]; if (e.y > 0.15 || h.p.y > 0.5) continue; const ax = h.p.clone().sub(a.p).normalize(), o = e.clone().sub(a.p);
    for (let d = 4; d <= 120; d += 4) { const q = new Q().setFromAxisAngle(ax, d * D * (s === 'L' ? 1 : -1)), up = o.clone().applyQuaternion(q).add(a.p), q2 = q.clone().invert(), up2 = o.clone().applyQuaternion(q2).add(a.p), take = up.y > 0.15 ? q : up2.y > 0.15 ? q2 : null; if (take) { setWorld(P, p, 'arm' + s, take.multiply(a.q)); setWorld(P, p, 'hand' + s, h.q); break; } } }
}
/** The key poses of an exercise for one set of proportions, all lined up on the same spot of the mat. */
export function keyPoses(id, p, side = 'L') {
  const m = MOVES[id], out = []; let first = null;
  m.keys.forEach((k, i) => {
    const [d, change] = Array.isArray(k) ? k : [k], P = S.poseFrom(d, p); change?.(P, p);
    if (change) S.dropToFloor(P, p); const W0 = S.fk(P, p);
    if (!first) { const c = W0.pelvis.p; P.root.x -= c.x; P.root.z -= c.z; first = S.fk(P, p); } else {
      const c = mid(W0, m.hold), o = mid(first, m.hold); P.root.x += o.x - c.x; P.root.z += o.z - c.z;
      for (const n of m.fix) { const q = m.loose ? S.fk(P, p)[n].q.clone() : first[n].q; S.reach(P, p, n, first[n].p); setWorld(P, p, n, q); }
    }
    if (m.swing?.includes(i)) { // the arm takes the short way round, without spinning about itself; the hand keeps facing where it did
      const n = m.swing[0], h = n.replace('arm', 'hand'), a = S.fk(out[i - 1], p), b = S.fk(P, p), keep = b[h].q.clone(), dir = W => W[n.replace('arm', 'fore')].p.clone().sub(W[n].p).normalize();
      setWorld(P, p, n, new Q().setFromUnitVectors(dir(a), dir(b)).multiply(a[n].q)); setWorld(P, p, h, keep);
    }
    if (m.low?.[i]) { const n = m.low[i], t = S.fk(P, p)[n].p.clone().setY(0.16); S.reach(P, p, n, t); level(P, p, n); }
    rest(P, p); out.push(P);
  });
  const flip = m.half ? side === 'L' : side === 'R';
  return flip ? out.map(S.mirror) : out;
}
/** Between two key poses, with the fixed hands and feet staying put. */
export function between(A, B, k, p, fix = []) {
  const P = S.blend(A, B, k, p, ['arms']); if (!fix.length || k <= 0 || k >= 1) { rest(P, p); return P; } const a = S.fk(A, p), b = S.fk(B, p);
  for (const n of fix) { S.reach(P, p, n, a[n].p.clone().lerp(b[n].p, k)); setWorld(P, p, n, a[n].q.clone().slerp(b[n].q, k)); } rest(P, p); return P;
}
export const fixed = (id, side) => { const m = MOVES[id], flip = m.half ? side === 'L' : side === 'R'; return flip ? m.fix.map(n => n.slice(0, -1) + (n.endsWith('L') ? 'R' : 'L')) : m.fix; };
/** The pose an exercise starts in: the one its last step leads back to. */
export const start = id => MOVES[id].way.at(-1)[0];
/** The camera for a side: the mirror image is looked at from the other side. */
export const eye = (id, side) => { const m = MOVES[id], flip = m.half ? side === 'L' : side === 'R'; return [flip ? -m.eye[0] : m.eye[0], m.eye[1]]; };

const stand = [leg(3, 9, -8, 4), leg(3, 9, -8, 4), FLAT];
export const STANDING = def(stand, [0, 0, 0, 2, 0, 0, 2, 0, 0, 0, 0, 0], [2, 20, 0, 8, 4, 'F'], [2, 20, 0, 8, 4, 'F']);
