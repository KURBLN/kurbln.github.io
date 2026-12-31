// The fall itself: a jointed doll with weak muscles on the mountain. No page code, so it can be tested without a screen.
import { Vector3 as V, Quaternion as Q } from 'three';
import { blankPose, fk, poseFrom, PROPS, FIGURES } from './skeleton.js';
import { createMountain, CHUNK, HALF } from './mountain.js';

export const S = 0.24, STEP = 1 / 120; // metres per head, seconds per physics step
const G = { ground: 0x0001, core: 0x0002, ends: 0x0004, mid: 0x0008, ball: 0x0010 }, groups = (is, meets) => (is << 16) | meets;
export const UPGRADES = {
  push: { max: 5 },
  tank: { max: 5 },
  glide: { max: 5 },
  jump: { max: 5 },
};
export const price = lvl => [10, 25, 55, 100, 170][lvl];

const LIMP = poseFrom({ armL: [20, 55, 0], foreL: [35], armR: [20, 55, 0], foreR: [35], thighL: [22, 14, 0], shinL: [30], thighR: [22, 14, 0], shinR: [30], chest: [8, 0, 0], neck: [4, 0, 0], head: [4, 0, 0] });
const TUCK = poseFrom({ chest: [62, 0, 0], neck: [30, 0, 0], head: [28, 0, 0], armL: [70, 8, 30], foreL: [105], armR: [70, 8, 30], foreR: [105], thighL: [128, 8, 0], shinL: [138], thighR: [128, 8, 0], shinR: [138] });
const FLY = poseFrom({ chest: [-14, 0, 0], neck: [-14, 0, 0], head: [-20, 0, 0], armL: [30, 105, 0], foreL: [8], armR: [30, 105, 0], foreR: [8], thighL: [-14, 24, 0], shinL: [22], thighR: [-14, 24, 0], shinR: [22] });

/** body -> [parent, joint kind, mass kg, muscle inertia, free cone in radians] */
const BODIES = {
  pelvis: [null, null, 14], chest: ['pelvis', 'ball', 25, 2.2, 0.75], head: ['chest', 'ball', 6, 0.35, 0.7],
  armL: ['chest', 'ball', 2.6, 0.32, 1.7], armR: ['chest', 'ball', 2.6, 0.32, 1.7], foreL: ['armL', 'elbow', 2.2, 0.12], foreR: ['armR', 'elbow', 2.2, 0.12],
  thighL: ['pelvis', 'ball', 8, 1.3, 1.3], thighR: ['pelvis', 'ball', 8, 1.3, 1.3], shinL: ['thighL', 'knee', 5, 0.5], shinR: ['thighR', 'knee', 5, 0.5],
};
export const BODY_NAMES = Object.keys(BODIES);

export function createSim(R, { seed = 7, levels = {}, female = false } = {}) {
  const props = female ? FIGURES.female : PROPS, lv = k => levels[k] || 0, mountain = createMountain(seed), world = new R.World({ x: 0, y: -9.81, z: 0 });
  world.timestep = STEP; world.numSolverIterations = 8;
  const rest = fk(blankPose(props), props), bodies = {}, start = new V(0, mountain.height(0, -0.9), -0.9), limbs = [];
  const vec = v => ({ x: v.x, y: v.y, z: v.z }), rel = (a, b) => rest[b].p.clone().sub(rest[a].p).multiplyScalar(S);
  const pose = pz => ({ ...pz.q, head: pz.q.neck.clone().multiply(pz.q.head) }), poses = { limp: pose(LIMP), tuck: pose(TUCK), fly: pose(FLY) };
  const neck = rel('chest', 'neck'), neckToHead = rel('neck', 'head');

  const shape = {
    pelvis: [R.ColliderDesc.roundCuboid(0.095, 0.055, 0.065, 0.03), [0, 0, -0.01]], chest: [R.ColliderDesc.roundCuboid(0.11, 0.14, 0.075, 0.035), [0, 0.22, 0]],
    head: [R.ColliderDesc.ball(0.102), [0, 0.065, 0.005]],
    arm: [R.ColliderDesc.capsule(0.12, 0.045), [0, -0.16, 0]], fore: [R.ColliderDesc.capsule(0.17, 0.035), [0, -0.21, 0]],
    thigh: [R.ColliderDesc.capsule(0.15, 0.066), [0, -0.21, 0]], shin: [R.ColliderDesc.capsule(0.17, 0.048), [0, -0.21, 0]], foot: [R.ColliderDesc.roundCuboid(0.025, 0.012, 0.1, 0.02), [0, -0.455, 0.07]],
  };
  const add = (n, key, mass) => {
    const [d, at] = shape[key], g = ['pelvis', 'chest', 'head'].includes(key) ? [G.core, G.ground | G.ends] : ['fore', 'shin', 'foot'].includes(key) ? [G.ends, G.ground | G.core | G.ends] : [G.mid, G.ground];
    const c = world.createCollider(d.setTranslation(...at).setMass(mass).setFriction(0.78).setRestitution(0.16).setCollisionGroups(groups(...g)).setActiveEvents(0), bodies[n]);
    limbs.push({ c, on: groups(...g), off: groups(g[0], g[1] & ~G.ground & ~G.ends & ~G.core) });
  };
  for (const n of BODY_NAMES) {
    const p = rest[n].p.clone().sub(rest.pelvis.p).multiplyScalar(S).add(start); p.y += rest.pelvis.p.y * S;
    bodies[n] = world.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(p.x, p.y, p.z).setCcdEnabled(true).setAngularDamping(0.6).setLinearDamping(0.015).setCanSleep(false));
    const key = n.replace(/[LR]$/, ''), m = BODIES[n][2]; add(n, key, key === 'shin' ? m * 0.7 : m); if (key === 'shin') add(n, 'foot', m * 0.3);
  }
  const joints = [];
  for (const n of BODY_NAMES.slice(1)) {
    const [par, kind, , inertia, cone] = BODIES[n]; let a = rel(par, n), b = new V(), d;
    if (n === 'head') { a = neck.clone().addScaledVector(neckToHead, 0.45); b = neckToHead.clone().multiplyScalar(-0.55); }
    if (kind === 'ball') d = R.JointData.spherical(vec(a), vec(b)); else { d = R.JointData.revolute(vec(a), vec(b), { x: 1, y: 0, z: 0 }); d.limitsEnabled = true; d.limits = kind === 'elbow' ? [-2.6, 0.03] : [-0.03, 2.6]; }
    const j = world.createImpulseJoint(d, bodies[par], bodies[n], true); j.setContactsEnabled(false); joints.push({ n, par, kind, inertia, cone, a: a.clone().divideScalar(S), b: b.clone().divideScalar(S) });
  }
  // rolled up, the doll is carried by one round shell so it can really roll
  const shell = world.createCollider(R.ColliderDesc.ball(0.43).setTranslation(0, 0.1, 0.17).setDensity(0).setFriction(0.9).setRestitution(0.3).setCollisionGroups(groups(G.ball, G.ground)), bodies.chest); shell.setEnabled(false);

  const chunks = new Map(), taken = new Set();
  function load(c) {
    const { pos, idx } = mountain.patch(c), fixed = world.createRigidBody(R.RigidBodyDesc.fixed()), g = groups(G.ground, 0xffff);
    world.createCollider(R.ColliderDesc.trimesh(pos, idx, R.TriMeshFlags?.FIX_INTERNAL_EDGES).setFriction(0.7).setRestitution(0.12).setCollisionGroups(g), fixed);
    const things = mountain.things(c);
    for (const t of things) {
      if (t.kind === 'rock') world.createCollider(R.ColliderDesc.roundCuboid(0.42 * t.size, 0.34 * t.size, 0.36 * t.size, 0.22 * t.size).setTranslation(t.x, t.y + 0.25 * t.size, t.z).setRotation({ x: 0, y: Math.sin(t.turn / 2), z: 0, w: Math.cos(t.turn / 2) }).setFriction(0.4).setRestitution(0.45).setCollisionGroups(g), fixed);
      if (t.kind === 'tree') world.createCollider(R.ColliderDesc.capsule(2.4 * t.size, 0.2 * t.size).setTranslation(t.x, t.y + 2 * t.size, t.z).setFriction(0.3).setRestitution(0.4).setCollisionGroups(g), fixed);
    }
    chunks.set(c, { fixed, things });
  }
  function stream(z) { const c = Math.floor(z / CHUNK); for (let k = c - 1; k <= c + 2; k++) if (!chunks.has(k)) load(k); for (const [k, v] of chunks) if (k < c - 2) { world.removeRigidBody(v.fixed); chunks.delete(k); } }
  stream(0);

  const st = {
    phase: 'ready', time: 0, distance: 0, speed: 0, air: 0, bestAir: 0, topSpeed: 0, ink: 100 + 18 * lv('tank'), inkMax: 100 + 18 * lv('tank'), drops: 0, men: 0, drums: 0, flips: 0,
    grounded: false, balled: false, empty: false, stun: 0, idle: 0, events: [], input: { ball: false, steer: 0, jump: false },
  };
  const pos = new V(), vel = new V(), q1 = new Q(), q2 = new Q(), e = new Q(), w1 = new V(), t = new V(), last = {}; let coolJump = 0, spin = 0;
  for (const n of BODY_NAMES) last[n] = new V();
  const emit = (type, at, more) => st.events.push({ type, x: at.x, y: at.y, z: at.z, ...more });
  const all = f => { for (const n of BODY_NAMES) f(bodies[n], n); };

  /** Muscles: a damped pull of every joint towards a pose. Beyond a joint's free cone it stiffens like a ligament. */
  function muscles(target, tone) {
    for (const { n, par, kind, inertia, cone } of joints) {
      const A = bodies[par], B = bodies[n], ra = A.rotation(), rb = B.rotation(); q1.set(ra.x, ra.y, ra.z, ra.w); q2.set(rb.x, rb.y, rb.z, rb.w);
      e.copy(q1).multiply(target[n]).multiply(q2.invert()); if (e.w < 0) e.set(-e.x, -e.y, -e.z, -e.w);
      const s = Math.hypot(e.x, e.y, e.z), ang = 2 * Math.atan2(s, e.w); t.set(e.x, e.y, e.z).multiplyScalar(s > 1e-6 ? ang / s : 0);
      const over = kind === 'ball' ? Math.max(0, ang - cone) : 0, w0 = tone * (1 + 1.6 * Math.min(1.5, over)), k = inertia * w0 * w0, c = inertia * 2 * 0.7 * w0;
      const wa = A.angvel(), wb = B.angvel(); t.multiplyScalar(k).sub(w1.set(wb.x - wa.x, wb.y - wa.y, wb.z - wa.z).multiplyScalar(c)); const cap = inertia * 420; if (t.length() > cap) t.setLength(cap); t.multiplyScalar(STEP);
      B.applyTorqueImpulse(vec(t), true); A.applyTorqueImpulse({ x: -t.x, y: -t.y, z: -t.z }, true);
    }
  }
  const setBall = on => { if (st.balled === on) return; st.balled = on; shell.setEnabled(on); for (const l of limbs) l.c.setCollisionGroups(on ? l.off : l.on); };

  /** Leave the summit. power 0..1 */
  function launch(power) {
    if (st.phase !== 'ready') return; st.phase = 'run'; const v = 4.5 + power * 5.5 + lv('push') * 1.7;
    all((b, n) => { const h = b.translation().y - start.y; b.setLinvel({ x: 0, y: 1.6 + power * 1.6 + lv('push') * 0.3, z: v * (0.75 + 0.35 * h / 1.6) }, true); }); emit('launch', start, { power });
  }

  function step() {
    if (st.phase === 'ready') return; const { input } = st; st.time += STEP;
    const pb = bodies.pelvis, pp = pb.translation(); pos.set(pp.x, pp.y, pp.z); stream(pos.z);
    st.stun = Math.max(0, st.stun - STEP); coolJump = Math.max(0, coolJump - STEP);
    // near the ground? measured from the lowest body
    let low = 9; all(b => { const p = b.translation(); low = Math.min(low, p.y - mountain.height(p.x, p.z)); }); const near = low < (st.balled ? 0.62 : 0.34);
    if (near) { if (st.air > 0.55) { emit('land', pos, { air: st.air }); st.bestAir = Math.max(st.bestAir, st.air); } st.air = 0; } else st.air += STEP;
    st.grounded = near; const flying = st.air > 0.16, want = input.ball && !st.empty && st.stun <= 0 && st.phase === 'run'; setBall(want);
    // ink: rolling uses it up, everything else brings it slowly back
    st.ink += STEP * (want ? (near ? -13 : -5) : flying ? 8 : 1.2); if (st.ink <= 0) { st.ink = 0; st.empty = true; } if (st.ink > 14) st.empty = false; st.ink = Math.min(st.inkMax, st.ink);
    muscles(want ? poses.tuck : flying && st.stun <= 0 ? poses.fly : poses.limp, want ? 26 : flying ? (st.stun > 0 ? 4 : 13) : st.stun > 0 ? 3 : 6.5);

    vel.set(0, 0, 0); let mass = 0; all(b => { const m = b.mass(), v = b.linvel(); vel.x += v.x * m; vel.y += v.y * m; vel.z += v.z * m; mass += m; }); vel.divideScalar(mass); st.speed = vel.length(); st.topSpeed = Math.max(st.topSpeed, st.speed);
    // forces shared by the whole doll, as accelerations
    let ax = 0, ay = 0, az = 0; const steer = Math.max(-1, Math.min(1, input.steer)), live = st.phase === 'run';
    if (live) ax += steer * (want ? (near ? 11 : 5) : flying ? 8 : 5);
    if (flying && !want && st.stun <= 0 && live) { const g = 0.34 + 0.05 * lv('glide'); if (vel.y < 0) { ay += Math.min(8.6, -vel.y * g); az += Math.min(3.2, -vel.y * g * 0.32); } }
    if (want && near && vel.z > -1) { const slope = mountain.normal(pos.x, pos.z); const v = Math.max(1, st.speed), r = 1.15; ax -= vel.x / v * r; ay -= vel.y / v * r; az += 1.4 * Math.max(0, slope[2]) - vel.z / v * r; }
    const drag = 0.0045 * st.speed * (want ? 0.7 : 1); ax -= vel.x * drag; ay -= vel.y * drag * 0.4; az -= vel.z * drag;
    const wall = Math.abs(pos.x) - (HALF - 6); if (wall > 0) ax -= Math.sign(pos.x) * wall * 12;
    if (input.jump) { input.jump = false; const cost = 20; if (live && coolJump <= 0 && st.stun <= 0 && st.ink >= cost && (near || st.air < 0.22)) { st.ink -= cost; coolJump = 0.45; const up = 6.2 + 0.8 * lv('jump') - Math.min(0, vel.y) * 0.75, n = mountain.normal(pos.x, pos.z); all(b => { const v = b.linvel(); b.setLinvel({ x: v.x + n[0] * 2, y: v.y + up, z: v.z + 2.2 }, true); }); emit('jump', pos); } }
    all(b => { const m = b.mass() * STEP; b.applyImpulse({ x: ax * m, y: ay * m, z: az * m }, true); });

    world.step();

    // hits, and a safety net under thin limbs at high speed
    let hit = 0, who = null; all((b, n) => {
      const v = b.linvel(), p = b.translation(), a = b.angvel(), dv = Math.hypot(v.x - last[n].x, v.y - last[n].y, v.z - last[n].z); if (dv > hit) { hit = dv; who = p; } last[n].set(v.x, v.y, v.z);
      const sp = Math.hypot(v.x, v.y, v.z); if (sp > 48) b.setLinvel({ x: v.x * 48 / sp, y: v.y * 48 / sp, z: v.z * 48 / sp }, true); const w = Math.hypot(a.x, a.y, a.z); if (w > 30) b.setAngvel({ x: a.x * 30 / w, y: a.y * 30 / w, z: a.z * 30 / w }, true);
      const h = mountain.height(p.x, p.z); if (p.y < h - 0.25) { b.setTranslation({ x: p.x, y: h + 0.12, z: p.z }, true); b.setLinvel({ x: v.x * 0.9, y: Math.max(0.5, v.y), z: v.z * 0.9 }, true); }
    });
    if (hit > 3.2 && who) { emit('hit', who, { force: hit, tree: false }); }
    // meeting things: drums throw, snowmen burst, ink drops fill
    const here = Math.floor(pos.z / CHUNK), cb = bodies.chest.translation(); let block = 0;
    for (let k = here - 1; k <= here + 1; k++) for (const o of chunks.get(k)?.things || []) {
      const dx = cb.x - o.x, dz = cb.z - o.z, dy = cb.y - o.y, d = Math.hypot(dx, dz);
      if (o.kind === 'rock' || o.kind === 'tree') { if (d < 1.1 * o.size + 0.4 && dy < (o.kind === 'tree' ? 5 : 1.4) * o.size) block = 1; continue; }
      if (taken.has(o.id)) continue;
      if (o.kind === 'drop') { if (d < 1.5 && Math.abs(dy - o.lift) < 1.7) { taken.add(o.id); st.drops++; st.ink = Math.min(st.inkMax, st.ink + 9); emit('drop', { x: o.x, y: o.y + o.lift, z: o.z }, { id: o.id }); } }
      else if (o.kind === 'snowman') { if (d < 1.0 * o.size && dy < 2 * o.size) { taken.add(o.id); st.men++; st.drops += 3; all(b => { const v = b.linvel(); b.setLinvel({ x: v.x * 0.93, y: v.y + 0.8, z: v.z * 0.93 }, true); }); emit('snowman', { x: o.x, y: o.y + 0.8, z: o.z }, { id: o.id }); } }
      else if (o.kind === 'drum' && d < 1.15 && dy < 1.7 && dy > -0.4 && (o.wait || 0) < st.time) { o.wait = st.time + 1; st.drums++; all(b => { const v = b.linvel(); b.setLinvel({ x: v.x * 0.8, y: 10.5 + Math.min(4, Math.abs(v.y) * 0.4), z: Math.max(v.z, 4) + 3.5 }, true); }); st.ink = Math.min(st.inkMax, st.ink + 15); emit('drum', { x: o.x, y: o.y + 1, z: o.z }, { id: o.id }); }
    }
    if (block && hit > 6.5 && st.stun <= 0) { st.stun = 0.75; emit('crash', who, { force: hit }); }
    // somersaults
    const cw = bodies.chest.angvel(); if (flying) { spin += cw.x * STEP; if (Math.abs(spin) > 6.0) { st.flips++; spin = 0; emit('flip', pos); } } else spin = 0;

    st.distance = Math.max(st.distance, pos.z);
    if (![pos.x, pos.y, pos.z].every(Number.isFinite)) { st.phase = 'done'; st.broken = true; return; }
    if (live) { const stuck = st.speed < 1.3 || pos.z < st.distance - 6; st.idle = stuck ? st.idle + STEP : Math.max(0, st.idle - STEP * 2); if (st.idle > 1.6 || st.time > 900) { st.phase = 'done'; emit('done', pos); } }
  }

  /** Joint transforms for the drawn figure, in heads, measured from the pelvis. */
  function skeleton(ahead = 0) {
    const o = bodies.pelvis.translation(), W = {}, at = n => { const b = bodies[n], p = b.translation(), r = b.rotation(); return { p: new V(p.x - o.x, p.y - o.y, p.z - o.z).divideScalar(S), q: new Q(r.x, r.y, r.z, r.w) }; };
    for (const n of BODY_NAMES) W[n] = at(n);
    // positions are rebuilt from the joints, so a hard knock never pulls the drawn body apart
    for (const j of joints) W[j.n].p = j.b.clone().negate().applyQuaternion(W[j.n].q).add(j.a.clone().applyQuaternion(W[j.par].q)).add(W[j.par].p);
    W.neck = { p: neck.clone().divideScalar(S).applyQuaternion(W.chest.q).add(W.chest.p), q: W.chest.q.clone().slerp(W.head.q, 0.5) };
    for (const s of ['L', 'R']) for (const [end, par] of [['hand', 'fore'], ['foot', 'shin']]) W[end + s] = { p: rest[end + s].p.clone().sub(rest[par + s].p).applyQuaternion(W[par + s].q).add(W[par + s].p), q: W[par + s].q.clone() };
    const v = bodies.pelvis.linvel(); return { W, x: o.x + v.x * ahead, y: o.y + v.y * ahead, z: o.z + v.z * ahead, vx: v.x, vy: v.y, vz: v.z };
  }
  return { state: st, step, launch, skeleton, mountain, chunks, taken, props, bodies, world, free: () => world.free() };
}
