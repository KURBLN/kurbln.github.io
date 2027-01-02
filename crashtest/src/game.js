// The test bench: ways to hurt the doll. No page code.
import { Quaternion as Q, Euler, Vector3 as V } from 'three';
import { createRagdoll, TARGETS, GROUND, groups, STEP } from './engine/ragdoll.js';
import { createDamage } from './engine/damage.js';
import { METHODS } from './methods.js';
const g = groups(GROUND, 0xffff), D = Math.PI / 180;
export const STEPS = { n: 9, rise: 0.19, run: 0.3, wide: 2.4 }, WALL = { z: 3.2, h: 3.4, wide: 4 }, BALL = { r: 0.13, kg: 6 };
/** How the doll is turned before it drops: pitch, yaw, roll in degrees. */
export const POSTURE = { belly: [84, 0, 6], back: [-82, 0, -5], side: [0, 0, 86], head: [166, 20, 8], feet: [4, 0, 2] };

export function createBench(R, { kind = 'fall', figure = 'male', size = 4, posture = 'belly', damage, stand, idle = false } = {}) {
  const world = new R.World({ x: 0, y: -9.81, z: 0 }); world.timestep = STEP; world.numSolverIterations = 8; const block = (w, h, d, x, y, z, f = 0.7) => world.createCollider(R.ColliderDesc.cuboid(w / 2, h / 2, d / 2).setTranslation(x, y, z).setFriction(f).setCollisionGroups(g)); block(60, 1, 60, 0, -0.5, 0);
  const top = STEPS.n * STEPS.rise; if (kind === 'stairs') for (let i = 0; i < STEPS.n; i++) { const h = top - i * STEPS.rise; block(STEPS.wide, h, STEPS.run, 0, h / 2, i * STEPS.run + STEPS.run / 2, 0.55); } if (kind === 'stairs') block(STEPS.wide, top, 1.6, 0, top / 2, -0.8, 0.55); if (kind === 'wall') block(WALL.wide, WALL.h, 0.3, 0, WALL.h / 2, WALL.z + 0.15, 0.6);
  const at = stand ? { x: stand.x, y: 0, z: stand.z } : { x: 0, y: kind === 'stairs' ? top : 0, z: kind === 'stairs' ? -0.35 : kind === 'wall' ? -1.2 : 0 }, doll = createRagdoll(R, world, { figure, at, bounce: 0.02 }), hurt = damage || createDamage(doll); hurt.attach(doll);
  const turn = (q, x, y, z) => { const o = doll.pos, c = new V(o.x, o.y, o.z); doll.each(b => { const p = b.translation(), r = b.rotation(), v = new V(p.x, p.y, p.z).sub(c).applyQuaternion(q).add(c), w = q.clone().multiply(new Q(r.x, r.y, r.z, r.w)); b.setTranslation({ x: v.x + x, y: v.y + y, z: v.z + z }, true); b.setRotation({ x: w.x, y: w.y, z: w.z, w: w.w }, true); }); };
  const e = POSTURE[posture] || POSTURE.belly, st = { time: 0, kind, hold: kind === 'ball' || stand || METHODS[kind] ? 1 : 0, things: [], floor: 0, pinned: false, stiff: 0, idle, still: 0, done: false, events: [], ball: null };
  if (stand) { /* waits to be taken by hand */ } else if (kind === 'fall') turn(new Q().setFromEuler(new Euler(e[0] * D, e[1] * D, e[2] * D)), 0, size + (posture === 'feet' ? 0 : 0.2), 0); else if (kind === 'stairs') { turn(new Q().setFromEuler(new Euler(14 * D, 0, 0)), 0, 0, 0); doll.push(0, 0.6, 1.2 + size * 0.45); } else if (kind === 'wall') { const v = Math.sqrt(2 * 9.81 * size); turn(new Q().setFromEuler(new Euler((posture === 'head' ? 80 : posture === 'back' ? 0 : 8) * D, (posture === 'back' ? 180 : posture === 'side' ? 90 : 0) * D, 0)), 0, 0.35, 0); doll.push(0, 1.4, v); }
  const plan = METHODS[kind] && !stand ? METHODS[kind].make(helper()) : null; let clock = 0;
  /** What a method is given to work with (see methods.js). */
  function helper() {
    const seen = new Set(), rot3 = r => new Q().setFromEuler(new Euler(r[0] * D, r[1] * D, r[2] * D)), y = {}; for (const n in doll.bodies) y[n] = doll.bodies[n].translation().y;
    const a = { doll, size, y, state: st,
      thing(type, shapes, p = [0, 0, 0], q = new Q(), { kg = 0, still = false } = {}) {
        const t = { type, shapes, p, q, on: true, size: 1, body: null, kg, still }; st.things.push(t); if (type === 'ghost') return t;
        const F = R.RigidBodyDesc, C = R.ColliderDesc, b = t.body = world.createRigidBody((type === 'fix' || still ? F.fixed() : type === 'kin' ? F.kinematicPositionBased() : F.dynamic().setCcdEnabled(true)).setTranslation(...p).setRotation({ x: q.x, y: q.y, z: q.z, w: q.w })), real = shapes.filter(x => !x.ghost);
        for (const x of real) { const c = x.s === 'box' ? C.cuboid(x.w / 2, x.h / 2, x.d / 2) : x.s === 'ball' ? C.ball(x.r) : x.r2 === x.r ? C.cylinder(x.h / 2, x.r) : C.convexHull(new Float32Array(Array.from({ length: 10 }, (_, i) => i * Math.PI / 5).flatMap(k => [Math.sin(k) * x.r, -x.h / 2, Math.cos(k) * x.r, Math.sin(k) * x.r2, x.h / 2, Math.cos(k) * x.r2]))); if (x.rot) { const k = rot3(x.rot); c.setRotation({ x: k.x, y: k.y, z: k.z, w: k.w }); } c.setTranslation(x.x, x.y, x.z).setFriction(x.f ?? 0.6).setRestitution(0.05).setCollisionGroups(g); if (kg) c.setMass(kg / real.length); world.createCollider(c, b); } return t;
      },
      go(t, p, q) { t.p = p; if (q) t.q = q.clone(); if (t.type === 'kin') { t.body.setNextKinematicTranslation({ x: p[0], y: p[1], z: p[2] }); if (q) t.body.setNextKinematicRotation({ x: q.x, y: q.y, z: q.z, w: q.w }); } },
      free(t) { t.body.setBodyType(R.RigidBodyType.Dynamic, true); }, speed(t, v, w) { t.body.setLinvel({ x: v[0], y: v[1], z: v[2] }, true); if (w) t.body.setAngvel({ x: w[0], y: w[1], z: w[2] }, true); },
      /** Break a thing into pieces: [[shapes, kg], ...] */
      smash(t, parts, spread, kick) { const p = t.body.translation(), v = t.body.linvel(); world.removeRigidBody(t.body); t.body = null; t.on = false; parts.forEach(([shapes, kg], i) => { const k = i * 2.4, r = spread * Math.sqrt((i + 0.5) / parts.length), x = a.thing('dyn', shapes, [p.x + Math.sin(k) * r, p.y + 0.5 * ((i * 0.618) % 1) + 0.15, p.z + Math.cos(k) * r * 0.5], new Q().setFromEuler(new Euler(k, k * 2, k * 3)), { kg }); a.speed(x, [Math.sin(k) * kick, v.y * 0.2 + 2 + (i % 4), Math.cos(k) * kick], [k % 5, 3, -k % 4]); }); },
      let() { st.hold = 0; }, pin(on) { st.pinned = on; if (on) st.hold = 0; }, stiff(s) { st.stiff = s; },
      /** Turn (degrees) and move the doll before the start. stands: it stays on its feet up there. */
      lay(rx, ry, rz, x, y2, z, stands) { turn(rot3([rx, ry, rz]), x, y2, z); if (stands) st.floor = y2; else st.hold = 0; },
      fall(h) { turn(rot3(e), 0, h + 0.2, 0); st.pinned = true; st.hold = 0; },
      shove(x, y2, z) { doll.push(x, y2, z); },
      /** A blow without a collision: joules on the side of the part that faces dir. */
      blow(part, joule, dir) { const b = doll.bodies[part], k = b.rotation(), i = new Q(k.x, k.y, k.z, k.w).invert(), d = new V(...dir).normalize().applyQuaternion(i), m = { head: [0, 0.35, 0, 0.35], chest: [0, 0.9, 0, 0.5], pelvis: [0, 0, 0, 0.5] }[part] || [0, -0.5, 0, 0.18]; hurt.blow(part, [m[0] + d.x * m[3], m[1] + d.y * m[3], m[2] + d.z * m[3]], [d.x, d.y, d.z], joule); const p = b.translation(); st.events.push({ type: 'blow', joule, x: p.x, y: p.y, z: p.z }); },
      say(sound, at = null, word = null, big = 0) { st.events.push({ type: 'say', sound, word, big, at: at !== null, x: at?.[0] ?? 0, y: at?.[1] ?? 0, z: at?.[2] ?? 0 }); }, once(k, when) { if (!when || seen.has(k)) return false; seen.add(k); return true; } };
    return a;
  }
  function step() {
    st.time += STEP; if (plan && !st.idle) { clock += STEP; if (st.pinned && clock > 0.35 && kind === 'trampoline') st.pinned = false; plan(clock, STEP); } if (st.pinned || (plan && st.idle && !st.hold)) { doll.each(b => { b.setLinvel({ x: 0, y: 0, z: 0 }, true); b.setAngvel({ x: 0, y: 0, z: 0 }, true); }); const o = st.keep ||= new Map(); doll.each((b, n) => { const k = o.get(n); if (k) { b.setTranslation(k.p, true); b.setRotation(k.r, true); } else o.set(n, { p: b.translation(), r: b.rotation() }); }); } else if (st.keep) { st.keep = null; doll.each(b => { const v = b.linvel(); b.wakeUp(); b.setLinvel({ x: v.x, y: v.y - 0.2, z: v.z }, true); }); } doll.drag(); if (st.hold > 0) { doll.muscles(TARGETS.stand, 20); doll.carry({ yaw: 0, hold: st.hold, floor: st.floor }); } else if (st.stiff > 0) { st.stiff -= STEP; doll.muscles(TARGETS.stand, 24); } else doll.reflex({ height: kind === 'stairs' ? undefined : () => 0, awake: st.grip ? 0.45 : 0.8 });
    world.step(); const found = hurt.step(); for (const w of found) st.events.push({ type: 'hurt', wound: w, ...doll.bodies[w.joint].translation() }); const k = doll.after(() => 0); if (k.force > 4 && k.at) st.events.push({ type: 'hit', force: k.force, x: k.at.x, y: k.at.y, z: k.at.z }); if (kind === 'ball' && st.hold && k.force > 7) st.hold = 0;
    st.still = k.speed < 0.25 && !st.hold && !st.grip ? st.still + STEP : 0; if (st.still > 0.9 || (st.time > 9 && !st.hold && !st.grip)) st.done = true; return k;
  }
  /** Take the doll at a world point of one part, pull it about, let go to throw. */
  function take(part, p) { const b = doll.bodies[part], o = b.translation(), r = b.rotation(), l = new V(p.x - o.x, p.y - o.y, p.z - o.z).applyQuaternion(new Q(r.x, r.y, r.z, r.w).invert()); st.hold = 0; st.done = false; st.still = 0; st.grip = doll.grab(part, l); }
  const pull = p => st.grip?.to({ x: Math.max(-14, Math.min(14, p.x)), y: Math.max(0.05, Math.min(9, p.y)), z: Math.max(-14, Math.min(14, p.z)) });
  function drop() { st.grip?.drop(); st.grip = null; st.time = 0; }
  /** Throw the ball from a place towards a point, metres per second. */
  function toss(from, to, speed) { if (!st.ball) { const b = world.createRigidBody(R.RigidBodyDesc.dynamic().setCcdEnabled(true)); world.createCollider(R.ColliderDesc.ball(BALL.r).setMass(BALL.kg).setFriction(0.6).setRestitution(0.1).setCollisionGroups(g), b); st.ball = b; } const d = new V(to.x - from.x, to.y - from.y, to.z - from.z), l = d.length(); d.normalize(); const s = new V(to.x, to.y, to.z).addScaledVector(d, -Math.min(l, 2.2)); st.ball.setTranslation(s, true); st.ball.setLinvel({ x: d.x * speed, y: d.y * speed + 9.81 * 1.1 / speed, z: d.z * speed }, true); st.ball.setAngvel({ x: 3, y: 1, z: 0 }, true); st.time = 0; st.done = false; }
  return { world, doll, damage: hurt, state: st, step, toss, take, pull, drop, free: () => world.free() };
}
