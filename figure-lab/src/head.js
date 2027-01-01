// The head in planes: forehead, temples, eye sockets, cheekbones, muzzle, jaw, and the sides and back of the skull,
// in the tradition of the planar heads used in drawing classes. Own simplification, one closed mesh plus nose, eyes and lips.
// Head-heights, origin at the head joint. Written for the figure's left half; '-' in front of a name means the mirrored point.
const M = (a, b, f) => a + (b - a) * f;
const SKULL = {
  a0: [0, 0.752, -0.05], a1: [0, 0.734, 0.215], a2: [0, 0.53, 0.378], a3: [0, 0.352, 0.405], a4: [0, 0.285, 0.372], a5: [0, 0.03, 0.4], a6: [0, -0.065, 0.418], a7: [0, -0.138, 0.385], a8: [0, -0.185, 0.418], a9: [0, -0.24, 0.372], b1: [0, -0.13, 0.06], c1: [0, 0.712, -0.3], c2: [0, 0.42, -0.47], c3: [0, 0.17, -0.42], c4: [0, 0.03, -0.27],
  h1: [0.13, 0.714, 0.205], h2: [0.175, 0.53, 0.345], h3: [0.155, 0.357, 0.388], h4: [0.268, 0.34, 0.285], e1: [0.05, 0.268, 0.33], e2: [0.235, 0.248, 0.258], k1: [0.072, 0.165, 0.358], k2: [0.185, 0.15, 0.358], k3: [0.29, 0.165, 0.245], k4: [0.32, 0.14, 0],
  t1: [0.222, 0.712, 0.05], t2: [0.295, 0.55, 0.16], t3: [0.335, 0.5, -0.08], t4: [0.326, 0.3, -0.03], n1: [0.085, 0.035, 0.368], m1: [0.125, -0.07, 0.338], j1: [0.235, 0.025, 0.232], j2: [0.262, -0.075, -0.01], j3: [0.17, -0.185, 0.25], d1: [0.075, -0.145, 0.372], d2: [0.088, -0.215, 0.358],
  s1: [0.232, 0.722, -0.14], s2: [0.18, 0.7, -0.28], s3: [0.315, 0.47, -0.28], s4: [0.17, 0.43, -0.455], s5: [0.155, 0.18, -0.405], s6: [0.3, 0.17, -0.25], s7: [0.17, 0.03, -0.24],
};
const SKULL_FACES = ['a0 a1 h1 t1 s1', 'a0 s1 s2 c1', 'a1 a2 h2 h1', 'a2 a3 h3 h2', 'h1 h2 t2 t1', 'h2 h3 h4 t2', 't1 t2 t3 s1', 't2 h4 t4 t3', 'h3 a3 a4 e1', 'h3 e1 e2 h4', 'e1 k1 k2 e2', 'e2 k2 k3', 'h4 e2 k3', 'h4 k3 k4 t4', 'a4 a5 n1 k1', 'a4 k1 e1', 'n1 m1 k2 k1', 'k2 m1 j1', 'k2 j1 k3', 'a5 a6 m1 n1', 'a6 a7 d1 m1', 'a7 a8 d2 d1', 'a8 a9 d2', 'm1 d1 d2 j3 j1', 'j1 j3 j2', 'k3 j1 j2 k4', 'a9 b1 j3 d2', 'b1 j2 j3', 't3 t4 s6 s3', 't4 k4 s6', 's1 t3 s3 s2', 'c1 s2 s4 c2', 'c2 s4 s5 c3', 's2 s3 s4', 's3 s6 s5 s4', 'c3 s5 s7 c4', 's5 s6 s7', 'k4 j2 s7 s6', 'b1 c4 s7 j2'];
const NOSE = { r1: [0.026, 0.3, 0.374], r2: [0.034, 0.115, 0.475], r3: [0.04, 0.066, 0.5], r4: [0.03, 0.03, 0.478], w1: [0.076, 0.098, 0.392], w2: [0.078, 0.036, 0.402], q1: [0.052, 0.285, 0.33], g1: [0.05, 0.285, 0.27], g2: [0.07, 0.036, 0.27] };
const NOSE_FACES = ['r1 r2 -r2 -r1', 'r2 r3 -r3 -r2', 'r3 r4 -r4 -r3', 'r4 w2 -w2 -r4', 'r1 q1 w1 r2', 'r2 w1 w2 r4 r3', 'q1 g1 g2 w2 w1', 'g1 -g1 -g2 g2', 'r1 -r1 -q1 q1', 'q1 -q1 -g1 g1', 'w2 g2 -g2 -w2'];
const LIPS = { lu: [0.032, -0.03, 0.445], lm: [0.032, -0.064, 0.433], ll: [0.034, -0.104, 0.44], lc: [0.1, -0.066, 0.358], bu: [0.03, -0.03, 0.35], bl: [0.03, -0.104, 0.35] };
const LIP_FACES = ['lu -lu -lm lm', 'lu lm lc', 'lm -lm -ll ll', 'lm ll lc', 'lu -lu -bu bu', 'lu lc bu', 'll -ll -bl bl', 'll lc bl', 'bu -bu -bl bl', 'bu lc bl'];
// one eye: upper lid, lower lid, corners. Its own block, so the lid catches light inside the socket
const EYE = { ti: [0.1, 0.29, 0.335], to: [0.175, 0.285, 0.322], ri: [0.1, 0.25, 0.366], ro: [0.172, 0.246, 0.352], bi: [0.105, 0.208, 0.35], bo: [0.168, 0.206, 0.34], ci: [0.062, 0.248, 0.335], co: [0.215, 0.246, 0.298], zi: [0.1, 0.248, 0.27], zo: [0.18, 0.246, 0.25] };
const EYE_FACES = ['ti to ro ri', 'ri ro bo bi', 'ci ti ri', 'ci ri bi', 'co ro to', 'co bo ro', 'ti zi zo to', 'ci zi ti', 'co to zo', 'bi bo zo zi', 'ci bi zi', 'co zo bo'];

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
/** Faces by name -> { arr, normal, id, hatchUv }: one tone and one number per face, all facing outward. mirror: build both halves. */
export function mesh(points, faces, { mirror = true } = {}) {
  const at = n => { const m = n[0] === '-', p = points[m ? n.slice(1) : n]; return m ? [-p[0], p[1], p[2]] : p; }, flip = n => (points[n.replace('-', '')][0] === 0 ? n : n[0] === '-' ? n.slice(1) : '-' + n), list = [];
  for (const f of faces) { const a = f.split(' '); list.push(a); if (mirror) { const b = a.map(flip); if (!b.every(n => a.includes(n))) list.push(b); } }
  // wind all faces the same way round, starting from the first, then turn the whole mesh outward
  const edge = new Map(); list.forEach((f, i) => f.forEach((a, k) => { const b = f[(k + 1) % f.length], key = [a, b].sort().join(); (edge.get(key) || edge.set(key, []).get(key)).push([i, a]); }));
  const open = [...edge].filter(([, v]) => v.length !== 2).map(([k]) => k), done = new Set([0]), todo = [0], turn = f => { f.reverse(); f.unshift(f.pop()); }, starts = (f, a, b) => f[(f.indexOf(a) + 1) % f.length] === b;
  while (todo.length) { const i = todo.pop(), f = list[i]; f.forEach((a, k) => { const b = f[(k + 1) % f.length]; for (const [j] of edge.get([a, b].sort().join())) if (!done.has(j)) { if (starts(list[j], a, b)) turn(list[j]); done.add(j); todo.push(j); } }); }
  let vol = 0; for (const f of list) for (let k = 1; k < f.length - 1; k++) vol += dot(at(f[0]), cross(at(f[k]), at(f[k + 1]))); if (vol < 0) for (const f of list) turn(f);
  const unit = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); }, N = list.map(f => { let s = [0, 0, 0]; for (let k = 1; k < f.length - 1; k++) s = s.map((x, i) => x + cross(sub(at(f[k]), at(f[0])), sub(at(f[k + 1]), at(f[0])))[i]); return s; }), ids = list.map((_, i) => i);
  // halves that meet nearly flat on the midline are one plane
  for (let i = 0; i + 1 < list.length; i++) { const a = unit(N[i]), b = unit(N[i + 1]); if (Math.abs(a[0] + b[0]) < 1e-6 && Math.abs(a[1] - b[1]) < 1e-6 && Math.abs(a[0]) < 0.2 && list[i].filter(n => list[i + 1].includes(n)).length >= 2) { const s = N[i].map((x, k) => x + N[i + 1][k]); N[i] = N[i + 1] = s; ids[i + 1] = ids[i]; } }
  const no = new Map(), arr = [], normal = [], id = [], hatchUv = [];
  list.forEach((f, i) => { const n = unit(N[i]), v = no.get(ids[i]) ?? no.set(ids[i], no.size).get(ids[i]); for (let k = 1; k < f.length - 1; k++) { const tri = [at(f[0]), at(f[k]), at(f[k + 1])], mid = Math.atan2(tri.reduce((s, p) => s + p[0], 0), tri.reduce((s, p) => s + p[2], 0) + 0.02); for (const p of tri) { let a = Math.atan2(p[0], p[2] + 0.02); if (a - mid > Math.PI) a -= 2 * Math.PI; if (mid - a > Math.PI) a += 2 * Math.PI; arr.push(...p); normal.push(...n); id.push(v); hatchUv.push(a * 0.34, p[1]); } } });
  return { arr: new Float32Array(arr), normal: new Float32Array(normal), id: new Float32Array(id), hatchUv: new Float32Array(hatchUv), open, count: no.size };
}
const shift = (points, f) => Object.fromEntries(Object.entries(points).map(([k, p]) => [k, f(p, k)]));
/** All solids of the head for a size H and a build F (0 male, 1 female). */
export function headSolids(H, F) {
  // the female head: softer brow, narrower jaw and chin, smaller nose, fuller lips
  const face = ([x, y, z], k) => { const low = Math.min(1, Math.max(0, (0.12 - y) / 0.3)), front = z > 0.2 ? 1 : 0; let X = x * (1 - F * 0.17 * low), Y = y + F * 0.008 * low, Z = z - F * 0.012 * low * front; if (/^(a3|h3|h4)$/.test(k)) { Z -= 0.003 * F; Y += 0.008 * F; } return [X * H, Y * H, Z * H]; };
  const nose = ([x, y, z]) => [x * M(1, 0.84, F) * H, (y + F * 0.01) * H, (z > 0.36 ? 0.36 + (z - 0.36) * M(1, 0.84, F) : z) * H], lips = ([x, y, z]) => [x * M(1, 0.9, F) * H, (-0.066 + (y + 0.066) * M(1, 1.18, F) + 0.004 * F) * H, (z - 0.012 * F * (z > 0.36 ? 0.4 : 1)) * H], eye = s => ([x, y, z]) => [x * s * H, (0.248 + (y - 0.248) * M(1, 1.15, F)) * H, z * H];
  return [mesh(shift(SKULL, face), SKULL_FACES), mesh(shift(NOSE, nose), NOSE_FACES), mesh(shift(LIPS, lips), LIP_FACES), ...[1, -1].map(s => mesh(shift(EYE, eye(s)), EYE_FACES, { mirror: false }))];
}
