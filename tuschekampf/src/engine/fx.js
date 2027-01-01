// Ink blots, snow and words on a flat sheet over the scene.
export function createFx(canvas, project) {
  const x = canvas.getContext('2d'), list = []; let w = 0, h = 0, k = 1;
  const blob = (r, n = 11) => Array.from({ length: n }, (_, i) => { const a = i / n * 6.283, d = r * (0.72 + Math.random() * 0.5); return [Math.cos(a) * d, Math.sin(a) * d]; });
  const shape = (p, s) => { x.beginPath(); for (let i = 0; i <= p.length; i++) { const a = p[i % p.length], b = p[(i + 1) % p.length], mx = (a[0] + b[0]) / 2 * s, my = (a[1] + b[1]) / 2 * s; i ? x.quadraticCurveTo(a[0] * s, a[1] * s, mx, my) : x.moveTo(mx, my); } };
  const push = o => { if (list.length < 160) list.push({ t: 0, vx: 0, vy: 0, vz: 0, ...o }); };
  return {
    resize(W, H) { k = Math.min(1.5, devicePixelRatio); w = W; h = H; canvas.width = W * k; canvas.height = H * k; },
    clear() { list.length = 0; },
    splat(e, f) { const n = Math.min(12, 2 + f * 0.7); push({ kind: 'blot', x: e.x, y: e.y, z: e.z, life: 0.5, p: blob(0.05 + Math.min(0.14, f * 0.008)) }); for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = 1 + Math.random() * f * 0.5; push({ kind: 'blot', x: e.x, y: e.y, z: e.z, vx: Math.cos(a) * v, vy: 1 + Math.random() * v, vz: Math.sin(a) * v, life: 0.35 + Math.random() * 0.4, p: blob(0.02 + Math.random() * 0.045, 7) }); } },
    snow(e, f, n = 6) { for (let i = 0; i < n; i++) push({ kind: 'snow', x: e.x + (Math.random() - 0.5) * 0.6, y: e.y - 0.1, z: e.z + (Math.random() - 0.5) * 0.6, vx: (Math.random() - 0.5) * 3, vy: 0.6 + Math.random() * f * 0.25, vz: -1 - Math.random() * 3, life: 0.3 + Math.random() * 0.4, p: blob(0.05 + Math.random() * 0.1, 8) }); },
    word(e, text, red, big = 1) { push({ kind: 'word', x: e.x, y: e.y + 0.9, z: e.z, vy: 1.3, life: 0.95, text, red, big, tilt: (Math.random() - 0.5) * 0.3 }); },
    draw(dt, speed) {
      x.setTransform(k, 0, 0, k, 0, 0); x.clearRect(0, 0, w, h);
      // speed: strokes rushing in from the edge of the sheet
      const rush = Math.max(0, (speed - 13) / 18); if (rush > 0) { x.fillStyle = `rgba(29,25,22,${Math.min(0.75, 0.25 + rush * 0.5)})`; const n = Math.min(26, 6 + rush * 22); for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, c = Math.cos(a), s = Math.sin(a), R = Math.hypot(w, h) * 0.5, r0 = R * (0.74 - Math.random() * 0.12 * Math.min(1.4, rush)), r1 = R * 1.05, b = 0.6 + Math.random() * 2.2; x.beginPath(); x.moveTo(w / 2 + c * r0, h * 0.5 + s * r0); x.lineTo(w / 2 + c * r1 - s * b, h * 0.5 + s * r1 + c * b); x.lineTo(w / 2 + c * r1 + s * b, h * 0.5 + s * r1 - c * b); x.fill(); } }
      for (let i = list.length - 1; i >= 0; i--) {
        const o = list[i]; o.t += dt; if (o.t > o.life) { list.splice(i, 1); continue; } o.x += o.vx * dt; o.y += o.vy * dt; o.z += o.vz * dt; if (o.kind === 'blot' && o.vx) o.vy -= 9 * dt; const s = project(o.x, o.y, o.z); if (!s) continue; const m = Math.min(h * 0.3, s[3] || h * 0.95 / Math.max(0.5, s[2])), f = 1 - o.t / o.life; x.save(); x.translate(s[0], s[1]);
        if (o.kind === 'blot') { x.fillStyle = '#1d1916'; x.globalAlpha = Math.min(1, f * 2.5); shape(o.p, m * (0.8 + 0.4 * (1 - f))); x.fill(); }
        else if (o.kind === 'snow') { x.globalAlpha = Math.min(1, f * 1.6); shape(o.p, m * (0.6 + 0.9 * (1 - f))); x.fillStyle = '#fffcf4'; x.fill(); x.strokeStyle = '#1d1916'; x.lineWidth = 1.3; x.stroke(); }
        else { const z = Math.min(1, o.t * 9) * (1 + 0.12 * Math.sin(Math.min(1, o.t * 9) * 3.14)); x.rotate(o.tilt); x.scale(z, z); x.globalAlpha = Math.min(1, f * 3); x.font = `${Math.round(Math.max(22, Math.min(56, h * 0.052)) * o.big)}px "Caveat Brush", "Comic Sans MS", cursive`; x.textAlign = 'center'; x.lineJoin = 'round'; x.lineWidth = 7; x.strokeStyle = '#fffcf4'; x.strokeText(o.text, 0, 0); x.fillStyle = o.red ? '#c8321f' : '#1d1916'; x.fillText(o.text, 0, 0); }
        x.restore();
      }
    },
  };
}
