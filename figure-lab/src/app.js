import * as THREE from 'three';
import { OrbitControls } from '../lib/OrbitControls.js';
import { LineSegments2 } from '../lib/LineSegments2.js';
import { LineSegmentsGeometry } from '../lib/LineSegmentsGeometry.js';
import { LineMaterial } from '../lib/LineMaterial.js';
import { OBJExporter } from '../lib/OBJExporter.js';
import * as S from './skeleton.js';
import { POSES, GROUPS } from './poses.js';
import { walk, travel, WALKS, KEYS, keyAt } from './walk.js';
import { Figure } from './figure.js';
import { TYPES, makeLens, isPlain, toPlane, widest, viewAngle } from './lens.js';
import { draw, setSun, OVER } from './ink.js';
import { hatch, hatchFloor, MODES } from './hatch.js';
import { Handles, RING_NAMES } from './handles.js';
import { openImage, detect } from './detect.js';
import { t as tr, lang, setLang, translatePage } from './i18n.js';

translatePage(); { const b = document.getElementById('lang'), st = document.getElementById('stage'); b.textContent = lang === 'de' ? 'English' : 'Deutsch'; st.dataset.drop = tr('Drop the photo'); } document.getElementById('lang').onclick = () => setLang(lang === 'de' ? 'en' : 'de');

const $ = id => document.getElementById(id), D = Math.PI / 180, V = THREE.Vector3, clamp = THREE.MathUtils.clamp;
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const KEY = 'bridgman-figure-lab:v1', store = { get() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } }, set(o) { try { localStorage.setItem(KEY, JSON.stringify(o)); return true; } catch { return false; } } };
const canSave = window.claude?.use ? window.claude.use('downloads').catch(() => null) : Promise.resolve(null);

let msgT; const say = (t, bad) => { const m = $('msg'); m.textContent = tr(t); m.className = bad ? 'bad' : ''; m.hidden = false; clearTimeout(msgT); msgT = setTimeout(() => { m.hidden = true; }, bad ? 7000 : 3200); };

/* ---------- scene ---------- */
const stage = $('stage'), PAPERS = { Toned: '#c8bfb0', White: '#ffffff', Charcoal: '#3a3733' };
let renderer;
try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); } catch {
  $('busy').hidden = false; $('busy').textContent = tr('This tool draws in 3D and needs WebGL, which is off in this browser. Turn on hardware acceleration or try another browser.'); throw new Error('WebGL unavailable');
}
renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
const canvas = renderer.domElement; canvas.tabIndex = 0; canvas.setAttribute('aria-label', tr('Block figure. Arrow keys turn the view.')); $('photo').after(canvas);
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(27, 1, 0.12, 300);
const sun = new THREE.DirectionalLight(0xfff8ea, Math.PI * 0.84), amb = new THREE.AmbientLight(0xe6cfb4, Math.PI * 0.15), bounce = new THREE.DirectionalLight(0xf0dcc2, Math.PI * 0.13);
sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); sun.shadow.bias = -0.0015; sun.shadow.normalBias = 0.035;
Object.assign(sun.shadow.camera, { left: -5.5, right: 5.5, top: 5.5, bottom: -5.5, near: 1, far: 40 });
const floor = new THREE.Mesh(new THREE.PlaneGeometry(80, 80).rotateX(-Math.PI / 2), hatchFloor(new THREE.ShadowMaterial({ opacity: 0.3 }))); floor.receiveShadow = true; { const p = floor.geometry.attributes.position, h = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { h[i * 2] = p.getX(i) * 0.94 + p.getZ(i) * 0.34; h[i * 2 + 1] = p.getZ(i) * 0.94 - p.getX(i) * 0.34; } floor.geometry.setAttribute('hatchUv', new THREE.BufferAttribute(h, 2)); } floor.position.y = -0.005;
const ruled = (pts, color, w, o) => { const l = new LineSegments2(new LineSegmentsGeometry(), new LineMaterial({ color, linewidth: w, transparent: true, opacity: o })); l.geometry.setPositions(pts); l.frustumCulled = false; l.raycast = () => {}; return l; };
const grid = new THREE.Group(); { const fine = [], main = []; for (let i = -8; i <= 8; i++) (i % 4 ? fine : main).push(i, 0, -8, i, 0, 8, -8, 0, i, 8, 0, i); grid.add(ruled(fine, 0x6b6358, 0.9, 0.5), ruled(main, 0x4d463d, 1.5, 0.7)); }
const fig = new Figure(), overlay = (color, w) => { const l = new LineSegments2(new LineSegmentsGeometry(), new LineMaterial({ color, linewidth: w, depthTest: false, transparent: true })); l.frustumCulled = false; l.renderOrder = 9; l.layers.set(OVER); scene.add(l); return l; };
const gesture = overlay(0x1f57c4, 4), axes = overlay(0xd23a26, 3), plumb = overlay(0xd23a26, 2);
// a room ruled in one-head squares, to see the perspective at work
const room = new THREE.Group(), walls = [], SIDE = 8, TALL = 12; for (const [axis, sign] of [['x', -1], ['x', 1], ['z', -1], ['z', 1]]) { const fine = [], main = [], P = (a, y) => (axis === 'x' ? [sign * SIDE, y, a] : [a, y, sign * SIDE]); for (let a = -SIDE; a <= SIDE; a++) (a % 4 ? fine : main).push(...P(a, 0), ...P(a, TALL)); for (let y = 0; y <= TALL; y++) (y % 4 ? fine : main).push(...P(-SIDE, y), ...P(SIDE, y)); const g = new THREE.Group(); g.add(ruled(fine, 0x6b6358, 0.8, 0.38), ruled(main, 0x4d463d, 1.4, 0.6)); walls.push([g, axis, sign, SIDE]); room.add(g); } scene.add(room);
const rings = new Handles(); scene.add(rings.group);
scene.add(sun, sun.target, bounce, bounce.target, amb, floor, grid, fig.root);
const orbit = new OrbitControls(camera, canvas); orbit.enableDamping = false; orbit.minDistance = 1.4; orbit.maxDistance = 120; orbit.listenToKeyEvents(canvas);
const setLine = (l, pts) => { l.geometry.dispose(); l.geometry = new LineSegmentsGeometry(); if (pts.length) l.geometry.setPositions(pts.flatMap(p => p.toArray())); l.userData.has = pts.length > 0; };

/* ---------- state ---------- */
const saved = store.get();
let props = S.cleanProps(saved.props), pose = S.unpackPose(saved.pose) || S.poseFrom(POSES.Contrapposto, props), chosen = 'chest';
let library = (Array.isArray(saved.library) ? saved.library : []).filter(x => S.unpackPose(x?.pose)).map(x => ({ name: String(x.name || 'Pose').slice(0, 40), pose: x.pose, props: S.cleanProps(x.props), cam: cleanCam(x.cam), thumb: /^data:image\/jpeg;base64,[\w+/=]+$/.test(x.thumb) ? x.thumb : '' }));
const view = { laz: -48, lel: 46, lens: 50, tones: 3, paper: 'Toned', axes: false, ghost: false, plumb: false, grid: false, notes: true, cast: true, handles: true, line: 1.5, shade: 'tone', gap: 6, curve: 0, bow: 'round', ex: 0, ey: 0, keep: true, room: false, stage: 5, walk: 'Normal', pace: 100, flow: true };
for (const k in view) if (typeof saved.view?.[k] === typeof view[k]) view[k] = saved.view[k];
view.lens = clamp(view.lens, 10, 135); view.curve = clamp(view.curve, 0, 100); view.ex = clamp(view.ex, -0.8, 0.8); view.ey = clamp(view.ey, -0.8, 0.8); if (!Object.hasOwn(TYPES, view.bow)) view.bow = 'round'; view.line = clamp(view.line, 0.5, 4); view.gap = clamp(view.gap, 3, 14); if (!Object.hasOwn(MODES, view.shade)) view.shade = 'tone'; view.stage = clamp(Math.round(view.stage), 1, 5); if (![2, 3, 5].includes(view.tones)) view.tones = 3; if (!Object.hasOwn(PAPERS, view.paper)) view.paper = 'Toned'; if (!Object.hasOwn(WALKS, view.walk)) view.walk = 'Normal'; view.pace = clamp(view.pace, 10, 200);
const pace = { on: false, play: false, t: 0, way: 0, last: 0 }; // the walk cycle: on while the figure is taken from it
let past = [], future = [], shot = null, inPhoto = false, W, dirty = true, saveT;

function cleanCam(c) { return c && [c.p, c.t].every(a => Array.isArray(a) && a.length === 3 && a.every(Number.isFinite)) && Number.isFinite(c.fov) ? c : null; }
const snap = () => JSON.stringify({ pose: S.packPose(pose), props });
const persist = () => { clearTimeout(saveT); saveT = setTimeout(() => store.set({ pose: S.packPose(pose), props, view, library, cam: camState() }), 400); };
const camState = () => ({ p: camera.position.toArray(), t: orbit.target.toArray(), fov: camera.fov });
function remember() { settle(); halt(); past.push(snap()); if (past.length > 100) past.shift(); future = []; history(); }
function history() { $('undo').disabled = !past.length; $('redo').disabled = !future.length; }
function goBack(from, to) { if (!from.length) return; settle(); halt(); to.push(snap()); const s = JSON.parse(from.pop()); pose = S.unpackPose(s.pose); const same = JSON.stringify(s.props) === JSON.stringify(props); props = S.cleanProps(s.props); if (!same) fig.build(props); update(); history(); }

/* ---------- figure update ---------- */
function update() { W = S.fk(pose, props); fig.pose(W, pose, props); showRings(); helpers(); readings(); sliders(); dirty = true; persist(); }

function helpers() {
  const at = (n, x, y, z) => new V(x, y, z).applyQuaternion(W[n].q).add(W[n].p), b = S.balance(pose, props);
  const s = (b.left ?? 0.5) >= 0.5 ? 'L' : 'R';
  const curve = new THREE.CatmullRomCurve3([at('head', 0, 0.78 * props.head, 0), W.head.p, W.neck.p, at('chest', 0, 0.9 * props.torso, 0), at('pelvis', 0, 0.35, 0), at('pelvis', 0, 0, 0).lerp(W['thigh' + s].p, 0.6), W['shin' + s].p, W['foot' + s].p, at('foot' + s, 0, -0.2, 0.6)], false, 'centripetal').getPoints(60);
  setLine(gesture, curve.slice(1).flatMap((p, i) => [curve[i], p]));
  const ends = view.stage === 1 ? ['L', 'R'].flatMap(k => [W['arm' + k].p, W['fore' + k].p, W['fore' + k].p, W['hand' + k].p, ...(k === s ? [] : [W['thigh' + k].p, W['shin' + k].p, W['shin' + k].p, W['foot' + k].p])]) : [];
  setLine(axes, [W.armL.p, W.armR.p, W.thighL.p, W.thighR.p, ...ends]);
  const c = b.com, f = c.clone().setY(0.01), x = 0.14, ring = b.base.map(([X, Z]) => new V(X, 0.01, Z));
  setLine(plumb, [c, f, new V(f.x - x, 0.01, f.z), new V(f.x + x, 0.01, f.z), new V(f.x, 0.01, f.z - x), new V(f.x, 0.01, f.z + x), ...ring.flatMap((p, i) => [p, ring[(i + 1) % ring.length]])]);
  // follow the figure so the shadow never clips
  if (pace.on) sun.target.position.set(0, 3, 0); else sun.target.position.set(W.pelvis.p.x, 3, W.pelvis.p.z); light(); looks();
}
function looks() {
  const st = view.stage; fig.ghost = view.ghost; fig.show(st);
  showRings(); gesture.visible = view.axes || st === 1; axes.visible = view.axes || st === 1; plumb.visible = view.plumb; grid.visible = view.grid || view.room; room.visible = view.room; floor.visible = st === 5; for (const m of fig.meshes()) m.receiveShadow = view.cast;
  floor.material.opacity = view.paper === 'Charcoal' ? 0.5 : 0.3; dirty = true;
}
function light() { const a = view.laz * D, e = view.lel * D; setSun(new V(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e))); sun.position.set(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)).multiplyScalar(18).add(sun.target.position); bounce.target.position.copy(sun.target.position); bounce.position.set(-Math.sin(a + 0.5), 0.15, -Math.cos(a + 0.5)).multiplyScalar(10).add(sun.target.position); dirty = true; }

function readings() {
  const box = $('read'); if (!view.notes || drill) { box.replaceChildren(); return; } if (pace.on) { const k = keyAt(pace.t); if (box.dataset.key !== k) { box.replaceChildren(el('p', {}, el('b', { textContent: tr('Walk cycle') }), tr(k)), el('p', { id: 'short' })); box.dataset.key = k; } return; } delete box.dataset.key;
  const b = S.balance(pose, props), w = S.wedge(W, props), line = (h, t) => el('p', {}, el('b', { textContent: tr(h) }), tr(t));
  const dec = x => x.toFixed(1).replace('.', lang === 'de' ? ',' : '.'), heads = x => tr(x.toFixed(1) === '1.0' ? 'Weight falls {n} head outside the base.' : 'Weight falls {n} heads outside the base.', { n: dec(x) });
  const weight = b.left == null ? 'Weight is off the feet.' : b.left > 0.62 ? tr('Weight on the left foot, {n}%.', { n: Math.round(b.left * 100) }) : b.left < 0.38 ? tr('Weight on the right foot, {n}%.', { n: Math.round(100 - b.left * 100) }) : 'Weight shared between the feet.';
  const [pin, str] = ['front', 'back', 'left', 'right'].map(k => [k, w[k].ratio]).sort((a, c) => a[1] - c[1]).filter((_, i) => i % 3 === 0);
  const waist = pin[1] > 0.9 && str[1] < 1.12 ? ['Waist at rest', 'No strong pinch or stretch.'] : [tr('Pinched at the {side}', { side: tr(pin[0]) }), str[1] > 1.12 ? tr('Stretched {n}% at the {side}.', { n: Math.round(str[1] * 100 - 100), side: tr(str[0]) }) : 'Fold the flesh there; keep the masses hard.'];
  box.replaceChildren(...(b.state === 'air' ? [line('In the air', 'Nothing touches the floor.')] : b.state === 'falling' ? [line('Off balance', heads(b.out))] : [line('Balanced', weight)]), line(...waist), el('p', { id: 'short' }));
  shortening();
}
function shortening() { // which limbs point at the viewer
  const p = $('short'); if (!p) return; const list = [], from = eye().position;
  for (const [a, b] of [['armL', 'foreL'], ['armR', 'foreR'], ['foreL', 'handL'], ['foreR', 'handR'], ['thighL', 'shinL'], ['thighR', 'shinR'], ['shinL', 'footL'], ['shinR', 'footR']]) {
    const d = W[b].p.clone().sub(W[a].p).normalize(), v = W[a].p.clone().lerp(W[b].p, 0.5).sub(from).normalize(), seen = Math.sqrt(1 - Math.min(1, d.dot(v) ** 2));
    if (seen < 0.6) list.push([(lang === 'de' ? tr(S.JOINTS[a].label) : S.JOINTS[a].label.toLowerCase()), seen]);
  }
  list.sort((a, b) => a[1] - b[1]); p.replaceChildren(...(list.length ? [el('b', { textContent: tr('Foreshortened') }), list.slice(0, 3).map(([n, s]) => `${n} ${Math.round(s * 100)}%`).join(', ')] : []));
}

/* ---------- camera ---------- */
const fovFor = mm => 2 * Math.atan(12 / mm) / D;
/** The lens as set, or a plain one over a photo. */
const lensNow = () => (inPhoto ? makeLens({ T: Math.tan(camera.fov * D / 2), a: camera.aspect }) : makeLens({ T: Math.tan(camera.fov * D / 2), a: camera.aspect, c: 1 - view.curve / 100, type: TYPES[view.bow], ex: view.ex, ey: view.ey }));
/** Widest field the lens can show from edge to edge, as degrees. */
const maxFov = () => 2 * Math.atan(Math.min(1.6, widest(makeLens({ a: camera.aspect, c: 1 - view.curve / 100, type: TYPES[view.bow], ex: view.ex, ey: view.ey })))) / D;
const lensFov = () => Math.min(fovFor(view.lens), maxFov());
/** The camera that draws. With the eye point off centre it steps sideways, so the figure holds its place on the page. */
const eyeCam = new THREE.PerspectiveCamera();
function eye() {
  camera.updateMatrixWorld(); eyeCam.copy(camera, false); const L = lensNow(); rings.lens = L;
  if (!isPlain(L) && (L.ex || L.ey)) { const [x, y] = toPlane(0, 0, L), d = camera.position.distanceTo(orbit.target); eyeCam.translateX(-x * d); eyeCam.translateY(-y * d); }
  eyeCam.updateMatrixWorld(); return eyeCam;
}
function leavePhoto() { if (inPhoto) { inPhoto = false; photoLook(); } }
function frame(az, elv) { // fit the whole figure from this angle
  leavePhoto(); camera.fov = lensFov();
  const box = new THREE.Box3(); for (const n of S.NAMES) box.expandByPoint(W[n].p); box.expandByScalar(0.45); box.max.y += 0.45;
  const c = box.getCenter(new V()), r = box.getSize(new V()), dir = new V(Math.sin(az * D) * Math.cos(elv * D), Math.sin(elv * D), Math.cos(az * D) * Math.cos(elv * D));
  const t = Math.tan(camera.fov * D / 2), wide = Math.abs(Math.cos(az * D)) * r.x + Math.abs(Math.sin(az * D)) * r.z, tall = r.y * Math.cos(elv * D) + Math.hypot(r.x, r.z) * Math.abs(Math.sin(elv * D));
  const d = Math.max(tall / 2 / t * 1.24, wide / 2 / (t * camera.aspect) * 1.12) + Math.hypot(r.x, r.z) * 0.3;
  c.y -= tall * 0.03; orbit.target.copy(c); camera.position.copy(c).addScaledVector(dir, d); camera.updateProjectionMatrix(); orbit.update(); dirty = true;
}
function useCam(c) { if (!c) return frame(28, 6); leavePhoto(); camera.fov = Math.min(clamp(c.fov, 5, 116), maxFov()); camera.position.fromArray(c.p); orbit.target.fromArray(c.t); camera.updateProjectionMatrix(); orbit.update(); dirty = true; }
function photoCam() {
  if (!shot) return; const w = stage.clientWidth, h = stage.clientHeight, k = Math.min(w / shot.w, h / shot.h), x = (w - shot.w * k) / 2, y = (h - shot.h * k) / 2;
  const f = S.fitCamera(W, shot.image, p => [x + p.x * shot.w * k, y + p.y * shot.h * k]); if (!f) return;
  camera.fov = fovFor(85); const d = h / 2 / Math.tan(camera.fov * D / 2) / f.scale;
  orbit.target.set(f.centre.x + (w / 2 - f.at[0]) / f.scale, f.centre.y - (h / 2 - f.at[1]) / f.scale, f.centre.z);
  camera.position.copy(orbit.target).add(new V(0, 0, d)); camera.updateProjectionMatrix(); orbit.update(); inPhoto = true; photoLook(); dirty = true;
}
function photoLook() { $('photo').hidden = !(shot && inPhoto); stage.classList.toggle('over', !!(shot && inPhoto)); $('photo').style.opacity = $('fade').value / 100; canvas.style.opacity = shot && inPhoto ? $('solid').value / 100 : 1; $('photoTools').hidden = !shot; $('photoView').disabled = inPhoto; if (booted) eyeUi(); }

/* ---------- drawing loop ---------- */
/** Lines and hatching are set for a figure at reading size and shrink with it, as they would in a smaller drawing. */
let plainPaper = false; // exports use pure white so lines can be lifted off cleanly
function render() {
  const h = stage.clientHeight, perHead = h / 2 / Math.tan(camera.fov * D / 2) / Math.max(0.1, camera.position.distanceTo(W ? W.pelvis.p : orbit.target)), k = clamp(perHead / 74, 0.16, 1.15), r = renderer.getPixelRatio();
  const cam = eye(), brush = view.shade === 'brush'; hatch.hMode.value = MODES[view.shade]; if (!plainPaper) hatch.hPaper.value.set(brush && view.paper !== 'Charcoal' ? PAPERS[view.paper] : 0xfffaf0); if (!plainPaper) fig.flat.color.set(brush && view.paper !== 'Charcoal' ? PAPERS[view.paper] : 0xfffdf8);
  for (const [l, a, s, d] of walls) l.visible = cam.position[a] * s < d; hatch.hGap.value = Math.max(2.6, view.gap * Math.pow(k, 0.75)) * r; hatch.hWide.value = Math.max(0.55, view.line / 1.5 * Math.pow(k, 0.6)) * r;
  rings.update(cam, h); draw(renderer, scene, cam, rings.lens, { weight: view.line * k * (brush ? 0.95 : 1), fade: clamp(k * 1.25, 0.3, 1), style: brush ? 1 : view.shade === 'tone' ? 0 : 0.5, reach: camera.position.distanceTo(W ? W.pelvis.p : orbit.target), onScale: f => { hatch.hGap.value *= f; hatch.hWide.value *= f; } });
}
let lastShort = 0, booted = false;
function paint(t = 0) { stride(t); morph(t); if (dirty) { dirty = false; render(); if (t - lastShort > 120) { lastShort = t; if (W) shortening(); } } }
renderer.setAnimationLoop(paint);
orbit.addEventListener('change', () => { dirty = true; if (booted) farUi(); }); orbit.addEventListener('start', () => { settle(); leavePhoto(); }); orbit.addEventListener('end', () => { shortening(); persist(); });
canvas.addEventListener('keydown', e => { if (e.key.startsWith('Arrow')) { e.preventDefault(); settle(); const o = camera.position.clone().sub(orbit.target), s = new THREE.Spherical().setFromVector3(o); leavePhoto(); if (e.key === 'ArrowLeft') s.theta -= 0.12; if (e.key === 'ArrowRight') s.theta += 0.12; if (e.key === 'ArrowUp') s.phi -= 0.08; if (e.key === 'ArrowDown') s.phi += 0.08; s.makeSafe(); camera.position.copy(orbit.target).add(o.setFromSpherical(s)); orbit.update(); shortening(); e.stopImmediatePropagation(); } }, true);
new ResizeObserver(() => { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; if (!inPhoto) camera.fov = Math.min(camera.fov, maxFov()); camera.updateProjectionMatrix(); if (inPhoto) photoCam(); paint(dirty = true); }).observe(stage);

/* ---------- gliding from pose to pose ---------- */
// The new pose counts at once, for saving and undo. Only the picture takes its time, and any touch brings it to the end.
let glideOn = null;
/** Run a change of pose and let the figure and the camera flow into it. */
function glide(change, secs = 0.9) {
  const from = glideOn?.shown || S.clonePose(pose), eyeAt = camera.position.clone(), to = orbit.target.clone(); glideOn = null; change(); if (!view.flow || drill || inPhoto || !booted) return;
  glideOn = { from, shown: from, eyeAt, to, endEye: camera.position.clone(), endTo: orbit.target.clone(), t: 0, last: null, secs }; camera.position.copy(eyeAt); orbit.target.copy(to); dirty = true;
}
function show(P) { const real = pose; pose = P; W = S.fk(P, props); fig.pose(W, P, props); showRings(); helpers(); pose = real; }
function morph(t) {
  const g = glideOn; if (!g) return; const dt = g.last == null ? 0 : Math.min(0.12, (t - g.last) / 1000); g.last = t; g.t += dt / g.secs; if (g.t >= 1) return settle();
  const k = g.t < 0.5 ? 4 * g.t ** 3 : 1 - (2 - 2 * g.t) ** 3 / 2; g.shown = S.blend(g.from, pose, k, props); show(g.shown);
  orbit.target.lerpVectors(g.to, g.endTo, k); const a = new THREE.Spherical().setFromVector3(g.eyeAt.clone().sub(g.to)), b = new THREE.Spherical().setFromVector3(g.endEye.clone().sub(g.endTo)); let turn = b.theta - a.theta; if (turn > Math.PI) turn -= 2 * Math.PI; if (turn < -Math.PI) turn += 2 * Math.PI;
  camera.position.setFromSpherical(new THREE.Spherical(a.radius + (b.radius - a.radius) * k, a.phi + (b.phi - a.phi) * k, a.theta + turn * k)).add(orbit.target); camera.lookAt(orbit.target); dirty = true;
}
function settle() { const g = glideOn; if (!g) return; glideOn = null; camera.position.copy(g.endEye); orbit.target.copy(g.endTo); orbit.update(); if (pace.on) showStep(); else update(); shortening(); }

/* ---------- posing by hand ---------- */
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), plane = new THREE.Plane(); let grab = null;
const aimRay = e => { const r = canvas.getBoundingClientRect(); const c = eye(), L = rings.lens, [X, Y] = toPlane((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2, L); ndc.set(X / (L.T * L.a), Y / L.T); ray.setFromCamera(ndc, c); };
canvas.addEventListener('pointerdown', e => {
  settle(); if (e.button || grab || drill) return; const r = ringAt(e); if (r) { halt(); e.stopImmediatePropagation(); startRing(e, r); return; } aimRay(e); const hit = ray.intersectObjects(fig.meshes().filter(m => m.visible), false)[0];
  if (!hit) { pickBlock(false); return; } halt(); e.stopImmediatePropagation(); const n = hit.object.userData.joint; choose(n); try { canvas.setPointerCapture(e.pointerId); } catch { /* pointer already gone */ }
  grab = { id: e.pointerId, n, at: hit.point.clone(), from: S.clonePose(pose), W, moved: false, x: e.clientX, y: e.clientY };
  plane.setFromNormalAndCoplanarPoint(camera.getWorldDirection(new V()), hit.point);
}, true);
canvas.addEventListener('pointermove', e => {
  if (!grab || e.pointerId !== grab.id) return; if (grab.ring) return turnRing(e); if (!grab.moved) { if (Math.hypot(e.clientX - grab.x, e.clientY - grab.y) < 4) return; grab.moved = true; remember(); }
  aimRay(e); const to = ray.ray.intersectPlane(plane, new V()); if (!to) return;
  const { n, at } = grab, P = S.clonePose(grab.from), move = to.clone().sub(at), sd = n.at(-1), end = /^(fore|hand)[LR]$/.test(n) ? 'hand' + sd : /^(shin|foot)[LR]$/.test(n) ? 'foot' + sd : null;
  if (end) S.reach(P, props, end, grab.W[end].p.clone().add(move));
  else if (n === 'pelvis') { P.root.add(move); if ($('plant').checked) for (const f of ['footL', 'footR']) S.reach(P, props, f, grab.W[f].p); }
  else S.aim(P, props, n, at, to);
  pose = P; update();
}, true);
for (const t of ['pointerup', 'pointercancel']) canvas.addEventListener(t, e => { if (grab && e.pointerId === grab.id) { e.stopImmediatePropagation(); if (grab.ring) endRing(); grab = null; } }, true);
canvas.addEventListener('pointermove', e => { if (grab || e.buttons || e.pointerType !== 'mouse' || drill) return; const r = ringAt(e); if ((r?.a ?? null) !== rings.hot) { rings.hot = r?.a ?? null; dirty = true; } ringTip(r && tr(RING_NAMES[S.JOINTS[chosen].kind][r.a]), e); if (r) { canvas.style.cursor = 'grab'; return; } aimRay(e); canvas.style.cursor = ray.intersectObjects(fig.meshes().filter(m => m.visible), false).length ? 'grab' : 'default'; });

/* rings: turn the chosen block about its own three axes */
const ringAt = e => { const b = canvas.getBoundingClientRect(); return rings.pick(eye(), e.clientX - b.left, e.clientY - b.top, b.width, b.height, e.pointerType === 'mouse' ? 10 : 20); };
function ringTip(text, e) { const t = $('tip'); t.hidden = !text; if (text) { const b = stage.getBoundingClientRect(); t.textContent = text; t.style.left = clamp(e.clientX - b.left + 16, 4, b.width - 130) + 'px'; t.style.top = clamp(e.clientY - b.top - 38, 4, b.height - 40) + 'px'; } }
function planeAngle(e, a) { // pointer angle round a ring that faces the viewer
  aimRay(e); const p = ray.ray.intersectPlane(new THREE.Plane().setFromNormalAndCoplanarPoint(rings.axis(a), rings.at), new V()); if (!p) return null;
  const d = p.sub(rings.at), c = rings.point(a, 0).sub(rings.at), s = rings.point(a, Math.PI / 2).sub(rings.at); return Math.atan2(d.dot(s), d.dot(c));
}
function startRing(e, r) {
  try { canvas.setPointerCapture(e.pointerId); } catch { /* pointer already gone */ }
  const face = Math.abs(rings.axis(r.a).dot(eye().position.clone().sub(rings.at).normalize())) > 0.45;
  grab = { id: e.pointerId, ring: r, n: chosen, from: S.clonePose(pose), W, x: e.clientX, y: e.clientY, moved: false, last: face ? planeAngle(e, r.a) : null, by: 0 }; rings.hot = r.a;
}
function turnRing(e) {
  const g = grab, { a, t, dir } = g.ring; if (!g.moved) { if (Math.hypot(e.clientX - g.x, e.clientY - g.y) < 3) return; g.moved = true; remember(); }
  if (g.last != null) { const now = planeAngle(e, a); if (now == null) return; let d = now - g.last; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; g.by += d; g.last = now; }
  else g.by = ((e.clientX - g.x) * dir[0] + (e.clientY - g.y) * dir[1]) / rings.radius;
  const { kind } = S.JOINTS[g.n], names = RING_NAMES[kind]; let by = e.shiftKey ? Math.round(g.by / (15 * D)) * 15 * D : g.by; const P = S.clonePose(g.from);
  if (kind === 'elbow' || kind === 'knee') { const k = kind === 'elbow' ? -1 : 1, was = S.fromQuat(g.n, P.q[g.n])[0], v = clamp(was + k * by / D, 0, 150); by = (v - was) * k * D; P.q[g.n] = S.toQuat(g.n, [v]); }
  else P.q[g.n].multiply(new THREE.Quaternion().setFromAxisAngle(new V(+(a === 'x'), +(a === 'y'), +(a === 'z')), by)).normalize();
  if (g.n === 'pelvis' && $('plant').checked) for (const f of ['footL', 'footR']) { const q = g.W[f].q; S.reach(P, props, f, g.W[f].p); const X = S.fk(P, props), par = S.JOINTS[f].parent; P.q[f] = X[par].q.clone().invert().multiply(q).normalize(); }
  rings.swept = { a, from: t, by }; pose = P; update(); ringTip(`${tr(names[a])} ${by < 0 ? '−' : '+'}${Math.abs(Math.round(by / D))}°`, e);
}
function endRing() { rings.swept = null; rings.hot = null; $('tip').hidden = true; showRings(); dirty = true; }
canvas.addEventListener('pointerleave', () => { if (!grab) { $('tip').hidden = true; if (rings.hot) { rings.hot = null; dirty = true; } } });

let picked = false;
function pickBlock(on) { picked = on && !drill; fig.select(picked ? chosen : null, 0x2f5fc0); showRings(); dirty = true; }
function showRings() { rings.on = picked && view.handles && view.stage > 1; if (W) rings.place(W[chosen].p, W[chosen].q, S.JOINTS[chosen].kind); }
function choose(n) { chosen = n; $('joint').value = n; pickBlock(true); sliders(true); }
let shown = null;
function sliders(force) {
  const spec = S.SLIDERS[S.JOINTS[chosen].kind], v = S.fromQuat(chosen, pose.q[chosen]);
  if (force || shown !== chosen) {
    shown = chosen; $('joints').replaceChildren(...spec.map(([label, lo, hi], i) => {
      const o = el('output'), r = el('input', { type: 'range', min: lo, max: hi, step: 1, id: 'j' + i });
      r.addEventListener('pointerdown', remember); r.addEventListener('keydown', e => /Arrow|Page|Home|End/.test(e.key) && !e.repeat && remember());
      r.addEventListener('input', () => { pose.q[chosen] = S.toQuat(chosen, spec.map((_, k) => +$('j' + k).value)); editing = true; update(); editing = false; });
      return el('label', { className: 's' }, tr(label === 'Twist' ? 'Twist hand' : label), o, r);
    }));
  }
  spec.forEach((_, i) => { const r = $('j' + i); if (!editing) r.value = v[i]; r.previousElementSibling.textContent = Math.round(r.value) + '°'; });
}
let editing = false, lastPick = '';

/* ---------- photo ---------- */
let reading = false;
async function usePhoto(file) {
  if (reading) return; reading = true; const busy = $('busy'); busy.hidden = false; busy.textContent = tr('Reading the pose. The first photo loads a 12 MB reader.');
  try {
    if (drill) endDrill(); const c = await openImage(file), r = await detect(c);
    if (!r) throw new Error('No full figure found. Crop the photo so one person fills most of it, then try again.');
    remember(); const s = S.solveLandmarks(r.world, props); pose = s.pose; props = s.props; fig.build(props); propSliders();
    shot = { w: c.width, h: c.height, image: r.image }; $('photo').src = c.toDataURL('image/jpeg', 0.88); $('photo').alt = tr('Your photo behind the blocks');
    pickBlock(false); update(); photoCam();
    say(s.missing.length ? tr('Pose read. Out of view, so left straight: {list}.', { list: s.missing.map(x => tr(x)).join(', ') }) : 'Pose read. Drag the paper to turn it.');
  } catch (e) { console.warn(e); say(e?.message && /[.]$/.test(e.message) ? e.message : 'This device could not read the photo. Try another browser, or pose the figure by hand.', true); } finally { reading = false; busy.hidden = true; $('file').value = ''; }
}
$('pick').onclick = () => $('file').click(); $('file').onchange = e => e.target.files[0] && usePhoto(e.target.files[0]);
let over = 0; addEventListener('dragenter', e => { e.preventDefault(); if (++over) stage.classList.add('drop'); }); addEventListener('dragleave', () => { if (--over <= 0) { over = 0; stage.classList.remove('drop'); } });
addEventListener('dragover', e => e.preventDefault()); addEventListener('drop', e => { e.preventDefault(); over = 0; stage.classList.remove('drop'); const f = e.dataTransfer.files[0]; if (f) { tab('photo'); usePhoto(f); } });
addEventListener('paste', e => { const f = [...e.clipboardData.files].find(x => x.type.startsWith('image/')); if (f) { e.preventDefault(); tab('photo'); usePhoto(f); } });
$('photoView').onclick = photoCam; $('photoOff').onclick = () => { shot = null; $('photo').removeAttribute('src'); inPhoto = false; photoLook(); frame(28, 6); };
for (const k of ['fade', 'solid']) { const f = () => { $('o-' + k).textContent = $(k).value + '%'; photoLook(); }; $(k).oninput = f; f(); }

/* ---------- panel ---------- */
const TABS = { photo: 'Photo', pose: 'Pose', view: 'View', practice: 'Practice', save: 'Save' };
function tab(k) { for (const n in TABS) { $('t-' + n).hidden = n !== k; $('b-' + n).setAttribute('aria-selected', n === k); $('b-' + n).tabIndex = n === k ? 0 : -1; } if (booted) eyeUi(); }
$('tabs').append(...Object.entries(TABS).map(([k, t]) => { const b = el('button', { id: 'b-' + k, textContent: tr(t), onclick: () => tab(k) }); b.setAttribute('role', 'tab'); b.setAttribute('aria-controls', 't-' + k); $('t-' + k).setAttribute('aria-labelledby', b.id); return b; }));
$('tabs').onkeydown = e => { const k = Object.keys(TABS), i = k.findIndex(n => 'b-' + n === e.target.id), d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d && i >= 0) { const n = k[(i + d + k.length) % k.length]; tab(n); $('b-' + n).focus(); } };

function choice(box, items, now, pick) { const bs = items.map(([v, t]) => { const b = el('button', { textContent: tr(t), onclick: () => { pick(v); mark(v); } }); b.dataset.v = v; return b; }), mark = v => bs.forEach(b => b.setAttribute('aria-pressed', b.dataset.v === String(v))); $(box).append(...bs); mark(now); return mark; }
const STEPS = ['Gesture', 'Three masses', 'Wedged torso', 'Limbs', 'Planes, light'];
const markStep = choice('steps', STEPS.map((t, i) => [i + 1, t]), view.stage, v => { setStage(v); });
function setStage(v) { view.stage = v; helpers(); persist(); }
const toneNow = () => (view.shade === 'hatch' || view.shade === 'brush' ? 'smooth' : view.tones), shadeUi = v => { $('gapRow').hidden = v === 'tone'; }, setShade = v => { view.shade = v; shadeUi(v); fig.setTones(toneNow()); dirty = true; persist(); }, markShade = choice('shades', [['tone', 'Tone'], ['hatch', 'Hatching'], ['both', 'Both'], ['brush', 'Brush ink']], view.shade, setShade); shadeUi(view.shade);
choice('tones', [[2, '2 values'], [3, '3 values'], [5, '5 values']], view.tones, v => { view.tones = v; fig.setTones(toneNow()); dirty = true; persist(); });
const paper = v => { view.paper = v; stage.style.background = PAPERS[v]; document.body.classList.toggle('night', v === 'Charcoal'); fig.ghostMat.color.set(v === 'Charcoal' ? 0xffffff : 0x1b1a18); gesture.material.color.set(v === 'Charcoal' ? 0x78a6ff : 0x1f57c4); looks(); persist(); };
choice('papers', Object.keys(PAPERS).map(k => [k, k]), view.paper, paper);
$('views').append(...[['Front', 0, 4], ['Three-quarter', 38, 8], ['Side', 90, 4], ['Back', 180, 4], ["Worm's-eye", 25, -14], ["Bird's-eye", 30, 58]].map(([t, a, e]) => el('button', { textContent: tr(t), onclick: () => { frame(a, e); shortening(); persist(); } })));
/** A small drawing of a pose: the far limbs lighter, the trunk as one block. */
function sketch(P, p, az = 38) {
  const X = S.fk(P, p), c = Math.cos(az * D), s = Math.sin(az * D), at = v => [v.x * c - v.z * s, -v.y], on = (n, x, y, z) => at(new V(x, y, z).applyQuaternion(X[n].q).add(X[n].p)), deep = n => X[n].p.x * s + X[n].p.z * c;
  const limb = k => [['arm', 'fore', 'hand', -0.55], ['thigh', 'shin', 'foot', 0]].map(([a, b, e, tip]) => [at(X[a + k].p), at(X[b + k].p), at(X[e + k].p), e === 'foot' ? on('foot' + k, 0, -0.2, 0.7) : on('hand' + k, 0, tip, 0)]), far = deep('armL') + deep('thighL') < deep('armR') + deep('thighR') ? 'L' : 'R';
  const w = p.shoulders * 0.72, trunk = [on('chest', w, 1.4, 0), on('chest', -w, 1.4, 0), on('chest', -0.5, 0.2, 0), on('pelvis', -0.5, 0, 0), on('pelvis', 0.5, 0, 0), on('chest', 0.5, 0.2, 0)], head = on('head', 0, 0.3, 0.05), all = [...limb('L'), ...limb('R')].flat().concat(trunk, [[head[0], head[1] - 0.5], [head[0] - 0.4, head[1]], [head[0] + 0.4, head[1]]]);
  const lo = i => Math.min(...all.map(q => q[i])) - 0.2, hi = i => Math.max(...all.map(q => q[i])) + 0.2, size = Math.max(hi(1) - lo(1), (hi(0) - lo(0)) * 1.05, 5.4), f = q => q.map(v => v.toFixed(2)).join(), svg = (tag, a, ...kids) => { const e = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const k in a) e.setAttribute(k, a[k]); e.append(...kids); return e; };
  const lines = (k, o) => limb(k).map(q => svg('polyline', { points: q.map(f).join(' '), fill: 'none', 'stroke-width': 0.34, opacity: o }));
  return svg('svg', { viewBox: [(lo(0) + hi(0) - size) / 2, hi(1) - size, size, size].map(v => v.toFixed(2)).join(' '), stroke: 'currentColor', fill: 'currentColor', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' }, ...lines(far, 0.45), svg('polygon', { points: trunk.map(f).join(' '), 'stroke-width': 0.2 }), svg('polyline', { points: `${f(at(X.neck.p))} ${f(head)}`, 'stroke-width': 0.3 }), svg('ellipse', { cx: head[0].toFixed(2), cy: head[1].toFixed(2), rx: 0.34, ry: 0.44, stroke: 'none' }), ...lines(far === 'L' ? 'R' : 'L', 1));
}
const tile = (name, P, p, pick) => el('button', { onclick: pick }, sketch(P, p), el('span', { textContent: tr(name) }));
function usePose(k) { leavePhoto(); glide(() => { remember(); pose = S.poseFrom(POSES[k], props); update(); keepAngle(); }); }
function showGroup(g) { $('presets').replaceChildren(...GROUPS[g].map(k => tile(k, S.poseFrom(POSES[k]), S.PROPS, () => usePose(k)))); }
const markGroup = choice('groups', Object.keys(GROUPS).map(g => [g, g]), 'Standing', g => { $('find').value = ''; showGroup(g); }); showGroup('Standing'); let group = 'Standing';
$('groups').addEventListener('click', e => { group = e.target.dataset.v || group; });
const plain = s => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
$('find').oninput = e => { // finds the name in either language, or the kind
  const q = plain(e.target.value.trim()); if (!q) { markGroup(group); showGroup(group); return; } markGroup(null);
  const hits = Object.entries(GROUPS).flatMap(([g, l]) => l.filter(k => [k, tr(k), g, tr(g)].some(x => plain(x).includes(q)))); $('presets').replaceChildren(...hits.slice(0, 60).map(k => tile(k, S.poseFrom(POSES[k]), S.PROPS, () => usePose(k)))); if (!hits.length) $('presets').append(el('p', { className: 'none', textContent: tr('No pose by that name. Try another word.') }));
};
$('flow').checked = view.flow; $('flow').onchange = e => { view.flow = e.target.checked; settle(); persist(); };
$('surprise').onclick = () => { const all = Object.keys(POSES); let k; do k = all[Math.floor(Math.random() * all.length)]; while (k === lastPick); lastPick = k; usePose(k); say(tr(k)); };

/* ---------- walk cycle ---------- */
function halt() { // whatever changes the pose ends the walk; the figure keeps the moment it was in
  if (!pace.on) return; pace.on = pace.play = false; grid.position.z = 0; $('phases').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', false)); walkUi(); update();
}
function walkUi() { $('play').textContent = tr(pace.play ? 'Pause' : 'Play'); $('play').setAttribute('aria-pressed', pace.play); $('phase').value = pace.t * 100; $('o-phase').textContent = Math.round(pace.t * 100) + '%'; $('o-pace').textContent = Math.round(view.pace) + '%'; }
function showStep() { // one moment of the walk, without the work a lasting pose needs
  pose = walk(view.walk, pace.t, props); W = S.fk(pose, props); fig.pose(W, pose, props); const gone = pace.t * travel(view.walk, props); grid.position.z = view.room ? 0 : -((pace.way + gone) % 4); showRings(); helpers(); readings(); walkUi(); dirty = true;
}
function enter() { if (pace.on) return; remember(); leavePhoto(); pickBlock(false); pace.on = true; pace.way = 0; pose = walk(view.walk, 0, props); W = S.fk(pose, props); keepAngle(); }
function goTo(t) { if (glideOn) settle(); enter(); pace.play = false; pace.t = t; showStep(); sliders(); persist(); $('phases').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', Math.abs(b.dataset.t - t) < 1e-6)); }
function stride(t) {
  const dt = Math.min(0.1, (t - pace.last) / 1000); pace.last = t; if (!pace.play || !(dt > 0)) return;
  const n = pace.t + dt / WALKS[view.walk].secs * view.pace / 100; if (n >= 1) pace.way += travel(view.walk, props) * Math.floor(n); pace.t = n % 1; showStep();
}
$('play').onclick = () => { if (pace.play) { pace.play = false; showStep(); sliders(); persist(); return; } if (!pace.on) glide(enter); $('phases').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', false)); pace.play = true; walkUi(); };
$('phase').oninput = e => goTo(Math.min(0.9999, e.target.value / 100)); $('pace').value = view.pace; $('pace').oninput = e => { view.pace = +e.target.value; walkUi(); persist(); };
function showPhases() { $('phases').replaceChildren(...[0, 0.5].flatMap(h => KEYS.map(([k, t]) => { const b = tile(k, walk(view.walk, t + h), S.PROPS, () => glide(() => goTo(t + h), 0.4)); b.replaceChild(sketch(walk(view.walk, t + h), S.PROPS, 90), b.firstChild); b.dataset.t = t + h; b.setAttribute('aria-pressed', false); return b; }))); }
choice('gaits', Object.keys(WALKS).map(k => [k, k]), view.walk, v => { view.walk = v; showPhases(); if (pace.on) pace.play ? showStep() : goTo(pace.t); else persist(); }); showPhases(); walkUi();

function keepAngle() { const s = new THREE.Spherical().setFromVector3(camera.position.clone().sub(orbit.target)); frame(s.theta / D, 90 - s.phi / D); shortening(); }
$('joint').append(...S.NAMES.map(n => el('option', { value: n, textContent: tr(S.JOINTS[n].label) }))); $('joint').onchange = e => choose(e.target.value);
$('zero').onclick = () => glide(() => { remember(); pose.q[chosen].identity(); update(); }, 0.4); $('mirror').onclick = () => glide(() => { remember(); pose = S.mirror(pose); update(); }); $('floor').onclick = () => glide(() => { remember(); S.dropToFloor(pose, props); update(); }, 0.4);
const PLABEL = { torso: 'Torso length', shoulders: 'Shoulder width', hips: 'Hip width', arms: 'Arm length', legs: 'Leg length', head: 'Head size', bulk: 'Heaviness', form: 'Male to female form' };
function propSliders() { $('figures').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', (b.dataset.v === 'female') === props.form > 0.5)); $('props').replaceChildren(...Object.keys(PLABEL).map(k => { const o = el('output', { textContent: Math.round(props[k] * 100) + '%' }), r = el('input', { type: 'range', min: k === 'form' ? 0 : 75, max: k === 'form' ? 100 : 130, value: Math.round(props[k] * 100), id: 'p-' + k }); r.addEventListener('pointerdown', remember); r.oninput = () => { props = { ...props, [k]: r.value / 100 }; o.textContent = r.value + '%'; refit(); }; return el('label', { className: 's' }, tr(PLABEL[k]), o, r); })); }
function refit() { if (pace.on) { fig.build(props); markFigure(props.form > 0.5 ? 'female' : 'male'); showStep(); persist(); return; } const up = S.balance(pose, props).state === 'air' ? 0.5 : 0; fig.build(props); S.dropToFloor(pose, props); pose.root.y += up; markFigure(props.form > 0.5 ? 'female' : 'male'); update(); }
const markFigure = choice('figures', [['male', 'Male'], ['female', 'Female']], props.form > 0.5 ? 'female' : 'male', v => { remember(); props = { ...S.FIGURES[v] }; propSliders(); refit(); });
$('propsReset').onclick = () => { remember(); props = { ...S.FIGURES[props.form > 0.5 ? 'female' : 'male'] }; propSliders(); refit(); };
const num = (k, unit, f) => { const r = $(k), g = () => { $('o-' + k).textContent = r.value + unit; }; r.value = view[k]; g(); r.oninput = () => { view[k] = +r.value; g(); f(); persist(); }; };
num('line', '', () => { dirty = true; }); num('gap', ' px', () => { dirty = true; }); num('curve', '%', () => { leavePhoto(); relens(); eyeUi(); }); num('laz', '°', light); num('lel', '°', light);
// focal length on a photographer's scale: each step multiplies
const MM = [10, 135], toMm = v => MM[0] * (MM[1] / MM[0]) ** (v / 100), fromMm = m => Math.log(m / MM[0]) / Math.log(MM[1] / MM[0]) * 100, HEAD = 0.23, FAR = [1.4, 60];
function lensUi() { $('lens').value = fromMm(view.lens); $('o-lens').textContent = tr('{mm} mm, sees {deg}°', { mm: Math.round(view.lens), deg: Math.round(viewAngle({ ...lensNow(), T: Math.tan(lensFov() * D / 2) })) }); $('lenses').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.v === Math.round(view.lens))); farUi(); }
function farUi() { const d = camera.position.distanceTo(orbit.target); $('far').value = Math.log(d / FAR[0]) / Math.log(FAR[1] / FAR[0]) * 100; $('o-far').textContent = (d * HEAD).toFixed(1) + ' m'; }
function setLens(mm) { leavePhoto(); view.lens = clamp(mm, ...MM); relens(); persist(); }
$('lens').oninput = e => setLens(toMm(+e.target.value));
$('lenses').append(...[12, 18, 24, 35, 50, 85].map(m => { const b = el('button', { textContent: m, title: m + ' mm', onclick: () => setLens(m) }); b.dataset.v = m; return b; }));
$('far').oninput = e => { leavePhoto(); held = null; standAt(FAR[0] * (FAR[1] / FAR[0]) ** (e.target.value / 100)); $('o-far').textContent = (camera.position.distanceTo(orbit.target) * HEAD).toFixed(1) + ' m'; persist(); };
/** Step nearer or further along the line of sight; angle and target stay as they are. */
function standAt(d) { const away = camera.position.clone().sub(orbit.target).setLength(clamp(d, orbit.minDistance, orbit.maxDistance)); camera.position.copy(orbit.target).add(away); orbit.update(); dirty = true; }
let held = null; // the size the figure should keep when a wide lens could not step near enough, so going back finds the old place
orbit.addEventListener('start', () => { held = null; });
$('keep').checked = view.keep; $('keep').onchange = e => { view.keep = e.target.checked; persist(); };
/** Change the lens. Keeping the figure's size means stepping nearer as the lens widens, which is what deepens the drawing. */
function relens() { const was = Math.tan(camera.fov * D / 2); camera.fov = lensFov(); if (view.keep) { const size = held ?? camera.position.distanceTo(orbit.target) * was, d = size / Math.tan(camera.fov * D / 2); standAt(d); held = d < orbit.minDistance || d > orbit.maxDistance ? size : null; } else held = null; camera.updateProjectionMatrix(); dirty = true; lensUi(); }
const markBow = choice('bows', [['round', 'Round'], ['wide', 'Sideways'], ['tall', 'Upright']], view.bow, v => { view.bow = v; leavePhoto(); if (!view.curve) { view.curve = 70; $('curve').value = 70; $('o-curve').textContent = '70%'; } relens(); eyeUi(); persist(); });
// the eye point: drag it, or nudge it with the arrow keys
const spot = $('eye'); function eyeUi() { spot.hidden = inPhoto || !!drill || !(view.curve > 0 || view.ex || view.ey) || $('t-view').hidden; spot.style.left = (view.ex + 1) * 50 + '%'; spot.style.top = (1 - view.ey) * 50 + '%'; }
function setEye(x, y) { view.ex = Math.abs(x) < 0.03 ? 0 : clamp(x, -0.8, 0.8); view.ey = Math.abs(y) < 0.03 ? 0 : clamp(y, -0.8, 0.8); camera.fov = lensFov(); camera.updateProjectionMatrix(); eyeUi(); lensUi(); dirty = true; persist(); }
spot.onpointerdown = e => { spot.setPointerCapture(e.pointerId); spot.dataset.on = 1; }; spot.onpointerup = spot.onpointercancel = () => { delete spot.dataset.on; };
spot.onpointermove = e => { if (!spot.dataset.on) return; const b = stage.getBoundingClientRect(); setEye((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); };
spot.ondblclick = () => setEye(0, 0); spot.onkeydown = e => { const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key]; if (d) { e.preventDefault(); setEye(view.ex + d[0] * 0.05, view.ey + d[1] * 0.05); } };
/** Back to a straight 50 mm view from where you stand. */
function plainLens() { leavePhoto(); Object.assign(view, { lens: 50, curve: 0, bow: 'round', ex: 0, ey: 0 }); $('curve').value = 0; $('o-curve').textContent = '0%'; markBow('round'); relens(); eyeUi(); shortening(); persist(); }
/** Set lens and curve together, then stand close. */
function wide(mm, curve, az, el_, near, bow = 'round', ex = 0, ey = 0) { held = null; Object.assign(view, { lens: mm, curve, bow, ex, ey }); $('curve').value = curve; $('o-curve').textContent = curve + '%'; markBow(bow); frame(az, el_); eyeUi(); lensUi(); if (near) { const o = camera.position.clone().sub(orbit.target).multiplyScalar(near); camera.position.copy(orbit.target).add(o); orbit.update(); } shortening(); persist(); }
$('wides').append(...[['Fisheye above', 12, 90, 30, 50, 0.7], ['Fisheye below', 12, 90, 28, -32, 0.72], ['Fisheye close', 10, 100, 20, 6, 0.74], ['Towering', 12, 85, 24, -22, 0.8, 'tall', 0, -0.55], ['Panorama', 14, 90, 30, 10, 0.85, 'wide', 0, 0], ['Normal lens']].map(([t, ...a]) => el('button', { textContent: tr(t), onclick: () => { if (a.length) wide(...a); else plainLens(); lensUi(); } })));
lensUi();
for (const k of ['axes', 'ghost', 'plumb', 'grid', 'room', 'cast', 'handles', 'notes']) { $(k).checked = view[k]; $(k).onchange = e => { view[k] = e.target.checked; looks(); readings(); persist(); }; }
$('undo').onclick = () => { glide(() => goBack(past, future), 0.4); propSliders(); }; $('redo').onclick = () => { glide(() => goBack(future, past), 0.4); propSliders(); };
addEventListener('keydown', e => {
  if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) && e.target.type !== 'range' && e.target.type !== 'checkbox') return;
  const mod = e.ctrlKey || e.metaKey, k = e.key.toLowerCase();
  if (mod && k === 'z' && !drill) { e.preventDefault(); $(e.shiftKey ? 'redo' : 'undo').click(); } else if (mod && k === 'y' && !drill) { e.preventDefault(); $('redo').click(); }
  else if (!mod && k === 'h') { const m = Object.keys(MODES), v = m[(m.indexOf(view.shade) + 1) % 4]; setShade(v); markShade(v); if (view.stage < 5) { setStage(5); markStep(5); } }
  else if (k === 'escape') pickBlock(false);
  else if (!mod && /^[1-5]$/.test(k)) { setStage(+k); markStep(k); } else if (drill && k === ' ' && e.target.tagName !== 'BUTTON') { e.preventDefault(); $('pause').click(); }
});

/* ---------- pictures ---------- */
function thumb() { settle(); const ringsOn = rings.on; rings.on = false; const w = 200, h = 250, c = el('canvas', { width: w, height: h }), x = c.getContext('2d'); x.fillStyle = PAPERS[view.paper]; x.fillRect(0, 0, w, h); render(); const k = Math.max(w / canvas.width, h / canvas.height) * (canvas.width > canvas.height ? 1 : 0.9); x.drawImage(canvas, (w - canvas.width * k) / 2, (h - canvas.height * k) / 2, canvas.width * k, canvas.height * k); rings.on = ringsOn; return c.toDataURL('image/jpeg', 0.78); }
async function picture(linesOnly) { settle();
  const w = stage.clientWidth, h = stage.clientHeight, old = renderer.getPixelRatio(), max = renderer.capabilities.maxTextureSize, k = Math.min(+$('size').value * Math.max(1, old), max / w, max / h), st = view.stage;
  try {
    fig.select(null); rings.on = false; if (linesOnly) { plainPaper = true; hatch.hPaper.value.set(0xffffff); fig.flat.color.set(0xffffff); if (!['hatch', 'brush'].includes(view.shade)) fig.show(Math.min(st, 4)); floor.visible = false; } renderer.setPixelRatio(k); renderer.setSize(w, h, false); render();
    const c = el('canvas', { width: canvas.width, height: canvas.height }), x = c.getContext('2d');
    if (linesOnly) { x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(canvas, 0, 0); if ($('clear').checked) { const d = x.getImageData(0, 0, c.width, c.height), a = d.data; for (let i = 0; i < a.length; i += 4) { const m = Math.min(a[i], a[i + 1], a[i + 2]), al = 255 - m; if (al) for (let j = 0; j < 3; j++) a[i + j] = clamp((a[i + j] - m) * 255 / al, 0, 255); a[i + 3] = al; } x.putImageData(d, 0, 0); } }
    else { if (!$('clear').checked) { x.fillStyle = PAPERS[view.paper]; x.fillRect(0, 0, c.width, c.height); } x.drawImage(canvas, 0, 0); }
    return await new Promise((ok, no) => c.toBlob(b => b ? ok(b) : no(new Error('empty picture')), 'image/png'));
  } finally { renderer.setPixelRatio(old); renderer.setSize(w, h, false); plainPaper = false; looks(); pickBlock(picked); paint(dirty = true); }
}
async function give(filename, make) {
  try {
    const data = await make(), d = await canSave;
    if (d) await d.save({ filename, data }); else if (window.claude?.use) return say('Saving files is not available in this view. Open the page in Claude to export.', true);
    else { const u = URL.createObjectURL(data), a = el('a', { href: u, download: filename }); a.click(); setTimeout(() => URL.revokeObjectURL(u), 5000); }
    say(tr('Saved {name}', { name: filename }));
  } catch (e) { console.warn(e); if (!/declin|cancel|denied/i.test(`${e?.code} ${e?.message}`)) say('That file could not be saved. Try a smaller picture size.', true); }
}
$('png').onclick = () => give('bridgman-figure.png', () => picture(false)); $('lines').onclick = () => give('bridgman-lines.png', () => picture(true));
$('obj').onclick = () => give('bridgman-figure.obj', () => { settle(); const g = new THREE.Group(); fig.root.updateMatrixWorld(true); for (const m of fig.meshes()) { const c = new THREE.Mesh(m.geometry.clone().applyMatrix4(m.matrixWorld)); c.name = m.userData.joint; g.add(c); } return new Blob([new OBJExporter().parse(g)], { type: 'text/plain' }); });

/* ---------- library ---------- */
const entry = name => ({ name, pose: S.packPose(pose), props: { ...props }, cam: camState(), thumb: thumb() });
function open(x) { remember(); pose = S.unpackPose(x.pose); props = S.cleanProps(x.props); fig.build(props); propSliders(); leavePhoto(); update(); useCam(x.cam); shortening(); }
const tx = n => (Object.hasOwn(POSES, n) ? tr(n) : n); // starting poses keep their English name in files
function cards(box, list, del) { $(box).replaceChildren(...list.map((x, i) => { const b = el('button', { onclick: () => glide(() => open(x)), title: tr('Open {name}', { name: tx(x.name) }) }, x.thumb ? el('img', { src: x.thumb, alt: '' }) : '', el('span', { textContent: tx(x.name) })), d = el('div', {}, b); if (del) { const k = el('button', { className: 'x', textContent: '×', onclick: () => { const [gone] = library.splice(i, 1); showLibrary(); store.set({ ...store.get(), library }); say(tr('Deleted {name}', { name: gone.name })); } }); k.setAttribute('aria-label', tr('Delete {name}', { name: x.name })); d.append(k); } return d; })); }
function showLibrary() { cards('saved', library, true); $('none').hidden = library.length > 0; }
$('saveForm').onsubmit = e => { e.preventDefault(); fig.select(null); const x = entry($('name').value.trim() || tr('Pose {n}', { n: library.length + 1 })); pickBlock(picked); library.unshift(x); if (!store.set({ ...store.get(), library })) say('This browser is not keeping data, so export your poses before you leave.', true); else say(tr('Saved {name}', { name: x.name })); $('name').value = ''; showLibrary(); dirty = true; };
const code = () => JSON.stringify({ bridgman: 1, poses: [{ name: 'Pose', pose: S.packPose(pose), props, cam: camState() }] });
$('copy').onclick = async () => { const c = code(); try { await navigator.clipboard.writeText(c); say('Pose code copied'); } catch { $('code').value = c; $('code').select(); say('Copy the code from the box below'); } };
$('json').onclick = () => give('bridgman-poses.json', () => new Blob([JSON.stringify({ bridgman: 1, poses: library.length ? library : [entry('Pose')] })], { type: 'application/json' }));
function take(text) {
  let o; try { o = JSON.parse(text); } catch { return say('That is not a pose code. Copy the whole code and try again.', true); }
  const list = (Array.isArray(o?.poses) ? o.poses : []).slice(0, 200).filter(x => S.unpackPose(x?.pose)).map(x => ({ name: String(x.name || 'Pose').slice(0, 40), pose: S.packPose(S.unpackPose(x.pose)), props: S.cleanProps(x.props), cam: cleanCam(x.cam), thumb: '' }));
  if (!list.length) return say('No poses found in that file.', true);
  open(list[0]);
  if (list.length > 1) { const mine = [snap(), camState()]; for (const x of list) { pose = S.unpackPose(x.pose); props = x.props; fig.build(props); update(); useCam(x.cam); fig.select(null); x.thumb = thumb(); } const s = JSON.parse(mine[0]); pose = S.unpackPose(s.pose); props = s.props; fig.build(props); update(); useCam(mine[1]); choose(chosen); library.unshift(...list); store.set({ ...store.get(), library }); showLibrary(); }
  say(list.length > 1 ? tr('Added {n} poses', { n: list.length }) : 'Pose loaded');
}
$('useCode').onclick = () => take($('code').value); $('loadFile').onclick = () => $('poseFile').click(); $('poseFile').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (f) f.size > 20e6 ? say('That file is too large to be a pose file.', true) : take(await f.text()); };

/* ---------- timed practice ---------- */
let drill = null;
const rnd = (a, b) => a + Math.random() * (b - a);
function randomPose() {
  let k; const keys = Object.keys(POSES); do { k = keys[Math.floor(Math.random() * keys.length)]; } while (k === lastPick); lastPick = k;
  const def = {}; for (const [n, v] of Object.entries(POSES[k])) def[n] = Array.isArray(v) ? S.SLIDERS[S.JOINTS[n].kind].map(([, lo, hi], i) => clamp((v[i] || 0) + rnd(-9, 9), lo, hi)) : v;
  const P = S.poseFrom(def, props); return [k, Math.random() < 0.5 ? S.mirror(P) : P];
}
function nextPose() {
  const d = drill; if (d.i) d.done.push(d.now()); if (d.i >= d.count) return endDrill(); d.i++; let name;
  if (d.saved.length) { const x = d.saved[(d.i - 1) % d.saved.length]; name = x.name; pose = S.unpackPose(x.pose); props = S.cleanProps(x.props); fig.build(props); } else [name, pose] = randomPose();
  view.laz = Math.round(rnd(-100, 100)); view.lel = Math.round(rnd(20, 70)); update(); frame(rnd(-180, 180), rnd(-8, 30));
  d.now = () => { setStageQuiet(5); return entry(name); }; d.left = d.secs; d.end = performance.now() + d.secs * 1000; setStageQuiet(d.build ? 1 : d.stage); tick();
}
function setStageQuiet(v) { view.stage = v; markStep(v); helpers(); }
function tick() {
  const d = drill; if (!d) return; if (!d.paused) d.left = Math.max(0, (d.end - performance.now()) / 1000); const s = Math.ceil(d.left);
  const t = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`, c = $('clock'); if (c.firstChild?.data !== t || d.drawn !== d.i) { c.replaceChildren(t, el('small', { textContent: tr('{i} of {n}', { i: d.i, n: d.count }) })); d.drawn = d.i; }
  if (d.build) { const st = Math.min(5, 1 + Math.floor((1 - d.left / d.secs) * 6)); if (st !== view.stage) setStageQuiet(st); }
  if (d.left <= 0) nextPose();
}
$('start').onclick = () => {
  const saved = $('source').value === 'saved' ? [...library].sort(() => Math.random() - 0.5) : []; if ($('source').value === 'saved' && !saved.length) return say('Save a pose first, or choose new poses.', true);
  $('msg').hidden = true; remember(); leavePhoto(); drill = { secs: +$('secs').value, count: +$('count').value, build: $('build').checked, saved, i: 0, done: [], stage: view.stage, light: [view.laz, view.lel], back: camState(), before: snap(), timer: setInterval(tick, 200) };
  pickBlock(false); $('timer').hidden = false; $('hint').hidden = true; $('undo').disabled = $('redo').disabled = true; $('start').disabled = true; $('pause').textContent = tr('Pause'); $('pick').disabled = true; for (const id of ['pose', 'view', 'save', 'photo']) $('b-' + id).disabled = true; nextPose(); canvas.focus({ preventScroll: true });
};
$('pause').onclick = () => { const d = drill; d.paused = !d.paused; if (!d.paused) d.end = performance.now() + d.left * 1000; $('pause').textContent = tr(d.paused ? 'Resume' : 'Pause'); }; $('next').onclick = () => nextPose();
$('stop').onclick = () => { if (drill.i > drill.done.length) drill.done.push(drill.now()); endDrill(); };
function endDrill() {
  const d = drill; if (!d) return; clearInterval(d.timer); drill = null; $('timer').hidden = true; $('hint').hidden = false; $('start').disabled = $('pick').disabled = false; for (const k in TABS) $('b-' + k).disabled = false;
  [view.laz, view.lel] = d.light; const s = JSON.parse(d.before); pose = S.unpackPose(s.pose); props = S.cleanProps(s.props); fig.build(props); past.pop(); setStageQuiet(d.stage); update(); useCam(d.back); pickBlock(false); history();
  $('doneBox').hidden = !d.done.length; cards('done', d.done); if (d.done.length) say(d.done.length > 1 ? tr('{n} poses drawn. Open any of them to check your drawing.', { n: d.done.length }) : '1 pose drawn. Open it to check your drawing.');
}

/* ---------- start ---------- */
fig.build(props); fig.setTones(toneNow()); update(); paper(view.paper); propSliders(); showLibrary(); tab(saved.pose ? 'pose' : 'photo'); choose(chosen); pickBlock(false); history();
const w0 = stage.clientWidth, h0 = stage.clientHeight; renderer.setSize(w0, h0, false); camera.aspect = w0 / h0; saved.cam && cleanCam(saved.cam) ? useCam(saved.cam) : frame(24, 5); shortening(); paint(dirty = true);
booted = true; lensUi(); eyeUi(); document.documentElement.dataset.ready = '1';
