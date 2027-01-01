// The rules of the fight, without any page code. The player stands at -z and looks along +z, the opponent faces them.
// The camera looks along +z too, so the left of the picture ('L') is +x: the player's left hand, the opponent's right one.
import { Quaternion as Q, Vector3 as V, Matrix4 } from 'three';
import { createRagdoll, TARGETS, GROUND, groups, STEP } from './engine/ragdoll.js';
import { createDamage } from './engine/damage.js';
import { toQuat } from './engine/skeleton.js';

export { STEP };
export const RING = 2.5, height = () => 0;
const GAP = 0.6, clamp = (x, a, b) => Math.min(b, Math.max(a, x)), mix = (a, b, k) => a + (b - a) * k, ease = k => k * k * (3 - 2 * k);
const other = s => (s === 'L' ? 'R' : 'L'), signOf = s => (s === 'L' ? 1 : -1);

/** hint: first, quiet sign. wind: drawing back, never lies. show: how much of the wind-up the hint already gives away. */
export const LEVELS = [
  { id: 'dummy', hp: 1e6, downs: 1, hint: 1, wind: 0.8, hit: 0.2, back: 0.6, open: 1.3, rest: [0.9, 1.3], show: 0.55, dmg: 0, chain: 0, feint: 0, kinds: ['straight', 'hook', 'body', 'upper'], figure: 'male', order: true },
  { id: 'pupil', hp: 170, downs: 1, hint: 0.72, wind: 0.56, hit: 0.17, back: 0.5, open: 1.25, rest: [0.6, 1.15], show: 0.5, dmg: 11, chain: 0, feint: 0, kinds: ['straight', 'straight', 'hook'], figure: 'male' },
  { id: 'willow', hp: 125, downs: 2, hint: 0.52, wind: 0.45, hit: 0.14, back: 0.42, open: 1.1, rest: [0.4, 0.95], show: 0.42, dmg: 13, chain: 0.35, feint: 0, kinds: ['straight', 'hook', 'body', 'body'], figure: 'female' },
  { id: 'ox', hp: 165, downs: 2, hint: 0.6, wind: 0.5, hit: 0.15, back: 0.5, open: 1.1, rest: [0.45, 1], show: 0.32, dmg: 20, chain: 0.2, feint: 0.15, kinds: ['upper', 'upper', 'hook', 'body', 'straight'], figure: 'male' },
  { id: 'master', hp: 130, downs: 3, hint: 0.42, wind: 0.38, hit: 0.13, back: 0.36, open: 1, rest: [0.25, 0.8], show: 0.26, dmg: 18, chain: 0.5, feint: 0.3, kinds: ['straight', 'hook', 'body', 'upper'], figure: 'male' },
];

/** What stops what. 2: the best answer, 1: works, 0: it lands. side: side of the picture the fist comes from. */
export function answer(kind, side, move) {
  if (!move) return 0; const t = move.type, same = move.side === side;
  if (kind === 'straight') return t === 'slip' ? 2 : t === 'duck' || t === 'weave' || t === 'cover' || (t === 'block' && same) ? 1 : 0;
  if (kind === 'hook') return t === 'duck' || t === 'weave' ? 2 : t === 'cover' || (t === 'block' && same) ? 1 : 0;
  if (kind === 'body') return t === 'block' && same ? 2 : t === 'slip' && !same ? 1 : 0;
  return t === 'slip' ? 2 : 0; // uppercut: goes through every guard and catches a ducking head
}
export const BEST = { straight: 'slip', hook: 'duck', body: 'block', upper: 'slip' };

// wind-ups. hand: [forward, outward, height] of the fist in metres. The body leans towards the punching side.
const WIND = {
  straight: { hand: [0.02, 0.27, 1.36], turn: -34, bend: 2, tilt: 0, side: 0.02, fwd: -0.16, crouch: 0.1, elbow: 0.1 },
  hook: { hand: [0.16, 0.62, 1.5], turn: -28, bend: 6, tilt: 12, side: 0.17, fwd: -0.02, crouch: 0.08, elbow: 1 },
  body: { hand: [0.12, 0.62, 1.0], turn: -22, bend: 20, tilt: 18, side: 0.2, fwd: -0.02, crouch: 0.42, elbow: 0.55 },
  upper: { hand: [0.2, 0.2, 0.78], turn: -16, bend: 30, tilt: 4, side: 0.02, fwd: -0.04, crouch: 0.6, elbow: 0 },
};
const COST = { straight: 7, hook: 10, upper: 14, enso: 0 }, HURT = { straight: 4, hook: 6, upper: 9, enso: 27 };
const TIME = { straight: [0.07, 0.08], hook: [0.1, 0.09], upper: [0.14, 0.1], enso: [0.4, 0.11] };

function mulberry(a) { return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/** One boxer: a ragdoll that is held in stances and whose fists go to exact places (two-bone arms solved each step). */
function boxer(R, world, { figure, face }) {
  const home = -face * GAP, doll = createRagdoll(R, world, { figure, at: { x: 0, y: 0, z: 0 } }), b = doll.bodies, yaw = face > 0 ? 0 : Math.PI;
  const at = n => { const p = b[n].translation(); return new V(p.x, p.y, p.z); }, arm = {};
  for (const s of ['L', 'R']) arm[s] = { root: at('arm' + s).sub(at('chest')), toFore: at('fore' + s).sub(at('arm' + s)), toHand: at('hand' + s).sub(at('fore' + s)), up: at('arm' + s).distanceTo(at('fore' + s)), low: at('fore' + s).distanceTo(at('hand' + s)) + 0.07 };
  const spin = new Q().setFromAxisAngle(new V(0, 1, 0), yaw); doll.each(o => { const p = o.translation(), v = new V(p.x, p.y, p.z).applyQuaternion(spin); o.setTranslation({ x: v.x, y: v.y, z: v.z + home }, true); o.setRotation({ x: spin.x, y: spin.y, z: spin.z, w: spin.w }, true); });
  const neutral = () => ({ turn: 0, bend: 12, tilt: 0, side: 0, fwd: 0, crouch: 0.1, look: 0, hand: { L: [0.3, 0.13, 1.4], R: [0.27, 0.13, 1.4] }, elbow: { L: 0, R: 0 } });
  let clear = 1; const cur = neutral(), goal = {}, q = new Q(), inv = new Q(), e1 = new Q(), e2 = new Q(), w1 = new V(), sh = new V(), d = new V(), pole = new V(), u = new V(), fz = new V(), x = new V(), y = new V(), M = new Matrix4();
  const me = { doll, face, home, yaw, cur, neutral, daze: 0, down: 0, up: 1, beat: 0,
    /** ease every value of the shown stance towards p */
    towards(p, rate) { const k = 1 - Math.exp(-STEP * rate); for (const n of ['turn', 'bend', 'tilt', 'side', 'fwd', 'crouch', 'look']) cur[n] += (p[n] - cur[n]) * k; for (const s of ['L', 'R']) { cur.elbow[s] += (p.elbow[s] - cur.elbow[s]) * k; const r = p.fast === s ? 1 : k; cur.quick = p.fast; for (let i = 0; i < 3; i++) cur.hand[s][i] += (p.hand[s][i] - cur.hand[s][i]) * r; } },
    /** world place -> [forward, outward, height] for this boxer's hand s */
    local(s, w) { const p = doll.pos; return [(w.z - p.z) * face, (w.x - p.x) * face * signOf(s), w.y]; },
    head() { return at('head').add(d.set(0, 0.06, 0).applyQuaternion(quat('head', q))); }, belly() { return at('pelvis').add(d.set(0, 0.2, 0)); },
    drive() {
      doll.freeArms(me.down <= 0 && me.up >= 1);
      if (me.down > 0) { me.down -= STEP; me.up = 0; doll.drag(); doll.reflex({ height, awake: me.out ? 0 : 0.5 }); return; }
      const p = doll.pos;
      if (me.up < 1) { me.up = Math.min(1, me.up + STEP / 1.3); const r = doll.rise(me.up); doll.muscles(r.goal, 8 + 14 * me.up); doll.carry({ floor: 0, vx: -p.x * 1.6, vz: (home - p.z) * 1.6, yaw, hold: r.hold, crouch: r.crouch }); return; }
      const c = cur.crouch, set = (n, a) => { goal[n] = toQuat(n, a); };
      set('chest', [cur.bend, cur.tilt, cur.turn]); set('neck', [-cur.bend * 0.35, -cur.tilt * 0.3, -cur.turn * 0.45]); set('head', [-cur.bend * 0.35 + 6, -cur.tilt * 0.3, -cur.turn * 0.45 + cur.look]); goal.head = goal.neck.clone().multiply(goal.head);
      // orthodox stance: left foot in front, knees fold with the crouch
      set('thighL', [20 + 92 * c, 9 + 6 * c, 0]); set('shinL', [12 + 108 * c]); set('footL', [-6 - 14 * c, 0, 0]); set('thighR', [-10 + 100 * c, 10 + 6 * c, -8]); set('shinR', [16 + 104 * c]); set('footR', [14 - 14 * c, 0, 0]);
      set('handL', [6, 0, 0]); set('handR', [6, 0, 0]);
      quat('chest', q); inv.copy(q).invert(); const cp = at('chest'), mid = new V(0, arm.L.root.y, 0).applyQuaternion(q).add(cp);
      for (const s of ['L', 'R']) {
        const a = arm[s], h = cur.hand[s], sg = signOf(s); sh.copy(a.root).applyQuaternion(q).add(cp); // fists stay in front of the shoulders when the trunk folds or sways; a striking fist keeps its mark
        const ahead = (mid.z - p.z) * face, sway = cur.quick === s ? 0 : (mid.x - p.x) * 0.8; d.set(p.x + sway + h[1] * sg * face, h[2], p.z + Math.max(h[0], ahead + clamp(h[0] - 0.08, 0, 0.18)) * face).sub(sh); const reach = a.up + a.low; let l = clamp(d.length(), 0.16, reach * 0.995); d.normalize();
        const e = cur.elbow[s]; pole.set((0.35 + 0.75 * e) * sg * face, -1 + 1.15 * e, -0.25 * face).addScaledVector(d, -pole.dot(d)).normalize();
        const cs = clamp((a.up * a.up + l * l - a.low * a.low) / (2 * a.up * l), -1, 1); u.copy(d).multiplyScalar(cs).addScaledVector(pole, Math.sqrt(1 - cs * cs)).normalize();
        fz.copy(d).multiplyScalar(l).addScaledVector(u, -a.up).normalize(); const bend = Math.acos(clamp(fz.dot(u), -1, 1)); y.copy(u).negate(); fz.addScaledVector(u, -fz.dot(u)); if (fz.lengthSq() < 1e-5) fz.set(0, 0, face); fz.normalize(); x.crossVectors(y, fz);
        goal['arm' + s] = new Q().setFromRotationMatrix(M.makeBasis(x, y, fz)).premultiply(inv); goal['fore' + s] = new Q().setFromAxisAngle(x.set(1, 0, 0), -bend);
      }
      me.daze = Math.max(0, me.daze - STEP); doll.muscles(goal, me.daze > 0 ? 13 : 36);
      // muscles alone are too soft for a punch: while clear-headed, trunk and arms are turned straight at the wanted stance
      if (me.daze > 0) { clear = 0; for (const s of ['L', 'R']) lead(s, q, cp, 0.07); } else {
        const w = new Q().setFromAxisAngle(d.set(0, 1, 0), yaw).multiply(goal.chest); servo('chest', w, 0.05, 0.3);
        clear = Math.min(1, clear + STEP / 0.12); for (const s of ['L', 'R']) lead(s, w.copy(q), cp, (cur.quick === s ? 0.6 : 0.4) * (0.3 + 0.7 * clear));
      }
      const tx = cur.side * face, tz = home + cur.fwd * face; const v = b.pelvis.linvel(); doll.carry({ floor: 0, vx: (tx - p.x) * 22 - v.x * 2.1, vz: (tz - p.z) * 22 - v.z * 2.1, yaw, crouch: c });
    },
    /** a blow that is felt: turns the head or folds the body */
    jolt(part, vx, vy, vz) { const o = b[part], v = o.linvel(); o.setLinvel({ x: v.x + vx, y: v.y + vy, z: v.z + vz }, true); },
    drop(vx, vy, vz, long) { me.down = long; me.up = 0; doll.push(vx, vy, vz); me.jolt('head', vx * 0.8, vy, vz * 0.8); me.jolt('footL', -vx * 0.6, 1.5, -vz * 1.1); me.jolt('footR', -vx * 0.6, 1.2, -vz * 1.1); },
  };
  /** Puts one arm joint by joint towards its solved stance. Placed, not pushed: it cannot catch on a joint limit or behind the shoulder. */
  function lead(s, chest, cp, k) {
    const c = b.chest.linvel(), a = arm[s]; w1.copy(a.root).applyQuaternion(chest).add(cp); e2.copy(chest);
    for (const n of ['arm', 'fore', 'hand']) { if (n !== 'hand') e2.multiply(goal[n + s]); const o = b[n + s]; quat(n + s, e1).slerp(e2, k); o.setTranslation({ x: w1.x, y: w1.y, z: w1.z }, true); o.setRotation({ x: e1.x, y: e1.y, z: e1.z, w: e1.w }, true); o.setLinvel(c, true); o.setAngvel({ x: 0, y: 0, z: 0 }, true); if (n !== 'hand') w1.add(d.copy(n === 'arm' ? a.toFore : a.toHand).applyQuaternion(e1)); }
  }
  function servo(n, to, time, grip) { quat(n, e1).invert().premultiply(to); if (e1.w < 0) e1.set(-e1.x, -e1.y, -e1.z, -e1.w); const l = Math.hypot(e1.x, e1.y, e1.z), a = l > 1e-6 ? Math.min(30, 2 * Math.atan2(l, e1.w) / time) / l : 0, v = b[n].angvel(); b[n].setAngvel({ x: v.x + (e1.x * a - v.x) * grip, y: v.y + (e1.y * a - v.y) * grip, z: v.z + (e1.z * a - v.z) * grip }, true); }
  function quat(n, out) { const r = b[n].rotation(); return out.set(r.x, r.y, r.z, r.w); }
  return me;
}

export function createGame(R, { level = 1, seed = 1, coach = false } = {}) {
  const L = LEVELS[level], rnd = mulberry(seed * 7919 + level), world = new R.World({ x: 0, y: -9.81, z: 0 }), g = groups(GROUND, 0xffff); world.timestep = STEP; world.numSolverIterations = 8;
  world.createCollider(R.ColliderDesc.cuboid(12, 0.5, 12).setTranslation(0, -0.5, 0).setFriction(0.8).setCollisionGroups(g));
  for (const [x, z, a, c] of [[RING, 0, 0.05, RING], [-RING, 0, 0.05, RING], [0, RING, RING, 0.05], [0, -RING, RING, 0.05]]) world.createCollider(R.ColliderDesc.cuboid(a, 0.55, c).setTranslation(x, 0.75, z).setRestitution(0.4).setCollisionGroups(g));
  const me = boxer(R, world, { figure: 'male', face: 1 }), foe = boxer(R, world, { figure: L.figure, face: -1 });
  me.damage = createDamage(me.doll); foe.damage = createDamage(foe.doll); let blows = 0;
  const st = { level, training: level === 0, time: 0, fight: 0, phase: 'ready', ready: 1.6, hp: 100, breath: 100, ki: 0, foeHp: L.hp, foeMax: L.hp, foeDowns: L.downs, lives: 1, rise: 0, count: 0, events: [], stop: 0, slow: 0, move: null, foe: null, guard: 'tight', stats: { landed: 0, blocked: 0, taken: 0, evaded: 0, perfect: 0 }, seen: {} };
  let queue = null, plan = [], calm = 0, turnNo = 0, sting = 0, idleHits = 0, bob = 0;
  const say = (type, o = {}) => st.events.push({ type, ...o }), fly = v => ({ x: v.x, y: v.y, z: v.z });
  const rest = () => { calm = mix(...L.rest, rnd()); st.foe = { phase: 'idle', t: 0, T: calm }; if (rnd() < 0.45) st.guard = st.guard === 'tight' ? 'wide' : 'tight'; };
  rest();

  // where each punch leaves its mark: joint, place for a fist from the left (x is mirrored), outward direction, joules
  const MARK = {
    straight: [['head', [0.12, 0.25, 0.34], [0.15, 0, 1], 75], ['head', [0.03, 0.12, 0.47], [0.2, 0, 1], 75], ['head', [0.1, -0.06, 0.38], [0.15, 0, 1], 75]],
    hook: [['head', [0.26, 0.12, 0.24], [0.85, 0, 0.5], 125], ['head', [0.21, -0.07, 0.25], [0.85, -0.1, 0.5], 125], ['head', [0.28, 0.4, 0.16], [0.9, 0.1, 0.4], 125]],
    upper: [['head', [0.06, -0.2, 0.39], [0.1, -0.6, 0.8], 170]], body: [['chest', [0.4, 0.75, 0.32], [0.5, 0, 0.85], 190], ['chest', [0.2, 0.35, 0.36], [0.2, 0, 1], 190]], enso: [['head', [0.05, 0.12, 0.46], [0.6, 0, 0.8], 480]],
  };
  /** x: side of the ring the fist came from */
  function wound(who, kind, x, k) { const l = MARK[kind], [joint, [a, b, c], [d, e, f], j] = l[blows++ % l.length], m = x * who.face; who.damage.blow(joint, [a * m, b, c], [d * m, e, f], j * k); }

  /* ---------- the player ---------- */
  const DEFEND = { slip: 0.46, duck: 0.5, block: 0.5, cover: 0.5, weave: 0.46 };
  const punches = a => { const s = a.side; if (a.type === 'combo') { const l = [{ kind: 'hook', side: s }, { kind: 'hook', side: other(s) }]; if (a.n > 2) l.push({ kind: 'upper', side: s }); l[l.length - 1].last = true; return l; } return [{ kind: a.type, side: a.type === 'enso' ? 'R' : s }]; };
  /** A move read from a stroke. hold: the finger is still down, guards stay up until release(). */
  function act(a, hold = false) {
    if (!a || st.phase === 'over') return false;
    if (st.phase === 'down') { st.rise = Math.min(1, st.rise + 0.17); if (st.rise >= 1) me.down = 0; say('push'); return true; }
    if (st.phase !== 'fight') return false;
    if (a.type === 'enso' && st.ki < 100) { say('noki'); return false; }
    if (me.daze > 0.12) { queue = { a, hold, t: 0.3 }; return true; }
    const m = st.move;
    if (DEFEND[a.type]) { if (m && DEFEND[m.type] && m.t < 0.14) { queue = { a, hold, t: 0.3 }; return true; } start(a, hold); return true; }
    if (m && !(m.back && m.t > 0.05)) { queue = { a, hold, t: 0.4 }; return true; }
    start(a, hold); return true;
  }
  function start(a, hold) { queue = null; if (DEFEND[a.type]) st.move = { type: a.type, side: a.side, t: 0, T: DEFEND[a.type], hold }; else { if (a.type === 'enso') st.ki = 0; st.move = { type: 'punch', list: punches(a), i: 0, t: 0, landed: 0 }; aim(); } say('move', { move: a }); }
  const release = () => { if (st.move) st.move.hold = false; if (queue) queue.hold = false; };
  function aim() { const m = st.move, p = m.list[m.i], tired = st.breath < COST[p.kind]; st.breath = Math.max(0, st.breath - COST[p.kind]); m.weak = tired; m.t = 0; m.back = false; m.done = false; if (tired) say('tired'); say('swing', { kind: p.kind }); }

  function stepPlayer() {
    const m = st.move, p = me.neutral(); let rate = 13; bob += STEP; p.crouch += 0.03 * Math.sin(bob * 5.2); p.look = 0; p.bend = 14;
    if (queue && (queue.t -= STEP) <= 0) queue = null;
    if (!m) st.breath = Math.min(100, st.breath + 26 * STEP); else {
      m.t += STEP;
      if (m.type === 'punch') {
        const f = m.list[m.i], [w, h] = TIME[f.kind].map(x => x * (m.weak ? 1.5 : 1)), s = f.side, r = s === 'R' ? 1 : -1;
        if (!m.back && m.t < w) { pull(p, WIND[f.kind === 'enso' ? 'hook' : f.kind], s, f.kind === 'enso' ? 1.15 : 0.7); rate = 24; }
        else if (!m.back) { const k = Math.min(1, (m.t - w) / h); throwAt(me, p, f.kind === 'enso' ? 'hook' : f.kind, s, k, mark(f.kind)); rate = 30; p.fwd = f.kind === 'enso' ? 0.42 : 0.3; if (k >= 1) { m.back = true; m.t = 0; strike(f, m); } }
        else { p.fwd = 0.12; p.turn = r * 14; rate = 15; if (m.t > (m.i < m.list.length - 1 ? 0.05 : f.kind === 'enso' ? 0.32 : 0.16)) { if (m.i < m.list.length - 1) { m.i++; aim(); } else st.move = null; } }
      } else {
        rate = 26; const x = m.side ? signOf(m.side) : 0;
        if (m.type === 'slip') { p.side = x * 0.46; p.tilt = -x * 16; p.crouch = 0.24; p.turn = x * 14; }
        if (m.type === 'duck' || m.type === 'weave') { p.crouch = 0.92; p.bend = 34; p.fwd = -0.05; for (const s of ['L', 'R']) p.hand[s] = [0.3, 0.12, 0.98]; if (m.type === 'weave') p.side = x * 0.16 * Math.sin(Math.min(1, m.t / 0.4) * 6.28); }
        if (m.type === 'block') { p.hand[m.side] = [0.2, 0.27, 1.36]; p.elbow[m.side] = 0.1; p.hand[other(m.side)] = [0.26, 0.06, 1.38]; p.tilt = -x * 10; p.crouch = 0.24; p.turn = x * 16; p.side = -x * 0.05; }
        if (m.type === 'cover') { for (const s of ['L', 'R']) p.hand[s] = [0.24, 0.07, 1.5]; p.bend = 24; p.crouch = 0.2; p.fwd = -0.06; }
        if (m.hold && m.t > m.T - 0.05 && m.t < 1.6) { st.breath = Math.max(0, st.breath - 14 * STEP); if (st.breath <= 0) m.hold = false; } else if (m.t > m.T) { st.move = null; if (m.type === 'weave' && m.won) start({ type: 'combo', side: m.side, n: 2 }, false); }
      }
    }
    if (!st.move && queue && me.daze < 0.12) start(queue.a, queue.hold);
    if (!(m && m.type === 'punch' && m.list[m.i].kind === 'upper')) p.crouch = Math.max(p.crouch, 0.27); // low stance: he stays below the opponent's hands in the picture
    me.towards(p, rate);
  }
  /** draw back: k of a full wind-up on picture side s */
  function pull(p, w, hand, k, own = signOf(hand)) { const r = -own; p.turn = w.turn * k * r; p.bend = mix(p.bend, w.bend, k); p.tilt = w.tilt * k * r; p.side = -w.side * k * r; p.fwd = w.fwd * k; p.crouch = mix(p.crouch, w.crouch, k); p.hand[hand] = p.hand[hand].map((v, i) => mix(v, w.hand[i], k)); p.elbow[hand] = w.elbow * k; }
  function throwAt(f, p, kind, hand, k, spot) {
    const e = ease(Math.min(1, k * (kind === 'straight' || kind === 'upper' ? 1.9 : 1.5))), w = WIND[kind], end = f.local(hand, spot), r = hand === 'R' ? 1 : -1, c = kind === 'hook' ? [end[0] * 0.62, 0.56, spot.y + 0.02] : kind === 'body' ? [end[0] * 0.6, 0.52, spot.y - 0.02] : kind === 'upper' ? [end[0] * 0.92, 0.08, 0.95] : [end[0] * 0.5, 0.16, 1.4], from = f.from || w.hand;
    p.hand[hand] = [0, 1, 2].map(i => (1 - e) * (1 - e) * from[i] + 2 * e * (1 - e) * c[i] + e * e * end[i]); p.fast = hand; p.elbow[hand] = kind === 'hook' ? 1 : kind === 'body' ? 0.5 : 0; p.turn = r * (kind === 'upper' ? 22 : 36); p.fwd = 0.34; p.bend = kind === 'upper' ? -4 : kind === 'body' ? 20 : 12; p.crouch = kind === 'body' ? 0.36 : kind === 'upper' ? 0.02 : 0.12; p.tilt = kind === 'hook' ? -r * 6 : 0;
  }
  const mark = kind => { const h = foe.head(); h.z -= 0.1; if (kind === 'upper') h.y -= 0.08; return h; };
  const foeOpen = () => ['open', 'back', 'wind', 'hit'].includes(st.foe.phase);
  /** the player's fist arrives */
  function strike(f, m) {
    if (st.phase !== 'fight') return; const spot = mark(f.kind), o = st.foe, open = foeOpen(), heavy = f.kind === 'enso' || f.kind === 'upper' || (f.last && m.list.length > 2), through = open || f.kind === 'enso' || (st.guard === 'tight' ? f.kind === 'hook' : f.kind !== 'hook'), x = signOf(f.side);
    if (!through) { st.stats.blocked++; st.breath = Math.max(0, st.breath - 5); say('stopped', { ...fly(spot), kind: f.kind, guard: st.guard }); if (o.phase === 'idle' && rnd() < 0.5) o.T = Math.min(o.T, o.t + 0.12); return; }
    const counter = o.phase === 'open', dmg = HURT[f.kind] * (m.weak ? 0.45 : 1) * (counter ? 1.3 : o.phase === 'wind' ? 0.8 : o.phase === 'back' ? 0.8 : f.kind === 'enso' ? 1.2 : 0.35) * (f.last ? 1.35 : 1); st.foeHp -= dmg; st.stats.landed++; st.ki = Math.min(100, st.ki + (f.kind === 'enso' ? 0 : 3)); foe.daze = heavy ? 0.3 : 0.16; st.stop = f.kind === 'enso' ? 0.16 : heavy ? 0.09 : 0.045;
    const v = f.kind === 'enso' ? 5 : heavy ? 3.4 : 2.3; if (f.kind === 'hook' || f.kind === 'enso') foe.jolt('head', -x * v, 0.4, v * 0.6); else if (f.kind === 'upper') foe.jolt('head', 0, v, v * 0.8); else foe.jolt('head', 0, 0.4, v * 1.3); foe.jolt('chest', f.kind === 'hook' ? -x * 0.5 : 0, 0, 0.9);
    wound(foe, f.kind, x, (m.weak ? 0.5 : 1) * (counter ? 1.3 : 0.9)); say('land', { ...fly(spot), kind: f.kind, dmg, counter, heavy });
    if (o.phase === 'idle') o.T = Math.min(o.T, o.t + 0.22); if (o.phase === 'idle' && ++idleHits >= 1) { idleHits = 0; st.guard = st.guard === 'tight' ? 'wide' : 'tight'; say('switch'); }
    if (counter && ++o.hits >= 4) o.T = Math.min(o.T, o.t + 0.08);
    if (!m.weak && (f.kind === 'enso' || (f.kind === 'upper' && m.list.length < 2)) && ['wind', 'hint'].includes(o.phase)) { st.foe = { phase: 'open', hits: 0, t: 0, T: 0.6 }; plan = []; say('broken', fly(spot)); }
    if (st.training) st.foeHp = L.hp;
    if (st.foeHp <= 0) foeDown(x, f);
  }
  function foeDown(x, f) { st.foeDowns--; st.move = null; queue = null; plan = []; st.foe = { phase: 'idle', t: 0, T: 9 }; foe.drop(-x * 1.6, 2.4, f.kind === 'enso' ? 4.4 : 2.8, st.foeDowns > 0 ? 2.6 : 60); foe.out = st.foeDowns <= 0; st.foeHp = 0; st.slow = 0.9; st.count = 0; if (st.foeDowns > 0) { st.phase = 'foedown'; st.ready = 0; say('foedown'); } else { st.phase = 'over'; st.won = true; say('ko'); } }

  /* ---------- the opponent ---------- */
  function next() { if (L.order) { const k = L.kinds[Math.floor(turnNo / 2) % 4], side = turnNo++ % 2 ? 'R' : 'L'; return { kind: k, side }; } return { kind: L.kinds[Math.floor(rnd() * L.kinds.length)], side: rnd() < 0.5 ? 'L' : 'R' }; }
  function begin(p, quick = 1) { st.foe = { phase: 'hint', t: 0, T: L.hint * quick, ...p }; say('hint', p); }
  const handOf = side => other(side); // seen from the front, his right hand is on the left of the picture
  function stepFoe() {
    const o = st.foe, p = foe.neutral(); let rate = 8; o.t += STEP; foe.beat += STEP; p.crouch += 0.025 * Math.sin(foe.beat * 4.4);
    const wide = st.guard === 'wide'; for (const s of ['L', 'R']) p.hand[s] = wide ? [0.24, 0.31, 1.44] : [0.3, 0.09, 1.42];
    if (o.phase === 'idle') { if (o.t > o.T && st.phase === 'fight') { idleHits = 0; if (rnd() < L.feint) { const a = next(); plan = [next()]; begin({ ...a, feint: true }); } else { plan = []; if (rnd() < L.chain) { plan.push(next()); if (level === 4 && rnd() < 0.4) plan.push(next()); } begin(next()); } } }
    else {
      const hand = handOf(o.side), w = WIND[o.kind];
      if (o.phase === 'hint') { pull(p, w, hand, L.show * ease(Math.min(1, o.t / (o.T * 0.55)))); rate = 11; if (o.t > o.T) { if (o.feint) { const n = plan.shift(); say('feint'); begin(n, 0.85); } else { st.foe = { ...o, phase: 'wind', t: 0, T: L.wind }; say('wind', { kind: o.kind, side: o.side }); } } }
      else if (o.phase === 'wind') { pull(p, w, hand, mix(L.show, 1.08, ease(Math.min(1, o.t / (o.T * 0.6))))); rate = 17; if (o.t > o.T) { foe.from = [...foe.cur.hand[hand]]; st.foe = { ...o, phase: 'hit', t: 0, T: L.hit }; say('whoosh'); } }
      else if (o.phase === 'hit') { const k = Math.min(1, o.t / o.T), safe = answer(o.kind, o.side, st.move), t = safe ? new V(0, o.kind === 'body' ? 1.02 : 1.5, me.home) : o.kind === 'body' ? me.belly() : me.head(); t.z += 0.12; throwAt(foe, p, o.kind, hand, k, t); rate = 30; if (k >= 1) arrive(o, t); }
      else if (o.phase === 'back') { p.fwd = 0.16; p.turn = (hand === 'R' ? 1 : -1) * 22; p.hand[hand] = [0.42, 0.2, 1.15]; rate = 9; if (o.t > o.T) { const n = plan.shift(); n ? begin(n, 0.75) : rest(); } }
      else if (o.phase === 'open') { const k = Math.min(1, o.t / 0.15); p.bend = 22; p.crouch = 0.24; p.tilt = 9 * Math.sin(o.t * 9) * k; p.look = 14 * Math.sin(o.t * 7); p.fwd = 0.05; for (const s of ['L', 'R']) p.hand[s] = [0.18, 0.3, 0.95]; rate = 12; if (o.t > o.T) rest(); }
    }
    foe.towards(p, rate);
  }
  /** the opponent's fist arrives */
  function arrive(o, spot) {
    const m = st.move, a = answer(o.kind, o.side, m), x = signOf(o.side), info = { kind: o.kind, side: o.side, ...fly(spot) }; foe.from = null; st.foe = { ...o, phase: 'back', t: 0, T: L.back };
    if (a) {
      const sharp = m.t < 0.42, touch = m.type === 'block' || m.type === 'cover'; st.seen[o.kind] = (st.seen[o.kind] || 0) + 1; st.stats.evaded++; m.won = true; if (touch) { st.breath = Math.max(0, st.breath - (a === 2 ? 4 : 12)); me.jolt('chest', -x * 0.5, 0, -0.9); st.stop = 0.04; }
      if (a === 2 && sharp) { st.stats.perfect++; st.ki = Math.min(100, st.ki + 24); st.slow = 0.3; plan = []; st.foe = { phase: 'open', hits: 0, t: 0, T: L.open }; say('perfect', { ...info, touch }); if (!m.hold && m.type !== 'weave') m.T = Math.min(m.T, m.t + 0.1); } else { st.ki = Math.min(100, st.ki + 9); say(touch ? 'guarded' : 'evaded', info); }
      return;
    }
    const dmg = L.dmg * ({ straight: 0.85, hook: 1, body: 1, upper: 1.3 }[o.kind]) * (m && m.type === 'punch' ? 1.3 : 1); st.hp -= dmg; st.stats.taken++; st.move = null; queue = null; me.daze = 0.28; st.stop = 0.07; st.breath = Math.max(0, st.breath - 8);
    if (o.kind === 'body') me.jolt('pelvis', -x * 1.6, 0, -1.4); else me.jolt('head', o.kind === 'hook' ? -x * 3.4 : 0, o.kind === 'upper' ? 3.2 : 0.4, -2.4); me.jolt('chest', 0, 0, -1.1); wound(me, o.kind, x, L.dmg / 14); say('hurt', { ...info, dmg });
    if (st.hp <= 0) { st.hp = 0; me.drop(-x * 1.5, 2.2, -1.7, 60); plan = []; st.slow = 0.7; if (st.lives > 0) { st.lives--; st.phase = 'down'; st.rise = 0; st.count = 0; say('medown'); } else { me.out = true; st.phase = 'over'; st.won = false; say('lost'); } }
  }

  function step() {
    st.time += STEP;
    if (st.phase === 'ready') { st.ready -= STEP; if (st.ready <= 0) { st.phase = 'fight'; say('bell'); rest(); } }
    else if (st.phase === 'fight') st.fight += STEP;
    else if (st.phase === 'foedown') { const c = Math.floor(st.ready += STEP); if (c > st.count) { st.count = c; if (c <= 3) say('count', { n: c }); } if (foe.up >= 1 && st.ready > 3) { st.phase = 'fight'; st.foeHp = st.foeMax; st.hp = Math.min(100, st.hp + 18); say('foeup'); rest(); } }
    else if (st.phase === 'down') {
      st.fight += STEP; const c = (st.count += STEP * 1.15), n = Math.floor(c); if (n > Math.floor(c - STEP * 1.15) && n > 0 && n < 10) say('count', { n }); st.rise = Math.max(0, st.rise - 0.05 * STEP);
      if (me.down <= 0 && me.up >= 1) { st.phase = 'fight'; st.hp = 50; st.breath = 100; say('meup'); rest(); }
      if (c >= 10 && me.down > 0) { me.out = true; st.phase = 'over'; st.won = false; say('lost'); }
    }
    stepPlayer(); stepFoe(); me.drive(); foe.drive(); world.step(); for (const b of [me, foe]) b.damage.step(b.down > 0); me.doll.after(height); foe.doll.after(height);
  }
  return { state: st, me, foe, step, act, release, level: L, free: () => world.free() };
}
