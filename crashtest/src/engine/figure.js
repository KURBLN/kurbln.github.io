// Bridgman's block figure: lofted wedges for each mass, live-wedged waist, neck, shoulders and forearms.
import * as THREE from 'three';
import { LineSegments2 } from '../../lib/LineSegments2.js';
import { LineSegmentsGeometry } from '../../lib/LineSegmentsGeometry.js';
import { LineMaterial } from '../../lib/LineMaterial.js';
import { BODY, OVER } from './ink.js';
import { hurtBody } from './hatch.js';
import { headSolids, mesh } from './head.js';
import { dent, bend, twistHead } from './dent.js';
import { NAMES, JOINTS, lengths, fromQuat } from './skeleton.js';
const V = THREE.Vector3;

/** Eight-sided ring: half-width w, front depth f, back depth b, front/back plane share fw/bw, corner cut c, outward shift x, lift of front/back/side fy/by/sy. */
const ring = (y, w, f, b, { fw = 0.55, bw = 0.6, c = 0.42, x = 0, fy = 0, by = 0, sy = 0 } = {}) => {
  const p = [[fw * w, f, fy], [w, f - (f + b) * c / 2, sy], [w, -b + (f + b) * c / 2, sy], [bw * w, -b, by]];
  return [...p.map(([a, z, d]) => [x + a, y + d, z]), ...p.reverse().map(([a, z, d]) => [x - a, y + d, z])];
};
/** Half-slab against the midline (inner edge i, outer edge o) reaching to depth z; used for chest, shoulder blade and buttock. */
const slab = (s, y, i, o, z, { back = 0, turn = 0.72, drop = 0, inner = 1 } = {}) => [[i, y, back], [i, y, z * inner], [i + (o - i) * turn, y + drop * 0.5, z], [o, y + drop, z * 0.72 + back * 0.28], [o, y + drop, back]].map(([x, h, d]) => [x * s, h, d]);

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
/** Triangle soup through a stack of equal-sized rings, capped, always facing outward. */
export function loft(rings) {
  const t = [], n = rings[0].length, mid = r => [0, 1, 2].map(k => r.reduce((a, p) => a + p[k], 0) / n);
  for (let k = 0; k < rings.length - 1; k++) for (let i = 0, a = rings[k], b = rings[k + 1]; i < n; i++) { const j = (i + 1) % n; t.push(a[i], a[j], b[j], a[i], b[j], b[i]); }
  for (const [r, f] of [[rings[0], 1], [rings.at(-1), 0]]) { const c = mid(r); for (let i = 0; i < n; i++) { const j = (i + 1) % n; f ? t.push(r[j], r[i], c) : t.push(r[i], r[j], c); } }
  let vol = 0; const o = mid(rings[0]);
  for (let i = 0; i < t.length; i += 3) vol += dot(sub(t[i], o), cross(sub(t[i + 1], o), sub(t[i + 2], o)));
  if (vol < 0) for (let i = 0; i < t.length; i += 3) [t[i + 1], t[i + 2]] = [t[i + 2], t[i + 1]];
  return new Float32Array(t.flat());
}
const SAME = Math.cos(25 * Math.PI / 180), LOOSE = Math.cos(34 * Math.PI / 180);
/**
 * Group neighbouring triangles into the planes an artist would draw. Each plane gets one normal (so one tone) and one
 * number (so no line inside it). A triangle only joins a plane whose direction it really shares, so a tone never
 * contradicts the shadow cast on it: flattest seams first, and every member is checked against the new average.
 */
export function planes(arr, rings, keep) {
  const n = rings[0].length, K = rings.length - 1, at = i => [arr[i * 3], arr[i * 3 + 1], arr[i * 3 + 2]], count = arr.length / 3, F = count / 3, unit = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); };
  const N = [], U = [], big = []; for (let t = 0; t < F; t++) { const p = at(t * 3), c = cross(sub(at(t * 3 + 1), p), sub(at(t * 3 + 2), p)); N.push(c); U.push(unit(c)); big.push(Math.hypot(...c) > 1e-7); }
  const up = [...Array(F).keys()], kin = up.map(t => [t]), sum = N.map(v => [...v]), find = i => { while (up[i] !== i) i = up[i]; return i; }, seams = [], seam = (a, b) => { if (big[a] && big[b]) { const d = dot(U[a], U[b]); if (d > SAME) seams.push([d, a, b]); } else { const [lost, home] = big[a] ? [b, a] : [a, b]; up[find(lost)] = find(home); } };
  const quad = (k, i) => (k * n + (i + n) % n) * 2, cap = (e, i) => K * n * 2 + e * n + (i + n) % n, flip = (() => { const a = at(1), b = rings[0][1 % n]; return Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]) > 1e-5; })();
  // in every quad the first triangle touches the next column and ring k, the second the previous column and ring k+1
  for (let k = 0; k < K; k++) for (let i = 0; i < n; i++) { seam(quad(k, i), quad(k, i) + 1); seam(quad(k, i), quad(k, i + 1) + 1); if (k + 1 < K) seam(quad(k, i) + 1, quad(k + 1, i)); }
  for (let e = 0; e < 2; e++) for (let i = 0; i < n; i++) seam(cap(e, i), cap(e, i + 1));
  // a part that bends keeps last frame's planes as long as they still hold: regrouping every frame would flicker
  const old = keep?.grouping; if (old?.length === F) { const g = new Map(); old.forEach((h, t) => { if (big[t]) { const o = g.get(h) || g.set(h, { s: [0, 0, 0], t: [] }).get(h); o.t.push(t); N[t].forEach((v, k) => { o.s[k] += v; }); } }); let fine = true; for (const o of g.values()) { const u = unit(o.s); if (o.t.some(t => dot(U[t], u) < LOOSE)) { fine = false; break; } } if (fine) { seams.length = 0; for (const o of g.values()) for (const t of o.t) { up[t] = o.t[0]; sum[o.t[0]] = o.s; } for (let t = 0; t < F; t++) if (!big[t]) up[t] = old[t] === t || !big[old[t]] ? t : up[old[t]]; } }
  for (const [, a, b] of seams.sort((x, y) => y[0] - x[0])) { const x = find(a), y = find(b); if (x === y) continue; const m = sum[x].map((v, k) => v + sum[y][k]), u = unit(m); if (kin[x].every(t => dot(U[t], u) > SAME) && kin[y].every(t => dot(U[t], u) > SAME)) { up[y] = x; sum[x] = m; kin[x].push(...kin[y]); } }
  if (keep) keep.grouping = up.map((_, t) => find(t));
  // wrapped coordinates for hatching: distance round the block from its front, and distance along it
  const mean = r => [0, 1, 2].map(k => r.reduce((s, p) => s + p[k], 0) / n), o = mean(rings[0]), axis = unit(sub(mean(rings.at(-1)), o)), half = Math.ceil(n / 2), capU = [0, 1].map(e => { const v = [0, 0, 0]; for (let i = 0; i < n; i++) N[cap(e, i)].forEach((x, k) => { v[k] += x; }); return unit(v); });
  const wrap = rings.map(r => { const len = r.map((p, i) => Math.hypot(...sub(r[(i + 1) % n], p))), c = [0]; for (let i = 0; i < n; i++) c.push(c[i] + len[i]); const front = len[n - 1] / 2; return { len, u: r.map((_, i) => (i < half ? front + c[i] : front + c[i] - c[n])) }; });
  const hatchUv = new Float32Array(arr.length / 3 * 2), flipped = flip;
  const put = (v, x, y) => { hatchUv[v * 2] = x; hatchUv[v * 2 + 1] = y; };
  for (let k = 0; k < K; k++) for (let i = 0; i < n; i++) {
    const base = (k * n + i) * 6, end = R => (i === half - 1 ? wrap[R].u[i] + wrap[R].len[i] : wrap[R].u[(i + 1) % n]), c = [wrap[k].u[i], end(k), end(k + 1), wrap[k].u[i], end(k + 1), wrap[k + 1].u[i]], order = flipped ? [0, 2, 1, 3, 5, 4] : [0, 1, 2, 3, 4, 5];
    for (let j = 0; j < 6; j++) put(base + j, c[order[j]], dot(sub(at(base + j), o), axis));
  }
  for (let v = K * n * 6; v < arr.length / 3; v++) { const m = capU[v < K * n * 6 + n * 3 ? 0 : 1], t = unit(cross(m, Math.abs(m[0]) < 0.8 ? [1, 0, 0] : [0, 0, 1])), w = sub(at(v), o); put(v, dot(w, t), dot(w, cross(m, t))); }
  const normal = new Float32Array(arr.length), id = new Float32Array(count), no = new Map();
  for (let v = 0; v < count; v++) { const q = find(Math.floor(v / 3)); let c = no.get(q); if (c === undefined) no.set(q, c = no.size); normal.set(unit(sum[q]), v * 3); id[v] = c; }
  return { normal, id, hatchUv };
}
// the kite between neck, shoulders and mid back, folded along the spine
const TRAPEZIUS = { n0: [0, 1.74, -0.3], n1: [0.13, 1.72, -0.27], o1: [0.46, 1.52, -0.4], m1: [0.17, 1.16, -0.535], m0: [0, 1.2, -0.55], l0: [0, 0.6, -0.46], i0: [0, 1.66, -0.1], i1: [0, 0.64, -0.36], i2: [0.4, 1.5, -0.24] };
const TRAPEZIUS_FACES = ['n0 n1 o1 m1 m0', 'm0 m1 l0', 'n0 i0 n1', 'n1 i0 i2 o1', 'o1 i2 m1', 'm1 i2 i1 l0', 'i0 i1 i2'];
const map = (rings, f) => rings.map(r => r.map(f));

/** Static blocks for one set of proportions: joint -> list of ring stacks in that joint's own frame. */
function blocks(p) {
  const L = lengths(p), B = p.bulk, out = {}, T = p.torso, H = p.head, both = f => [f(1), f(-1)], F = p.form, m = (male, female) => male + (female - male) * F;
  const trunk = (rs, w) => map(rs, ([x, y, z]) => [x * w, y * T, z * (0.6 + 0.4 * B)]);
  out.head = [...headSolids(H, F), ...[1, -1].map(s => [ring(0.06, 0.02, -0.01, 0.07, { x: s * 0.305 }), ring(0.16, 0.035, 0.02, 0.09, { x: s * 0.33 }), ring(0.29, 0.04, 0.02, 0.12, { x: s * 0.345 })]).map(b => map(b, q => q.map(v => v * H)))];
  out.chest = [
    // ribcage: an egg, arched open at the front, sloping back to the neck
    [ring(0.2, m(0.47, 0.43), m(0.34, 0.31), m(0.3, 0.27), { fw: 0.36, fy: 0.36, by: 0.06 }), ring(0.6, m(0.59, 0.55), m(0.45, 0.42), m(0.39, 0.36), { fw: 0.5 }), ring(1.0, 0.635, 0.46, 0.425, { fw: 0.52 }), ring(1.36, 0.55, 0.255, 0.42), ring(1.64, 0.28, 0.06, 0.29)],
    ...both(s => [slab(s, m(0.8, 0.74), 0, m(0.47, 0.5), m(0.49, 0.45), { drop: 0.08 }), slab(s, m(0.93, 0.86), 0, m(0.6, 0.63), m(0.545, 0.655), { drop: 0.06, inner: m(1, 0.74), turn: m(0.72, 0.66) }), slab(s, 1.04, 0, m(0.596, 0.61), m(0.48, 0.63), { drop: m(0.047, 0.03), inner: m(1, 0.74), turn: m(0.72, 0.64) }), slab(s, 1.44, 0, 0.58, 0.24, { inner: m(1, 0.8), turn: m(0.72, 0.64) })]),
    ...both(s => [slab(s, 0.58, 0.16, 0.36, -0.37), slab(s, 0.88, 0.05, 0.54, -0.5, { inner: 0.9 }), slab(s, 1.24, 0.04, 0.62, -0.505, { inner: 0.9 }), slab(s, 1.53, 0.04, 0.54, -0.34)]),
  ].map(b => trunk(b, p.shoulders));
  out.chest.push(mesh(Object.fromEntries(Object.entries(TRAPEZIUS).map(([k, [x, y, z]]) => [k, [x * p.shoulders, y * T, z * (0.6 + 0.4 * B)]])), TRAPEZIUS_FACES));
  out.pelvis = [
    // basin: flares to the crest, narrows to the crotch, front rim lower than the sides
    [ring(-0.32, 0.1, 0.1, 0.2), ring(-0.14, 0.42, 0.27, 0.4, { fw: 0.42 }), ring(0.12, m(0.575, 0.6), 0.325, 0.42, { fw: 0.55 }), ring(0.4, m(0.535, 0.525), m(0.3, 0.28), m(0.32, 0.3), { fw: 0.6, fy: -0.17, by: -0.05 })],
    ...both(s => [slab(s, -0.5, 0.15, 0.5, -0.33, { drop: 0.06, inner: 0.9 }), slab(s, -0.35, 0.07, m(0.545, 0.575), m(-0.455, -0.5), { drop: 0.05, inner: 0.9, turn: 0.6 }), slab(s, -0.12, 0.015, m(0.565, 0.59), m(-0.505, -0.55), { inner: 0.88, turn: 0.6 }), slab(s, 0.12, 0.04, m(0.55, 0.57), m(-0.455, -0.48), { inner: 0.9, turn: 0.62 }), slab(s, 0.38, 0.1, 0.46, -0.31, { drop: 0.02 })]),
  ].map(b => trunk(b, p.hips));
  out.neck = [];
  for (const S of ['L', 'R']) {
    const s = S === 'L' ? 1 : -1, G = B * 1.06, limb = (rs, k, g = 1) => map(rs, ([x, y, z]) => [x * s * G * g, y * k, z * G * g]), a = p.arms, l = p.legs;
    out['arm' + S] = [
      // deep front to back, then flattening the other way at the elbow
      [ring(-0.08, 0.16, 0.19, 0.2), ring(-0.52, 0.16, 0.235, 0.225), ring(-1.0, 0.145, 0.165, 0.185), ring(-1.38, 0.185, 0.115, 0.14)],
      [ring(0.185, 0.1, 0.11, 0.12, { x: -0.01 }), ring(0.08, 0.205, 0.2, 0.21, { x: 0.03 }), ring(-0.2, 0.205, 0.245, 0.245, { x: 0.07 }), ring(-0.5, 0.125, 0.15, 0.15, { x: 0.105 }), ring(-0.74, 0.03, 0.04, 0.04, { x: 0.13 })],
    ].map(b => limb(b, a, m(1, 0.87)));
    out['fore' + S] = [];
    out['hand' + S] = [
      [ring(0.05, 0.06, 0.11, 0.11), ring(-0.1, 0.07, 0.15, 0.15), ring(-0.38, 0.055, 0.185, 0.195)],
      [ring(-0.375, 0.05, 0.18, 0.19), ring(-0.56, 0.045, 0.17, 0.165, { x: -0.03 }), ring(-0.77, 0.028, 0.09, 0.09, { x: -0.1 })],
      [ring(-0.06, 0.045, 0.13, -0.02, { x: -0.03 }), ring(-0.24, 0.05, 0.27, -0.13, { x: -0.045 }), ring(-0.46, 0.032, 0.32, -0.23, { x: -0.06 })],
    ].map(b => map(b, ([x, y, z]) => [x * s * m(1, 0.92), y * (0.5 + a / 2), z * m(1, 0.86)]));
    out['thigh' + S] = [[ring(0.2, 0.15, 0.17, 0.16, { x: 0.07 }), ring(-0.06, m(0.285, 0.325), m(0.3, 0.32), m(0.27, 0.3), { x: 0.05 }), ring(-0.5, m(0.295, 0.32), 0.36, m(0.3, 0.32), { x: m(0.035, 0.02) }), ring(-1.1, m(0.24, 0.245), 0.32, 0.235, { x: 0.01 }), ring(-1.6, m(0.185, 0.17), m(0.215, 0.205), 0.2), ring(-1.87, m(0.18, 0.165), 0.165, 0.2)]].map(b => limb(b, l));
    out['shin' + S] = [
      // calf high and outside, sharp shin in front, square ankle
      [ring(0.08, 0.175, 0.14, 0.19), ring(-0.2, 0.185, 0.155, 0.25, { fw: 0.4 }), ring(-0.52, m(0.215, 0.195), 0.135, m(0.33, 0.31), { fw: 0.22, x: 0.025 }), ring(-0.98, 0.16, 0.115, 0.22, { fw: 0.22, x: 0.01 }), ring(-1.5, m(0.1, 0.085), 0.09, m(0.13, 0.115)), ring(-1.78, m(0.13, 0.115), 0.1, m(0.14, 0.13))],
      [ring(0.17, 0.1, 0.19, 0, { fw: 0.7 }), ring(0.02, 0.135, 0.24, 0, { fw: 0.66 }), ring(-0.2, 0.08, 0.18, 0, { fw: 0.7 })],
    ].map(b => limb(b, l));
    const f = (z, w, top, tw, x = 0, base = -0.28) => [[x + w, base, z], [x + w * 0.96, base + Math.min(0.09, (top - base) * 0.55), z], [x * 0.4 - 0.02 + tw, top, z], [x * 0.4 - 0.02 - tw, top, z], [x - w * 0.96, base + Math.min(0.09, (top - base) * 0.55), z], [x - w, base, z]];
    out['foot' + S] = [map([f(-0.29, 0.1, -0.06, 0.07), f(-0.12, 0.135, 0.1, 0.1), f(0.12, 0.14, 0.09, 0.09, 0.01), f(0.5, 0.195, -0.11, 0.11, 0.03), f(0.64, 0.2, -0.165, 0.14, 0.03), f(0.86, 0.13, -0.215, 0.1, 0.01)], ([x, y, z]) => [x * s * m(1, 0.9), y, z * m(1, 0.95)])];
  }
  return { out, L };
}

export class Figure {
  /** base: a different number for each doll on screen (0-13), so lines appear where two of them overlap */
  constructor(base = 0) {
    this.base = base * 62; this.root = new THREE.Group();
    this.parts = {}; // joint -> { group, meshes, edges }
    this.ghostMat = new LineMaterial({ color: 0x1b1a18, linewidth: 1, transparent: true, opacity: 0.22, depthTest: false });
    this.flat = new THREE.MeshBasicMaterial({ color: 0xfffdf8 });
    this.tones = new THREE.DataTexture(new Uint8Array(4), 1, 1, THREE.RedFormat);
    this.ghost = false; this.stage = 5; this.count = this.base;
    for (const n of NAMES) {
      const lit = hurtBody(new THREE.MeshToonMaterial({ color: 0xffffff }));
      const group = new THREE.Group(); group.name = n; this.root.add(group);
      this.parts[n] = { group, lit, solids: [] };
    }
    this.hurt = {}; // joint -> { bumps, warp } from wound()
    this.live = {}; // rebuilt every time the pose changes, in world space
    for (const [k, owner] of [['waist', 'chest'], ['neck', 'neck'], ['yokeL', 'chest'], ['yokeR', 'chest']]) this.live[k] = this.solid(this.root, owner, null);
    for (const k of ['foreL', 'foreR']) { this.live[k] = this.solid(this.parts[k].group, k, null); this.live[k].own = true; } // moves with its joint, rebuilt only when the twist changes
    this.setTones(3);
  }
  solid(parent, joint, rings) {
    const lit = this.parts[joint].lit, mesh = new THREE.Mesh(new THREE.BufferGeometry(), lit);
    mesh.castShadow = mesh.receiveShadow = true; mesh.userData = { joint, lit }; mesh.frustumCulled = false; mesh.layers.enable(BODY);
    const ghost = new LineSegments2(new LineSegmentsGeometry(), this.ghostMat);
    ghost.frustumCulled = false; ghost.layers.set(OVER); ghost.raycast = () => {};
    const s = { mesh, ghost, stale: true, no: this.count++ % 900, rings, part: this.parts[joint].solids.length }, home = this.parts[joint].group;
    const toHome = new THREE.Matrix4(); mesh.onBeforeRender = (r, sc, cam, geo, mat) => { if (mat !== lit || !lit.userData.hurt.hMarks.value) return; if (mesh.parent === home) toHome.identity(); else toHome.copy(home.matrix).invert(); lit.userData.hurt.hHome.value.copy(toHome); lit.uniformsNeedUpdate = true; };
    if (rings) this.reshape(s, rings);
    parent.add(mesh, ghost); this.parts[joint].solids.push(s);
    return s;
  }
  /** frame: where the joint is, for parts that are built in the pose's own space */
  reshape(s, rings, frame) {
    const joint = s.mesh.userData.joint, hurt = this.hurt[joint]; if (hurt?.warp && !frame) rings = typeof hurt.warp === 'function' ? rings.map(r => r.map(hurt.warp)) : rings.arr ? twistHead(rings, hurt.warp, s.kind) : rings;
    const base = rings.arr || loft(rings); let data = rings.arr ? rings : { arr: base, ...planes(base, rings, frame ? s : null) }; if (hurt?.bumps.length && !frame) data = dent(data, hurt.bumps); // soft parts between the masses only bruise
    const { arr, normal, id, hatchUv } = data, g = s.mesh.geometry, j = NAMES.indexOf(joint) + 1;
    const put = (k, a, n) => { const o = g.attributes[k]; if (o?.array.length === a.length) { o.array.set(a); o.needsUpdate = true; } else g.setAttribute(k, new THREE.BufferAttribute(a.slice(), n)); };
    put('position', arr, 3); put('normal', normal, 3); put('hatchUv', hatchUv, 2); put('pid', id.map(v => s.no * 70 + v), 1); put('jid', new Float32Array(id.length).fill(j), 1);
    g.computeBoundingSphere(); g.computeBoundingBox(); s.stale = true; if (this.ghost) this.outline(s);
  }
  outline(s) { if (!s.stale) return; s.stale = false; const e = new THREE.EdgesGeometry(s.mesh.geometry, 21); s.ghost.geometry.dispose(); s.ghost.geometry = new LineSegmentsGeometry(); s.ghost.geometry.setPositions(e.attributes.position.array); e.dispose(); }
  build(p) {
    this.count = this.base + 6; const { out } = blocks(p), live = new Set(Object.values(this.live));
    for (const n of NAMES) {
      const part = this.parts[n];
      for (const s of part.solids) if (!live.has(s)) { part.group.remove(s.mesh, s.ghost); s.mesh.geometry.dispose(); s.ghost.geometry.dispose(); }
      part.solids = part.solids.filter(s => live.has(s));
      out[n].forEach((b, i) => { const s = this.solid(part.group, n, null); s.kind = i; s.rings = b; this.reshape(s, b); });
    }
    this.show();
  }
  pose(W, P, p) {
    for (const n of NAMES) { this.parts[n].group.position.copy(W[n].p); this.parts[n].group.quaternion.copy(W[n].q); }
    const at = (n, r) => r.map(v => new V(...v).applyQuaternion(W[n].q).add(W[n].p)), arr = r => r.map(v => v.toArray());
    const F = p.form, m = (male, female) => male + (female - male) * F, T = p.torso, B = p.bulk, D = 0.6 + 0.4 * B, tr = (r, w) => r.map(([x, y, z]) => [x * w, y * T, z * D]);
    // waist: hangs between ribcage and pelvis, bulging a little where the two masses pinch it
    const top = at('chest', tr(ring(0.58, m(0.49, 0.455), m(0.372, 0.345), m(0.33, 0.3), { fw: 0.44 }), p.shoulders)), low = at('pelvis', tr(ring(0.16, 0.5, 0.3, 0.33, { fw: 0.5 }), p.hips));
    const c = top.concat(low).reduce((a, v) => a.add(v), new V()).divideScalar(16);
    const mid = top.map((v, i) => { const o = v.clone().add(low[i]).multiplyScalar(0.5), gap = v.distanceTo(low[i]); return o.sub(c).multiplyScalar(m(0.98, 0.86) + 0.16 * Math.max(0, 1 - gap / (0.8 * T))).add(c); });
    this.reshape(this.live.waist, [arr(low), arr(mid), arr(top)], W.chest);
    // neck: a cylinder set forward into the shoulders
    this.reshape(this.live.neck, [arr(at('chest', ring(1.4 * T, m(0.27, 0.23) * B, 0.17, 0.24))), arr(at('neck', ring(0.2, m(0.235, 0.185) * B, m(0.21, 0.175), m(0.235, 0.2)))), arr(at('head', ring(0.14, m(0.225, 0.185) * B, m(0.12, 0.1), m(0.3, 0.27))))], W.neck);
    for (const S of ['L', 'R']) {
      const s = S === 'L' ? 1 : -1, inv = W.chest.q.clone().invert(), sh = W['arm' + S].p.clone().sub(W.chest.p).applyQuaternion(inv);
      const six = (x, y, z, h, d) => [[x, y + h, z + d * 0.5], [x, y + h * 0.2, z + d], [x, y - h, z + d * 0.8], [x, y - h, z - d * 0.8], [x, y + h * 0.2, z - d], [x, y + h, z - d * 0.5]];
      // shoulder yoke: trapezius and collarbone wedge from neck to joint
      this.reshape(this.live['yoke' + S], [six(s * 0.08, 1.68 * T, -0.12, m(0.2, 0.15), m(0.2, 0.17)), six(s * 0.38 * p.shoulders, 1.53 * T, -0.06, m(0.13, 0.1), m(0.24, 0.2)), six(sh.x * 0.98, sh.y + 0.05, sh.z, 0.11, 0.16)].map(r => arr(at('chest', r))), W.chest);
      // forearm: broad side to side at the elbow, edge-on at the wrist, following the twist of the hand
      const tw = -(fromQuat('hand' + S, P.q['hand' + S])[2] || 0) * THREE.MathUtils.DEG2RAD * s, a = p.arms;
      const turn = (r, k) => { const co = Math.cos(tw * k), si = Math.sin(tw * k); return r.map(([x, y, z]) => [(x * co - z * si) * B * m(1, 0.87), y * a, (x * si + z * co) * B * m(1, 0.87)]); };
const key = Math.round(tw * 60) + '|' + [a, B, F].join() + '|' + (this.hurt['fore' + S]?.key || ''), arm = this.live['fore' + S]; if (arm.key !== key) { arm.key = key; this.reshape(arm, [turn(ring(0.08, 0.17, 0.11, 0.15), 0), turn(ring(-0.25, 0.215, 0.17, 0.165), 0.1), turn(ring(-0.62, 0.165, 0.155, 0.145), 0.45), turn(ring(-1.1, 0.075, 0.125, 0.125), 1)]); }
    }
  }
  /**
   * Show wounds: joint -> list from damage.js. Spots are first moved onto the drawn surface. Call it when something
   * changed, after pose(); an empty object heals everything.
   */
  wound(by) {
    for (const n of NAMES) {
      const list = by[n] || [], had = this.hurt[n], u = this.parts[n].lit.userData.hurt, marks = list.filter(w => (w.kind === 'bruise' || w.kind === 'scrape') && w.strength > 0.02).sort((a, b) => b.size - a.size || a.seed - b.seed).slice(0, 8);
      for (const w of list) if (!w.seat) w.seat = this.seat(n, w.at, w.normal);
      u.hMarks.value = marks.length; marks.forEach((w, i) => { const { at, normal } = w.seat, sink = w.kind === 'bruise' ? Math.min(0.05, w.day * 0.006) : 0; u.hMarkA.value[i].set(at[0], at[1] - sink, at[2], w.r); u.hMarkB.value[i].set(w.kind === 'bruise' ? 0 : 1, w.strength, w.day, w.seed); u.hMarkN.value[i].set(...normal); if (w.dir) u.hMarkD.value[i].set(...w.dir).addScaledVector(u.hMarkN.value[i], -u.hMarkN.value[i].dot(u.hMarkD.value[i])).normalize(); }); this.parts[n].lit.uniformsNeedUpdate = true;
      const bumps = list.filter(w => w.height > 0.006).map(w => ({ at: w.seat.at, normal: w.seat.normal, r: w.r, h: w.height })), breaks = list.filter(w => w.kind === 'break'); for (const w of breaks) if (w.shape === 'flat') bumps.push({ at: w.seat.at, normal: w.seat.normal, r: n === 'head' ? 0.13 : 0.3, h: -(n === 'head' ? 0.03 : 0.07) * w.size });
      const warp = bend(n, breaks), key = JSON.stringify([bumps.map(b => [b.at.map(x => x.toFixed(2)), b.h.toFixed(3), b.r.toFixed(2)]), breaks.map(w => [w.shape, w.size.toFixed(2)])]);
      if ((had?.key || '[[],[]]') === key) continue; this.hurt[n] = { bumps, warp, key }; for (const s of this.parts[n].solids) if (s.rings) this.reshape(s, s.rings);
    }
  }
  /** The point of the drawn surface nearest to a spot in a joint's frame. */
  seat(n, at, normal) {
    const g = this.parts[n].group, home = new THREE.Matrix4().compose(g.position, g.quaternion, new V(1, 1, 1)).invert(), p = new V(...at), want = new V(...normal), tri = new THREE.Triangle(), q = new V(), m = new V(); let best = 1e9, out = { at: [...at], normal: [...normal] };
    for (const s of this.parts[n].solids) { const P = s.mesh.geometry.attributes.position, N = s.mesh.geometry.attributes.normal; if (!P) continue; for (let i = 0; i < P.count; i += 3) { tri.setFromAttributeAndIndices(P, i, i + 1, i + 2); m.fromBufferAttribute(N, i); if (!s.rings && !s.own) { for (const v of [tri.a, tri.b, tri.c]) v.applyMatrix4(home); m.transformDirection(home); } tri.closestPointToPoint(p, q); const d = q.distanceTo(p) + 0.12 * (1 - m.dot(want)) + (q.clone().sub(p).dot(want) < -0.03 ? 0.05 : 0); if (d < best) { best = d; out = { at: q.toArray(), normal: m.toArray() }; } } }
    return out;
  }
  /** 1 gesture, 2 three masses, 3 wedged torso, 4 limbs, 5 planes and light */
  show(stage = this.stage) {
    this.stage = stage;
    const limb = n => JOINTS[n].side, first = n => !['pelvis', 'chest', 'head'].includes(n), live = new Set(['waist', 'neck', 'yokeL', 'yokeR'].map(k => this.live[k]));
    for (const n of NAMES) for (const s of this.parts[n].solids) {
      const on = stage >= 4 || (!limb(n) && (stage === 3 || (stage === 2 && !first(n) && !live.has(s))));
      s.mesh.visible = on; s.ghost.visible = on && this.ghost; if (s.ghost.visible) this.outline(s);
      s.mesh.material = stage === 5 ? s.mesh.userData.lit : this.flat;
    }
  }
  setTones(n) {
    const steps = { 2: [0, 0, 0, 0, 1, 1, 1, 1], 3: [0, 0, 0, 0, 0.5, 0.5, 1, 1], 5: [0, 0, 0, 0, 0.28, 0.52, 0.78, 1], smooth: [0, 0, 0, 0, 0.34, 0.66, 0.92, 1] }[n];
    this.tones.dispose(); this.tones = new THREE.DataTexture(new Uint8Array(steps.map(v => v * 255)), 8, 1, THREE.RedFormat);
    this.tones.minFilter = this.tones.magFilter = n === 'smooth' ? THREE.LinearFilter : THREE.NearestFilter; this.tones.needsUpdate = true;
    for (const n of NAMES) { this.parts[n].lit.gradientMap = this.tones; this.parts[n].lit.needsUpdate = true; }
  }
  select(name, tint) { for (const n of NAMES) { const m = this.parts[n].lit; m.emissive.set(n === name ? tint : 0); m.emissiveIntensity = 0.3; } }
  meshes() { return NAMES.flatMap(n => this.parts[n].solids.map(s => s.mesh)); }
}
