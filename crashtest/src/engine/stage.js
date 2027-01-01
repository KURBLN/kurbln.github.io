// Drawing a world in brush and ink: renderer, light, materials, solids, the doll and its scarf.
import * as THREE from 'three';
import { Figure, loft, planes } from './figure.js';
import { hatchBody, hatch, MODES } from './hatch.js';
import { draw, setSun, BODY } from './ink.js';
import { makeLens, widest, isPlain, toScreen, toPlane } from './lens.js';
import { setCurl, curlPoint, splinter } from './curl.js';
import { blankPose } from './skeleton.js';
import { S } from './ragdoll.js';
const V = THREE.Vector3, clamp = THREE.MathUtils.clamp;
export const INK = 0x1d1916, RED = 0xc8321f, PAPER = 0xe9dfcc, SNOW = 0xf8f3e8;

/** Aim a shadow-casting light at a point without its shadow grid sliding over things: it moves in whole texels. */
export function steady(sun, focus, dir, far) { const c = sun.shadow.camera, cell = (c.right - c.left) / sun.shadow.mapSize.x, side = new V(0, 1, 0).cross(dir).normalize(), up = dir.clone().cross(side), f = new V().addScaledVector(side, Math.round(focus.dot(side) / cell) * cell).addScaledVector(up, Math.round(focus.dot(up) / cell) * cell).addScaledVector(dir, Math.round(focus.dot(dir) * 2) / 2); sun.target.position.copy(f); sun.position.copy(f).addScaledVector(dir, far); }
/** n-sided ring at height y with radius r, for solid(). o: { x, z, wide, turn, wave, rough, rand } */
export const ring = (n, y, r, o = {}) => Array.from({ length: n }, (_, i) => { const a = (n - i) / n * 2 * Math.PI + (o.turn || 0), k = r * (o.rough ? 1 - o.rough + 2 * o.rough * o.rand() : 1); return [Math.sin(a) * k * (o.wide || 1) + (o.x || 0), y + (o.wave ? Math.sin(a * 3) * o.wave : 0), Math.cos(a) * k + (o.z || 0)]; });
/** Rings of a box w x h x d standing on y. */
export const box = (w, h, d, { x = 0, y = 0, z = 0 } = {}) => [y, y + h].map(Y => [[w / 2, d / 2], [w / 2, -d / 2], [-w / 2, -d / 2], [-w / 2, d / 2]].map(([a, b]) => [x + a, Y, z + b]));
/** Rings of a ball. */
export const ball = (r, y = 0, { x = 0, z = 0, n = 9 } = {}) => [-0.96, -0.7, -0.25, 0.25, 0.7, 0.96].map(t => ring(n, y + t * r, r * Math.sqrt(1 - t * t), { x, z }));
/** One geometry from stacks of rings: parts = [[rings, colour], ...]. kind 200-249, one number per sort of thing. fine: longest edge in metres, 0 for no limit. */
export function solid(parts, kind = 200, fine = 2.4) {
  const P = [], N = [], U = [], I = [], C = [], c = new THREE.Color(); let base = 0;
  for (const [rings, color] of parts) { const arr = loft(rings), { normal, id, hatchUv } = planes(arr, rings); c.set(color); for (const v of arr) P.push(v); for (const v of normal) N.push(v); for (const v of hatchUv) U.push(v * 2); let top = 0; for (const v of id) { I.push(base + v); C.push(c.r, c.g, c.b); top = Math.max(top, v); } base += top + 1; }
  const data = { position: [P, 3], normal: [N, 3], hatchUv: [U, 2], color: [C, 3], pid: [I, 1] }; return stamp(new THREE.BufferGeometry(), fine ? splinter(data, fine) : data, kind);
}
function stamp(g, data, kind) { for (const k in data) g.setAttribute(k, new THREE.Float32BufferAttribute(...data[k])); g.setAttribute('jid', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count).fill(kind), 1)); return g; }
/** Ground as a drawn height field: height(x, z) over x0..x1, z0..z1. Ridges get a line where they hide ground behind them. */
export function ground(height, x0, x1, z0, z1, cell = 1.25) {
  const nx = Math.max(1, Math.round((x1 - x0) / cell)), nz = Math.max(1, Math.round((z1 - z0) / cell)), P = [], N = [], U = [], I = [];
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = x0 + (x1 - x0) * i / nx, z = z0 + (z1 - z0) * j / nz, e = 0.5, a = height(x + e, z) - height(x - e, z), b = height(x, z + e) - height(x, z - e), l = Math.hypot(a, 2 * e, b); P.push(x, height(x, z), z); N.push(-a / l, 2 * e / l, -b / l); U.push(x * 0.62 + z * 0.12, z * 0.62 - x * 0.12); }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + 1, d = a + nx + 1, f = d + 1; I.push(...((i + j) % 2 ? [a, d, b, b, d, f] : [a, d, f, a, f, b])); }
  const g = stamp(new THREE.BufferGeometry(), { position: [P, 3], normal: [N, 3], hatchUv: [U, 2], pid: [new Float32Array(P.length / 3).fill(1), 1] }, 250); g.setIndex(I); return g;
}

/**
 * createStage(canvas, { paper, haze, shade: 'brush'|'hatch'|'both'|'tone', sun: [x,y,z], shadow: metres, weight })
 * Put things in with add(geometry, { color, at, turn, size }), move stage.camera yourself, then call render(dt, focus).
 */
export function createStage(canvas, { paper = PAPER, haze = 0.006, shade = 'brush', sun: dir = [-0.62, 0.62, 0.3], shadow = 16, weight = 1.55 } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(48, 1, 0.25, 420), sunDir = new V(...dir).normalize(), sun = new THREE.DirectionalLight(0xffffff, Math.PI * 0.84); if (haze) scene.fog = new THREE.FogExp2(paper, haze);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0008; sun.shadow.normalBias = 0.03; Object.assign(sun.shadow.camera, { left: -shadow, right: shadow, top: shadow, bottom: -shadow, near: 1, far: 90 }); setSun(sunDir);
  scene.add(sun, sun.target, new THREE.AmbientLight(0xffffff, Math.PI * 0.15)); hatch.hMode.value = MODES[shade]; hatch.hPaper.value.set(0xffffff);
  const look = new Figure(); look.setTones(shade === 'tone' || shade === 'both' ? 3 : 'smooth'); const tones = look.tones, mats = new Map(); let dolls = 0;
  const toon = (color, o = {}) => { const k = color + JSON.stringify(o); if (!mats.has(k)) { const m = hatchBody(new THREE.MeshToonMaterial({ color, ...o })); m.gradientMap = tones; mats.set(k, m); } return mats.get(k); };
  function add(geometry, { color = 0xffffff, at = [0, 0, 0], turn = 0, size = 1, parent = scene } = {}) { const m = new THREE.Mesh(geometry, toon(color, geometry.attributes.color ? { vertexColors: true } : {})); m.position.set(...at); m.rotation.y = turn; m.scale.setScalar(size); m.castShadow = m.receiveShadow = true; m.layers.enable(BODY); m.frustumCulled = false; parent.add(m); return m; }
  /** Many copies of one geometry: list of { x, y, z, turn, size }. */
  function many(geometry, list, { color = 0xffffff, parent = scene } = {}) { const m = new THREE.InstancedMesh(geometry, toon(color, geometry.attributes.color ? { vertexColors: true } : {}), list.length), M = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new V(0, 1, 0); list.forEach((t, i) => m.setMatrixAt(i, M.compose(new V(t.x, t.y, t.z), q.setFromAxisAngle(up, t.turn || 0), new V().setScalar(t.size || 1)))); m.castShadow = m.receiveShadow = true; m.layers.enable(BODY); m.computeBoundingSphere(); m.frustumCulled = false; parent.add(m); return m; }

  /** A drawn doll. show(ragdoll.skeleton()) every frame. scarf: colour or null. */
  function doll(props, { color = 0xffffff, scarf = RED, wind = [-1.4, 0.3, -0.6], floor = () => 0 } = {}) {
    const fig = new Figure(dolls++ % 14); fig.build(props); fig.setTones(shade === 'tone' || shade === 'both' ? 3 : 'smooth'); fig.root.scale.setScalar(S); for (const n in fig.parts) fig.parts[n].lit.color.set(color); scene.add(fig.root); const still = blankPose(props), cloth = scarf == null ? null : makeScarf(scarf, wind, floor);
    return { fig, show(body, dt = 0.016) { fig.pose(body.W, body.hands || still, props); fig.root.position.set(body.x, body.y, body.z); cloth?.move(body, fig.root.position, dt); }, remove() { scene.remove(fig.root); cloth?.remove(); } };
  }
  function makeScarf(color, breeze, floor) {
    const N = 11, REST = 0.15, chain = Array.from({ length: N }, () => ({ p: new V(), o: new V() })), sp = new Float32Array(N * 6), sn = new Float32Array(N * 6), idx = [], uv = [], a = new V(), k = new V(), UP = new V(0, 1, 0); for (let i = 0; i < N; i++) { uv.push(0, i * 0.4, 0.3, i * 0.4); if (i) idx.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2, i * 2 - 1, i * 2 + 1); }
    const g = stamp(new THREE.BufferGeometry(), { position: [sp, 3], normal: [sn, 3], hatchUv: [uv, 2], pid: [new Float32Array(N * 2).fill(9000), 1] }, 40); g.setIndex(idx); const P = g.attributes.position.array, Nn = g.attributes.normal.array, mesh = new THREE.Mesh(g, toon(color, { side: THREE.DoubleSide })); mesh.frustumCulled = false; mesh.castShadow = true; mesh.layers.enable(BODY); scene.add(mesh); let first = true;
    const collar = add(solid([[[ring(8, -0.11, 0.31), ring(8, 0.02, 0.35), ring(8, 0.14, 0.27)], color]], 41), { size: S });
    return { remove() { scene.remove(mesh, collar); }, move(body, root, dt) {
      const { neck } = body.W, h = Math.min(dt, 0.033), v = new V(body.vx, body.vy, body.vz), time = performance.now() / 1000; a.copy(neck.p).add(k.set(0, 0.12, -0.12).applyQuaternion(neck.q)).multiplyScalar(S).add(root); collar.position.copy(neck.p).add(k.set(0, 0.1, 0).applyQuaternion(neck.q)).multiplyScalar(S).add(root); collar.quaternion.copy(neck.q);
      if (first) { first = false; chain.forEach((c, i) => { c.p.copy(a).add(k.set(0, -i * REST * 0.7, -i * REST * 0.7)); c.o.copy(c.p); }); }
      const wind = v.clone().multiplyScalar(-1).add(k.set(breeze[0] + Math.sin(time * 1.3) * 0.8, breeze[1], breeze[2])), pull = Math.min(1, h * 5.5); chain[0].p.copy(a);
      for (let i = 1; i < N; i++) { const c = chain[i], s = c.p.clone().sub(c.o); if (c.p.distanceTo(a) > 6) { c.p.copy(a); s.set(0, 0, 0); } c.o.copy(c.p); c.p.add(s.multiplyScalar(0.9)).add(wind.clone().add(v).multiplyScalar(h * pull)); c.p.y -= 4.5 * h * h; c.p.x += Math.sin(time * 9 - i * 0.9) * 0.012 * (1 + v.length() * 0.06); c.p.y += Math.cos(time * 11 - i * 1.1) * 0.01 * (1 + v.length() * 0.06); }
      for (let r = 0; r < 5; r++) for (let i = 1; i < N; i++) { const p = chain[i - 1].p, b = chain[i].p, d = b.clone().sub(p), l = d.length() || 1; if (i === 1) b.addScaledVector(d, (REST - l) / l); else { d.multiplyScalar((l - REST) / l / 2); p.add(d); b.sub(d); } if (i === N - 1) chain[0].p.copy(a); }
      for (let i = 0; i < N; i++) { const p = chain[i].p, f = floor(p.x, p.z) + 0.05; if (p.y < f) p.y = f; const d = chain[Math.min(N - 1, i + 1)].p.clone().sub(chain[Math.max(0, i - 1)].p).normalize(), s = d.clone().cross(UP).normalize().multiplyScalar(0.055 + 0.03 * i / N).add(k.set(0, 0.03, 0)), n = s.clone().cross(d).normalize(); if (n.y < 0) n.negate(); P.set([p.x - s.x, p.y - s.y, p.z - s.z, p.x + s.x, p.y + s.y, p.z + s.z], i * 6); Nn.set([n.x, n.y, n.z, n.x, n.y, n.z], i * 6); }
      g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true;
    } };
  }

  // drawing quality steps: fewer pixels when frames take too long
  // pixel ratio, detail of the numbered planes, detail of the edges, how much finer than the screen a bent picture is drawn
  const Q = [[1.5, 1.5, 1.25, 1.75], [1.25, 1.25, 1, 1.6], [1, 1.2, 1, 1.5], [0.8, 1, 1, 1.4], [0.62, 1, 1, 1.3]]; let level = 0, w = 1, h = 1, slow = 0, count = 0, last = 0;
  function resize(W, H) { w = W; h = H; renderer.setPixelRatio(Math.min(devicePixelRatio, Q[level][0])); renderer.setSize(W, H, false); camera.aspect = W / H; camera.updateProjectionMatrix(); }
  let lens = makeLens();
  /**
   * focus: the point the light follows and line widths are set for. curve 0..1 and bow bend the view (fisheye).
   * wide: half height of the picture in tangents, instead of camera.fov. eye: [x, y] on screen, -1..1, where the bowing is centred.
   * curl: { x, z, flat, bend, turn } lets the ground itself fall away or roll up in the distance, see curl.js.
   */
  function render(focus, { curve = 0, bow = 'round', wide = Math.tan(camera.fov * Math.PI / 360), eye = [0, 0], curl = null } = {}) {
    setCurl(curl || {});
    const now = performance.now(), raw = now - last; last = now; if (raw < 200) { slow += raw; if (++count === 45) { if (slow / count > 23 && level < Q.length - 1) { level++; resize(w, h); } slow = count = 0; } }
    const f = new V(focus.x, focus.y, focus.z); steady(sun, f, sunDir, 40); const L = lens = makeLens({ T: wide, a: camera.aspect, c: 1 - curve, type: { round: 0, wide: 1, tall: 2 }[bow], ex: eye[0], ey: eye[1] }); if (!isPlain(L)) L.T = Math.min(L.T, widest(L)); else if (Math.abs(Math.tan(camera.fov * Math.PI / 360) - wide) > 1e-4) { camera.fov = Math.atan(wide) * 360 / Math.PI; camera.updateProjectionMatrix(); }
    camera.updateMatrixWorld(); const far = camera.position.distanceTo(f), k = clamp(h / 2 / L.T / far * S / 60, 0.45, 1.2), r = renderer.getPixelRatio(); hatch.hGap.value = Math.max(4.2, 7 * k) * r; hatch.hWide.value = Math.max(0.7, k) * r;
    draw(renderer, scene, camera, L, { weight: weight * Math.max(0.62, k), style: shade === 'brush' ? 1 : shade === 'tone' ? 0 : 0.5, reach: far, haze, detail: Q[level][1], edge: Q[level][2], finest: Q[level][3], onScale: s => { hatch.hGap.value *= s; hatch.hWide.value *= s; } });
  }
  const p3 = new V();
  /** Where a place in the world is on screen, through the same lens as the picture: [x, y, distance, pixels per metre], or null. */
  const project = (x, y, z) => { const v = p3.set(x, y, z), far = camera.position.distanceTo(v); curlPoint(v).applyMatrix4(camera.matrixWorldInverse); if (v.z > -0.08 || Math.hypot(v.x, v.y) > -v.z * 6) return null; const [a, b] = toScreen(v.x / -v.z, v.y / -v.z, lens); return [(a + 1) / 2 * w, (1 - b) / 2 * h, far, h / 2 / lens.T / -v.z]; };
  /** The reverse: a place on screen (-1..1, y up) -> the line of sight through it, for aiming through a bent lens. Near things only, it knows nothing of the curl. */
  const sight = (x, y) => { const [a, b] = toPlane(x, y, lens); return { origin: camera.position.clone(), direction: new V(a, b, -1).applyQuaternion(camera.quaternion).normalize() }; };
  return { scene, camera, renderer, add, many, toon, doll, resize, render, project, sight, get level() { return level; } };
}
