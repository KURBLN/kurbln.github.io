// Wide-angle perspective. c = 1 is an ordinary flat lens; as c falls to 0 straight lines bow and more of the
// scene fits in without smeared edges. Three ways to bow: round (all lines), wide (verticals stay straight),
// tall (horizontals stay straight). The eye point (ex, ey) is where the bowing and the vanishing are centred.
export const TYPES = { round: 0, wide: 1, tall: 2 };
export const LIMIT = 1.38; // widest half-angle rendered, in radians
export const makeLens = (o = {}) => ({ T: 0.24, a: 1, c: 1, type: 0, ex: 0, ey: 0, ...o });
export const isPlain = L => L.c > 0.999 && !L.ex && !L.ey;
const angle = (R, c) => (c < 1e-3 ? R : Math.atan(c * R) / c), back = (t, c) => (c < 1e-3 ? t : Math.tan(c * t) / c);

/** Screen position (-1..1) -> position on a flat picture plane, in tangents from the view axis. */
export function toPlane(x, y, L) {
  const X = (x - L.ex) * L.a * L.T, Y = (y - L.ey) * L.T;
  if (L.type === 0) { const R = Math.hypot(X, Y); if (R < 1e-6) return [X, Y]; const k = Math.tan(Math.min(angle(R, L.c), LIMIT)) / R; return [X * k, Y * k]; }
  const one = (p, q) => { const t = Math.min(angle(Math.abs(p), L.c), LIMIT); return [Math.sign(p) * Math.tan(t), q / Math.cos(t) ** (1 - L.c)]; };
  if (L.type === 1) return one(X, Y); const [v, u] = one(Y, X); return [u, v];
}
/** The reverse: picture plane -> screen. */
export function toScreen(X, Y, L) {
  const out = (x, y) => [x / (L.a * L.T) + L.ex, y / L.T + L.ey];
  if (L.type === 0) { const r = Math.hypot(X, Y); if (r < 1e-6) return out(X, Y); const k = back(Math.atan(r), L.c) / r; return out(X * k, Y * k); }
  const one = (p, q) => { const t = Math.atan(Math.abs(p)); return [Math.sign(p) * back(t, L.c), q * Math.cos(t) ** (1 - L.c)]; };
  if (L.type === 1) return out(...one(X, Y)); const [v, u] = one(Y, X); return out(u, v);
}
/** Widest angle from the axis to any corner or edge. */
function reach(L, T) {
  let m = 0; for (const x of [-1, 1]) for (const y of [-1, 1]) { const X = Math.abs(x - L.ex) * L.a * T, Y = Math.abs(y - L.ey) * T; m = Math.max(m, angle(L.type === 0 ? Math.hypot(X, Y) : L.type === 1 ? X : Y, L.c)); }
  return m;
}
/** Largest T this lens can show in full. */
export function widest(L) { let lo = 0.01, hi = 12; if (reach(L, hi) <= LIMIT - 0.01) return hi; for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (reach(L, m) <= LIMIT - 0.01) lo = m; else hi = m; } return lo; }
/** Angle seen from left edge to right edge, in degrees. */
export const viewAngle = L => { const [a] = toPlane(-1, L.ey, L), [b] = toPlane(1, L.ey, L); return (Math.atan(b) - Math.atan(a)) * 180 / Math.PI; };
/** Flat picture needed to cover the screen: centre and half-size, in tangents, keeping the screen's shape. */
export function cover(L) {
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; const N = 24;
  for (let i = 0; i <= N; i++) for (const [x, y] of [[i / N * 2 - 1, -1], [i / N * 2 - 1, 1], [-1, i / N * 2 - 1], [1, i / N * 2 - 1]]) { const [X, Y] = toPlane(x, y, L); x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y); }
  const h = Math.max((y1 - y0) / 2, (x1 - x0) / 2 / L.a) * 1.002; return { x: (x0 + x1) / 2, y: (y0 + y1) / 2, h, w: h * L.a };
}
export const LENS_GLSL = `
  uniform vec4 lensA, lensB, lensC; // T, aspect, c, type | eye x, eye y, on, - | cover centre x, y, half w, h
  float lAng(float R){ return min(lensA.z<1e-3?R:atan(lensA.z*R)/lensA.z, 1.38); }
  vec2 bend(vec2 u){
    if(lensB.z<.5) return u;
    vec2 p=(u*2.-1.-lensB.xy)*vec2(lensA.y,1.)*lensA.x, q;
    if(lensA.w<.5){ float R=max(length(p),1e-5); q=p*tan(lAng(R))/R; }
    else if(lensA.w<1.5){ float t=lAng(abs(p.x)); q=vec2(sign(p.x)*tan(t),p.y/pow(cos(t),1.-lensA.z)); }
    else { float t=lAng(abs(p.y)); q=vec2(p.x/pow(cos(t),1.-lensA.z),sign(p.y)*tan(t)); }
    return (q-lensC.xy)/lensC.zw*.5+.5;
  }`;
