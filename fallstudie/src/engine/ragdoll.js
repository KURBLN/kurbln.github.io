// The doll as a physical body: 15 jointed parts with human joint limits, muscles that pull towards any pose,
// reflexes while falling, and an invisible hand (carry) that lets it stand, walk and get up.
// No page code, so games can be tested without a screen. Lengths are metres, S metres per head.
// The doll faces +z, its own left is +x.
import { Vector3 as V, Quaternion as Q, Euler, MathUtils } from 'three';
import { blankPose, fk, poseFrom, toQuat, fromQuat, FIGURES, hipHeight } from './skeleton.js';

export const S = 0.24, STEP = 1 / 120;
/** Collision groups. Give ground and props GROUND; the doll meets everything that carries it. */
export const GROUND = 0x0001, CORE = 0x0002, ENDS = 0x0004, MID = 0x0008, BALL = 0x0010, groups = (is, meets) => (is << 16) | meets;
const SELF = CORE | ENDS | MID, clamp = MathUtils.clamp, D = MathUtils.DEG2RAD, DOWN = new V(0, -1, 0), smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
/** part -> [parent, joint, mass kg, muscle strength against the others, drag area m2] */
const PARTS = {
  pelvis: [null, null, 12, 1, 0.1], chest: ['pelvis', 'ball', 26, 1.25, 0.2], head: ['chest', 'ball', 5.5, 1.1, 0.04],
  armL: ['chest', 'ball', 2.2, 1, 0.035], armR: ['chest', 'ball', 2.2, 1, 0.035], foreL: ['armL', 'elbow', 1.4, 1, 0.03], foreR: ['armR', 'elbow', 1.4, 1, 0.03], handL: ['foreL', 'ball', 0.5, 0.8, 0.012], handR: ['foreR', 'ball', 0.5, 0.8, 0.012],
  thighL: ['pelvis', 'ball', 8.5, 1, 0.07], thighR: ['pelvis', 'ball', 8.5, 1, 0.07], shinL: ['thighL', 'knee', 3.6, 1, 0.045], shinR: ['thighR', 'knee', 3.6, 1, 0.045], footL: ['shinL', 'ball', 1.1, 0.9, 0.02], footR: ['shinR', 'ball', 1.1, 0.9, 0.02],
};
export const PART_NAMES = Object.keys(PARTS), MASS = PART_NAMES.reduce((a, n) => a + PARTS[n][2], 0);
// How far joints go. Trunk, hands and feet: [lowest, highest] per slider in degrees. Shoulder and hip: a cone the
// bone may point into (middle direction, half angle) and how far it may roll about itself.
const RANGE = { chest: [[-22, 62], [-28, 28], [-38, 38]], head: [[-48, 48], [-36, 36], [-68, 68]], hand: [[-60, 70], [-22, 28], [-70, 70]], foot: [[-18, 48], [-16, 16], [-22, 26]] };
const CONE = { arm: { mid: [0.62, -0.18, 0.62], half: 106 * D, roll: 95 * D }, thigh: { mid: [0.2, -0.72, 0.66], half: 66 * D, roll: 42 * D } };

const a1 = new V(), a2 = new V(), qa = new Q(), qb = new Q(), qc = new Q();
/** Nearest allowed rotation for a joint. Returns how far q was outside, in radians, and leaves the allowed one in out. */
export function allowed(n, q, out) {
  const key = n.replace(/[LR]$/, ''), side = n.endsWith('R') ? -1 : 1, R = RANGE[key];
  if (R) { const v = fromQuat(n, q); let hit = false; for (let i = 0; i < 3; i++) { const c = clamp(v[i], ...R[i]); if (c !== v[i]) { v[i] = c; hit = true; } } if (!hit) { out.copy(q); return 0; } out.copy(toQuat(n, v)); return out.angleTo(q); }
  const C = CONE[key]; if (!C) { out.copy(q); return 0; }
  const dir = a1.copy(DOWN).applyQuaternion(q), mid = a2.set(C.mid[0] * side, C.mid[1], C.mid[2]).normalize(), swing = qa.setFromUnitVectors(DOWN, dir), roll = qb.copy(swing).invert().multiply(q), ang = dir.angleTo(mid); let r = 2 * Math.atan2(roll.y, roll.w); if (r > Math.PI) r -= 2 * Math.PI; if (r < -Math.PI) r += 2 * Math.PI;
  const free = dir.y > 0.55 ? 9 : C.roll, rr = clamp(r, -free, free); if (ang <= C.half && rr === r) { out.copy(q); return 0; } // overhead, swing and roll cannot be told apart
  if (ang > C.half) { qc.setFromUnitVectors(dir, mid); qa.premultiply(qb.identity().slerp(qc, (ang - C.half) / ang)); } out.copy(qa).multiply(qc.setFromAxisAngle(a2.set(0, 1, 0), rr)); return out.angleTo(q);
}

/** Slider degrees (see poses.js) -> muscle target. Also takes a pose from poseFrom. */
export const target = p => { const q = p.q || poseFrom(p).q; return { ...q, head: q.neck.clone().multiply(q.head) }; };
const both = (arm, fore, thigh, shin, more = {}) => target({ armL: arm, armR: arm, foreL: [fore], foreR: [fore], thighL: thigh, thighR: thigh, shinL: [shin], shinR: [shin], ...more });
export const TARGETS = {
  limp: both([14, 26, 10], 24, [16, 9, 0], 22, { chest: [10, 0, 0], neck: [6, 0, 0], head: [6, 0, 0], handL: [18, 0, 0], handR: [18, 0, 0], footL: [22, 0, 0], footR: [22, 0, 0] }),
  stand: both([-4, 11, 0], 14, [3, 5, 0], 5, { chest: [2, 0, 0], handL: [8, 0, 0], handR: [8, 0, 0], footL: [2, 0, 0], footR: [2, 0, 0] }),
  squat: both([52, 12, 10], 34, [98, 12, 0], 112, { chest: [34, 0, 0], neck: [-12, 0, 0], head: [-10, 0, 0], footL: [-16, 0, 0], footR: [-16, 0, 0] }),
  tuck: both([70, 8, 30], 105, [108, 8, 0], 138, { chest: [58, 0, 0], neck: [24, 0, 0], head: [22, 0, 0], handL: [40, 0, 0], handR: [40, 0, 0], footL: [20, 0, 0], footR: [20, 0, 0] }),
  fly: both([30, 98, 0], 10, [-12, 22, 0], 24, { chest: [-16, 0, 0], neck: [-16, 0, 0], head: [-20, 0, 0], footL: [40, 0, 0], footR: [40, 0, 0] }),
  guard: both([74, 4, 24], 118, [58, 10, 0], 72, { chest: [30, 0, 0], neck: [20, 0, 0], head: [20, 0, 0], handL: [20, 0, 0], handR: [20, 0, 0] }),
};
const JOINTED = Object.keys(TARGETS.limp).filter(n => PARTS[n] && n !== 'pelvis'), blend = (out, a, b, k) => { for (const n of JOINTED) out[n].copy(a[n]).slerp(b[n], k); return out; }, blankGoal = () => Object.fromEntries(JOINTED.map(n => [n, TARGETS.limp[n].clone()]));
/** A stride. phase in radians, effort 0 (standing) to 1 (run). */
export function stride(phase, effort) {
  const s = Math.sin(phase), c = Math.cos(phase), k = Math.min(1, effort), a = 14 + 28 * k, knee = x => 7 + (32 + 54 * k) * Math.max(0, x) ** 1.4, out = {}, set = (n, v) => { out[n] = toQuat(n, v); };
  set('chest', [4 + 10 * k, 1.5 * c, -10 * k * s]); set('neck', [-3 * k, 0, 4 * k * s]); set('head', [-5 * k, 0, 4 * k * s]); out.head = out.neck.clone().multiply(out.head);
  set('thighL', [a * s + 7 * k, 3, 0]); set('thighR', [-a * s + 7 * k, 3, 0]); set('shinL', [knee(c)]); set('shinR', [knee(-c)]); set('footL', [-10 * s + 14 * Math.max(0, -s), 0, 0]); set('footR', [10 * s + 14 * Math.max(0, s), 0, 0]);
  set('armL', [-a * 0.9 * s, 9, 0]); set('armR', [a * 0.9 * s, 9, 0]); set('foreL', [16 + 66 * k + 10 * -s * k]); set('foreR', [16 + 66 * k + 10 * s * k]); set('handL', [10, 0, 0]); set('handR', [10, 0, 0]); return out;
}

/**
 * createRagdoll(R, world, { figure: 'male'|'female', props, at: {x,y,z} feet position, friction, bounce })
 * R is the initialised Rapier module. Before every world.step() call reflex() while the doll falls, or muscles()
 * (and carry()) while the game moves it; after the step call after().
 */
export function createRagdoll(R, world, { figure = 'male', props = FIGURES[figure], at = { x: 0, y: 0, z: 0 }, friction = 0.7, bounce = 0.03 } = {}) {
  // Rapier 0.21 hands ball joints back without their motor methods, so they are borrowed from the class
  const BALL_JOINT = R.SphericalImpulseJoint.prototype, AXES = [R.JointAxis.AngX, R.JointAxis.AngY, R.JointAxis.AngZ], rest = fk(blankPose(props), props), bodies = {}, joints = [], skins = [], vec = v => ({ x: v.x, y: v.y, z: v.z }), rel = (a, b) => rest[b].p.clone().sub(rest[a].p).multiplyScalar(S), hip = hipHeight(props) * S;
  const neck = rel('chest', 'neck'), neckToHead = rel('neck', 'head');
  const shape = {
    pelvis: [R.ColliderDesc.roundCuboid(0.095, 0.055, 0.065, 0.03), [0, 0, -0.01]], chest: [R.ColliderDesc.roundCuboid(0.11, 0.14, 0.075, 0.035), [0, 0.22, 0]], head: [R.ColliderDesc.capsule(0.03, 0.085), [0, 0.065, 0.005]],
    arm: [R.ColliderDesc.capsule(0.12, 0.045), [0, -0.16, 0]], fore: [R.ColliderDesc.capsule(0.09, 0.036), [0, -0.13, 0]], hand: [R.ColliderDesc.roundCuboid(0.008, 0.055, 0.03, 0.012), [0, -0.075, 0]],
    thigh: [R.ColliderDesc.capsule(0.14, 0.066), [0, -0.21, 0]], shin: [R.ColliderDesc.capsule(0.15, 0.046), [0, -0.2, 0]], foot: [R.ColliderDesc.roundCuboid(0.024, 0.014, 0.1, 0.018), [0, -0.034, 0.07]],
  };
  for (const n of PART_NAMES) {
    const p = rest[n].p.clone().multiplyScalar(S), key = n.replace(/[LR]$/, ''), [d, o] = shape[key], g = ['pelvis', 'chest', 'head'].includes(key) ? CORE : ['arm', 'thigh'].includes(key) ? MID : ENDS;
    bodies[n] = world.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(at.x + p.x, at.y + p.y, at.z + p.z).setCcdEnabled(true).setAngularDamping(0.12).setCanSleep(false));
    // skin on snow or grass slides, shoes and palms grip
    const c = world.createCollider(d.setTranslation(...o).setMass(PARTS[n][2]).setFriction(key === 'foot' || key === 'hand' ? friction * 1.2 : friction).setRestitution(bounce).setCollisionGroups(groups(g, GROUND | SELF)), bodies[n]); skins.push({ n, o, c, on: groups(g, GROUND | SELF), off: groups(g, 0) });
  }
  for (const n of PART_NAMES.slice(1)) {
    const [par, kind, , power] = PARTS[n]; let a = rel(par, n), b = new V(), d; if (n === 'head') { a = neck.clone().addScaledVector(neckToHead, 0.45); b = neckToHead.clone().multiplyScalar(-0.55); }
    if (kind === 'ball') d = R.JointData.spherical(vec(a), vec(b)); else { d = R.JointData.revolute(vec(a), vec(b), { x: 1, y: 0, z: 0 }); d.limitsEnabled = true; d.limits = kind === 'elbow' ? [-2.5, 0.02] : [-0.02, 2.5]; }
    const j = world.createImpulseJoint(d, bodies[par], bodies[n], true); j.setContactsEnabled(false); if (kind === 'ball') for (const x of AXES) BALL_JOINT.configureMotorModel.call(j, x, R.MotorModel.AccelerationBased); else j.configureMotorModel(R.MotorModel.AccelerationBased);
    joints.push({ n, par, kind, power, j, at: vec(a), a: a.clone().divideScalar(S), b: b.clone().divideScalar(S), over: 0 });
  }
  const shell = world.createCollider(R.ColliderDesc.ball(0.43).setTranslation(0, 0.18, 0.128).setDensity(0).setFriction(0.9).setRestitution(0.22).setCollisionGroups(groups(BALL, GROUND)), bodies.chest); shell.setEnabled(false);
  // hard stop: outside its range a joint is held at the nearest allowed turn by the solver itself, whatever weight leans on it
  const stop = (o, on) => { if (o.stopped === on) return; o.stopped = on; const a = on ? 0.004 : 7; for (const x of AXES) o.j.rawSet.jointSetLimits(o.j.handle, x, -a, a); };
  const q1 = new Q(), q2 = new Q(), e = new Q(), lim = new Q(), w1 = new V(), t = new V(), last = Object.fromEntries(PART_NAMES.map(n => [n, new V()])), now = blankGoal(), want = blankGoal(), st = { low: 0, shock: 0, air: 0, beat: 1.7, calm: 0, lax: false }; let rolled = false;
  const each = f => { for (const n of PART_NAMES) f(bodies[n], n); }, rot = (b, q) => { const r = b.rotation(); return q.set(r.x, r.y, r.z, r.w); };
  const turn = (q, out) => { if (q.w < 0) q.set(-q.x, -q.y, -q.z, -q.w); const s = Math.hypot(q.x, q.y, q.z), a = 2 * Math.atan2(s, q.w); return out.set(q.x, q.y, q.z).multiplyScalar(s > 1e-6 ? a / s : 0); };

  /**
   * Pull every joint towards a target. tone: 2 out cold, 4 limp, 12 loose, 20 awake, 26 tense.
   * The physics engine's own joint motors do the work, so high tones stay free of trembling. A ball joint's frame is
   * turned to the goal and the motors pull the remaining angle to zero. Outside its human range a joint is pulled
   * held at the edge of that range instead, whatever the pose asks for.
   */
  function muscles(goal, tone) {
    for (const o of joints) {
      const { n, par, kind, power, j, at } = o, w = tone * power;
      if (kind !== 'ball') { const g = goal[n]; j.configureMotorPosition(2 * Math.atan2(g.x, g.w), w * w, Math.max(4, 1.5 * w)); continue; }
      q1.copy(rot(bodies[par], q1)).invert().multiply(rot(bodies[n], q2)); if (q1.w < 0) q1.set(-q1.x, -q1.y, -q1.z, -q1.w); o.over = allowed(n, q1, lim); const out = o.over > 0.01 || (o.stopped && st.lax && st.calm > 0.25), // at rest a joint on its stop stays there instead of chattering
         k = out ? Math.max(w, 22) : w; stop(o, out);
      j.setLocalFrame1(at, out ? lim : goal[n]); for (const x of AXES) BALL_JOINT.configureMotorPosition.call(j, x, 0, k * k, Math.max(4, 1.5 * k));
    }
  }
  /**
   * What a body does by itself while it falls: arms wheel in the air, reach for the ground just before it comes,
   * guard the head while sliding, go slack after a hard knock and relax once everything is still.
   * height(x, z): the ground. awake 0..1: 0 is unconscious. spread 0..1: open up like a skydiver instead of flailing.
   */
  function reflex({ height = () => -1e9, awake = 1, spread = 0 } = {}) {
    const p = bodies.pelvis.translation(), v = bodies.chest.linvel(), speed = Math.hypot(v.x, v.y, v.z), low = st.low, up = low > 0.3; st.air = up ? st.air + STEP : 0; st.lax = true; st.beat += STEP * (6 + 0.12 * speed);
    // seconds until the ground is reached, looking along the flight
    const g0 = height(p.x, p.z), g1 = height(p.x + v.x * 0.3, p.z + v.z * 0.3), sink = -(v.y - (g1 - g0) / 0.3), soon = up && sink > 0.8 ? low / sink : 9, brace = up ? 1 - smooth(0.12, 0.5, soon) : 0; let tone;
    if (up) {
      const s = Math.sin(st.beat), c = Math.cos(st.beat), set = (n, a) => want[n].copy(toQuat(n, a));
      set('armL', [62 + 58 * s, 62 + 26 * c, 0]); set('armR', [62 - 58 * s, 62 - 26 * c, 0]); set('foreL', [38 + 24 * c]); set('foreR', [38 - 24 * c]); set('thighL', [26 - 24 * s, 12, 0]); set('thighR', [26 + 24 * s, 12, 0]); set('shinL', [46 + 28 * c]); set('shinR', [46 - 28 * c]);
      for (const n of ['chest', 'head', 'handL', 'handR', 'footL', 'footR']) want[n].copy(TARGETS.limp[n]); if (spread > 0) blend(want, want, TARGETS.fly, spread * smooth(0.05, 0.3, st.air));
      if (brace > 0) { // arms towards the ground that is coming, chin in, knees soft
        t.set(v.x, v.y - 2, v.z).normalize().applyQuaternion(rot(bodies.chest, q1).invert()); for (const S2 of ['L', 'R']) { const side = S2 === 'L' ? 0.25 : -0.25, d = w1.set(t.x + side, t.y, Math.max(0.15, t.z)).normalize(); e.setFromUnitVectors(DOWN, d); allowed('arm' + S2, e, lim); want['arm' + S2].slerp(lim, brace); want['fore' + S2].slerp(toQuat('fore' + S2, [28]), brace); want['hand' + S2].slerp(toQuat('hand' + S2, [-50, 0, 0]), brace); want['thigh' + S2].slerp(TARGETS.guard['thigh' + S2], brace * 0.6); want['shin' + S2].slerp(TARGETS.guard['shin' + S2], brace * 0.5); } want.head.slerp(TARGETS.guard.head, brace);
      }
      tone = 11 + 7 * brace + 3 * spread;
    } else { const slide = smooth(1.6, 5, speed); blend(want, TARGETS.limp, TARGETS.guard, slide * 0.85); tone = 3.2 + 8 * slide; }
    const k = 1 - Math.exp(-STEP * (up ? 9 : 6)); for (const n of JOINTED) now[n].slerp(want[n], k);
    if (st.calm > 0.25) { const q = 1 - 0.45 * smooth(0.25, 0.9, st.calm); each(b => { const a = b.linvel(), w = b.angvel(); b.setLinvel({ x: a.x * q, y: a.y * q, z: a.z * q }, true); b.setAngvel({ x: w.x * q, y: w.y * q, z: w.z * q }, true); }); } // lying still means still
    muscles(now, Math.max(2, tone * (0.15 + 0.85 * awake) * (1 - 0.85 * st.shock)));
  }
  /**
   * On rough ground (snow, grass) a sliding body does not stay a sledge: every now and then a limb digs in and the rest
   * goes over it. Call it every step while the doll slides freely. rough 0..1.5: how often and how hard.
   */
  let slid = 0, dig = 0, wait = 0.5, turn0 = 0; const hinge = new V(), axis = new V(), rnd = () => { turn0 = (turn0 * 16807 + 11) % 2147483647; return turn0 / 2147483647; }; turn0 = 4711;
  function tumble(rough = 1) {
    const v = bodies.chest.linvel(), sp = Math.hypot(v.x, v.z); slid = st.low < 0.3 && sp > 3.2 ? slid + STEP : Math.max(0, slid - STEP * 2);
    if (dig <= 0) { if (slid < wait) return; slid = 0; wait = (0.35 + 0.9 * rnd()) / Math.max(0.1, rough); dig = 0.14; let low = 1e9; each((b, n) => { const p = b.translation(), ahead = (p.x * v.x + p.z * v.z) / sp, h = p.y - 0.35 * ahead; if (h < low && /^(hand|foot|fore|shin|head)/.test(n)) { low = h; hinge.set(p.x, p.y, p.z); } }); axis.set(v.z / sp, 0.5 * (rnd() - 0.5), -v.x / sp).normalize(); }
    dig -= STEP; const keep = 0.984, w = Math.min(5.5, 1.6 + 0.33 * sp) * (0.75 + 0.25 * rough) * STEP / 0.14; hinge.x += v.x * STEP; hinge.z += v.z * STEP; hinge.y += v.y * STEP;
    each(b => { const p = b.translation(), o = b.linvel(), a = b.angvel(); t.set(p.x, p.y, p.z).sub(hinge); w1.copy(axis).cross(t).multiplyScalar(w); b.setLinvel({ x: o.x * keep + w1.x, y: o.y + w1.y, z: o.z * keep + w1.z }, true); b.setAngvel({ x: a.x + axis.x * w, y: a.y + axis.y * w, z: a.z + axis.z * w }, true); });
  }
  /** Air holds every part back by its own size, so a tumbling body swings round and limbs trail. wind: { x, y, z } */
  function drag(k = 1, wind = { x: 0, y: 0, z: 0 }) { held?.step(); each((b, n) => { const v = b.linvel(), x = v.x - wind.x, y = v.y - wind.y, z = v.z - wind.z, f = -0.6 * PARTS[n][4] * Math.hypot(x, y, z) * k * STEP; b.applyImpulse({ x: x * f, y: y * f, z: z * f }, true); }); }
  /** Getting up: k from 0 (lying) to 1 (standing), through a squat. Use its goal with muscles() and crouch with carry(). */
  function rise(k) { const g = k < 0.55 ? blend(want, TARGETS.limp, TARGETS.squat, smooth(0, 0.4, k)) : blend(want, TARGETS.squat, TARGETS.stand, smooth(0.5, 1, k)); return { goal: g, crouch: 1 - smooth(0.45, 1, k), hold: smooth(0.05, 0.6, k) }; }
  /** Walking that follows the ground really covered, so feet do not skate. Give it the same yaw as carry(). */
  let phase = 0; function walk(yaw) { const v = bodies.pelvis.linvel(), along = v.x * Math.sin(yaw) + v.z * Math.cos(yaw), sp = Math.hypot(v.x, v.z); phase += Math.sign(along || 1) * sp * Math.max(2.3, 4.4 - 0.6 * sp) * STEP; return sp < 0.25 ? TARGETS.stand : stride(phase, sp / 4.5); }
  /**
   * The invisible hand: keeps the hips at standing height over floor, upright and turned to yaw, moving at vx, vz.
   * hold 0..1 is its strength. At 0 it is a plain ragdoll.
   */
  function carry({ floor = 0, vx = 0, vz = 0, yaw = 0, hold = 1, crouch = 0 }) {
    if (hold <= 0) return; const b = bodies.pelvis, c = bodies.chest, p = b.translation(), v = b.linvel(), pc = c.translation(), cv = c.linvel(), h = floor + hip * (0.985 - 0.52 * crouch) - p.y;
    // like a puppet on a string: the lift acts on the chest, so the body hangs upright under it
    const up = Math.max(0, Math.min(28, 9.81 * 0.96 + 110 * h - 16 * v.y)) * MASS * hold; c.applyImpulse({ x: 0, y: up * STEP, z: 0 }, true);
    // chest over hips, a little ahead when moving
    const lean = 0.035, fx = 35 * (260 * (p.x + (vx * lean + Math.sin(yaw) * 0.1 * crouch) - pc.x) + 24 * (v.x - cv.x)) * hold * STEP, fz = 35 * (260 * (p.z + (vz * lean + Math.cos(yaw) * 0.1 * crouch) - pc.z) + 24 * (v.z - cv.z)) * hold * STEP; c.applyImpulse({ x: fx, y: 0, z: fz }, true); b.applyImpulse({ x: -fx, y: 0, z: -fz }, true);
    const kx = 9 * (vx - v.x) * hold * STEP, kz = 9 * (vz - v.z) * hold * STEP; each(o => { const m = o.mass(); o.applyImpulse({ x: kx * m, y: 0, z: kz * m }, true); });
    const goal = new Q().setFromEuler(new Euler(0, yaw, 0)); for (const B of [b, c]) { const w = B.angvel(); turn(e.copy(goal).multiply(rot(B, q2).invert()), t).multiplyScalar(90).sub(w1.set(w.x, w.y, w.z).multiplyScalar(6)).multiplyScalar(hold * STEP); B.applyTorqueImpulse(vec(t), true); }
  }
  /** Rolled up, one round shell carries the doll so it can really roll. Use with TARGETS.tuck and tone 26. */
  function roll(on) { if (on === rolled) return; rolled = on; shell.setEnabled(on); for (const s of skins) s.c.setCollisionGroups(on ? s.off : s.on); }
  /** Free arms pass through every body, so a fist can never hook behind a shoulder. Give them back (false) for falls. */
  let loose = false; function freeArms(on) { if (on === loose) return; loose = on; PART_NAMES.forEach((n, i) => { if (/^(arm|fore|hand)/.test(n)) skins[i].c.setCollisionGroups(on ? groups(ENDS, GROUND) : skins[i].on); }); }
  /** Same change of velocity for the whole doll (jump, launch, blast). */
  const push = (x, y, z) => each(b => { const v = b.linvel(); b.setLinvel({ x: v.x + x, y: v.y + y, z: v.z + z }, true); });
  /** Constant acceleration for this step (wind, steering, lift). */
  const accelerate = (x, y, z) => each(b => { const m = b.mass() * STEP; b.applyImpulse({ x: x * m, y: y * m, z: z * m }, true); });
  /**
   * Every spot where the doll touches something else in this step: f(part, point, normal, impulse, speed).
   * point: in the part's own frame, metres. normal: world, out of the other thing into the doll. speed: of that spot
   * before the step, against what it hit. Call after world.step() and before after().
   */
  const mine = new Set(skins.map(s => s.c.handle).concat(shell.handle)), cp = new V(), cn = new V(), cv = new V(), mid = new V();
  function contacts(f) {
    for (const { n, o, c } of skins) world.contactPairsWith(c, other => {
      if (mine.has(other.handle)) return; world.contactPair(c, other, (m, flipped) => {
        let sum = 0; cp.set(0, 0, 0); for (let i = 0; i < m.numContacts(); i++) { const j = m.contactImpulse(i), p = flipped ? m.localContactPoint2(i) : m.localContactPoint1(i); if (!(j > 0) || !p) continue; sum += j; cp.x += p.x * j; cp.y += p.y * j; cp.z += p.z * j; } if (!(sum > 0.05)) return;
        cp.multiplyScalar(1 / sum); cp.x += o[0]; cp.y += o[1]; cp.z += o[2]; const N = m.normal(), k = flipped ? 1 : -1; cn.set(N.x * k, N.y * k, N.z * k);
        const w = bodies[n].angvel(), ob = other.parent(), ov = ob && !ob.isFixed() ? ob.velocityAtPoint(mid.copy(cp).applyQuaternion(rot(bodies[n], q2)).add(bodies[n].translation())) : null, heavy = ob?.isDynamic() ? ob.mass() : 1e9; cv.set(w.x, w.y, w.z).cross(t.copy(cp).applyQuaternion(rot(bodies[n], q2))).add(last[n]); if (ov) cv.sub(ov).addScaledVector(cn, -sum / heavy); /* its speed before the knock */ f(n, cp, cn, sum, cv, other);
      });
    });
  }
  /** A world direction seen from a part. */
  const inward = (n, d) => new V(d.x, d.y, d.z).applyQuaternion(rot(bodies[n], q2).invert());
  /**
   * Call after world.step(). Finds the hardest knock, caps wild speeds and lifts anything that slipped through the ground.
   * height(x, z) -> ground height. Returns { force, part, at, speed, vel, low, shock } ; force > 3 is a bump, > 6 a real hit.
   */
  function after(height = () => -1e9, floor = height) {
    let force = 0, part = null, at = null, low = 99, weight = 0, quick = 0; const vel = new V(); st.shock *= Math.exp(-STEP * 2.6);
    each((b, n) => {
      let v = b.linvel(); const p = b.translation(), a = b.angvel(), dv = Math.hypot(v.x - last[n].x, v.y - last[n].y, v.z - last[n].z); if (dv > force && !/^(hand|foot)/.test(n)) { force = dv; part = n; at = p; } weight = Math.max(weight, dv * (n === 'head' ? 1.3 : n === 'chest' || n === 'pelvis' ? 1 : 0.35)); last[n].set(v.x, v.y, v.z); vel.addScaledVector(last[n], PARTS[n][2] / MASS);
      const sp = Math.hypot(v.x, v.y, v.z), w = Math.hypot(a.x, a.y, a.z), g = height(p.x, p.z); quick = Math.max(quick, sp, /^(hand|foot)/.test(n) ? 0 : w * 0.15); if (sp > 48) b.setLinvel({ x: v.x * 48 / sp, y: v.y * 48 / sp, z: v.z * 48 / sp }, true); if (w > 32) b.setAngvel({ x: a.x * 32 / w, y: a.y * 32 / w, z: a.z * 32 / w }, true);
      low = Math.min(low, p.y - g); const bed = floor(p.x, p.z); if (p.y < bed - 0.22) { b.setTranslation({ x: p.x, y: bed + 0.1, z: p.z }, true); b.setLinvel({ x: v.x * 0.9, y: Math.max(0.5, v.y), z: v.z * 0.9 }, true); }
    });
    st.calm = st.lax && !held && quick < (st.calm > 0.25 ? 0.9 : 0.45) ? st.calm + STEP : 0; st.lax = false; st.low = low; st.shock = Math.max(st.shock, clamp((weight - 2.5) / 6, 0, 1)); return { force, part, at, speed: vel.length(), vel, low, shock: st.shock };
  }
  /** Joint transforms for Figure.pose, in heads from the pelvis, plus the pelvis position and velocity in metres. ahead: seconds to look forward. */
  let rest0 = null;
  function skeleton(ahead = 0) {
    if (st.calm > 1.1) { if (rest0) return rest0; ahead = 0; } else rest0 = null; // at rest the picture stands still
    const W = {}, hands = {}, o = bodies.pelvis.translation(), v = bodies.pelvis.linvel(); for (const n of PART_NAMES) W[n] = { p: new V(), q: rot(bodies[n], new Q()) };
    for (const j of joints) W[j.n].p = j.b.clone().negate().applyQuaternion(W[j.n].q).add(j.a.clone().applyQuaternion(W[j.par].q)).add(W[j.par].p); // rebuilt from the joints: a hard knock never pulls the drawn body apart
    W.neck = { p: neck.clone().divideScalar(S).applyQuaternion(W.chest.q).add(W.chest.p), q: W.chest.q.clone().slerp(W.head.q, 0.5) }; for (const s of ['L', 'R']) hands['hand' + s] = W['fore' + s].q.clone().invert().multiply(W['hand' + s].q);
    const out = { W, hands: { q: hands }, x: o.x + v.x * ahead, y: o.y + v.y * ahead, z: o.z + v.z * ahead, vx: v.x, vy: v.y, vz: v.z }; if (st.calm > 1.1) rest0 = out; return out;
  }
  /**
   * Take hold of the doll anywhere: grab('handL', { x, y, z }) in the part's own frame, metres. Returns { to(point), drop() }.
   * The held spot follows the point (at most fast m/s); letting go keeps the swing, so a flick throws the doll.
   */
  let held = null;
  function grab(n, at = { x: 0, y: 0, z: 0 }, { fast = 16 } = {}) {
    held?.drop(); const b = bodies[n], o = b.translation(), p = new V(at.x, at.y, at.z).applyQuaternion(rot(b, q1)).add(w1.set(o.x, o.y, o.z)), hand = world.createRigidBody(R.RigidBodyDesc.kinematicPositionBased().setTranslation(p.x, p.y, p.z)), j = world.createImpulseJoint(R.JointData.spherical({ x: 0, y: 0, z: 0 }, vec(at)), hand, b, true), goal = p.clone(), d = new V();
    const me = { part: n, to(q) { goal.set(q.x, q.y, q.z); }, get at() { return hand.translation(); }, step() { d.copy(goal).sub(p); const l = d.length(), most = fast * STEP; p.addScaledVector(d, l > 1e-6 ? Math.min(0.22, most / l) : 0); hand.setNextKinematicTranslation(vec(p)); }, drop() { if (held !== me) return; held = null; world.removeImpulseJoint(j, true); world.removeRigidBody(hand); } };
    held = me; st.calm = 0; return me;
  }
  /** World position and speed of a hand or foot: tip('handR') -> { p, v } */
  function tip(n) { const b = bodies[n], o = b.translation(), v = b.linvel(), w = b.angvel(), d = new V(0, n.startsWith('hand') ? -0.08 : -0.03, n.startsWith('hand') ? 0 : 0.08).applyQuaternion(rot(b, q1)); return { p: d.clone().add(w1.set(o.x, o.y, o.z)), v: new V(w.x, w.y, w.z).cross(d).add(w1.set(v.x, v.y, v.z)) }; }
  /** Does that hand or foot touch another doll? Returns { part, p, v, speed } or null. Use it for punches, kicks and grabs. */
  function touches(n, other, reach = 0.2) { const t = tip(n), centre = { head: 0.07, chest: 0.24, pelvis: 0 }; for (const part in centre) { const b = other.bodies[part], o = b.translation(), c = new V(0, centre[part], 0).applyQuaternion(rot(b, q1)).add(w1.set(o.x, o.y, o.z)); if (c.distanceTo(t.p) < reach) return { part, ...t, speed: t.v.length() }; } return null; }
  /** How far each joint is outside its human range right now, in degrees (for tests). */
  const overbend = () => Object.fromEntries(joints.filter(j => j.kind === 'ball').map(j => [j.n, allowed(j.n, q1.copy(rot(bodies[j.par], q1)).invert().multiply(rot(bodies[j.n], q2)), lim) / D]));
  return { bodies, shell, props, muscles, reflex, tumble, contacts, inward, grab, drag, rise, walk, tip, touches, carry, roll, freeArms, push, accelerate, after, skeleton, each, overbend, get shock() { return st.shock; }, get rolled() { return rolled; }, get pos() { return bodies.pelvis.translation(); } };
}
