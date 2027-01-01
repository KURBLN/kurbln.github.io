// The fall itself: the doll (ragdoll.js) on the mountain. No page code, so it can be tested without a screen.
import { Vector3 as V } from 'three';
import { createDamage } from './damage.js';
import { createRagdoll, S, STEP, GROUND, PART_NAMES, TARGETS, groups } from './ragdoll.js';
import { createMountain, CHUNK, HALF } from './mountain.js';

export { S, STEP, PART_NAMES as BODY_NAMES };
export const UPGRADES = {
  push: { max: 5 },
  tank: { max: 5 },
  glide: { max: 5 },
  jump: { max: 5 },
};
export const price = lvl => [10, 25, 55, 100, 170][lvl];

export function createSim(R, { seed = 7, levels = {}, female = false } = {}) {
  const lv = k => levels[k] || 0, mountain = createMountain(seed), world = new R.World({ x: 0, y: -9.81, z: 0 });
  world.timestep = STEP; world.numSolverIterations = 8;
  const start = new V(0, mountain.height(0, -0.9), -0.9), doll = createRagdoll(R, world, { figure: female ? 'female' : 'male', at: start, friction: 0.42, bounce: 0.08 }), { bodies, props } = doll, damage = createDamage(doll, { tough: 0.5 }), all = doll.each;

  const chunks = new Map(), taken = new Set();
  function load(c) {
    const { pos, idx } = mountain.patch(c), fixed = world.createRigidBody(R.RigidBodyDesc.fixed()), g = groups(GROUND, 0xffff);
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
  const pos = new V(), vel = new V(), height = (x, z) => mountain.height(x, z); let coolJump = 0, spin = 0, low = 0;
  const emit = (type, at, more) => st.events.push({ type, x: at.x, y: at.y, z: at.z, ...more });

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
    const near = low < (st.balled ? 0.62 : 0.34);
    if (near) { if (st.air > 0.55) { emit('land', pos, { air: st.air }); st.bestAir = Math.max(st.bestAir, st.air); } st.air = 0; } else st.air += STEP;
    st.grounded = near; const flying = st.air > 0.16, want = input.ball && !st.empty && st.stun <= 0 && st.phase === 'run'; st.balled = want; doll.roll(want);
    // ink: rolling uses it up, everything else brings it slowly back
    st.ink += STEP * (want ? (near ? -11 : -5) * (1 - 0.05 * lv('tank')) : flying ? 8 : 4); if (st.ink <= 0) { st.ink = 0; st.empty = true; } if (st.ink > 14) st.empty = false; st.ink = Math.min(st.inkMax, st.ink);
    const live0 = st.phase === 'run'; if (want) doll.muscles(TARGETS.tuck, 26); else doll.reflex({ height, awake: st.stun > 0 ? 0.1 : 1, spread: flying && st.phase === 'run' ? 0.8 : 0 });
    if (!want && live0) doll.tumble(1.3); doll.drag(0.5);

    vel.set(0, 0, 0); let mass = 0; all(b => { const m = b.mass(), v = b.linvel(); vel.x += v.x * m; vel.y += v.y * m; vel.z += v.z * m; mass += m; }); vel.divideScalar(mass); st.speed = vel.length(); st.topSpeed = Math.max(st.topSpeed, st.speed);
    // forces shared by the whole doll, as accelerations
    let ax = 0, ay = 0, az = 0; const steer = Math.max(-1, Math.min(1, input.steer)), live = st.phase === 'run';
    if (live) ax += steer * (want ? (near ? 11 : 5) : flying ? 8 : 5);
    if (flying && !want && st.stun <= 0 && live) { const g = 0.34 + 0.05 * lv('glide'); if (vel.y < 0) { ay += Math.min(8.6, -vel.y * g); az += Math.min(3.2, -vel.y * g * 0.32); } }
    if (want && near && vel.z > -1) { const slope = mountain.normal(pos.x, pos.z); const v = Math.max(1, st.speed), r = 0.6; ax -= vel.x / v * r; ay -= vel.y / v * r; az += 1.4 * Math.max(0, slope[2]) - vel.z / v * r; }
    const drag = 0.0045 * st.speed * (want ? 0.7 : 1); ax -= vel.x * drag; ay -= vel.y * drag * 0.4; az -= vel.z * drag;
    const wall = Math.abs(pos.x) - (HALF - 6); if (wall > 0) ax -= Math.sign(pos.x) * wall * 12;
    if (input.jump) { input.jump = false; const cost = 20; if (live && coolJump <= 0 && st.stun <= 0 && st.ink >= cost && (near || st.air < 0.22)) { st.ink -= cost; coolJump = 0.45; const up = 6.2 + 0.8 * lv('jump') - Math.min(0, vel.y) * 0.75, n = mountain.normal(pos.x, pos.z); all(b => { const v = b.linvel(); b.setLinvel({ x: v.x + n[0] * 2, y: v.y + up, z: v.z + 2.2 }, true); }); emit('jump', pos); } }
    all(b => { const m = b.mass() * STEP; b.applyImpulse({ x: ax * m, y: ay * m, z: az * m }, true); });

    world.step();

    for (const w of damage.step()) if (w.kind === 'break') emit('break', pos, { zone: w.zone });
    const knock = doll.after(height), hit = knock.force, who = knock.at; low = knock.low;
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

  return { state: st, damage, step, launch, skeleton: doll.skeleton, doll, mountain, chunks, taken, props, bodies, world, free: () => world.free() };
}
