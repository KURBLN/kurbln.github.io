// What is seen: ring, gloves, camera and the painted hall behind it.
import { createStage, solid, box, ball, ring, INK, RED, SNOW } from './engine/stage.js';
import { S } from './engine/ragdoll.js';
import { RING } from './game.js';
import { createSpace } from './space.js';
import { Vector3 as V, Quaternion as Q } from 'three';

/** bow: how far the rows of the crowd curve round the ring, 0 for straight rows */
export function paintHall(c, bow = 0) {
  const w = c.width = Math.min(1800, c.clientWidth * 1.2), h = c.height = Math.min(1300, c.clientHeight * 1.2), x = c.getContext('2d'); let s = 77; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  x.fillStyle = '#e9dfcc'; x.fillRect(0, 0, w, h); const u = Math.max(w * 0.6, h * 0.62), floor = h * 0.47;
  // a pale brushed circle behind the opponent, dry at its end
  x.save(); x.translate(w * 0.5, h * 0.3); for (let k = 0; k < 46; k++) { const R = u * (0.29 + 0.055 * r()), a = -2.2 + r() * 0.25, b = a + 4.2 + r() * 1.5; x.strokeStyle = `rgba(29,25,22,${0.025 + 0.05 * r()})`; x.lineWidth = u * (0.002 + 0.009 * r()); x.lineCap = 'round'; x.beginPath(); x.arc(0, 0, R, a, b); x.stroke(); } x.restore();
  // the crowd: rows of washed heads, paler towards the back
  for (let row = 0; row < 3; row++) { const high = floor - u * (0.06 - row * 0.035 + bow * 0.02), size = u * (0.017 + row * 0.006), ink = 0.1 + row * 0.07; for (let px = -size; px < w + size; px += size * (2.3 + r() * 1.5)) { const y = high + bow * u * 0.075 * (px / w * 2 - 1) ** 2, up = r() * size * 1.1, lean = (r() - 0.5) * size; x.fillStyle = `rgba(40,34,28,${ink * (0.65 + r() * 0.6)})`; x.beginPath(); x.ellipse(px + lean, y - up - size * 1.25, size * 0.62, size * 0.8, 0, 0, 7); x.fill(); x.beginPath(); x.moveTo(px - size * 1.35, y + size * 3); x.quadraticCurveTo(px - size * 1.2, y - up, px + lean * 0.6, y - up - size * 0.35); x.quadraticCurveTo(px + size * 1.2, y - up, px + size * 1.35, y + size * 3); x.fill(); } }
  const low = bow * u * 0.05, g = x.createLinearGradient(0, floor - u * 0.02 + low * 0.4, 0, floor + u * 0.12 + low); g.addColorStop(0, 'rgba(233,223,204,0)'); g.addColorStop(1, 'rgba(233,223,204,1)'); x.fillStyle = g; x.fillRect(0, floor - u * 0.02 + low * 0.4, w, h);
}

export function createView(canvas, hall) {
  const stage = createStage(canvas, { shade: 'brush', haze: 0.012, shadow: 7, sun: [-0.5, 0.74, -0.28] }), cam = stage.camera, at = new V(), look = new V(0, 1.1, 0.4), pos = new V(-0.7, 2, -3.2), q = new Q(), v = new V(), space = createSpace(); let bend = 1, calm = false, tilted = '';
  // platform, posts and ropes. The side towards the camera stays open.
  stage.add(solid([[box(RING * 2 + 0.7, 0.5, RING * 2 + 0.7, { y: -0.5 }), SNOW]], 201, 0.6)); const post = solid([[box(0.13, 1.4, 0.13), INK], [box(0.17, 0.12, 0.17, { y: 1.4 }), INK]], 202);
  for (const [x, z] of [[RING, RING], [-RING, RING]]) stage.add(post, { at: [x, 0, z] });
  const near = []; // ropes between the menu's camera and the boxers
  for (const y of [0.45, 0.85, 1.25]) { const c = y > 1.2 ? 0x55483c : 0xb9a88c; stage.add(solid([[box(RING * 2, 0.035, 0.035), c]], 203, 0.5), { at: [0, y, RING] }); for (const x of [RING, -RING]) near[x < 0 ? 'push' : 'at'](stage.add(solid([[box(0.035, 0.035, RING * 1.55), c]], 204, 0.5), { at: [x, y, RING * 0.23] })); }
  const glove = color => solid([[ball(0.098, -0.02, { n: 10 }), color], [[ring(9, 0.045, 0.058), ring(9, 0.12, 0.062)], 0xf8f3e8]], color === RED ? 206 : 205);
  const gloves = { me: glove(0x3a322b), foe: glove(RED) }, dolls = {}; let shake = 0, zoom = 0;
  function cast(game) { for (const k in dolls) { dolls[k].doll.remove(); stage.scene.remove(...dolls[k].hands); delete dolls[k]; } for (const k of ['me', 'foe']) dolls[k] = { doll: stage.doll(game[k].doll.props, { scarf: k === 'me' ? RED : null, color: k === 'me' ? 0xffffff : 0xfff6e2, floor: () => 0, wind: [1.6, 0.25, -0.9] }), hands: [0, 1].map(() => stage.add(gloves[k])) }; }
  function show(game, ahead, dt, menu) {
    for (const k of ['me', 'foe']) { const b = game[k].doll.skeleton(ahead), d = dolls[k]; d.doll.show(b, dt); game[k].damage.show(d.doll.fig); ['L', 'R'].forEach((s, i) => { const h = b.W['hand' + s], m = d.hands[i]; q.copy(h.q); m.quaternion.copy(q); m.position.copy(h.p).multiplyScalar(S).add(v.set(b.x, b.y, b.z)).add(v.set(0, -0.07, 0).applyQuaternion(q)); }); }
    for (const o of near) o.visible = !menu; const a = game.me.doll.pos, b = game.foe.doll.pos, st = game.state, tall = cam.aspect < 0.8, mine = st.phase === 'down' || (st.phase === 'over' && !st.won), over = mine || st.phase === 'over' || st.phase === 'foedown', e = 1 - Math.exp(-dt * (over ? 2.2 : 5));
    // over the right shoulder, so the opponent's hands and hips are never hidden
    if (menu) tall ? at.set(-3.6, 1.9, -2.5) : at.set(-2.9, 1.35, -1.6); else if (mine) at.set(a.x - 1.3, 2.1, a.z - 2.5); else if (over) at.set(-2.05, 2, tall ? -2.2 : -1.5); else at.set(-1.15 + a.x * 0.35, 2.95, tall ? -2.75 : -2.5); pos.lerp(at, e);
    if (menu) tall ? at.set(0, 0.28, 0) : at.set(-0.35, 0.85, -0.95 * Math.min(1.3, cam.aspect / 1.6)); else if (mine) at.set(a.x * 0.8, 0.35, a.z + 0.5); else if (over) at.set(b.x * 0.7, 0.7, b.z * 0.8); else at.set(0.04 + a.x * 0.12, tall ? 0.85 : 0.92, 0.3); look.lerp(at, e);
    const l = space.update(dt, st, { portrait: tall, menu, bend, calm });
    shake *= Math.exp(-dt * 9); zoom *= Math.exp(-dt * 7); const t = performance.now() / 1000; cam.fov = (tall ? 52 : 44) - zoom; cam.updateProjectionMatrix(); cam.position.copy(pos).sub(look).multiplyScalar(l.near).add(look).add(v.set(Math.sin(t * 71) * shake, Math.sin(t * 83) * shake, 0)); cam.lookAt(look); if (l.roll) cam.rotateZ(l.roll);
    stage.render({ x: (a.x + b.x) / 2, y: 0.9, z: (a.z + b.z) / 2 }, { curve: l.curve, wide: Math.tan(cam.fov * Math.PI / 360) * l.wide, eye: [l.ex, l.ey], curl: { x: 0, z: 0, flat: 1, bend: l.bend, turn: l.turn } });
    // the painted hall leans and swells along with the ring
    const way = `rotate(${l.roll.toFixed(3)}rad) scale(${(1 + Math.abs(l.roll) * Math.max(cam.aspect, 1 / cam.aspect) + Math.abs(l.ex) * 0.12).toFixed(3)}) translateX(${(-l.ex * 5).toFixed(1)}%)`; if (hall && way !== tilted) hall.style.transform = tilted = way;
  }
  return { stage, cast, show, space, glove: (who, i) => dolls[who].hands[i].position, bend(how, still) { bend = how; calm = still; if (hall) paintHall(hall, Math.min(1.3, how)); }, kick(s, z = 0) { shake = Math.min(0.09, shake + s); zoom = Math.max(zoom, z); } };
}
