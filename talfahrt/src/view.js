// Everything seen: the drawn mountain and its props, the doll with its scarf, the camera and the painted backdrop.
import * as THREE from 'three';
import { Figure, loft, planes } from './figure.js';
import { hatchBody, hatch, MODES } from './hatch.js';
import { draw, setSun, BODY } from './ink.js';
import { makeLens, isPlain, toScreen, widest } from './lens.js';
import { curl, setCurl, curlPoint, CURL_GLSL, PROJECT } from './curl.js';
import { createSpace } from './space.js';
import { fk, poseFrom, NAMES, clonePose } from './skeleton.js';
import { rng, CHUNK, HALF, CELL } from './mountain.js';
import { S } from './sim.js';
const V = THREE.Vector3, PAPER = 0xe9dfcc, SNOW = 0xf8f3e8, INK = 0x1d1916, RED = 0xc8321f, clamp = THREE.MathUtils.clamp, lerp = THREE.MathUtils.lerp;

/* ---------- drawn solids ---------- */
const ring = (n, y, r, o = {}) => Array.from({ length: n }, (_, i) => { const a = (n - i) / n * 2 * Math.PI + (o.turn || 0), k = r * (o.rough ? 1 - o.rough + 2 * o.rough * o.rand() : 1); return [Math.sin(a) * k * (o.wide || 1) + (o.x || 0), y + (o.wave ? Math.sin(a * 3) * o.wave : 0), Math.cos(a) * k + (o.z || 0)]; });
/** Merge lofts into one geometry carrying everything the ink needs. parts: [rings, colour] */
function solid(parts, jid) {
  const P = [], N = [], U = [], I = [], C = [], c = new THREE.Color(); let base = 0;
  for (const [rings, color] of parts) { const arr = loft(rings), { normal, id, hatchUv } = planes(arr, rings); c.set(color); P.push(...arr); N.push(...normal); U.push(...hatchUv.map(v => v * 2)); let top = 0; for (const v of id) { I.push(base + v); C.push(c.r, c.g, c.b); top = Math.max(top, v); } base += top + 1; }
  const g = new THREE.BufferGeometry(), put = (k, a, n) => g.setAttribute(k, new THREE.Float32BufferAttribute(a, n)); put('position', P, 3); put('normal', N, 3); put('hatchUv', U, 2); put('pid', I, 1); put('color', C, 3); put('jid', new Float32Array(I.length).fill(jid), 1); return g;
}
function props() {
  const rock = s => { const r = rng(s), o = { rough: 0.16, rand: r }; return solid([[[ring(7, -0.5, 0.62, o), ring(7, 0.1, 0.8, o), ring(7, 0.52, 0.66, o), ring(7, 0.82, 0.3, o)], 0xe4dccb]], 200 + s); };
  const tree = s => { const r = rng(s + 9), tiers = [[1.0, 2.5, 1.35], [2.0, 3.5, 1.12], [3.0, 4.45, 0.85], [3.9, 5.5, 0.55]]; return solid([[[ring(6, -0.8, 0.2), ring(6, 4.2, 0.09)], 0x6f675b], ...tiers.map(([a, b, w]) => [[ring(9, a, w, { rough: 0.13, rand: r, wave: 0.12 }), ring(9, a + (b - a) * 0.35, w * 0.62, { rough: 0.1, rand: r }), ring(9, b, 0.05)], 0xb9b5a4])], 210 + s); };
  const ball = (y, r, x = 0, z = 0) => [-0.96, -0.7, -0.25, 0.25, 0.7, 0.96].map(t => ring(9, y + t * r, r * Math.sqrt(1 - t * t), { x, z }));
  return {
    rock: [rock(1), rock(2), rock(3)], tree: [tree(1), tree(2)],
    snowman: solid([[ball(0.35, 0.55), 0xffffff], [ball(1.08, 0.4), 0xffffff], [ball(1.66, 0.28), 0xffffff], [[ring(6, 0, 0.05).map(([x, y, z]) => [x, 1.66 + z, -0.25 - y]), ring(6, 0, 0.008).map(([x, y, z]) => [x, 1.64 + z, -0.62 - y])], RED], [[ring(9, 1.86, 0.36), ring(9, 1.91, 0.36)], 0x3a342e], [[ring(9, 1.9, 0.22), ring(9, 2.24, 0.2)], 0x3a342e]], 220),
    drum: solid([[[ring(12, -0.5, 0.72), ring(12, 0.25, 0.95), ring(12, 0.86, 0.74)], RED], [[ring(12, 0.84, 0.79), ring(12, 0.94, 0.79)], 0x3a342e], [[ring(12, 0.93, 0.7), ring(12, 0.99, 0.68)], 0xffffff]], 221),
    drop: solid([[[ring(8, -0.3, 0.06), ring(8, -0.22, 0.2), ring(8, -0.04, 0.24), ring(8, 0.16, 0.15), ring(8, 0.44, 0.012)], RED]], 222),
    flag: solid([[[ring(5, -0.5, 0.05), ring(5, 3.4, 0.035)], 0x6f675b], [[[[0.04, 3.3, 0.02], [0.04, 2.2, 0.02], [0.04, 2.2, -0.02], [0.04, 3.3, -0.02]], [[1.0, 3.15, 0.1], [1.0, 2.35, 0.1], [1.0, 2.35, 0.06], [1.0, 3.15, 0.06]], [[1.7, 3.2, -0.04], [1.7, 2.3, -0.04], [1.7, 2.3, -0.08], [1.7, 3.2, -0.08]]], RED]], 223),
  };
}

/* ---------- backdrop, painted once with washes ---------- */
export function paintBackdrop(c) {
  const w = c.width = Math.min(1800, c.clientWidth * 1.2), h = c.height = Math.min(1100, c.clientHeight * 1.2), x = c.getContext('2d'), q = rng(11); x.fillStyle = '#e9dfcc'; x.fillRect(0, 0, w, h);
  const sx = w * 0.72, sy = h * 0.17, sr = Math.min(w, h) * 0.075; x.fillStyle = '#c8321f'; x.beginPath(); for (let i = 0; i <= 160; i++) { const a = i / 160 * 6.283, r = sr * (1 + 0.005 * Math.sin(a * 3) + 0.003 * Math.sin(a * 11)); x.lineTo(sx + Math.cos(a) * r, sy + Math.sin(a) * r); } x.fill();
  for (const [y, amp, wide, ink, seed] of [[0.4, 0.27, 0.34, 0.12, 21], [0.5, 0.22, 0.27, 0.21, 34], [0.6, 0.15, 0.2, 0.33, 55]]) {
    // a few big summits of uneven size, their flanks broken up at ever smaller scale
    const r = rng(seed), peaks = []; let p = -0.15 + r() * 0.1; while (p < 1.2) { peaks.push([p, 0.3 + 0.7 * r() ** 1.4, wide * (0.6 + r() * 0.8), 0.6 + r() * 0.8]); p += wide * (0.35 + r() * 0.75); }
    const waves = Array.from({ length: 5 }, (_, i) => [2 ** i * (7 + r() * 4), r() * 9, 0.13 / 1.75 ** i]), top = [];
    for (let i = 0; i <= w / 3; i++) { const u = i * 3 / Math.max(w, h * 1.5); let v = 0; for (const [px, k, pw, lean] of peaks) { const d = (u - px) / pw; v = Math.max(v, k * Math.max(0, 1 - Math.abs(d) * (d < 0 ? 1.5 * lean : 1.5 / lean)) ** 1.15); } for (const [f, o, m] of waves) v += m * (Math.abs(((u * f + o) % 1) * 2 - 1) - 0.5) * (0.25 + v); top.push([i * 3, h * (y - amp * v) + (q() - 0.5) * 2]); }
    const g = x.createLinearGradient(0, h * (y - amp), 0, h * (y + 0.1)); g.addColorStop(0, `rgba(40,34,28,${ink})`); g.addColorStop(0.55, `rgba(40,34,28,${ink * 0.35})`); g.addColorStop(1, 'rgba(40,34,28,0)'); x.fillStyle = g; x.beginPath(); x.moveTo(0, h); for (const t of top) x.lineTo(...t); x.lineTo(w, h); x.fill();
    x.strokeStyle = `rgba(29,25,22,${ink * 2.1})`; x.lineCap = 'round'; for (let i = 1; i < top.length; i++) { x.lineWidth = (0.6 + 3.4 * Math.abs(Math.sin(i * 0.07 + seed)) * (top[i][1] > top[i - 1][1] ? 1 : 0.35)) * w / 1500; x.beginPath(); x.moveTo(...top[i - 1]); x.lineTo(...top[i]); x.stroke(); }
  }
}

/* ---------- the view ---------- */
/** Aim the sun without its shadow grid sliding over things: it moves in whole texels. */
const LOOK = new THREE.Vector3();
function steady(sun, focus, dir, far) { const c = sun.shadow.camera, cell = (c.right - c.left) / sun.shadow.mapSize.x, side = new THREE.Vector3(0, 1, 0).cross(dir).normalize(), up = dir.clone().cross(side), f = new THREE.Vector3().addScaledVector(side, Math.round(focus.dot(side) / cell) * cell).addScaledVector(up, Math.round(focus.dot(up) / cell) * cell).addScaledVector(dir, Math.round(focus.dot(dir) * 2) / 2); sun.target.position.copy(f); sun.position.copy(f).addScaledVector(dir, far); }
export function createView(canvas, sky) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(52, 1, 0.25, 420), HAZE = 0.0062; scene.fog = new THREE.FogExp2(PAPER, HAZE);
  const sun = new THREE.DirectionalLight(0xffffff, Math.PI * 0.84), sunDir = new V(-0.62, 0.62, 0.3).normalize(); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0008; sun.shadow.normalBias = 0.03; Object.assign(sun.shadow.camera, { left: -17, right: 17, top: 17, bottom: -17, near: 1, far: 90 }); setSun(sunDir);
  scene.add(sun, sun.target, new THREE.AmbientLight(0xffffff, Math.PI * 0.15)); hatch.hMode.value = MODES.brush; hatch.hPaper.value.set(0xffffff);
  const fig = new Figure(); fig.setTones('smooth'); fig.root.scale.setScalar(S); scene.add(fig.root);
  const toon = o => { const m = hatchBody(new THREE.MeshToonMaterial(o)); m.gradientMap = fig.tones; return m; }, groundMat = toon({ color: SNOW }), propMat = toon({ color: 0xffffff, vertexColors: true }), tuftMat = new THREE.MeshBasicMaterial({ color: INK, side: THREE.DoubleSide }), G = props(), space = createSpace(); let tilted = '', bend = 1, calm = false, lens = makeLens();
  tuftMat.onBeforeCompile = s => { Object.assign(s.uniforms, curl); s.vertexShader = CURL_GLSL + '\n' + s.vertexShader.replace('#include <project_vertex>', PROJECT); };
  // scarf: a chain of points blown by the wind of the fall
  const LINKS = 11, REST = 0.15, chain = Array.from({ length: LINKS }, () => ({ p: new V(), o: new V() })), scarfGeo = new THREE.BufferGeometry(), sp = new Float32Array(LINKS * 2 * 3), sn = new Float32Array(LINKS * 2 * 3); { const idx = [], uv = []; for (let i = 0; i < LINKS; i++) { uv.push(0, i * 0.4, 0.3, i * 0.4); if (i) idx.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2, i * 2 - 1, i * 2 + 1); } scarfGeo.setIndex(idx); scarfGeo.setAttribute('position', new THREE.BufferAttribute(sp, 3)); scarfGeo.setAttribute('normal', new THREE.BufferAttribute(sn, 3)); scarfGeo.setAttribute('hatchUv', new THREE.Float32BufferAttribute(uv, 2)); scarfGeo.setAttribute('pid', new THREE.BufferAttribute(new Float32Array(LINKS * 2).fill(9000), 1)); scarfGeo.setAttribute('jid', new THREE.BufferAttribute(new Float32Array(LINKS * 2).fill(40), 1)); }
  const scarf = new THREE.Mesh(scarfGeo, toon({ color: RED, side: THREE.DoubleSide })); scarf.frustumCulled = false; scarf.castShadow = true; scarf.layers.enable(BODY); scene.add(scarf);
  const collar = new THREE.Mesh(solid([[[ring(8, -0.11, 0.31), ring(8, 0.02, 0.35), ring(8, 0.14, 0.27)], RED]], 41), propMat); collar.castShadow = true; collar.layers.enable(BODY); scene.add(collar);
  const flag = new THREE.Mesh(G.flag, propMat); flag.layers.enable(BODY); flag.castShadow = true; flag.visible = false; flag.rotation.y = Math.PI; scene.add(flag);

  const drawn = new Map(), items = new Map(); let sim = null;
  const mesh = (g, m, o) => { const e = new THREE.Mesh(g, m); e.position.set(o.x, o.y, o.z); e.rotation.y = o.turn || 0; e.scale.setScalar(o.size || 1); e.castShadow = e.receiveShadow = true; e.layers.enable(BODY); return e; };
  const M = new THREE.Matrix4(), Qt = new THREE.Quaternion(), UP = new V(0, 1, 0), P = new V(), K = new V();
  function chunkGroup(c, things) {
    const g = new THREE.Group(), { pos, idx } = sim.mountain.patch(c), geo = new THREE.BufferGeometry(), n = pos.length / 3, normal = new Float32Array(n * 3), uv = new Float32Array(n * 2);
    for (let i = 0; i < n; i++) { const x = pos[i * 3], z = pos[i * 3 + 2]; normal.set(sim.mountain.normal(x, z), i * 3); uv[i * 2] = x * 0.62 + z * 0.12; uv[i * 2 + 1] = z * 0.62 - x * 0.12; }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(normal, 3)); geo.setAttribute('hatchUv', new THREE.BufferAttribute(uv, 2)); geo.setAttribute('pid', new THREE.BufferAttribute(new Float32Array(n).fill(1), 1)); geo.setAttribute('jid', new THREE.BufferAttribute(new Float32Array(n).fill(250), 1)); geo.setIndex(new THREE.BufferAttribute(idx, 1));
    const ground = new THREE.Mesh(geo, groundMat); ground.receiveShadow = true; ground.castShadow = true; ground.layers.enable(BODY); g.add(ground);
    for (const kind of ['rock', 'tree']) G[kind].forEach((shape, v) => { const list = things.filter((t, i) => t.kind === kind && i % G[kind].length === v); if (!list.length) return; const e = new THREE.InstancedMesh(shape, propMat, list.length); list.forEach((t, i) => e.setMatrixAt(i, M.compose(P.set(t.x, t.y, t.z), Qt.setFromAxisAngle(UP, t.turn), K.setScalar(t.size)))); e.castShadow = e.receiveShadow = true; e.layers.enable(BODY); e.computeBoundingSphere(); g.add(e); });
    // dry grass and pebbles: single strokes that give the ground speed
    const q = rng(c * 77 + 3), N = 420, tri = new Float32Array(N * 9); for (let i = 0; i < N; i++) { const x = (q() - 0.5) * 2 * HALF * 0.8, z = (c + q()) * CHUNK, y = sim.mountain.height(x, z), l = 0.05 + q() * q() * 0.22, a = (q() - 0.5) * 1.3, w = 0.006 + q() * 0.011, flat = q() < 0.5; tri.set(flat ? [x - l, y + 0.03, z, x + l, y + 0.04, z + l * 0.3 * a, x, y + 0.03 + w, z + w * 2.5] : [x - w, y - 0.05, z, x + w, y - 0.05, z, x + Math.sin(a) * l, y + l, z + 0.04], i * 9); }
    const tg = new THREE.BufferGeometry(); tg.setAttribute('position', new THREE.BufferAttribute(tri, 3)); g.add(new THREE.Mesh(tg, tuftMat));
    for (const t of things) if (['drum', 'snowman', 'drop'].includes(t.kind) && !sim.taken.has(t.id)) { const e = mesh(G[t.kind], propMat, { ...t, y: t.y + (t.lift || 0), turn: t.kind === 'snowman' ? (t.turn - 3.14) * 0.15 : t.turn }); items.set(t.id, e); g.add(e); }
    g.traverse(o => { o.frustumCulled = false; }); return g; // bent ground is not where its bounds say, see stream() for what is left out
  }
  const drop = c => { const g = drawn.get(c); scene.remove(g.group); g.group.traverse(o => { if (o.isMesh && ![...Object.values(G).flat()].includes(o.geometry)) o.geometry.dispose(); o.isInstancedMesh && o.dispose(); }); for (const id of g.ids) items.delete(id); drawn.delete(c); };
  /** Draw a little further than the physics reaches; at most one new stretch per frame while running. */
  function stream(z, eager) { const c = Math.floor(z / CHUNK); for (let k = c - 1; k <= c + 5; k++) if (!drawn.has(k)) { const things = sim.chunks.get(k)?.things || sim.mountain.things(k), group = chunkGroup(k, things); scene.add(group); drawn.set(k, { group, ids: things.map(t => t.id) }); if (!eager) break; } for (const k of [...drawn.keys()]) if (k < c - 1 || k > c + 6) drop(k); for (const [k, d] of drawn) d.group.visible = (k + 1) * CHUNK > camera.position.z - 3; }

  const stand = poseFrom({ pelvis: [6, 0, 0], chest: [8, 0, 0], armL: [-16, 24, 0], foreL: [24], armR: [-16, 24, 0], foreR: [24], thighL: [8, 7, 0], shinL: [12], thighR: [8, 7, 0], shinR: [12], plant: { footL: 'flat', footR: 'flat' } }), squat = poseFrom({ pelvis: [36, 0, 0], chest: [26, 0, 0], neck: [-20, 0, 0], head: [-24, 0, 0], armL: [-62, 16, 0], foreL: [18], armR: [-62, 16, 0], foreR: [18], thighL: [92, 8, 0], shinL: [104], thighR: [92, 8, 0], shinR: [104], plant: { footL: 'flat', footR: 'flat' } });
  const cam = { p: new V(), t: new V(), fov: 50, shake: 0, side: 1 }; let female = null, body = null;
  function attach(next, isFemale, record) {
    for (const k of [...drawn.keys()]) drop(k); sim = next; if (female !== isFemale) { female = isFemale; fig.build(sim.props); fig.setTones('smooth'); groundMat.gradientMap = propMat.gradientMap = scarf.material.gradientMap = fig.tones; }
    stream(0, true); flag.visible = record > 30; if (flag.visible) { const x = sim.mountain.centre(record) + 5; flag.position.set(x, sim.mountain.height(x, record), record); }
    body = null; cam.ready = false; space.reset(); chain.forEach((c, i) => { c.p.set(0, 1.5, -1 - i * REST); c.o.copy(c.p); });
  }
  function drawDoll(power, ahead) {
    if (sim.state.phase === 'ready') { const P0 = clonePose(stand), k = power * power * (3 - 2 * power); P0.root.lerpVectors(stand.root, squat.root, k); for (const n of NAMES) P0.q[n].copy(stand.q[n]).slerp(squat.q[n], k); const W = fk(P0, sim.props), o = W.pelvis.p.clone(); for (const n in W) W[n].p.sub(o); body = { W, x: 0, y: sim.mountain.height(0, -0.9) + o.y * S, z: -0.9 + o.z * S, vx: 0, vy: 0, vz: 0 }; } else body = sim.skeleton(ahead);
    fig.pose(body.W, body.hands || stand, sim.props); fig.root.position.set(body.x, body.y, body.z); sim.damage.show(fig); return body;
  }
  function drawScarf(dt) {
    const { neck } = body.W, at = P.copy(neck.p).add(K.set(0, 0.12, -0.12).applyQuaternion(neck.q)).multiplyScalar(S).add(fig.root.position); collar.position.copy(neck.p).add(K.set(0, 0.1, 0).applyQuaternion(neck.q)).multiplyScalar(S).add(fig.root.position); collar.quaternion.copy(neck.q); collar.scale.setScalar(S);
    const v = new V(body.vx, body.vy, body.vz), time = performance.now() / 1000, h = Math.min(dt, 0.033), wind = v.clone().multiplyScalar(-1).add(sim.state.phase === 'ready' ? K.set(-4.6 + Math.sin(time * 1.7) * 1.2, 0.5 + Math.sin(time * 2.3) * 0.5, 0.5) : K.set(Math.sin(time * 1.3) * 0.8 - 1.4, 0.4, -1.6)), pull = Math.min(1, h * 5.5);
    chain[0].p.copy(at); for (let i = 1; i < LINKS; i++) { const c = chain[i], s = c.p.clone().sub(c.o); if (c.p.distanceTo(at) > 6) { c.p.copy(at); s.set(0, 0, 0); } c.o.copy(c.p); const air = wind.clone().multiplyScalar(h).add(v.clone().multiplyScalar(h)); c.p.add(s.multiplyScalar(0.9)).lerp(c.p.clone().add(air), pull); c.p.y -= 4.5 * h * h; c.p.x += Math.sin(time * 9 - i * 0.9) * 0.012 * (1 + v.length() * 0.06); c.p.y += Math.cos(time * 11 - i * 1.1) * 0.01 * (1 + v.length() * 0.06); }
    for (let r = 0; r < 5; r++) for (let i = 1; i < LINKS; i++) { const a = chain[i - 1].p, b = chain[i].p, d = b.clone().sub(a), l = d.length() || 1; if (i === 1) b.addScaledVector(d, (REST - l) / l); else { d.multiplyScalar((l - REST) / l / 2); a.add(d); b.sub(d); } if (i === LINKS - 1) chain[0].p.copy(at); }
    for (let i = 0; i < LINKS; i++) { const p = chain[i].p, g = sim.mountain.height(p.x, p.z) + 0.05; if (p.y < g) p.y = g; const d = chain[Math.min(LINKS - 1, i + 1)].p.clone().sub(chain[Math.max(0, i - 1)].p).normalize(), s = d.clone().cross(UP).normalize().multiplyScalar(0.055 + 0.03 * i / LINKS).add(K.set(0, 0.03, 0)), n = s.clone().cross(d).normalize(); if (n.y < 0) n.negate(); sp.set([p.x - s.x, p.y - s.y, p.z - s.z, p.x + s.x, p.y + s.y, p.z + s.z], i * 6); sn.set([n.x, n.y, n.z, n.x, n.y, n.z], i * 6); }
    scarfGeo.attributes.position.needsUpdate = scarfGeo.attributes.normal.needsUpdate = true;
  }
  function moveCamera(dt) {
    const s = sim.state, l = space.update(dt, s, body.vx, { portrait: camera.aspect < 0.9, bend, calm }), b = fig.root.position, m = sim.mountain, fast = clamp(s.speed / 26, 0, 1), up = clamp(s.air / 2, 0, 1), ready = s.phase === 'ready', want = new V(), look = new V();
    if (ready) { const tall = camera.aspect < 0.9; want.set(b.x - 2.1 * l.near, b.y + 0.8, b.z - (tall ? 4.9 : 3.7) * l.near); look.set(b.x + (tall ? 0.75 : 0.95), b.y + (tall ? 0.55 : 0.1), b.z + 3.4); }
    else { const back = (3.5 + 1.5 * fast + 1.3 * up) * l.near; want.set(b.x - 1.15 * l.near - body.vx * 0.1, b.y + (1.75 + 0.8 * fast + 0.6 * up) * (0.5 + 0.5 * l.near), b.z - back); look.set(b.x + body.vx * 0.14, b.y - 0.15 - 0.9 * up, b.z + 2.6 + 2.4 * fast); }
    want.y = Math.max(want.y, m.height(want.x, want.z) + (ready ? 0.7 : 1.1));
    const k = cam.ready ? 1 - Math.exp(-dt * (s.time < 1 ? 3.2 : 7)) : 1; if (cam.ready) { cam.p.x += body.vx * dt * 0.75; cam.p.y += body.vy * dt * 0.75; cam.p.z += body.vz * dt * 0.8; cam.t.x += body.vx * dt * 0.8; cam.t.y += body.vy * dt * 0.8; cam.t.z += body.vz * dt * 0.8; } cam.p.lerp(want, k); cam.t.lerp(look, k); cam.ready = true; cam.p.y = Math.max(cam.p.y, m.height(cam.p.x, cam.p.z) + 0.7);
    cam.fov = lerp(cam.fov, ready ? 44 : 54 + 17 * fast, 1 - Math.exp(-dt * 3)); cam.shake *= Math.exp(-dt * 7); const j = cam.shake, t = performance.now();
    camera.position.copy(cam.p); camera.lookAt(cam.t); if (l.roll) camera.rotateZ(l.roll); camera.position.x += Math.sin(t * 0.071) * j; camera.position.y += Math.sin(t * 0.093) * j; camera.fov = cam.fov * (camera.aspect < 0.8 ? 1.22 : 1); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
    lens = makeLens({ T: Math.tan(camera.fov * Math.PI / 360) * l.wide, a: camera.aspect, c: 1 - l.curve, ex: l.ex, ey: l.ey }); if (!isPlain(lens)) lens.T = Math.min(lens.T, widest(lens)); setCurl({ x: b.x, y: b.y - 0.9, z: b.z, flat: ready ? 2.2 : 9, bend: l.bend, turn: l.turn });
    const way = `rotate(${l.roll.toFixed(3)}rad) scale(${(1 + Math.abs(l.roll) * Math.max(camera.aspect, 1 / camera.aspect)).toFixed(3)})`; if (sky && way !== tilted) sky.style.transform = tilted = way; // the painted range leans along
  }
  const Q0 = [{ ratio: 1.5, detail: 1.5, edge: 1.25, finest: 1.75 }, { ratio: 1.25, detail: 1.25, edge: 1, finest: 1.6 }, { ratio: 1, detail: 1.2, edge: 1, finest: 1.5 }, { ratio: 0.8, detail: 1, edge: 1, finest: 1.4 }, { ratio: 0.62, detail: 1, edge: 1, finest: 1.3 }]; let level = 0, W0 = 0, H0 = 0;
  function resize(w, h) { W0 = w; H0 = h; renderer.setPixelRatio(Math.min(devicePixelRatio, Q0[level].ratio)); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
  function frame(dt, { power = 0, ahead = 0 } = {}) {
    drawDoll(power, ahead); stream(body.z, false); drawScarf(dt); moveCamera(dt);
    const t = performance.now() / 1000; for (const e of items.values()) if (e.geometry === G.drop) { e.rotation.y = t * 2.4; e.scale.setScalar(1 + 0.08 * Math.sin(t * 5 + e.position.z)); }
    steady(sun, LOOK.set(body.x, body.y, body.z + 5), sunDir, 40);
    const far = camera.position.distanceTo(fig.root.position), per = H0 / 2 / lens.T / far * S, k = clamp(per / 60, 0.45, 1.2), r = renderer.getPixelRatio(); hatch.hGap.value = Math.max(4.2, 7 * k) * r; hatch.hWide.value = Math.max(0.7, k) * r;
    draw(renderer, scene, camera, lens, { weight: 1.55 * Math.max(0.62, k), style: 1, reach: far, haze: HAZE, detail: Q0[level].detail, edge: Q0[level].edge, finest: Q0[level].finest, onScale: s => { hatch.hGap.value *= s; hatch.hWide.value *= s; } });
  }
  return {
    attach, frame, resize, camera, fig, shake: v => { cam.shake = Math.min(0.35, cam.shake + v); space.hit(v * 2.4); }, bend: (how, still) => { bend = how; calm = still; }, space, take: id => { const e = items.get(id); if (e) e.visible = false; }, pop: id => { const e = items.get(id); if (e) { e.scale.y = 0.6; setTimeout(() => { e.scale.y = 1; }, 90); } },
    slower: () => { if (level < Q0.length - 1) { level++; resize(W0, H0); return true; } return false; }, get level() { return level; }, get body() { return body; }, renderer,
    /** Where a place in the world is on screen, through the same bend as the picture: [x, y, distance, pixels per metre], or null. */
    project: (x, y, z) => { const v = K.set(x, y, z), far = camera.position.distanceTo(v); curlPoint(v).applyMatrix4(camera.matrixWorldInverse); if (v.z > -0.08 || Math.hypot(v.x, v.y) > -v.z * 6) return null; const [a, b] = toScreen(v.x / -v.z, v.y / -v.z, lens); return [(a + 1) / 2 * W0, (1 - b) / 2 * H0, far, H0 / 2 / lens.T / -v.z]; },
  };
}
