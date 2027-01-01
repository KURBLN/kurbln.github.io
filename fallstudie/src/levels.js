// The cases. Depth d is metres below the start of the shaft, so y = -d. The shaft reaches from x = -3.2 to 3.2.
const L = (x, d, w, turn = 0, h = 0.26) => ({ k: 'ledge', x, y: -d, w, h, turn }), P = (x, d, w, turn = 0) => ({ k: 'plank', x, y: -d, w, h: 0.14, turn }), F = (x, d, w, turn = 0) => ({ k: 'paper', x, y: -d, w, h: 0.05, turn });
const vase = (x, d) => ({ k: 'vase', x, y: -d + 0.14 }), barrel = (x, d) => ({ k: 'barrel', x, y: -d + 0.14 }), bell = (x, d) => ({ k: 'bell', x, y: -d }), drum = (x, d, turn = 0, power = 10, w = 1.7) => ({ k: 'drum', x, y: -d, w, turn, power }), pillow = (x, d, w = 2, turn = 0) => ({ k: 'pillow', x, y: -d, w, turn });
const fan = (x, d, w, reach, power = 7) => ({ k: 'fan', x, y: -d, w, h: 0.4, reach, power }), swing = (x, d, l, o = {}) => ({ k: 'pendulum', x, y: -d, l, ...o }), wheel = (x, d, l, spin) => ({ k: 'wheel', x, y: -d, l, spin }), press = (x, d, w, h, dx, o = {}) => ({ k: 'press', x, y: -d, w, h, dx, ...o });
const gong = (d, need, x = 0, w = 2.6) => ({ k: 'gong', x, y: -d + 0.16, w, need }), shelf = (x, d, w, n) => [L(x, d, w, 0, 0.16), ...Array.from({ length: n }, (_, i) => vase(x + (i - (n - 1) / 2) * 0.55, d))];
const BUM = ['pelvis'], HEAD = ['head'], HANDS = ['handL', 'handR', 'armL', 'armR'], LEGS = ['shinL', 'shinR'], CHEST = ['chest'];
const made = [
  { id: 'fall', depth: 11, zone: BUM, need: 600, goal: 30000, items: [F(-1.6, 5.2, 3), F(1.6, 7, 3)] },
  { id: 'twist', depth: 14, zone: HEAD, need: 900, goal: 50000, items: [L(-2.3, 5.2, 1.8), F(0.6, 5.2, 3.9), bell(2.3, 7.4), L(2.3, 9, 1.8), F(-0.6, 9, 3.9)] },
  { id: 'boards', depth: 17, zone: BUM, need: 1200, goal: 55000, items: [P(0, 6.2, 6.3), L(-2.4, 9, 1.6, -0.3), bell(2.5, 8.8), P(-1.3, 11.6, 3.7), L(1.9, 11.6, 2.6)] },
  { id: 'china', depth: 18, zone: HANDS, need: 1200, goal: 60000, items: [...shelf(-2.1, 5.2, 2.2, 4), ...shelf(2.1, 7.8, 2.2, 4), ...shelf(-2.1, 10.4, 2.2, 4), ...shelf(2.1, 13, 2.2, 4), bell(0, 11.6)] },
  { id: 'drums', depth: 20, zone: CHEST, need: 1500, goal: 60000, items: [drum(-2, 6.4, -0.45, 10), bell(2.5, 4.4), drum(2, 10, 0.45, 10), ...shelf(-2.3, 9.2, 1.7, 3), P(-1.2, 13.4, 3.9), L(2.2, 13.4, 2), drum(0, 16.4, 0, 8, 1.5)] },
  { id: 'soft', depth: 21, zone: BUM, need: 1500, goal: 25000, items: [pillow(0, 6.2, 2.4), bell(-2.5, 7.2), bell(2.5, 7.2), L(-2.3, 9.2, 1.8, -0.2), pillow(2.2, 11, 2), P(-1, 12.8, 2.2), pillow(-2.2, 15.2, 2), ...shelf(1.7, 15.2, 1.7, 3), pillow(0, 17.6, 1.3)] },
  { id: 'wind', depth: 22, zone: HEAD, need: 1800, goal: 80000, items: [fan(-1.5, 9, 3.2, 6, 5), bell(-1.5, 4.8), bell(-2.7, 5.9), ...shelf(2.5, 8, 1.3, 2), P(1.7, 11.2, 2.9), fan(1.7, 17, 2.8, 5, 5), bell(1.8, 13.2), L(-2.2, 14, 2, -0.35), ...shelf(-2.5, 17.4, 1.3, 2)] },
  { id: 'clock', depth: 24, zone: LEGS, need: 1800, goal: 120000, items: [swing(0, 3.6, 4, { amp: 0.62 }), L(-2.5, 9.6, 1.4), L(2.5, 9.6, 1.4), P(0, 9.6, 3.5), swing(-1.4, 11, 3, { amp: 0.9, period: 2.1 }), swing(1.6, 11, 3.9, { amp: 0.75, period: 2.4, phase: 0.8 }), bell(0, 16.6), ...shelf(-2.3, 18, 1.7, 3), ...shelf(2.3, 18, 1.7, 3)] },
  { id: 'powder', depth: 24, zone: CHEST, need: 2000, goal: 80000, items: [L(-2, 6.6, 2.3), barrel(-1.6, 6.6), L(2, 9.4, 2.3), barrel(1.5, 9.4), barrel(2.3, 9.4), P(-1.4, 11.2, 3.5), L(-2, 14, 2.4), barrel(-1.5, 14), ...shelf(2.3, 13.4, 1.7, 3), P(0, 17.6, 6.3), L(2.2, 20, 2), barrel(1.9, 20)] },
  { id: 'mill', depth: 26, zone: HEAD, need: 2200, goal: 70000, items: [wheel(0, 7.2, 1.7, 2.2), bell(2.6, 5), L(-2.6, 10.4, 1.2), wheel(-1.3, 13, 1.5, -3), wheel(1.7, 13.6, 1.3, 3), P(0, 16.8, 6.3), pillow(-2.3, 19.8, 1.7), wheel(1.2, 20.6, 1.5, 3.4), bell(-2.6, 17.9)] },
  { id: 'press', depth: 27, zone: HANDS, need: 2200, goal: 90000, items: [press(-4, 6.2, 2.6, 0.9, 2.4), press(4, 8.4, 2.6, 0.9, -2.4, { phase: 1.2 }), P(0, 11, 6.3), press(-4, 13, 2.6, 0.9, 2.6, { period: 1.9 }), drum(2.1, 15.2, 0.4, 10), press(4, 18, 2.6, 0.9, -2.5, { phase: 0.5 }), ...shelf(-2.3, 17.4, 1.7, 3), L(-2.2, 21, 2), barrel(-1.8, 21), pillow(2.3, 22.4, 1.7)] },
  { id: 'study', depth: 42, zone: HEAD, need: 3000, goal: 150000, items: [F(0, 5, 6.3), ...shelf(-2.3, 7.6, 1.7, 3), swing(1, 5.4, 3.4, { amp: 0.8 }), P(0, 11.4, 6.3), drum(-2, 14.4, -0.45), wheel(1.5, 15, 1.5, -2.8), pillow(-2.2, 18.2, 1.9), fan(1.7, 23, 2.9, 5), bell(1.4, 18.6), bell(2.5, 19.6), L(-2, 23, 2.3), barrel(-1.6, 23), P(1.4, 26, 3.5), press(-4, 27.4, 2.6, 0.9, 2.5), ...shelf(2.3, 29.4, 1.7, 3), pillow(-2, 31.8, 2), barrel(2.5, 32.8), L(2.3, 32.8, 1.8), wheel(-0.6, 35.6, 1.6, 3.2), F(0, 38.4, 6.3)] },
];
export const LEVELS = made.map(l => ({ ...l, items: [...l.items, gong(l.depth, l.need, 0, l.id === 'fall' ? 4 : 3)] }));

export const rng = s => () => { s |= 0; s = s + 0x6d2b79f5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
/** The shaft without a floor: rooms of about six metres, drawn from a seed, meaner the deeper they are. */
export function endless(seed) {
  const r = rng(seed), pick = a => a[Math.floor(r() * a.length)]; let d = 5, last = '', n = 0;
  const rooms = {
    shelves: (s, d) => [...shelf(-2.2 * s, d, 1.9, 3), ...shelf(2.2 * s, d + 2.4, 1.9, 3)], boards: (s, d) => [P(0, d + 1, 6.3), bell(2.5 * s, d + 3)], drums: (s, d) => [drum(-2 * s, d + 1, -0.45 * s), bell(2.5 * s, d - 0.6), F(1.2 * s, d + 3, 3.9)],
    soft: (s, d) => [pillow(-1.9 * s, d, 2.2), bell(2.3 * s, d + 0.5), L(2.3 * s, d + 2.6, 1.8, 0.2 * s)], swing: (s, d) => [swing(0.8 * s, d - 2, 3.2, { amp: 0.85, period: 2 + r() }), L(-2.5 * s, d + 2.4, 1.3)], powder: (s, d) => [L(-2 * s, d + 1, 2.3), barrel(-1.6 * s, d + 1), ...shelf(2.3 * s, d + 2.2, 1.7, 3)],
    mill: (s, d) => [wheel(-1.1 * s, d + 0.8, 1.5, (2 + r() * 1.5) * s), L(2.4 * s, d + 2.6, 1.6)], press: (s, d) => [press(-4 * s, d + 1, 2.6, 0.9, 2.5 * s, { phase: r() * 2 }), bell(2.4 * s, d + 2.6)], wind: (s, d) => [fan(-1.6 * s, d + 3, 3, 4.5, 4), bell(-1.6 * s, d - 0.6), P(1.7 * s, d + 2, 2.9)],
  };
  const order = Object.keys(rooms);
  return { get y() { return -d; }, next() { let k; do k = pick(order.slice(0, Math.min(order.length, 3 + n))); while (k === last); last = k; n++; const out = rooms[k](r() < 0.5 ? 1 : -1, d + 1.5); if (n > 6 && r() < 0.45) out.push(pillow((r() * 2 - 1) * 2, d + 5.6, 1.5)); d += 6.6; return out; } };
}
