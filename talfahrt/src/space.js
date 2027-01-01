// Bent space. The mountain is drawn through a curved lens, and the lens takes part in the run:
//   summit     the top is a very small planet, the slope drops away behind its edge
//   speed      the slope rolls up in front of the doll like a picture scroll, so that what is coming can be read in time
//   flight     the mountain falls away and the whole sheet swells: height can be felt
//   curves     the picture leans into the turn and the vanishing point runs ahead
//   knocks     a short jolt goes through the lens
// No page code. The numbers go to the camera and to the lens in view.js.
const mix = (a, b, k) => a + (b - a) * k, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
/** How much of it: none, as drawn, or very much. */
export const BENDS = { flat: 0, curved: 1, wild: 1.45 };
export function createSpace() {
  // curve 0..1 | wide: times the tangent of the plain lens | near: times the camera distance | ex, ey: eye on screen | bend: 1/m, + rolls up, - falls away | turn: most it may turn, in radians
  const s = { curve: 0, wide: 1, near: 1, ex: 0, ey: 0, roll: 0, bend: 0, turn: 0.5 }; let fresh = true, jolt = 0, time = 0;
  /** run: { phase, speed, air }, vx: sideways speed. calm: the lens does not move. */
  function update(dt, run, vx, { portrait = false, bend = 1, calm = false } = {}) {
    time += dt; jolt *= Math.exp(-dt * 6); const k = Math.min(1, bend), more = Math.max(0, bend - 1), g = { curve: 0, wide: 1, near: 1, ex: 0, ey: 0, roll: 0, bend: 0, turn: 0.5 }, rate = { bend: 1.7, turn: 1.7, roll: 4, ex: 4 };
    if (k > 0) {
      const ready = run.phase === 'ready', fast = calm ? 0.35 : clamp((run.speed - 5) / 19, 0, 1), up = calm ? 0 : clamp((run.air - 0.3) / 1.2, 0, 1), side = calm ? 0 : clamp(vx / 13, -1, 1);
      if (ready) { g.curve = 0.5; g.wide = portrait ? 1.3 : 1.28; g.near = 0.8; g.bend = -0.075; g.turn = 1; g.ey = portrait ? 0 : -0.06; g.roll = -0.05; }
      else { g.curve = 0.42 + 0.26 * fast + 0.12 * up; g.wide = 1.14 + 0.14 * fast + 0.12 * up; g.near = 0.8; g.ey = 0.1 * fast - 0.1 * up; g.ex = -0.22 * side; g.roll = 0.13 * side; g.bend = mix(0.004 + 0.009 * fast, -0.014, up); g.turn = mix(0.3 + 0.4 * fast, 0.7, up); }
      g.curve = g.curve * k + 0.3 * more + (calm ? 0 : jolt * 0.35); g.wide = mix(1, g.wide, k) * (1 + 0.3 * more) + (calm ? 0 : jolt * 0.1); g.near = mix(1, g.near, k) * (1 - 0.24 * more); g.bend *= k * (1 + 1.1 * more); g.turn *= 1 + 0.5 * more; g.roll = g.roll * k * (1 + more) + (calm ? 0 : Math.sin(time * 23) * jolt * 0.05);
      g.curve = clamp(g.curve, 0, 0.92);
    } else fresh = true;
    for (const n in g) s[n] = mix(s[n], g[n], fresh ? 1 : 1 - Math.exp(-dt * (rate[n] || 3.4))); fresh = false; return s;
  }
  return { update, now: s, hit(v) { jolt = Math.min(1, jolt + v); }, reset() { fresh = true; jolt = 0; } };
}
