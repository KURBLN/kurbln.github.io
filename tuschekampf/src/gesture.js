// Turns a drawn stroke into a move. No page code, so it can be tested without a screen.
// One idea holds it together: upwards attacks, downwards defends, sideways slips. The finger draws the way of the fist.
// 'L' and 'R' are sides of the picture. Seen from behind they are also the player's own hands.
const DEG = 180 / Math.PI;

function resample(points, n) {
  const at = [0]; for (let i = 1; i < points.length; i++) at.push(at[i - 1] + Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y));
  const len = at[at.length - 1], out = []; let j = 1;
  for (let i = 0; i < n; i++) {
    const d = len * i / (n - 1); while (j < at.length - 1 && at[j] < d) j++;
    const k = Math.min(1, Math.max(0, (d - at[j - 1]) / (at[j] - at[j - 1] || 1)));
    out.push({ x: points[j - 1].x + (points[j].x - points[j - 1].x) * k, y: points[j - 1].y + (points[j].y - points[j - 1].y) * k });
  }
  return { len, pts: out };
}
const smooth = p => p.map((q, i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)]; return { x: (a.x + 2 * q.x + b.x) / 4, y: (a.y + 2 * q.y + b.y) / 4 }; });

/** Bends of a stroke in degrees, clockwise positive. Wobbles below `least` are ignored. */
function bends(p, least = 48) {
  const cum = [0]; let last = null;
  for (let i = 1; i < p.length; i++) {
    const a = Math.atan2(p[i].y - p[i - 1].y, p[i].x - p[i - 1].x) * DEG; if (last === null) { last = a; continue; }
    let d = a - last; while (d > 180) d -= 360; while (d < -180) d += 360; last = a; cum.push(cum[cum.length - 1] + d);
  }
  // zigzag over the summed turn: a new bend starts once the turn has come back by `least`
  const out = []; let from = 0, lo = 0, hi = 0, dir = 0;
  for (const c of cum) {
    if (dir === 0) { lo = Math.min(lo, c); hi = Math.max(hi, c); if (c - lo >= least) { dir = 1; from = lo; hi = c; } else if (hi - c >= least) { dir = -1; from = hi; lo = c; } }
    else if (dir > 0) { if (c > hi) hi = c; else if (hi - c >= least) { out.push(hi - from); from = hi; dir = -1; lo = c; } }
    else if (c < lo) lo = c; else if (c - lo >= least) { out.push(lo - from); from = lo; dir = 1; hi = c; }
  }
  if (dir) out.push((dir > 0 ? hi : lo) - from);
  return out;
}

/** points: [{ x, y }] in screen pixels, y downwards. Returns a move, or null if the stroke says nothing. */
export function read(points, { least = 34 } = {}) {
  if (points.length < 2) return null;
  let { len, pts } = resample(points, 36); if (len < least) return null;
  pts = smooth(smooth(pts));
  const a = pts[0], b = pts[pts.length - 1], dx = b.x - a.x, dy = b.y - a.y, chord = Math.hypot(dx, dy);
  const xs = pts.map(p => p.x), ys = pts.map(p => p.y), top = Math.min(...ys), low = Math.max(...ys), H = low - top || 1, W = Math.max(...xs) - Math.min(...xs) || 1;
  const turns = bends(pts), other = s => (s === 'L' ? 'R' : 'L');

  if (turns.some(t => Math.abs(t) > 285) || (turns.length === 1 && Math.abs(turns[0]) > 235 && chord < 0.42 * Math.max(W, H))) return { type: 'enso' };
  if (turns.length >= 2) {
    if (dy < 0 && -dy > 0.45 * Math.abs(dx)) return { type: 'combo', side: turns[0] > 0 ? 'L' : 'R', n: Math.min(3, turns.length) };
    return { type: 'weave', side: turns[0] > 0 ? 'R' : 'L' };
  }
  const flat = H < 0.36 * W;
  if (turns.length === 1 && !flat) {
    const dip = Math.min(low - a.y, low - b.y) / H, arch = Math.min(a.y - top, b.y - top) / H;
    if (dip > 0.28) return { type: 'upper', side: dx >= 0 ? 'R' : 'L' };
    if (arch > 0.28) return { type: 'cover' };
    const left = dy < 0 ? turns[0] > 0 : turns[0] < 0, side = left ? 'L' : 'R';
    return dy < 0 ? { type: 'hook', side } : { type: 'block', side };
  }
  if (Math.abs(dx) > 1.15 * Math.abs(dy)) return { type: 'slip', side: dx < 0 ? 'L' : 'R' };
  if (dy > 0) return { type: 'duck' };
  return dx >= 0 ? { type: 'straight', side: 'L' } : { type: 'straight', side: other('L') };
}

/** Example strokes in a unit box, for the legend, the teacher's ghost stroke and the tests. */
const arc = (cx, cy, rx, ry, from, to, n = 24) => Array.from({ length: n + 1 }, (_, i) => { const t = (from + (to - from) * i / n) / DEG; return { x: cx + rx * Math.cos(t), y: cy + ry * Math.sin(t) }; });
const line = (x0, y0, x1, y1) => Array.from({ length: 13 }, (_, i) => ({ x: x0 + (x1 - x0) * i / 12, y: y0 + (y1 - y0) * i / 12 }));
const wave = (n, first, up = true) => Array.from({ length: 41 }, (_, i) => { const t = i / 40; return { x: 0.5 + first * (n > 2 ? 0.2 : 0.27) * Math.sin(t * n * Math.PI), y: up ? 0.96 - 0.92 * t : 0.04 + 0.92 * t }; });
export const SAMPLE = {
  straightL: line(0.36, 0.95, 0.6, 0.05), straightR: line(0.64, 0.95, 0.4, 0.05),
  hookL: arc(0.72, 0.5, 0.42, 0.44, 100, 260), hookR: arc(0.28, 0.5, 0.42, 0.44, 80, -80),
  upperR: arc(0.5, 0.35, 0.34, 0.52, 175, 0).concat(line(0.84, 0.35, 0.86, 0.08)), upperL: arc(0.5, 0.35, 0.34, 0.52, 5, 180).concat(line(0.16, 0.35, 0.14, 0.08)),
  comboL: wave(2, -1), comboR: wave(2, 1), triple: wave(3, -1), enso: arc(0.5, 0.5, 0.42, 0.42, -100, 245, 40),
  slipL: line(0.95, 0.5, 0.05, 0.5), slipR: line(0.05, 0.5, 0.95, 0.5), duck: line(0.5, 0.05, 0.5, 0.95),
  blockL: arc(0.72, 0.5, 0.42, 0.44, 260, 100), blockR: arc(0.28, 0.5, 0.42, 0.44, -80, 80), cover: arc(0.5, 0.75, 0.4, 0.55, 180, 360), weave: wave(2, -1, false),
};
