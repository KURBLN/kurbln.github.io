// Fallstudie: the rules. No page code. One step is 1/120 s and everything is deterministic, so a run can be played again
// from its inputs (replay) and by bots (tests). x: across the shaft, y: up, the doll falls in the sheet z = 0.
import { Vector3 as V, Quaternion as Q } from 'three';
import { createRagdoll, TARGETS, GROUND, groups, STEP, MASS, PART_NAMES } from './engine/ragdoll.js';
import { createDamage } from './engine/damage.js';
import { endless } from './levels.js';

export const WIDE = 3.2, DEEP = 1.1, FULL = 100, LEAST = 10;
/** Eleven zones of the body. Every new one in a chain raises the factor. */
export const ZONES = ['head', 'chest', 'pelvis', 'armL', 'armR', 'handL', 'handR', 'thighL', 'thighR', 'shinL', 'shinR'];
export const zoneOf = n => n.replace('fore', 'hand').replace('foot', 'shin');
export const cost = p => LEAST + 18 * p;
const G = groups(GROUND, 0xffff), SEEK = groups(0x0100, GROUND), clamp = (x, a, b) => Math.min(b, Math.max(a, x));
/** How fast something must be struck to give way, metres per second. */
const BREAK = { paper: 1.2, plank: 7.2, vase: 1.8, barrel: 2.6 };

export function createGame(R, { level, figure = 'male' }) {
  const world = new R.World({ x: 0, y: -9.81, z: 0 }); world.timestep = STEP; world.numSolverIterations = 8;
  const bottom = level.endless ? -1e9 : -level.depth, items = [], byHandle = new Map(), more = level.endless ? endless(level.seed) : null;
  const wall = world.createRigidBody(R.RigidBodyDesc.kinematicPositionBased()); // the shaft itself travels with the doll
  for (const [w, h, d, x, y, z, f] of [[2, 80, 4, WIDE + 2, 0, 0, 0.35], [2, 80, 4, -WIDE - 2, 0, 0, 0.35], [6, 80, 1, 0, 0, DEEP + 1.12, 0], [6, 80, 1, 0, 0, -DEEP - 1.12, 0]]) world.createCollider(R.ColliderDesc.cuboid(w, h, d).setTranslation(x, y, z).setFriction(f).setCollisionGroups(G), wall);
  if (!level.endless) world.createCollider(R.ColliderDesc.cuboid(8, 1, 4).setTranslation(0, bottom - 1, 0).setFriction(0.8).setCollisionGroups(G));

  const turned = a => ({ x: 0, y: 0, z: Math.sin(a / 2), w: Math.cos(a / 2) }), at = (d, i) => d.setTranslation(i.x, i.y, 0).setRotation(turned(i.turn || 0));
  let serial = 0;
  function put(spec) {
    const i = { turn: 0, ...spec, id: serial++, gone: false, wait: 0, rung: 0 }, F = R.RigidBodyDesc, C = R.ColliderDesc; let b, c, f = 0.6, e = 0.02;
    switch (i.k) {
      case 'vase': b = F.dynamic().setTranslation(i.x, i.y + 0.25, 0); c = [C.roundCylinder(0.19, 0.11, 0.05).setMass(2.5)]; break;
      case 'barrel': b = F.dynamic().setTranslation(i.x, i.y + 0.42, 0); c = [C.cylinder(0.41, 0.33).setMass(22)]; break;
      case 'bell': b = F.fixed().setTranslation(i.x, i.y, 0); c = [C.ball(0.32)]; e = 0.5; break;
      case 'pendulum': b = F.kinematicPositionBased().setTranslation(i.x, i.y, 0); c = [C.ball(i.r || 0.45).setTranslation(0, -i.l, 0)]; e = 0.3; break;
      case 'wheel': b = F.kinematicPositionBased().setTranslation(i.x, i.y, 0); c = [C.cuboid(i.l, 0.09, DEEP - 0.15), C.cuboid(0.09, i.l, DEEP - 0.15)]; break;
      case 'press': b = F.kinematicPositionBased().setTranslation(i.x, i.y, 0); c = [C.cuboid(i.w / 2, i.h / 2, DEEP - 0.1)]; break;
      case 'drum': b = at(F.fixed(), i); c = [C.cuboid(i.w / 2, 0.3, 0.9)]; break;
      case 'pillow': b = at(F.fixed(), i); c = [C.roundCuboid(i.w / 2 - 0.15, 0.1, 0.75, 0.12)]; f = 1; e = 0; break;
      case 'gong': b = at(F.fixed(), i); c = [C.cuboid(i.w / 2, 0.16, 0.95)]; break;
      default: b = at(F.fixed(), i); c = [C.cuboid(i.w / 2, i.h / 2, DEEP)]; if (i.k === 'paper') f = 0.2; // ledge, plank, paper, fan
    }
    i.body = world.createRigidBody(b); i.cols = c.map(d => world.createCollider(d.setFriction(f).setRestitution(e).setCollisionGroups(G), i.body)); for (const d of i.cols) byHandle.set(d.handle, i); i.last = new V(); items.push(i); move(i); return i;
  }
  const remove = i => { if (i.gone) return; i.gone = true; for (const c of i.cols) byHandle.delete(c.handle); world.removeRigidBody(i.body); };
  /** Machines follow the clock. */
  function move(i) {
    const t = st.time + (i.phase || 0);
    if (i.k === 'pendulum') { i.angle = (i.amp || 0.9) * Math.sin(t * 2 * Math.PI / (i.period || 2.6)); i.body.setNextKinematicRotation(turned(i.angle)); }
    else if (i.k === 'wheel') { i.angle = t * i.spin; i.body.setNextKinematicRotation(turned(i.angle)); }
    else if (i.k === 'press') { const p = (t / (i.period || 2.4)) % 1, k = p < 0.1 ? p / 0.1 : p < 0.3 ? 1 : p < 0.85 ? 1 - (p - 0.3) / 0.55 : 0; i.out = k; i.body.setNextKinematicTranslation({ x: i.x + (i.dx || 0) * k, y: i.y + (i.dy || 0) * k, z: 0 }); }
  }

  const st = { step: 0, time: 0, phase: 'hang', ink: FULL, score: 0, chain: new Set(), best: 1, hits: 0, zones: new Map(), pulls: 0, broken: 0, still: 0, rolled: 0, freed: 9, events: [], log: [], top: null, gong: null, lull: 0, ended: 0, support: bottom, speed: 0, drop: 0 };
  const doll = createRagdoll(R, world, { figure, at: { x: 0, y: 0, z: 0 }, bounce: 0.04, friction: 0.55 }), damage = createDamage(doll, { tough: 1.7 }), start = new V(level.x || 0, -2.2, 0);
  { const q = new Q().setFromAxisAngle(new V(0, 1, 0), Math.PI / 2), o = doll.pos, c = new V(o.x, o.y, o.z); doll.each(b => { const p = b.translation(), v = new V(p.x, p.y, p.z).sub(c).applyQuaternion(q).add(start); b.setTranslation(v, true); b.setRotation(q, true); }); }
  const hook = doll.grab('chest', { x: 0, y: 0.36, z: -0.06 });
  for (const s of level.items || []) put(s);

  /* ---------- what touches what ---------- */
  const touches = [], open = [], pre = new Map(PART_NAMES.map(n => [n, { v: new V(), w: new V() }])), p0 = new V(), q0 = new Q(), raw = doll.contacts;
  doll.contacts = f => raw((part, p, n, j, v, other) => {
    const i = byHandle.get(other.handle), into = Math.max(0, -(v.x * n.x + v.y * n.y + v.z * n.z)), b = doll.bodies[part], o = b.translation(), r = b.rotation(); p0.copy(p).applyQuaternion(q0.set(r.x, r.y, r.z, r.w)).add(o);
    touches.push({ part, zone: zoneOf(part), item: i, j, into, e: j * into / 2, x: p0.x, y: p0.y, z: p0.z, nx: n.x, ny: n.y }); if (i?.k !== 'pillow' && i?.k !== 'paper') f(part, p, n, j, v);
  });
  function shellTouches() { world.contactPairsWith(doll.shell, other => { const i = byHandle.get(other.handle); world.contactPair(doll.shell, other, (m, flip) => { let j = 0; for (let k = 0; k < m.numContacts(); k++) j += m.contactImpulse(k); if (j < 0.05) return; const n = m.normal(), k = flip ? 1 : -1, v = pre.get('chest').v, o = doll.pos; touches.push({ part: 'chest', zone: null, item: i, j, into: Math.max(0, -(v.x * n.x + v.y * n.y) * k), e: 0, x: o.x - n.x * k * 0.4, y: o.y - n.y * k * 0.4, z: 0, nx: n.x * k, ny: n.y * k }); }); }); }
  const say = (type, o = {}) => st.events.push({ type, step: st.step, ...o }), ink = n => { st.ink = clamp(st.ink + n, 0, FULL); };
  const factor = () => Math.max(1, st.chain.size);
  function burst(i, why) {
    if (i.gone) return; const p = i.body.translation(); remove(i); st.broken++; say('break', { k: i.k, item: i, x: p.x, y: p.y, z: 0, vx: doll.bodies.chest.linvel().x, vy: doll.bodies.chest.linvel().y, why });
    if (i.k === 'paper') { score(40, 1); ink(2); } else if (i.k === 'plank') { score(150); ink(6); } else if (i.k === 'vase') { score(120); ink(4); }
    else if (i.k === 'barrel') {
      score(300); ink(35); const o = doll.pos, d = new V(o.x - p.x, o.y - p.y + 0.5, 0), l = d.length(); if (l < 3.4) { const k = 10.5 * (1 - l / 5); d.normalize(); doll.roll(false); doll.push(d.x * k, d.y * k * 0.9 + 1, 0); spin(-d.x * 5); }
      for (const o2 of [...items]) if (!o2.gone && o2 !== i && BREAK[o2.k]) { const q = o2.body.translation(); if (Math.hypot(q.x - p.x, q.y - p.y) < 2.5) { if (o2.k === 'barrel') fuse.push([st.step + 14, o2]); else burst(o2, 'blast'); } }
    }
  }
  const fuse = [], score = (n, f = factor()) => { const s = Math.round(n * f); st.score += s; return s; };
  /** Turn the whole doll about its middle, radians per second. */
  function spin(w) { const c = middle(); doll.each(b => { const p = b.translation(), v = b.linvel(), a = b.angvel(); b.setLinvel({ x: v.x - w * (p.y - c.y), y: v.y + w * (p.x - c.x), z: v.z }, true); b.setAngvel({ x: a.x, y: a.y, z: a.z + w }, true); }); }
  const middle = () => { const c = { x: 0, y: 0, vx: 0, vy: 0, w: 0 }; doll.each(b => { const m = b.mass() / MASS, p = b.translation(), v = b.linvel(); c.x += p.x * m; c.y += p.y * m; c.vx += v.x * m; c.vy += v.y * m; }); let L = 0, I = 0; doll.each(b => { const m = b.mass(), p = b.translation(), v = b.linvel(), x = p.x - c.x, y = p.y - c.y; L += m * (x * (v.y - c.vy) - y * (v.x - c.vx)); I += m * (x * x + y * y + 0.02); }); c.w = L / I; return c; };

  function react() {
    const again = new Set(), now = new Set();
    for (const t of touches) {
      const i = t.item; if (i) now.add(i);
      if (i && !i.gone && BREAK[i.k] && t.into * (doll.rolled ? 1.3 : 1) > BREAK[i.k]) { again.add(i.k); if (t.zone && i.k !== 'paper') note(t); burst(i, 'hit'); continue; }
      if (i?.gone) continue;
      if (i?.k === 'drum' && i.wait <= 0 && t.into > 0.8) { i.wait = 0.3; const nx = -Math.sin(i.turn), ny = Math.cos(i.turn), side = t.nx * nx + t.ny * ny; if (side > 0.6) { const kick = i.power || 10; doll.each(b => { const v = b.linvel(), a = v.x * nx + v.y * ny; b.setLinvel({ x: v.x + nx * (kick - a), y: v.y + ny * (kick - a), z: v.z }, true); }); say('drum', { item: i, x: t.x, y: t.y }); ink(3); } }
      if (i?.k === 'bell' && i.wait <= 0 && t.into > 1) { i.wait = 0.8; i.rung++; const s = score(i.rung === 1 ? 250 : 60); if (i.rung === 1) ink(12); say('bell', { item: i, x: t.x, y: t.y, score: s, n: i.id }); }
      if (i?.k === 'pillow') { if (i.wait <= 0 && t.into > 1.2) { const had = st.chain.size; st.chain.clear(); open.length = 0; say('soft', { item: i, x: t.x, y: t.y, had }); doll.each(b => { const v = b.linvel(), a = b.angvel(); b.setLinvel({ x: v.x * 0.25, y: v.y * 0.25, z: v.z * 0.25 }, true); b.setAngvel({ x: a.x * 0.3, y: a.y * 0.3, z: a.z * 0.3 }, true); }); } i.wait = 0.9; continue; }
      if (t.zone && i?.k !== 'paper') note(t);
    }
    // what breaks costs a little speed, not all of it
    if (again.size) { const keep = again.has('plank') ? 0.8 : again.has('barrel') ? 0 : 0.95; if (keep) doll.each((b, n) => { const o = pre.get(n); b.setLinvel({ x: o.v.x * keep, y: o.v.y * keep, z: o.v.z * keep }, true); b.setAngvel(o.w, true); }); }
    for (let k = open.length - 1; k >= 0; k--) { const o = open[k]; if (st.time - o.t < 0.085) continue; open.splice(k, 1); strike(o); }
  }
  /** Everything one zone does to one thing within a moment is one knock. */
  function note(t) { const gong = t.item?.k === 'gong', o = open.find(x => x.item === t.item && (gong || x.zone === t.zone)); if (o) { o.e += t.e; if (gong) o.by[t.zone] = (o.by[t.zone] || 0) + t.e; if (t.into > o.into) { o.into = t.into; o.part = t.part; o.x = t.x; o.y = t.y; o.z = t.z; } } else if (t.e > 0.5) open.push({ ...t, t: st.time, by: { [t.zone]: t.e } }); }
  function strike(o) {
    const gong = o.item?.k === 'gong'; if (gong) o.zone = Object.entries(o.by).sort((a, b) => b[1] - a[1])[0][0]; if (o.e < (gong ? 120 : 90) || st.phase === 'done') return;
    o.e = Math.min(o.e, gong ? 12000 : 2500); const fresh = !st.chain.has(o.zone), late = st.freed < 0.35; st.chain.add(o.zone); st.best = Math.max(st.best, st.chain.size); st.hits++; st.zones.set(o.zone, (st.zones.get(o.zone) || 0) + o.e); if (fresh) ink(late ? 12 : 7);
    const got = score(o.e * (late ? 1.5 : 1) * (fresh || gong ? 1 : 0.2)), e = { zone: o.zone, part: o.part, joule: Math.round(o.e), x: o.x, y: o.y, z: o.z, fresh, late, factor: factor(), score: got, item: o.item }; if (late) st.freed = 9;
    if (!st.top || o.e > st.top.joule || gong) { if (!st.top?.gong || gong) st.top = { ...e, step: st.step, gong: gong && o.e >= o.item.need, item: undefined }; } say('hit', e);
    if (st.chain.size === ZONES.length && fresh) { st.whole = true; ink(FULL); say('whole', { x: o.x, y: o.y, z: 0, score: score(500) }); }
    if (gong && st.phase === 'run') { if (o.e >= o.item.need) { st.phase = 'won'; st.gong = { zone: o.zone, joule: Math.round(o.e), step: st.step }; say('gong', { ...e, item: o.item }); } else say('weak', { ...e, need: o.item.need, item: o.item }); }
  }

  /* ---------- the player ---------- */
  const inputs = { pull({ part, x, y, power }) {
    if (st.phase === 'done' || st.phase === 'won') return false; let c = cost(power); if (st.ink < LEAST) return false; if (c > st.ink) { power = (st.ink - LEAST) / 18; c = st.ink; } ink(-c); st.pulls++; st.still = 0; st.lull = 0;
    if (st.phase === 'hang') { st.phase = 'run'; hook.drop(); } if (doll.rolled) doll.roll(false); st.rolled = 0; st.freed = 9; const m = middle(), b = doll.bodies[part].translation(), w = torque(b.x - m.x, b.y - m.y, x, y, power), s = launch(power);
    doll.each((o, n) => { const v = o.linvel(), a = o.angvel(), p = o.translation(), k = n === part ? 1.18 : 1; o.setLinvel({ x: m.vx * 0.2 + x * s * k - w * (p.y - m.y), y: m.vy * 0.2 + y * s * k + w * (p.x - m.x), z: v.z * 0.3 }, true); o.setAngvel({ x: a.x * 0.3, y: a.y * 0.3, z: a.z * 0.15 + w }, true); }); say('pull', { part, x: b.x, y: b.y, power, dx: x, dy: y }); return true;
  }, curl({ on }) { if (st.phase !== 'run' || on === doll.rolled) return; if (on) { doll.roll(true); open.length = 0; } else { doll.roll(false); st.freed = st.rolled > 0.22 ? 0 : 9; } st.rolled = 0; say('curl', { on, ...doll.pos }); }, end() { if (st.phase === 'run' || st.phase === 'hang') { if (st.phase === 'hang') hook.drop(); st.phase = 'done'; } } };
  const input = (kind, o = {}) => { st.log.push([st.step, kind, o]); return inputs[kind](o); };

  const ray = new R.Ray({ x: 0, y: 0, z: 0 }, { x: 0, y: -1, z: 0 }), draft = i => { const p = doll.pos; return Math.abs(p.x - i.x) < i.w / 2 && p.y > i.y && p.y < i.y + i.reach ? 1 - 0.55 * (p.y - i.y) / i.reach : 0; };
  function step() {
    st.step++; st.time += STEP; const p = doll.pos;
    wall.setNextKinematicTranslation({ x: 0, y: Math.round(p.y / 20) * 20, z: 0 });
    if (more) { while (more.y > p.y - 26) for (const s of more.next()) put(s); for (let k = items.length - 1; k >= 0; k--) if (items[k].gone || items[k].y > p.y + 22) { remove(items[k]); items.splice(k, 1); } }
    for (const i of items) { if (i.gone) continue; if (i.wait > 0) i.wait -= STEP; move(i); if (i.k === 'vase' || i.k === 'barrel') { const v = i.body.linvel(), d = Math.hypot(v.x - i.last.x, v.y - i.last.y); i.last.set(v.x, v.y, v.z); if (d > (i.k === 'vase' ? 2.6 : 4.5)) burst(i, 'fell'); } }
    for (let k = fuse.length - 1; k >= 0; k--) if (fuse[k][0] <= st.step) burst(fuse.splice(k, 1)[0][1], 'blast');
    ray.origin = { x: p.x, y: p.y + 0.15, z: 0 }; const hit = world.castRay(ray, 30, true, undefined, SEEK); st.support = hit ? ray.origin.y - hit.timeOfImpact : bottom; const height = () => st.support;
    doll.drag(1); st.wind = 0;
    if (st.phase === 'hang') doll.muscles(TARGETS.stand, 7);
    else if (doll.rolled) { doll.muscles(TARGETS.tuck, 26); st.rolled += STEP; }
    else { st.freed += STEP; doll.reflex({ height, awake: st.ended ? 0.2 : 0.85, spread: 0.55 }); }
    for (const i of items) if (i.k === 'fan' && !i.gone) { const k = draft(i); if (k) { st.wind = k; const v = doll.bodies.chest.linvel(); doll.accelerate(0, doll.rolled ? 2 * k : clamp(9.81 + k * i.power - v.y * 1.6, 0, 34), 0); } }
    // keep the fall in the sheet, and no faster than a knock can be read
    doll.each(b => { const o = b.translation(), v = b.linvel(), m = b.mass() * STEP, over = Math.max(0, -v.y - 15); b.applyImpulse({ x: 0, y: over * 2.2 * m, z: (-34 * o.z - 5 * v.z) * m }, true); });
    for (const n of PART_NAMES) { const b = doll.bodies[n], o = pre.get(n), v = b.linvel(), w = b.angvel(); o.v.set(v.x, v.y, v.z); o.w.set(w.x, w.y, w.z); }
    touches.length = 0; world.step(); damage.step(); if (doll.rolled) shellTouches(); if (st.phase !== 'hang') react();
    const k = doll.after(height, () => bottom); st.speed = k.speed; st.drop = Math.max(st.drop, start.y - p.y);
    if (st.phase === 'run') { st.still = k.speed < 0.45 && !doll.rolled ? st.still + STEP : 0; if (st.still > 1 && st.chain.size) { say('cold', { had: st.chain.size, ...p }); st.chain.clear(); } if (st.still > 1.3 && st.ink < LEAST) { st.phase = 'done'; say('empty', { ...p }); } }
    if (st.phase === 'won') { st.ended += STEP; if (st.ended > 1.7) st.phase = 'done'; }
    return k;
  }
  /** Three seals: the plate struck, struck with the right part, and points. */
  const seals = () => level.endless ? [] : [!!st.gong, !!st.gong && level.zone.some(z => z === st.gong.zone), st.score >= level.goal && !!st.gong];
  return { world, doll, damage, items, state: st, level, figure, step, input, middle, seals, factor, start, bottom, draft, free: () => world.free() };
}
export const launch = p => 3.2 + 9.6 * p;
export const torque = (rx, ry, x, y, p) => clamp((rx * y - ry * x) * (4 + 10 * p), -11, 11);
/** The same run once more. */
export function createReplay(R, o, log) { const g = createGame(R, o); let k = 0; return { game: g, step() { while (k < log.length && log[k][0] <= g.state.step) g.input(log[k][1], log[k++][2]); return g.step(); } }; }
