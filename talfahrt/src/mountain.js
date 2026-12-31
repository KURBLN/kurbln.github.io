// The mountain as pure numbers. Metres; +z is downhill, +y up. Endless and the same for the same seed.
export const rng = seed => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const hash = (x, y, s) => { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(s, 144269); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const ease = t => t * t * (3 - 2 * t), clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, x) => ease(clamp((x - a) / (b - a), 0, 1));
function noise(x, y, s) { const i = Math.floor(x), j = Math.floor(y), u = ease(x - i), v = ease(y - j); return mix(mix(hash(i, j, s), hash(i + 1, j, s), u), mix(hash(i, j + 1, s), hash(i + 1, j + 1, s), u), v) * 2 - 1; }

export const CHUNK = 40, HALF = 34, CELL = 1.25; // chunk length, half width, grid spacing
const LEN = 12000, FROM = -60;

export function createMountain(seed = 7) {
  const r = rng(seed * 7919 + 13), H = new Float32Array(LEN), jumps = [];
  // features: ski-jump lips and cliffs, further apart and bigger lower down
  for (let z = 48; z < LEN - 200; z += 34 + r() * 44) { const cliff = r() < 0.36; jumps.push(cliff ? { z, cliff, drop: 4 + r() * 7 + Math.min(4, z / 700) } : { z, x: (r() - 0.5) * 9, high: 1.7 + r() * 1.4, long: 8 + r() * 4, wide: 5 + r() * 3 }); }
  const cliffAt = new Float32Array(LEN); for (const j of jumps) if (j.cliff) for (let k = 0; k < 3; k++) cliffAt[Math.round(j.z) + k - FROM] = j.drop / 3;
  let y = 0;
  for (let i = 0; i < LEN; i++) {
    const z = i + FROM; H[i] = y;
    const base = mix(0.8, 0.24, 1 - Math.exp(-Math.max(0, z) / 900)); // steep at the top, gentler for ever after
    const s = z < 0 ? -0.02 : base * smooth(0, 7, z) * (1 + 0.5 * noise(z / 46, 1.5, seed) + 0.18 * noise(z / 17, 4.5, seed));
    y -= Math.max(-0.05, s) + cliffAt[i];
  }
  const centre = z => (z < 20 ? 0 : 11 * noise(z / 95, 9.5, seed) * smooth(20, 90, z));
  const line = z => { const f = clamp(z - FROM, 0, LEN - 2), i = Math.floor(f); return mix(H[i], H[i + 1], f - i); };
  let near = 0;
  function height(x, z) {
    let h = line(z); const dx = x - centre(z), side = Math.max(0, Math.abs(dx) - 8);
    h += Math.min(16, 0.045 * side * side) + 0.55 * noise(x / 8, z / 8, seed + 1) * smooth(2, 14, z) + 0.16 * noise(x / 2.7, z / 2.7, seed + 2) * smooth(2, 14, z) + Math.max(0, side - 2) * 0.35 * noise(x / 5, z / 6, seed + 3);
    while (near > 0 && jumps[near].z > z) near--; while (near < jumps.length - 2 && jumps[near + 1].z < z - 16) near++;
    for (let k = near; k < Math.min(near + 3, jumps.length); k++) { const j = jumps[k]; if (j.cliff) continue; const t = (z - j.z) / j.long; if (t <= 0 || t > 1.14) continue; const w = 1 - smooth(j.wide * 0.65, j.wide, Math.abs(x - centre(j.z) - j.x)); h += j.high * w * (t < 1 ? t * t : 1 - smooth(1, 1.14, t)); }
    return h;
  }
  function normal(x, z) { const e = 0.6, a = height(x + e, z) - height(x - e, z), b = height(x, z + e) - height(x, z - e), l = Math.hypot(a, 2 * e, b); return [-a / l, 2 * e / l, -b / l]; }

  /** Everything standing on one stretch of the mountain. */
  function things(c) {
    const q = rng(seed * 1009 + c * 7331 + 5), out = [], z0 = c * CHUNK; if (z0 + CHUNK < 0) return out;
    const put = (kind, x, z, size, more) => { if (z > 26 || Math.abs(x) > 9) out.push({ kind, x, z, y: height(x, z), size, turn: q() * 6.28, id: `${c}:${out.length}`, ...more }); };
    const hard = Math.min(1, Math.max(0, z0) / 1200), free = (z, x) => jumps.every(j => j.cliff || Math.abs(z - j.z - j.long) > 11 || Math.abs(x - centre(z)) > 7);
    for (let i = 0, n = 6 + Math.floor(q() * 5); i < n; i++) { const z = z0 + q() * CHUNK, s = q() < 0.5 ? -1 : 1; put('tree', centre(z) + s * (9 + q() * 17), z, 0.8 + q() * 0.7); }
    for (let i = 0, n = Math.floor(0.7 + q() * 1.5 + hard * 1.6); i < n; i++) { const z = z0 + q() * CHUNK, x = centre(z) + (q() - 0.5) * 15; if (free(z, x)) put(q() < 0.62 ? 'rock' : 'tree', x, z, 0.7 + q() * 0.8); }
    for (let i = 0; i < 2; i++) { const z = z0 + q() * CHUNK, s = q() < 0.5 ? -1 : 1; put('rock', centre(z) + s * (9 + q() * 14), z, 0.9 + q() * 1.5); }
    if (q() < 0.5) { const z = z0 + q() * CHUNK, x = centre(z) + (q() - 0.5) * 10; if (free(z, x)) put('drum', x, z, 1); }
    if (q() < 0.45) { const z = z0 + q() * CHUNK, x = centre(z) + (q() - 0.5) * 11; if (free(z, x)) put('snowman', x, z, 0.9 + q() * 0.4); }
    if (q() < 0.8) { const z = z0 + 4 + q() * (CHUNK - 18), x = centre(z) + (q() - 0.5) * 9; for (let i = 0; i < 5; i++) put('drop', x + Math.sin(i * 0.7) * 0.8, z + i * 2.6, 1, { lift: 0.9 }); }
    for (const j of jumps) if (j.z >= z0 && j.z < z0 + CHUNK && q() < 0.75) { const lip = j.z + (j.cliff ? 0 : j.long), x = centre(j.z) + (j.x || 0), y0 = height(x, lip - 0.4); for (let i = 1; i < 6; i++) { const z = lip + i * 3.2; out.push({ kind: 'drop', x, z, y: Math.max(height(x, z), y0 + 1.6 - 0.032 * i * i * 9 * 0.6), lift: 0.9, size: 1, turn: 0, id: `${c}:j${j.z}:${i}` }); } }
    return out;
  }
  /** Grid of one stretch: vertices row by row, and triangles. */
  function patch(c) {
    const nx = Math.round(2 * HALF / CELL), nz = Math.round(CHUNK / CELL), pos = new Float32Array((nx + 1) * (nz + 1) * 3), idx = new Uint32Array(nx * nz * 6), mid = Math.round(centre((c + 0.5) * CHUNK) / CELL) * CELL * 0;
    for (let j = 0, k = 0; j <= nz; j++) for (let i = 0; i <= nx; i++, k += 3) { const x = mid - HALF + i * CELL, z = c * CHUNK + j * CELL; pos[k] = x; pos[k + 1] = height(x, z); pos[k + 2] = z; }
    for (let j = 0, k = 0; j < nz; j++) for (let i = 0; i < nx; i++, k += 6) { const a = j * (nx + 1) + i, b = a + 1, d = a + nx + 1, e = d + 1; idx.set((i + j) % 2 ? [a, d, b, b, d, e] : [a, d, e, a, e, b], k); }
    return { pos, idx };
  }
  return { seed, height, normal, centre, line, things, patch, jumps };
}
