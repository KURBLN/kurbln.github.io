// The start page: a body to tap on, which leads into the app, and a small stage that shows a few exercises.
import { MOVES, start } from './moves.js';
import { MOVES_TEXT, REGIONS_TEXT, UI } from './texts.js';
import { REGIONS } from './regions.js';

const $ = s => document.querySelector(s), root = document.documentElement, L = () => (root.lang === 'de' ? 0 : 1), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const title = () => { document.title = UI.title[L()]; }; title();
$('#lang').onclick = () => { root.lang = L() ? 'de' : 'en'; title(); try { const o = JSON.parse(localStorage.getItem('wo-tuts-weh')) || {}; o.lang = root.lang; localStorage.setItem('wo-tuts-weh', JSON.stringify(o)); } catch { /* nothing is kept */ } };
const make = async box => { const { createView } = await import('./view.js'), c = document.createElement('canvas'); c.setAttribute('aria-hidden', 'true'); box.append(c); try { const v = createView(c); v.setWho('female'); box.querySelector('img').hidden = true; return [v, c]; } catch (e) { c.remove(); throw e; } };
/** Calls draw(seconds) for every frame while the box can be seen. */
const whileSeen = (box, draw) => { let on = false, last = 0; const f = now => { if (!on) return; requestAnimationFrame(f); draw(Math.min(0.1, (now - last) / 1000)); last = now; }; new IntersectionObserver(([e]) => { const was = on; on = e.isIntersecting; if (on && !was) { last = performance.now(); requestAnimationFrame(f); } }).observe(box); };
/** Dragging turns the figure, a tap is passed on. */
function hands(c, v, tap, idle) { let g = null; c.addEventListener('pointerdown', e => { g = { x: e.clientX, x0: e.clientX, y0: e.clientY, far: false }; c.setPointerCapture(e.pointerId); idle(); });
  c.addEventListener('pointermove', e => { if (!g) return; if (Math.hypot(e.clientX - g.x0, e.clientY - g.y0) > 7) g.far = true; if (g.far) v.turn(-(e.clientX - g.x) * 0.45, 0); g.x = e.clientX; }); c.addEventListener('pointerup', e => { if (g && !g.far) tap(e); g = null; }); c.addEventListener('pointercancel', () => { g = null; }); return () => !!g; }

async function hero() {
  const box = $('#body'), tag = $('#tag'), [v, c] = await make(box); let t = 0, rest = 0; v.stand(null, 0);
  const name = r => REGIONS_TEXT[r.id].name[L()] + (r.side ? ' ' + UI.of[r.side][L()] : ''), busy = hands(c, v, e => { const r = v.pick(e.clientX, e.clientY); if (r) location.href = `app.html#${r.id}${REGIONS[r.id].pair ? '-' + r.side.toLowerCase() : ''}`; }, () => { rest = 6; });
  const off = () => { v.hover(null); tag.hidden = true; c.classList.remove('hit'); }; c.addEventListener('pointerleave', off);
  c.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; rest = 3; if (busy()) return off(); const r = v.pick(e.clientX, e.clientY); if (!r) return off(); v.hover(r); c.classList.add('hit'); tag.hidden = false; tag.textContent = name(r); const b = box.getBoundingClientRect(); tag.style.transform = `translate(${Math.min(b.width - tag.offsetWidth - 6, Math.max(0, e.clientX - b.left + 16))}px,${Math.max(0, e.clientY - b.top - 42)}px)`; });
  whileSeen(box, dt => { if (rest > 0) rest -= dt; else if (!calm) { t += dt; v.turn(Math.sin(t * 0.45) * dt * 11, 0); } v.tick(dt); }); window.hero = v;
}
const SORE = { catCow: ['lowerBack', ''], overhead: ['shoulder', 'L'], figure4: ['hip', 'L'], bridge: ['knee', 'L'], calfRaise: ['calf', 'B'] };
async function demo() {
  const box = $('#move'), cue = $('#cue'), [v, c] = await make(box); let id, w, from, stay, t; hands(c, v, () => {}, () => {});
  const show = (k, secs) => { id = k; w = 0; from = start(k); stay = false; t = 0; v.exercise(k, 'L', secs); v.region(...SORE[k]); for (const b of document.querySelectorAll('#pick button')) b.setAttribute('aria-pressed', b.dataset.id === k); };
  $('#pick').onclick = e => { const b = e.target.closest('button'); if (b) show(b.dataset.id); }; show('catCow', 0);
  whileSeen(box, dt => { if (!v.v.glide) { const [to, secs, hold] = MOVES[id].way[w]; cue.textContent = MOVES_TEXT[id].cues[L()][w] || ''; t += dt; if (!stay) { v.step(from, to, Math.min(1, t / secs)); if (t >= secs) { stay = true; t = 0; } } else if (t >= Math.min(hold, 1.4)) { stay = false; t = 0; from = to; w = (w + 1) % MOVES[id].way.length; } } v.tick(dt); }); root.dataset.demo = '1';
}
try { await hero(); } catch (e) { console.warn(e); } root.dataset.ready = '1';
new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); demo().catch(x => console.warn(x)); } }, { rootMargin: '400px' }).observe($('#move'));
