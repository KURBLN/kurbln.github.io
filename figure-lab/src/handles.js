// Rotation rings drawn at the selected joint, always the same size on screen.
import * as THREE from 'three';
import { LineSegments2 } from '../lib/LineSegments2.js';
import { LineSegmentsGeometry } from '../lib/LineSegmentsGeometry.js';
import { LineMaterial } from '../lib/LineMaterial.js';
import { OVER } from './ink.js';
import { toScreen, makeLens } from './lens.js';
const V = THREE.Vector3, N = 72, AXES = { x: new V(1, 0, 0), y: new V(0, 1, 0), z: new V(0, 0, 1) }, COLORS = { x: 0xd23a26, y: 0x1f6fd6, z: 0x1c8a4a };
export const RING_NAMES = {
  mass: { x: 'Bend', y: 'Turn', z: 'Tilt' }, limb: { x: 'Swing', y: 'Roll', z: 'Raise' }, elbow: { x: 'Bend' }, knee: { x: 'Bend' },
  hand: { z: 'Curl', x: 'Side to side', y: 'Twist' }, foot: { x: 'Point', y: 'Turn out', z: 'Roll' },
};
const line = (color, w, o) => { const l = new LineSegments2(new LineSegmentsGeometry(), new LineMaterial({ color, linewidth: w, transparent: true, opacity: o, depthTest: false })); l.frustumCulled = false; l.layers.set(OVER); l.raycast = () => {}; return l; };
const fill = (l, pts) => { l.geometry.dispose(); l.geometry = new LineSegmentsGeometry(); l.visible = pts.length > 0; if (pts.length) l.geometry.setPositions(pts); };

export class Handles {
  constructor() {
    this.group = new THREE.Group(); this.rings = {}; this.on = false; this.hot = null; this.swept = null; this.at = new V(); this.quat = new THREE.Quaternion(); this.kind = 'mass'; this.lens = makeLens(); this.radius = 78;
    for (const a in AXES) { const r = { halo: line(0xfffaf0, 7, 0.75), back: line(COLORS[a], 1.5, 0.45), front: line(COLORS[a], 3.5, 1) }; r.halo.renderOrder = 19; r.back.renderOrder = 20; r.front.renderOrder = 21; this.rings[a] = r; this.group.add(r.halo, r.back, r.front); }
    this.sweep = line(0x1b1a18, 2, 0.9); this.sweep.renderOrder = 22; this.group.add(this.sweep);
  }
  place(at, quat, kind) { this.at.copy(at); if (!this.swept) this.quat.copy(quat); this.kind = kind; }
  axis(a) { return AXES[a].clone().applyQuaternion(this.quat); }
  point(a, t) { // ring point in world space
    const [u, v] = { x: ['y', 'z'], y: ['z', 'x'], z: ['x', 'y'] }[a];
    return AXES[u].clone().multiplyScalar(Math.cos(t)).addScaledVector(AXES[v], Math.sin(t)).applyQuaternion(this.quat).multiplyScalar(this.size).add(this.at);
  }
  /** Rebuild for the current view. h is the stage height in CSS pixels. */
  update(camera, h) {
    this.group.visible = this.on; if (!this.on) return;
    const depth = this.at.clone().sub(camera.position).dot(camera.getWorldDirection(new V())), names = RING_NAMES[this.kind];
    this.size = this.radius * 2 * depth * Math.tan(camera.fov * Math.PI / 360) / h;
    const eye = camera.position.clone().sub(this.at).normalize();
    for (const a in this.rings) {
      const r = this.rings[a], front = [], back = [], show = names[a] && (!this.swept || this.swept.a === a); r.halo.visible = r.back.visible = r.front.visible = !!show; if (!show) continue;
      const flat = Math.abs(this.axis(a).dot(eye)) > 0.93;
      for (let i = 0; i < N; i++) { const p = this.point(a, i / N * 2 * Math.PI), q = this.point(a, (i + 1) / N * 2 * Math.PI), near = flat || p.clone().add(q).multiplyScalar(0.5).sub(this.at).dot(eye) > -0.02 * this.size; (near ? front : back).push(...p.toArray(), ...q.toArray()); }
      fill(r.front, front); fill(r.halo, front); fill(r.back, back); const hot = this.hot === a; r.front.material.linewidth = hot ? 6 : 3.5; r.halo.material.linewidth = hot ? 10 : 7;
    }
    const s = this.swept, pts = [];
    if (s) { for (const t of [s.from, s.from + s.by]) pts.push(...this.at.toArray(), ...this.point(s.a, t).toArray()); const n = Math.max(1, Math.ceil(Math.abs(s.by) / 0.09)); for (let i = 0; i < n; i++) for (const k of [i, i + 1]) pts.push(...this.point(s.a, s.from + s.by * k / n).sub(this.at).multiplyScalar(0.55).add(this.at).toArray()); }
    fill(this.sweep, pts);
  }
  /** Nearest ring to a pointer: { a, t, dist, dir } with dir the ring's screen direction there. */
  pick(camera, x, y, w, h, reach) {
    if (!this.on || !this.size) return null; let best = null;
    const px = p => { const q = p.applyMatrix4(camera.matrixWorldInverse), [X, Y] = toScreen(q.x / -q.z, q.y / -q.z, this.lens); return [(X + 1) / 2 * w, (1 - Y) / 2 * h]; }, eye = camera.position.clone().sub(this.at).normalize();
    for (const a of Object.keys(RING_NAMES[this.kind])) for (let i = 0; i < N; i++) {
      const t = i / N * 2 * Math.PI, p = this.point(a, t), behind = p.clone().sub(this.at).dot(eye) < -0.05 * this.size, [X, Y] = px(p), d = Math.hypot(X - x, Y - y) + (behind ? 5 : 0);
      if (d < reach && (!best || d < best.dist)) { const [U, S] = px(this.point(a, t + 0.05)), l = Math.hypot(U - X, S - Y) || 1; best = { a, t, dist: d, dir: [(U - X) / l, (S - Y) / l] }; }
    }
    return best;
  }
}
