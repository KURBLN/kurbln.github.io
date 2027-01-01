// The live figure at the top of the landing page: the tool's own figure and ink, without its controls.
import * as THREE from 'three';
import * as S from './skeleton.js';
import { POSES } from './poses.js';
import { german } from './i18n.js';
import { Figure } from './figure.js';
import { makeLens } from './lens.js';
import { draw, setSun, OVER } from './ink.js';
import { hatch, hatchFloor, MODES } from './hatch.js';
import { LineSegments2 } from '../lib/LineSegments2.js';
import { LineSegmentsGeometry } from '../lib/LineSegmentsGeometry.js';
import { LineMaterial } from '../lib/LineMaterial.js';

const box = document.getElementById('live'), V = THREE.Vector3, D = Math.PI / 180, FLOW = 1.1, STAY = 2.6; // seconds from pose to pose, and how long each one stands
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }), canvas = renderer.domElement;
renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(27, 1, 0.12, 300), fig = new Figure(), props = { ...S.FIGURES.male };
const sun = new THREE.DirectionalLight(0xfff8ea, Math.PI * 0.84), bounce = new THREE.DirectionalLight(0xf0dcc2, Math.PI * 0.13); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0015; sun.shadow.normalBias = 0.035; Object.assign(sun.shadow.camera, { left: -5.5, right: 5.5, top: 5.5, bottom: -5.5, near: 1, far: 40 });
const dir = new V(Math.sin(-48 * D) * Math.cos(46 * D), Math.sin(46 * D), Math.cos(-48 * D) * Math.cos(46 * D)); setSun(dir);
const floor = new THREE.Mesh(new THREE.PlaneGeometry(80, 80).rotateX(-Math.PI / 2), hatchFloor(new THREE.ShadowMaterial({ opacity: 0.3 }))); floor.receiveShadow = true; floor.position.y = -0.005; { const p = floor.geometry.attributes.position, h = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { h[i * 2] = p.getX(i) * 0.94 + p.getZ(i) * 0.34; h[i * 2 + 1] = p.getZ(i) * 0.94 - p.getX(i) * 0.34; } floor.geometry.setAttribute('hatchUv', new THREE.BufferAttribute(h, 2)); }
const strand = (color, w) => { const l = new LineSegments2(new LineSegmentsGeometry(), new LineMaterial({ color, linewidth: w, depthTest: false, transparent: true })); l.frustumCulled = false; l.renderOrder = 9; l.layers.set(OVER); scene.add(l); return l; }, setLine = (l, pts) => { l.geometry.dispose(); l.geometry = new LineSegmentsGeometry(); l.geometry.setPositions(pts.flatMap(p => p.toArray())); };
const gesture = strand(0x1f57c4, 5), axes = strand(0xd23a26, 3.5); scene.add(sun, sun.target, bounce, new THREE.AmbientLight(0xe6cfb4, Math.PI * 0.15), floor, fig.root);
let pose, W, stage = 5, turn = 38, lift = 7, dirty = true, tall = 8, wide = 5, mid = new V();

/** Show a pose. frame: the room it needs, so that a morph can carry the camera along. */
function show(P, frame = frameOf(P)) {
  pose = P; W = S.fk(pose, props); fig.pose(W, pose, props); ({ tall, wide } = frame); mid.copy(frame.mid);
  if (stage === 1) lines();
  sun.target.position.set(W.pelvis.p.x, 3, W.pelvis.p.z); sun.position.copy(dir).multiplyScalar(18).add(sun.target.position); bounce.position.set(4, 2, -8); dirty = true;
}
function lines() {
  const at2 = (n, x, y, z) => new V(x, y, z).applyQuaternion(W[n].q).add(W[n].p), s = (S.balance(pose, props).left ?? 0.5) >= 0.5 ? 'L' : 'R';
  const c = new THREE.CatmullRomCurve3([at2('head', 0, 0.78, 0), W.head.p, W.neck.p, at2('chest', 0, 0.9, 0), at2('pelvis', 0, 0.35, 0), at2('pelvis', 0, 0, 0).lerp(W['thigh' + s].p, 0.6), W['shin' + s].p, W['foot' + s].p, at2('foot' + s, 0, -0.2, 0.6)], false, 'centripetal').getPoints(60); setLine(gesture, c.slice(1).flatMap((p, i) => [c[i], p]));
  setLine(axes, [W.armL.p, W.armR.p, W.thighL.p, W.thighR.p, ...['L', 'R'].flatMap(k2 => [W['arm' + k2].p, W['fore' + k2].p, W['fore' + k2].p, W['hand' + k2].p, ...(k2 === s ? [] : [W['thigh' + k2].p, W['shin' + k2].p, W['shin' + k2].p, W['foot' + k2].p])])]);
}
const joints = P => { const w = S.fk(P, props); return S.NAMES.map(n => w[n].p); };
function frameOf(P) { const b = new THREE.Box3().setFromPoints(joints(P)).expandByScalar(0.5); b.max.y += 0.4; const r = b.getSize(new V()); return { mid: b.getCenter(new V()), tall: Math.max(r.y, 6.2), wide: Math.hypot(r.x, r.z) }; }
/** The side a pose reads best from: where its joints spread widest, without leaving the front half or turning far. */
function bestTurn(P) { const l = joints(P); let best = turn, most = -1; for (let a = -75; a <= 75; a += 15) { const x = l.map(p => p.x * Math.cos(a * D) - p.z * Math.sin(a * D)), score = Math.max(...x) - Math.min(...x) - Math.abs(a - turn) * 0.012 - Math.abs(a) * 0.006; if (score > most) { most = score; best = a; } } return best; }

// every pose of the tool in a shuffled pile; when it is empty it is shuffled again
const ALL = Object.keys(POSES), ease = k => k * k * (3 - 2 * k); let pile = [], name = 'Throw', flow = null, rest = STAY, run = true, mine = false;
function draft() { if (!pile.length) { pile = ALL.filter(k => k !== name); for (let i = pile.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pile[i], pile[j]] = [pile[j], pile[i]]; } } return pile.pop(); }
const both = (el, en, de) => el.replaceChildren(...[['en', en], ['de', de]].map(([l, x]) => Object.assign(document.createElement('span'), { lang: l, textContent: x })));
function label() { both(document.getElementById('posename'), name, german(name)); both(document.getElementById('pause'), run ? 'Pause' : 'Play', run ? 'Pause' : 'Weiter'); }
function morphTo(k) { name = k; const P = S.poseFrom(POSES[k], props); flow = { A: pose, B: P, a: { mid: mid.clone(), tall, wide }, b: frameOf(P), from: turn, to: mine ? null : bestTurn(P), t: 0 }; label(); }
function move(dt) {
  if (flow) { const f = flow; f.t = Math.min(1, f.t + dt / FLOW); const k = ease(f.t); if (f.to != null && !mine) turn = f.from + (f.to - f.from) * k; show(f.t < 1 ? S.blend(f.A, f.B, k, props) : f.B, { mid: f.a.mid.clone().lerp(f.b.mid, k), tall: f.a.tall + (f.b.tall - f.a.tall) * k, wide: f.a.wide + (f.b.wide - f.a.wide) * k }); if (f.t >= 1) { flow = null; rest = STAY; } return; }
  if (run && !grab && (rest -= dt) <= 0) morphTo(draft());
}
function setStage(n) { stage = n; fig.show(n); gesture.visible = axes.visible = n === 1; floor.visible = n === 5; if (n === 1) lines(); for (const b of document.querySelectorAll('#build button')) b.setAttribute('aria-pressed', +b.dataset.n === n); for (const p of document.querySelectorAll('#say p')) p.hidden = +p.dataset.n !== n; dirty = true; }
function render() {
  const w = box.clientWidth, h = box.clientHeight; if (!w || !h) return; const T = Math.tan(camera.fov * D / 2), dist = Math.max(tall / 2 / T * 1.16, wide / 2 / (T * camera.aspect) * 1.04); camera.position.set(Math.sin(turn * D) * Math.cos(lift * D), Math.sin(lift * D), Math.cos(turn * D) * Math.cos(lift * D)).multiplyScalar(dist).add(mid); camera.lookAt(mid); camera.updateMatrixWorld();
  const k = Math.min(1.15, Math.max(0.3, h / 2 / T / dist / 74)), r = renderer.getPixelRatio(); hatch.hMode.value = MODES.tone; hatch.hGap.value = 6 * r; hatch.hWide.value = r; draw(renderer, scene, camera, makeLens({ T, a: camera.aspect }), { weight: 1.7 * k, fade: Math.min(1, k * 1.25), style: 0, reach: dist, onScale: () => {} });
}
new ResizeObserver(() => { const w = box.clientWidth, h = box.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); dirty = true; }).observe(box);
fig.build(props); fig.setTones(3); show(S.poseFrom(POSES.Throw, props)); setStage(5);
let grab = null, play = [1, 2, 3, 4, 5], next = 0, last = 0, seen = true; new IntersectionObserver(e => { seen = e[0].isIntersecting; }).observe(box);
renderer.setAnimationLoop(t => { const dt = Math.min(0.1, (t - last) / 1000); last = t; if (!seen) return; if (!play.length) move(dt); if (play.length && t > next) { setStage(play.shift()); next = t + 620; } if (dirty) { dirty = false; render(); } });
canvas.addEventListener('pointerdown', e => { mine = true; grab = [e.clientX, e.clientY]; canvas.setPointerCapture(e.pointerId); }); canvas.addEventListener('pointermove', e => { if (!grab) return; turn -= (e.clientX - grab[0]) * 0.5; lift = Math.min(70, Math.max(-14, lift + (e.pointerType === 'mouse' ? (e.clientY - grab[1]) * 0.35 : 0))); grab = [e.clientX, e.clientY]; dirty = true; }); for (const n of ['pointerup', 'pointercancel']) canvas.addEventListener(n, () => { grab = null; });
canvas.tabIndex = 0; canvas.setAttribute('role', 'img'); canvas.setAttribute('aria-label', document.documentElement.lang === 'de' ? 'Drehbare Blockfigur. Pfeiltasten drehen sie.' : 'Block figure you can turn. Arrow keys turn it.'); canvas.addEventListener('keydown', e => { const d = { ArrowLeft: [8, 0], ArrowRight: [-8, 0], ArrowUp: [0, 5], ArrowDown: [0, -5] }[e.key]; if (d) { e.preventDefault(); mine = true; turn += d[0]; lift = Math.min(70, Math.max(-14, lift + d[1])); dirty = true; } });
document.getElementById('build').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { play = []; setStage(+b.dataset.n); } }); document.getElementById('other').onclick = () => { play = []; morphTo(draft()); };
const pause = document.getElementById('pause'); pause.onclick = () => { run = !run; rest = 0.4; label(); }; label();
box.replaceChildren(canvas); document.documentElement.dataset.live = '1';
