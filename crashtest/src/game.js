// The test bench: ways to hurt the doll. No page code.
import { Quaternion as Q, Euler, Vector3 as V } from 'three';
import { createRagdoll, TARGETS, GROUND, groups, STEP } from './engine/ragdoll.js';
import { createDamage } from './engine/damage.js';
const g = groups(GROUND, 0xffff), D = Math.PI / 180;
export const STEPS = { n: 9, rise: 0.19, run: 0.3, wide: 2.4 }, WALL = { z: 3.2, h: 3.4, wide: 4 }, BALL = { r: 0.13, kg: 6 };
/** How the doll is turned before it drops: pitch, yaw, roll in degrees. */
export const POSTURE = { belly: [84, 0, 6], back: [-82, 0, -5], side: [0, 0, 86], head: [166, 20, 8], feet: [4, 0, 2] };

export function createBench(R, { kind = 'fall', figure = 'male', size = 4, posture = 'belly', damage, stand } = {}) {
  const world = new R.World({ x: 0, y: -9.81, z: 0 }); world.timestep = STEP; world.numSolverIterations = 8; const block = (w, h, d, x, y, z, f = 0.7) => world.createCollider(R.ColliderDesc.cuboid(w / 2, h / 2, d / 2).setTranslation(x, y, z).setFriction(f).setCollisionGroups(g)); block(60, 1, 60, 0, -0.5, 0);
  const top = STEPS.n * STEPS.rise; if (kind === 'stairs') for (let i = 0; i < STEPS.n; i++) { const h = top - i * STEPS.rise; block(STEPS.wide, h, STEPS.run, 0, h / 2, i * STEPS.run + STEPS.run / 2, 0.55); } if (kind === 'stairs') block(STEPS.wide, top, 1.6, 0, top / 2, -0.8, 0.55); if (kind === 'wall') block(WALL.wide, WALL.h, 0.3, 0, WALL.h / 2, WALL.z + 0.15, 0.6);
  const at = stand ? { x: stand.x, y: 0, z: stand.z } : { x: 0, y: kind === 'stairs' ? top : 0, z: kind === 'stairs' ? -0.35 : kind === 'wall' ? -1.2 : 0 }, doll = createRagdoll(R, world, { figure, at, bounce: 0.02 }), hurt = damage || createDamage(doll); hurt.attach(doll);
  const turn = (q, x, y, z) => { const o = doll.pos, c = new V(o.x, o.y, o.z); doll.each(b => { const p = b.translation(), r = b.rotation(), v = new V(p.x, p.y, p.z).sub(c).applyQuaternion(q).add(c), w = q.clone().multiply(new Q(r.x, r.y, r.z, r.w)); b.setTranslation({ x: v.x + x, y: v.y + y, z: v.z + z }, true); b.setRotation({ x: w.x, y: w.y, z: w.z, w: w.w }, true); }); };
  const e = POSTURE[posture] || POSTURE.belly, st = { time: 0, kind, hold: kind === 'ball' || stand ? 1 : 0, still: 0, done: false, events: [], ball: null };
  if (stand) { /* waits to be taken by hand */ } else if (kind === 'fall') turn(new Q().setFromEuler(new Euler(e[0] * D, e[1] * D, e[2] * D)), 0, size + (posture === 'feet' ? 0 : 0.2), 0); else if (kind === 'stairs') { turn(new Q().setFromEuler(new Euler(14 * D, 0, 0)), 0, 0, 0); doll.push(0, 0.6, 1.2 + size * 0.45); } else if (kind === 'wall') { const v = Math.sqrt(2 * 9.81 * size); turn(new Q().setFromEuler(new Euler((posture === 'head' ? 80 : posture === 'back' ? 0 : 8) * D, (posture === 'back' ? 180 : posture === 'side' ? 90 : 0) * D, 0)), 0, 0.35, 0); doll.push(0, 1.4, v); }
  function step() {
    st.time += STEP; doll.drag(); if (st.hold > 0) { doll.muscles(TARGETS.stand, 20); doll.carry({ yaw: 0, hold: st.hold }); } else doll.reflex({ height: kind === 'stairs' ? undefined : () => 0, awake: st.grip ? 0.45 : 0.8 });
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
