// The stage: one brush-drawn figure, standing for the overview or moving on a mat, with red ink where it hurts.
import * as THREE from 'three';
import * as S from './skeleton.js';
import { Figure } from './figure.js';
import { makeLens } from './lens.js';
import { draw, setSun, BODY } from './ink.js';
import { hatch, hatchFloor, sore, MODES } from './hatch.js';
import { MOVES, STANDING, keyPoses, between, fixed, eye, start } from './moves.js';
import { REGIONS, places, regionAt } from './regions.js';

const V = THREE.Vector3, D = Math.PI / 180, ease = k => k * k * (3 - 2 * k), wrap = a => ((a + 180) % 360 + 360) % 360 - 180;
export const LOOKS = { brush: { h: MODES.brush, style: 1, w: 1.9 }, pen: { h: MODES.hatch, style: 0.5, w: 1.5 }, tone: { h: MODES.tone, style: 0, w: 1.7 } };

export function createView(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }), scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(25, 1, 0.3, 200), fig = new Figure();
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  const sun = new THREE.DirectionalLight(0xfff8ea, Math.PI * 0.84), bounce = new THREE.DirectionalLight(0xf0dcc2, Math.PI * 0.13); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0015; sun.shadow.normalBias = 0.035; Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 40 }); bounce.position.set(4, 2, -8);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 60).rotateX(-Math.PI / 2), hatchFloor(new THREE.ShadowMaterial({ opacity: 0.3 }))); floor.receiveShadow = true; floor.position.y = -0.005; floor.renderOrder = 2;
  { const a = floor.geometry.attributes.position, h = new Float32Array(a.count * 2); for (let i = 0; i < a.count; i++) { h[i * 2] = a.getX(i) * 0.94 + a.getZ(i) * 0.34; h[i * 2 + 1] = a.getZ(i) * 0.94 - a.getX(i) * 0.34; } floor.geometry.setAttribute('hatchUv', new THREE.BufferAttribute(h, 2)); }
  // the mat and the towel carry plane numbers too, so they get the same ink line as the body
  const inked = (g, no) => { const n = g.attributes.position.count; g.setAttribute('pid', new THREE.BufferAttribute(new Float32Array(n).fill(no), 1)); g.setAttribute('jid', new THREE.BufferAttribute(new Float32Array(n).fill(40 + no % 7), 1)); return g; };
  const mat = new THREE.Mesh(inked(new THREE.BoxGeometry(1, 0.1, 1), 64001), new THREE.MeshBasicMaterial({ color: 0x8fb0a3 })); mat.layers.enable(BODY); mat.position.y = -0.062; mat.visible = false;
  const towel = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: 0xe9c46a, side: THREE.DoubleSide })); towel.layers.enable(BODY); towel.frustumCulled = false; towel.visible = false;
  const things = new THREE.Group(); // ball, roll, pillow, wall, post: whatever the exercise needs
  scene.add(things, sun, sun.target, bounce, new THREE.AmbientLight(0xe6cfb4, Math.PI * 0.15), mat, towel, floor, fig.root);

  const v = { who: 'female', look: 'brush', props: { ...S.FIGURES.female }, pose: null, W: null, az: 24, el: 8, mid: new V(0, 3.7, 0), box: [], things, lift: 0, move: null, side: 'L', keys: [], dirty: true, glide: null, region: null, hover: null };
  const place = P => { v.pose = P; v.W = S.fk(P, v.props); fig.pose(v.W, P, v.props); v.dirty = true; paint(); if (v.move && MOVES[v.move].band) strap(); if (v.move && MOVES[v.move].hands) tie(); };
  function paint() {
    const set = (i0, n, l) => { for (let i = 0; i < n; i++) { const s = sore.spots.value[i0 + i], q = l[i]; q ? s.set(q[0].x, q[0].y, q[0].z, q[1]) : s.set(0, -99, 0, 0.001); } };
    set(0, 12, v.region ? places(v.region.id, v.region.side, v.W, v.props) : []); set(12, 4, v.hover ? places(v.hover.id, v.hover.side, v.W, v.props) : []); v.dirty = true;
  }
  function strap() { // a towel from hand to hand round the sole
    const s = v.side, W = v.W, at = (n, x, y, z) => new V(x, y, z).applyQuaternion(W[n].q).add(W[n].p), f = 'foot' + s, pts = [at('handL', 0, -0.42, 0.06), at('handL', 0, -0.5, 0.1), at(f, 0.24, -0.12, 0.5), at(f, 0.2, -0.36, 0.5), at(f, -0.2, -0.36, 0.5), at(f, -0.24, -0.12, 0.5), at('handR', 0, -0.5, 0.1), at('handR', 0, -0.42, 0.06)];
    const path = new THREE.CurvePath(); for (let i = 1; i < pts.length; i++) path.add(new THREE.LineCurve3(pts[i - 1], pts[i])); const line = []; for (let i = 1; i < pts.length; i++) for (let k = i > 1 ? 1 : 0; k <= 6; k++) line.push(pts[i - 1].clone().lerp(pts[i], k / 6));
    const wide = new V(0, 0, 0.13).applyQuaternion(W[f].q), a = [], ix = []; line.forEach((q, i) => { a.push(...q.clone().add(wide).toArray(), ...q.clone().sub(wide).toArray()); if (i) ix.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2, i * 2 - 1, i * 2 + 1); });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(a, 3)); g.setIndex(ix); g.computeVertexNormals(); towel.geometry.dispose(); towel.geometry = inked(g, 64077);
  }
  const COLOR = { ball: 0xd9603b, roll: 0xe9c46a, pillow: 0xf3ead2, wall: 0xd3cab4, post: 0xb98e5e };
  /** Put the things in place once, from the pose they are measured on. k: kind, on: joint, at: spot on it, key: which pose. Sizes in head-heights. */
  function furnish(id, flip) {
    for (const t of [...things.children]) { things.remove(t); t.geometry.dispose(); t.material.dispose(); }
    (MOVES[id].props || []).forEach((d, i) => {
      const swap = n => (flip ? n.replace(/[LR]$/, c => (c === 'L' ? 'R' : 'L')) : n), g = flip ? -1 : 1, W = S.fk(v.keys[d.key ?? start(id)], v.props), j = W[swap(d.on)], at = new V(d.at[0] * g, d.at[1], d.at[2]).applyQuaternion(j.q).add(j.p); let geo, place, turn = 0;
      if (d.k === 'ball') { geo = new THREE.IcosahedronGeometry(d.r, 2); place = new V(at.x, d.y ?? d.r, at.z); }
      else if (d.k === 'roll') { geo = new THREE.CylinderGeometry(d.r, d.r, d.len, 12).rotateX(Math.PI / 2); turn = (d.turn || 0) * g * D; place = new V(at.x, d.y ?? d.r, at.z); }
      else if (d.k === 'pillow') { const q = S.fk(v.keys[d.key ?? start(id)], v.props).head, low = Math.min(...[[0, 0.4, -0.46], [0.34, 0.35, 0], [-0.34, 0.35, 0], [0, 0.1, 0.42]].map(c => new V(...c).applyQuaternion(q.q).add(q.p).y)), h = Math.max(0.08, low + 0.05); geo = new THREE.BoxGeometry(d.w ?? 1.5, h, d.d ?? 1, 1, 1, 1); place = new V(at.x, h / 2, at.z); }
      else if (d.k === 'post') { geo = new THREE.BoxGeometry(0.22, 7.6, 0.3); place = new V(at.x, 3.8, at.z); }
      else { const n = new V(d.n[0] * g, 0, d.n[2]), x = Math.abs(n.x) > 0.5; geo = new THREE.BoxGeometry(x ? 0.12 : d.w, d.h, x ? d.w : 0.12); place = at.addScaledVector(n, 0.07 + (d.gap || 0)).setY(d.h / 2); if (!x) place.x = (d.x || 0) * g; }
      const t = new THREE.Mesh(inked(geo, 64101 + i * 13), new THREE.MeshBasicMaterial({ color: COLOR[d.k] })); t.layers.enable(BODY); t.position.copy(place); t.rotation.y = turn; if (d.k === 'wall') t.userData.n = new V(d.n[0] * g, 0, d.n[2]); things.add(t);
    });
  }
  function tie() { // a band from hand to hand
    const W = v.W, at = (n, y) => new V(0, y, 0).applyQuaternion(W[n].q).add(W[n].p), a = at('handL', -0.3), b = at('handR', -0.3), u = new V(0, 0.09, 0), g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute([a.clone().add(u), a.clone().sub(u), b.clone().add(u), b.clone().sub(u)].flatMap(q => q.toArray()), 3)); g.setIndex([0, 1, 2, 2, 1, 3]); g.computeVertexNormals(); towel.geometry.dispose(); towel.geometry = inked(g, 64077);
  }
  const reachOf = (Ps, only) => Ps.flatMap(P => { const W = S.fk(P, v.props); return S.NAMES.filter(n => !only || only.includes(n)).flatMap(n => [W[n].p, ...({ head: [[0, 0.8, 0]], handL: [[0, -0.7, 0]], handR: [[0, -0.7, 0]], footL: [[0, -0.2, 0.8]], footR: [[0, -0.2, 0.8]] }[n] || []).map(o => new V(...o).applyQuaternion(W[n].q).add(W[n].p))]); });
  const centre = pts => { const b = new THREE.Box3().setFromPoints(pts); return b.getCenter(new V()); };
  function lay(Ps) { const b = new THREE.Box3().setFromPoints(reachOf(Ps)), c = b.getCenter(new V()), s = b.getSize(new V()), long = Math.max(6.4, Math.max(s.x, s.z) + 1.2), wide = Math.max(3, Math.min(s.x, s.z) * 0.72 + 1.1); return { x: c.x, z: c.z, sx: s.x > s.z ? long : wide, sz: s.x > s.z ? wide : long }; }
  const setMat = m => { mat.visible = !!m; if (m) { mat.scale.set(m.sx, 1, m.sz); mat.position.x = m.x; mat.position.z = m.z; } };

  /** Go to a pose, a viewpoint and a frame at once; everything flows over from where it is now. */
  function go(P, { az, el, pts, m }, secs = 1.1) {
    const mid = centre(pts), from = { P: v.pose, az: v.az, el: v.el, mid: v.mid.clone(), box: v.box }; v.target = { mid, box: pts };
    if (!from.P || !secs) { place(P); v.az = az; v.el = el; v.mid = mid; v.box = pts; v.glide = null; setMat(m); return; }
    setMat(m); v.glide = { from, P, az: from.az + wrap(az - from.az), el, mid, box: pts, t: 0, secs, d0: distance(from.box, from.mid, from.az, from.el) };
  }
  // how far off the camera must be to see all of these points, with room for the words above and below
  const room = { top: 0.14, bottom: 0.13, side: 0.05 }, open = { top: 0.0, bottom: 0.1, side: 0.05 };
  function distance(pts, mid, az, el) {
    const q0 = v.move ? room : open;
    const T = Math.tan(camera.fov * D / 2), b = new V(Math.sin(az * D) * Math.cos(el * D), Math.sin(el * D), Math.cos(az * D) * Math.cos(el * D)), r = new V(Math.cos(az * D), 0, -Math.sin(az * D)), u = new V().crossVectors(b, r); let d = 4;
    for (const q of pts) { const o = q.clone().sub(mid), z = o.dot(b), y = o.dot(u), x = Math.abs(o.dot(r)) + 0.45; d = Math.max(d, z + x / (T * camera.aspect * (1 - q0.side)), z + (y > 0 ? (y + 0.4) / (T * (1 - 2 * q0.top)) : (0.4 - y) / (T * (1 - 2 * q0.bottom)))); } return d;
  }
  function render() {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; const T = Math.tan(camera.fov * D / 2), g = v.glide, k = g ? ease(Math.min(1, g.t / g.secs)) : 1;
    const dist = g ? g.d0 + (distance(g.box, g.mid, g.az, g.el) - g.d0) * k : distance(v.box, v.mid, v.az, v.el);
    camera.position.set(Math.sin(v.az * D) * Math.cos(v.el * D), Math.sin(v.el * D), Math.cos(v.az * D) * Math.cos(v.el * D)).multiplyScalar(dist).add(v.mid); camera.lookAt(v.mid); camera.updateMatrixWorld(); for (const t of things.children) if (t.userData.n) t.visible = camera.position.clone().sub(t.position).dot(t.userData.n) < 0; // seen from behind, a wall steps aside
    const c = v.W.pelvis.p, a = (v.az - 52) * D, e = 50 * D, dir = new V(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)); setSun(dir); sun.target.position.set(c.x, 1.5, c.z); sun.position.copy(dir).multiplyScalar(18).add(sun.target.position);
    const look = LOOKS[v.look], r = renderer.getPixelRatio(), s = Math.min(1.2, Math.max(0.3, h / 2 / T / dist / 74)); hatch.hMode.value = look.h; hatch.hGap.value = 6 * r * Math.max(0.7, s); hatch.hWide.value = r * Math.max(0.7, s);
    draw(renderer, scene, camera, makeLens({ T, a: camera.aspect }), { weight: look.w * s, fade: Math.min(1, s * 1.25), style: look.style, reach: dist, onScale: () => {} });
  }
  const api = {
    v, fig,
    setWho(who) { v.who = who; v.props = { ...S.FIGURES[who] }; fig.build(v.props); fig.setTones(3); const move = v.move; v.pose = null; if (move) api.exercise(move, v.side, 0); else api.stand(v.region?.id, 0); },
    setLook(l) { v.look = l; v.dirty = true; },
    region(id, side) { v.region = id ? { id, side } : null; sore.sHow.value = id ? 0.001 : sore.sHow.value; if (v.W) paint(); },
    hover(r) { const a = v.hover; if (a?.id === r?.id && a?.side === r?.side) return; v.hover = r; if (r) paint(); v.dirty = true; },
    stand(id, secs, side) { v.move = null; towel.visible = false; things.visible = false; const P = S.poseFrom(STANDING, v.props), [az, el] = id ? REGIONS[id].from : [v.az0 ?? 24, 8]; go(P, { az: side === 'R' ? -az : az, el, pts: reachOf([P]), m: null }, secs); },
    exercise(id, side, secs) { v.move = id; v.side = side; v.keys = keyPoses(id, v.props, side); v.fix = fixed(id, side); towel.visible = !!(MOVES[id].band || MOVES[id].hands); things.visible = true; furnish(id, MOVES[id].half ? side === 'L' : side === 'R'); const [az, el] = eye(id, side); const near = MOVES[id].near, far = side === 'R' ? near?.map(n => n.replace(/[LR]$/, c => (c === 'L' ? 'R' : 'L'))) : near; go(v.keys[start(id)], { az, el, pts: reachOf(v.keys, far), m: lay(v.keys) }, secs); },
    /** Show the way from key pose a to key pose b, 0..1. */
    step(a, b, k) { if (!v.glide) place(between(v.keys[a], v.keys[b], MOVES[v.move].flow ? k : ease(k), v.props, v.fix)); },
    turn(dx, dy) { if (v.glide) return; v.az = wrap(v.az + dx); v.el = Math.min(70, Math.max(-6, v.el + dy)); v.dirty = true; },
    look(az, el = 8) { go(v.pose, { az, el, pts: v.box, m: null }, 0.8); },
    pick(x, y) { const r = canvas.getBoundingClientRect(), ray = new THREE.Raycaster(); ray.setFromCamera(new THREE.Vector2((x - r.left) / r.width * 2 - 1, 1 - (y - r.top) / r.height * 2), camera); const hit = ray.intersectObjects(fig.meshes(), false)[0]; return hit ? regionAt(hit.point, v.W, v.props) : null; },
    /** Where a region sits on the screen, for its label. */
    where(id, side) { const l = places(id, side, v.W, v.props), c = l.reduce((a, [q]) => a.add(q), new V()).divideScalar(l.length).project(camera); return [(c.x + 1) / 2 * canvas.clientWidth, (1 - c.y) / 2 * canvas.clientHeight]; },
    tick(dt) {
      const g = v.glide, to = v.region ? 1 : 0, near = v.hover ? 1 : 0;
      for (const [u, t] of [[sore.sHow, to], [sore.sNear, near]]) if (u.value !== t) { u.value = Math.abs(t - u.value) < 0.02 ? t : u.value + (t - u.value) * Math.min(1, dt * 7); v.dirty = true; }
      if (g) { g.t += dt; const k = ease(Math.min(1, g.t / g.secs)); v.az = g.from.az + (g.az - g.from.az) * k; v.el = g.from.el + (g.el - g.from.el) * k; v.mid.lerpVectors(g.from.mid, g.mid, k); place(S.blend(g.from.P, g.P, k, v.props)); if (g.t >= g.secs) { v.glide = null; v.box = g.box; v.az = wrap(v.az); } }
      if (v.dirty) { v.dirty = false; render(); }
    },
    size() { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); v.dirty = true; },
    room,
  };
  new ResizeObserver(api.size).observe(canvas); api.size(); return api;
}
