// Bent space. The ring is seen through a curved lens, and the lens takes part in the fight:
//   ring       ropes and platform bow, the ring is the top of a small planet
//   wind-up    the view turns towards the side the fist will come from, so that it is never lost at the edge, and starts to tilt
//   blows      a jolt goes through the lens, when you are hit it also throws the picture over
//   knockdown  the planet shrinks, the room turns
// It only ever shows what the opponent's body already gives away. No page code.
const mix = (a, b, k) => a + (b - a) * k, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
/** How much of it: none, as drawn, or very much. */
export const BENDS = { flat: 0, curved: 1, wild: 1.45 };
export function createSpace() {
  // curve 0..1 | wide: times the tangent of the plain lens | near: times the camera distance | ex, ey: eye on screen | roll: radians | bend: 1/m, - falls away | turn: most it may turn
  const s = { curve: 0, wide: 1, near: 1, ex: 0, ey: 0, roll: 0, bend: 0, turn: 1 }; let fresh = true, jolt = 0, lean = 0, time = 0;
  /** st: the state of the game. menu: seen from outside. calm: the lens does not move. */
  function update(dt, st, { portrait = false, menu = false, bend = 1, calm = false } = {}) {
    time += dt; jolt *= Math.exp(-dt * 7); lean *= Math.exp(-dt * 3); const k = Math.min(1, bend), more = Math.max(0, bend - 1), g = { curve: 0, wide: 1, near: 1, ex: 0, ey: 0, roll: 0, bend: 0, turn: 1.1 }; let speed = 5;
    if (k > 0) {
      g.curve = 0.46; g.wide = portrait ? 1.22 : 1.26; g.near = 0.86; g.bend = -0.06; g.ey = menu ? 0 : 0.08;
      if (menu) { g.curve = 0.5; g.bend = -0.13; }
      else if (!calm) {
        const o = st.foe, pull = st.phase !== 'fight' || !o || !o.side ? 0 : o.phase === 'hint' ? 0.3 * clamp(o.t / o.T, 0, 1) : o.phase === 'wind' ? 0.3 + 0.7 * clamp(o.t / o.T, 0, 1) : o.phase === 'hit' ? 1 : 0, side = o?.side === 'L' ? -1 : 1;
        g.ex -= 0.24 * side * pull; g.roll += 0.055 * side * pull; g.curve += 0.14 * pull; g.wide *= 1 - 0.05 * pull; if (o?.phase === 'hit') speed = 11;
        if (st.phase === 'down' || (st.phase === 'over' && !st.won)) { g.curve += 0.2; g.wide *= 1.16; g.bend = -0.2; g.roll = 0.09 * Math.sin(time * 1.3); speed = 2.4; }
        else if (st.phase === 'foedown' || st.phase === 'over') { g.curve += 0.12; g.wide *= 1.08; g.bend = -0.14; speed = 2.4; }
        g.curve += 0.24 * jolt; g.wide *= 1 + 0.08 * jolt; g.roll += lean; if (jolt > 0.15) speed = 18;
      }
      g.curve = clamp(g.curve * k + 0.34 * more, 0, 0.92); g.wide = mix(1, g.wide, k) * (1 + 0.3 * more); g.near = mix(1, g.near, k) * (1 - 0.2 * more); g.bend *= k * (1 + 1.2 * more); g.ex *= k * (1 + more * 0.5); g.ey *= k; g.roll *= k * (1 + more);
    } else fresh = true;
    const e = fresh ? 1 : 1 - Math.exp(-dt * speed); for (const n in g) s[n] = mix(s[n], g[n], e); fresh = false; return s;
  }
  /** v 0..1, over: throws the picture to one side (-1 or 1) */
  return { update, now: s, hit(v, over = 0) { jolt = Math.min(1, Math.max(jolt, v)); lean = 0.12 * over; }, reset() { fresh = true; jolt = lean = 0; } };
}
