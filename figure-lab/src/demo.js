// The live figure at the top of the landing page: the tool's own figure and ink, without its controls.
import * as THREE from 'three';
import * as S from './skeleton.js';
import { POSES } from './poses.js';
import { Figure } from './figure.js';
import { makeLens } from './lens.js';
import { draw, setSun, OVER } from './ink.js';
import { hatch, hatchFloor, MODES } from './hatch.js';
import { LineSegments2 } from '../lib/LineSegments2.js';
import { LineSegmentsGeometry } from '../lib/LineSegmentsGeometry.js';
import { LineMaterial } from '../lib/LineMaterial.js';

const box = document.getElementById('live'), V = THREE.Vector3, D = Math.PI / 180, ORDER = ['Throw', 'Contrapposto', 'Leap', 'Crouch', 'Sprint', 'Twist'], calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }), canvas = renderer.domElement;
renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(27, 1, 0.12, 300), fig = new Figure(), props = { ...S.FIGURES.male };
const sun = new THREE.DirectionalLight(0xfff8ea, Math.PI * 0.84), bounce = new THREE.DirectionalLight(0xf0dcc2, Math.PI * 0.13); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0015; sun.shadow.normalBias = 0.035; Object.assign(sun.shadow.camera, { left: -5.5, right: 5.5, top: 5.5, bottom: -5.5, near: 1, far: 40 });
const dir = new V(Math.sin(-48 * D) * Math.cos(46 * D), Math.sin(46 * D), Math.cos(-48 * D) * Math.cos(46 * D)); setSun(dir);
const floor = new THREE.Mesh(new THREE.PlaneGeometry(80, 80).rotateX(-Math.PI / 2), hatchFloor(new THREE.ShadowMaterial({ opacity: 0.3 }))); floor.receiveShadow = true; floor.position.y = -0.005; { const p = floor.geometry.attributes.position, h = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { h[i * 2] = p.getX(i) * 0.94 + p.getZ(i) * 0.34; h[i * 2 + 1] = p.getZ(i) * 0.94 - p.getX(i) * 0.34; } floor.geometry.setAttribute('hatchUv', new THREE.BufferAttribute(h, 2)); }
const strand = (color, w) => { const l = new LineSegments2(new LineSegmentsGeometry(), new LineMaterial({ color, linewidth: w, depthTest: false, transparent: true })); l.frustumCulled = false; l.renderOrder = 9; l.layers.set(OVER); scene.add(l); return l; }, setLine = (l, pts) => { l.geometry.dispose(); l.geometry = new LineSegmentsGeometry(); l.geometry.setPositions(pts.flatMap(p => p.toArray())); };
const gesture = strand(0x1f57c4, 5), axes = strand(0xd23a26, 3.5); scene.add(sun, sun.target, bounce, new THREE.AmbientLight(0xe6cfb4, Math.PI * 0.15), floor, fig.root);
let pose, W, stage = 5, turn = 38, lift = 7, at = 0, dirty = true, tall = 8, mid = new V();

function setPose(k) {
  pose = S.poseFrom(POSES[k], props); W = S.fk(pose, props); fig.pose(W, pose, props); const at2 = (n, x, y, z) => new V(x, y, z).applyQuaternion(W[n].q).add(W[n].p), s = (S.balance(pose, props).left ?? 0.5) >= 0.5 ? 'L' : 'R';
  const c = new THREE.CatmullRomCurve3([at2('head', 0, 0.78, 0), W.head.p, W.neck.p, at2('chest', 0, 0.9, 0), at2('pelvis', 0, 0.35, 0), at2('pelvis', 0, 0, 0).lerp(W['thigh' + s].p, 0.6), W['shin' + s].p, W['foot' + s].p, at2('foot' + s, 0, -0.2, 0.6)], false, 'centripetal').getPoints(60); setLine(gesture, c.slice(1).flatMap((p, i) => [c[i], p]));
  setLine(axes, [W.armL.p, W.armR.p, W.thighL.p, W.thighR.p, ...['L', 'R'].flatMap(k2 => [W['arm' + k2].p, W['fore' + k2].p, W['fore' + k2].p, W['hand' + k2].p, ...(k2 === s ? [] : [W['thigh' + k2].p, W['shin' + k2].p, W['shin' + k2].p, W['foot' + k2].p])])]);
  const b = new THREE.Box3(); for (const n of S.NAMES) b.expandByPoint(W[n].p); b.expandByScalar(0.5); b.max.y += 0.4; b.getCenter(mid); const r = b.getSize(new V()); tall = Math.max(r.y, 6.2); wide = Math.hypot(r.x, r.z); sun.target.position.set(W.pelvis.p.x, 3, W.pelvis.p.z); sun.position.copy(dir).multiplyScalar(18).add(sun.target.position); bounce.position.set(4, 2, -8); dirty = true;
}
let wide = 5;
function setStage(n) { stage = n; fig.show(n); gesture.visible = axes.visible = n === 1; floor.visible = n === 5; for (const b of document.querySelectorAll('#build button')) b.setAttribute('aria-pressed', +b.dataset.n === n); for (const p of document.querySelectorAll('#say p')) p.hidden = +p.dataset.n !== n; dirty = true; }
function render() {
  const w = box.clientWidth, h = box.clientHeight; if (!w || !h) return; const T = Math.tan(camera.fov * D / 2), dist = Math.max(tall / 2 / T * 1.16, wide / 2 / (T * camera.aspect) * 1.04); camera.position.set(Math.sin(turn * D) * Math.cos(lift * D), Math.sin(lift * D), Math.cos(turn * D) * Math.cos(lift * D)).multiplyScalar(dist).add(mid); camera.lookAt(mid); camera.updateMatrixWorld();
  const k = Math.min(1.15, Math.max(0.3, h / 2 / T / dist / 74)), r = renderer.getPixelRatio(); hatch.hMode.value = MODES.tone; hatch.hGap.value = 6 * r; hatch.hWide.value = r; draw(renderer, scene, camera, makeLens({ T, a: camera.aspect }), { weight: 1.7 * k, fade: Math.min(1, k * 1.25), style: 0, reach: dist, onScale: () => {} });
}
new ResizeObserver(() => { const w = box.clientWidth, h = box.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); dirty = true; }).observe(box);
fig.build(props); fig.setTones(3); setPose(ORDER[0]); setStage(5);
let play = calm ? [] : [1, 2, 3, 4, 5], next = 0, seen = true; new IntersectionObserver(e => { seen = e[0].isIntersecting; }).observe(box);
renderer.setAnimationLoop(t => { if (!seen) return; if (play.length && t > next) { setStage(play.shift()); next = t + 620; } if (dirty) { dirty = false; render(); } });
let grab = null; canvas.addEventListener('pointerdown', e => { grab = [e.clientX, e.clientY]; canvas.setPointerCapture(e.pointerId); }); canvas.addEventListener('pointermove', e => { if (!grab) return; turn -= (e.clientX - grab[0]) * 0.5; lift = Math.min(70, Math.max(-14, lift + (e.pointerType === 'mouse' ? (e.clientY - grab[1]) * 0.35 : 0))); grab = [e.clientX, e.clientY]; dirty = true; }); for (const n of ['pointerup', 'pointercancel']) canvas.addEventListener(n, () => { grab = null; });
canvas.tabIndex = 0; canvas.setAttribute('role', 'img'); canvas.setAttribute('aria-label', document.documentElement.lang === 'de' ? 'Drehbare Blockfigur. Pfeiltasten drehen sie.' : 'Block figure you can turn. Arrow keys turn it.'); canvas.addEventListener('keydown', e => { const d = { ArrowLeft: [8, 0], ArrowRight: [-8, 0], ArrowUp: [0, 5], ArrowDown: [0, -5] }[e.key]; if (d) { e.preventDefault(); turn += d[0]; lift = Math.min(70, Math.max(-14, lift + d[1])); dirty = true; } });
document.getElementById('build').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { play = []; setStage(+b.dataset.n); } }); document.getElementById('other').onclick = () => { at = (at + 1) % ORDER.length; setPose(ORDER[at]); };
box.replaceChildren(canvas); document.documentElement.dataset.live = '1';
