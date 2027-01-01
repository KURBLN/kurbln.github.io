// Bent space. The test bench is seen through a curved lens, and the lens takes part in the test:
//   scene      the bench stands on a very small planet, everything further off drops behind its edge
//   fall       the faster the doll gets, the more the space swells
//   impact     a jolt goes through the lens and rings out
//   findings   almost straight, so that the body keeps its proportions when it is looked at
// No page code. The numbers go to the camera and to stage.render().
const mix = (a, b, k) => a + (b - a) * k, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
/** How much of it: none, as drawn, or very much. */
export const BENDS = { flat: 0, curved: 1, wild: 1.45 };
export function createSpace() {
  // curve 0..1 | wide: times the tangent of the plain lens | near: times the camera distance | roll: radians | bend: 1/m, - falls away | turn: most it may turn, in radians
  const s = { curve: 0, wide: 1, near: 1, roll: 0, bend: 0, turn: 1 }; let fresh = true, jolt = 0, time = 0;
  /** speed: of the doll in m/s. look: the doll is being examined. calm: the lens does not move. */
  function update(dt, { speed = 0, look = false, bend = 1, calm = false } = {}) {
    time += dt; jolt *= Math.exp(-dt * 4.5); const k = Math.min(1, bend), more = Math.max(0, bend - 1), g = { curve: 0, wide: 1, near: 1, roll: 0, bend: 0, turn: 1 };
    if (k > 0) {
      const fast = calm || look ? 0 : clamp((speed - 2) / 11, 0, 1), shock = calm || look ? 0 : jolt;
      if (look) { g.curve = 0.16; g.wide = 1.08; g.near = 0.97; } else { g.curve = 0.46 + 0.3 * fast; g.wide = 1.24 + 0.24 * fast; g.near = 0.84; }
      g.curve = clamp(g.curve * k + (look ? 0.08 : 0.34) * more + shock * 0.3 * Math.cos(time * 19), 0, 0.92); g.wide = mix(1, g.wide, k) * (1 + (look ? 0.1 : 0.34) * more) * (1 - shock * 0.1 * Math.cos(time * 19)); g.near = mix(1, g.near, k) * (1 - (look ? 0 : 0.22) * more);
      g.roll = shock * 0.09 * Math.sin(time * 15); g.bend = -0.085 * k * (1 + 1.3 * more); g.turn = 1.15;
    } else fresh = true;
    const e = fresh ? 1 : 1 - Math.exp(-dt * (jolt > 0.1 ? 14 : 3.6)); for (const n in g) s[n] = mix(s[n], g[n], e); fresh = false; return s;
  }
  return { update, now: s, hit(v) { jolt = Math.min(1, Math.max(jolt, v)); } };
}
