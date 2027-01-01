// Deforming the block figure: lumps and dents raise new facets in a plane, breaks bend a limb, a nose or a jaw.
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], unit = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); };
const MAX = 70; // line numbers per block, see figure.js

/** data: { arr, normal, id, hatchUv }; bumps: [{ at, normal, r, h }], h > 0 swells, h < 0 flattens. Returns new data. */
export function dent(data, bumps) {
  let tris = []; for (let i = 0; i < data.id.length; i += 3) tris.push({ p: [0, 1, 2].map(k => Array.from(data.arr.slice((i + k) * 3, (i + k) * 3 + 3))), u: [0, 1, 2].map(k => [data.hatchUv[(i + k) * 2], data.hatchUv[(i + k) * 2 + 1]]), n: Array.from(data.normal.slice(i * 3, i * 3 + 3)), id: data.id[i] });
  const mid = (a, b) => a.map((v, k) => (v + b[k]) / 2), far = (a, b, c) => { const d = sub(b, a), t = Math.max(0, Math.min(1, dot(sub(c, a), d) / (dot(d, d) || 1))); return Math.hypot(...sub(c, a.map((v, k) => v + d[k] * t))); };
  // whether an edge is split depends on the edge alone, so both neighbours agree and no crack can open
  const cut = (a, b) => { const l = Math.hypot(...sub(a, b)); return bumps.some(m => l > m.r * 0.72 && far(a, b, m.at) < m.r * 1.02); };
  for (let round = 0; round < 5; round++) {
    const next = []; let any = false;
    for (const t of tris) { const c = [0, 1, 2].map(k => cut(t.p[k], t.p[(k + 1) % 3])), n = c[0] + c[1] + c[2]; if (!n) { next.push(t); continue; } any = true;
      const k = n === 1 ? c.indexOf(true) : n === 2 ? (c.indexOf(false) + 1) % 3 : 0, i = [k, (k + 1) % 3, (k + 2) % 3], [A, B, C] = i.map(j => t.p[j]), [a, b, d] = i.map(j => t.u[j]), ab = mid(A, B), bc = mid(B, C), ca = mid(C, A), uab = mid(a, b), ubc = mid(b, d), uca = mid(d, a), put = (p, u) => next.push({ ...t, p, u });
      if (n === 1) { put([A, ab, C], [a, uab, d]); put([ab, B, C], [uab, b, d]); } else if (n === 2) { put([ab, B, bc], [uab, b, ubc]); put([A, ab, bc], [a, uab, ubc]); put([A, bc, C], [a, ubc, d]); } else { put([A, ab, ca], [a, uab, uca]); put([ab, B, bc], [uab, b, ubc]); put([ca, bc, C], [uca, ubc, d]); put([ab, bc, ca], [uab, ubc, uca]); }
    }
    tris = next; if (!any || tris.length > 900) break;
  }
  const move = (p, n0) => { let q = p; for (const m of bumps) { const d = Math.hypot(...sub(p, m.at)) / m.r; if (d >= 1) continue; const k = m.h * (m.h > 0 ? (1 - d * d) ** 1.5 : 1 - d * d); q = q.map((v, i) => v + m.normal[i] * k); } return q; };
  let top = 0; for (const t of tris) top = Math.max(top, t.id); const groups = [];
  for (const t of tris) { const q = t.p.map(p => move(p)); if (q.every((v, i) => v === t.p[i])) continue; t.p = q; const c = cross(sub(q[1], q[0]), sub(q[2], q[0])), l = Math.hypot(...c); if (l < 1e-9) continue; const n = c.map(x => x / l); if (dot(n, t.n) > 0.985) continue;
    // facets of one lump that lean the same way share a tone; when numbers run out the nearest direction takes them
    let g = groups.find(o => dot(o.n, n) > 0.965); if (!g && top + groups.length + 1 < MAX - 1) { g = { n, sum: [0, 0, 0], id: top + groups.length + 1 }; groups.push(g); } if (!g) g = groups.reduce((a, b) => (dot(b.n, n) > dot(a.n, n) ? b : a), groups[0]); if (g) { g.sum = g.sum.map((x, k) => x + c[k]); t.g = g; } else t.n = n; }
  const F = tris.length, out = { arr: new Float32Array(F * 9), normal: new Float32Array(F * 9), id: new Float32Array(F * 3), hatchUv: new Float32Array(F * 6) };
  tris.forEach((t, i) => { const n = t.g ? unit(t.g.sum) : t.n; for (let k = 0; k < 3; k++) { out.arr.set(t.p[k], i * 9 + k * 3); out.normal.set(n, i * 9 + k * 3); out.id[i * 3 + k] = t.g ? t.g.id : t.id; out.hatchUv.set(t.u[k], i * 6 + k * 2); } }); return out;
}

// where long bones give way (a ring of the block, so the corner is clean) and how long they are
const BONE = { arm: [-1.0, -1.38], fore: [-0.62, -1.1], thigh: [-1.1, -1.87], shin: [-0.98, -1.78] };
/** Breaks of one joint -> function that moves points of its blocks, or null. Ends stay put, so joints hold together. */
export function bend(joint, breaks) {
  const key = joint.replace(/[LR]$/, ''), limb = BONE[key], b = breaks.find(w => w.shape === 'bend'), nose = breaks.find(w => w.shape === 'nose'), jaw = breaks.find(w => w.shape === 'jaw');
  if (limb && b) { const [x, , z] = b.normal, l = Math.hypot(x, z) || 1, k = 0.1 + 0.16 * b.size, [at, end] = limb; return ([px, y, pz]) => { const t = y >= 0 ? 0 : y > at ? y / at : Math.max(0, (y - end) / (at - end)); return [px - x / l * k * t, y, pz - z / l * k * t]; }; }
  if (nose || jaw) return { nose: nose ? -(Math.sign(nose.normal[0]) || 1) * (0.03 + 0.035 * nose.size) : 0, jaw: jaw ? -(Math.sign(jaw.normal[0]) || 1) * (0.025 + 0.035 * jaw.size) : 0 };
  return null;
}
/** Push nose or jaw aside. kind: 0 skull, 1 nose, 2 lips. */
export function twistHead(data, { nose, jaw }, kind) {
  if (!(kind === 1 && nose) && !(kind !== 1 && kind < 3 && jaw)) return data; const arr = new Float32Array(data.arr), sum = new Map(), normal = new Float32Array(data.normal);
  for (let i = 0; i < arr.length; i += 3) { const y = arr[i + 1], z = arr[i + 2]; if (kind === 1) { if (z > 0.345) arr[i] += nose * Math.min(1, Math.max(0, (0.29 - y) / 0.16)) * (y < 0.05 ? 0.8 : 1); } else if (z > 0.1) arr[i] += jaw * Math.min(1, Math.max(0, (0.03 - y) / 0.16)); }
  for (let i = 0; i < data.id.length; i += 3) { const [a, b, c] = [0, 1, 2].map(k => Array.from(arr.slice((i + k) * 3, (i + k) * 3 + 3))), n = cross(sub(b, a), sub(c, a)), s = sum.get(data.id[i]) || [0, 0, 0]; sum.set(data.id[i], s.map((v, k) => v + n[k])); } for (let v = 0; v < data.id.length; v++) normal.set(unit(sum.get(data.id[v])), v * 3); return { ...data, arr, normal };
}
