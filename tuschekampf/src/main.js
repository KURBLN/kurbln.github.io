// Page side: strokes, brush, signs on the sheet, menus.
import RAPIER from '../lib/rapier.js';
import { createGame, LEVELS, STEP, BEST } from './game.js';
import { read, SAMPLE } from './gesture.js';
import { createView } from './view.js';
import { BENDS } from './space.js';
import { createFx } from './engine/fx.js';
import * as sound from './engine/sound.js';
import { T, DE } from './words.js';

const $ = id => document.getElementById(id), calmMotion = matchMedia('(prefers-reduced-motion:reduce)').matches, KEY = 'tuschekampf';
let game, view, fx, acc = 0, last = 0, mode = 'menu', level = 1, seed = Date.now() % 1e6, endAt = 0, wasPaused = false;
const save = { open: 1, best: {}, coach: true, mute: false, bend: 'curved' };
try { const o = JSON.parse(localStorage.getItem(KEY)) || {}; if (Number.isInteger(o.open)) save.open = Math.min(4, Math.max(1, o.open)); for (let i = 1; i < 5; i++) if (o.best?.[i] > 0 && Number.isFinite(o.best[i])) save.best[i] = o.best[i]; if (o.coach === false) save.coach = false; if (o.mute === true) save.mute = true; if (Object.hasOwn(BENDS, o.bend)) save.bend = o.bend; } catch { /* first visit */ }
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* private window */ } };
const secs = t => (DE ? t.toFixed(1).replace('.', ',') : t.toFixed(1)) + ' s';

/* ---------- glyphs: every stroke as a small brush drawing with its direction ---------- */
function glyph(k) {
  const p = SAMPLE[k].map(o => [8 + o.x * 44, 8 + o.y * 44]), n = p.length, e = p[n - 1], b = p[n - 4], a = Math.atan2(e[1] - b[1], e[0] - b[0]), tip = (d, r) => `${(e[0] + Math.cos(a + d) * r).toFixed(1)},${(e[1] + Math.sin(a + d) * r).toFixed(1)}`;
  return `<svg viewBox="0 0 60 60" aria-hidden="true"><path d="M${p.map(q => q.map(v => v.toFixed(1)).join(' ')).join('L')}"/><circle cx="${p[0][0].toFixed(1)}" cy="${p[0][1].toFixed(1)}" r="3.6"/><polygon points="${tip(0, 7)} ${tip(2.3, 7)} ${tip(-2.3, 7)}"/></svg>`;
}
const item = (g, m) => `<li>${g.map(glyph).join('')}<p><b>${T.moves[m]}</b> ${T.use[m]}</p></li>`;
function words() {
  document.documentElement.lang = DE ? 'de' : 'en'; for (const e of document.querySelectorAll('[data-t]')) e.textContent = T[e.dataset.t];
  $('attack').innerHTML = item(['straightL', 'straightR'], 'straight') + item(['hookL', 'hookR'], 'hook') + item(['upperL', 'upperR'], 'upper') + item(['comboL', 'comboR'], 'combo') + item(['triple'], 'triple') + item(['enso'], 'enso');
  $('defend').innerHTML = item(['slipL', 'slipR'], 'slip') + item(['duck'], 'duck') + item(['blockL', 'blockR'], 'block') + item(['cover'], 'cover') + item(['weave'], 'weave');
  $('signs').innerHTML = ['straight', 'hook', 'body', 'upper'].map(k => `<li>${{ straight: ['slipL', 'slipR'], hook: ['duck'], body: ['blockL', 'blockR'], upper: ['slipL', 'slipR'] }[k].map(glyph).join('')}<p>${T.sign[k][0]}. <b>${T.sign[k][1]}.</b> ${T.sign[k][2]}.</p></li>`).join('');
  $('pause').setAttribute('aria-label', T.pauseLabel); $('coach').checked = save.coach;
}
function list() {
  $('foes').innerHTML = [1, 2, 3, 4].map(i => { const id = LEVELS[i].id, shut = i > save.open; return `<li><button data-level="${i}" ${shut ? 'disabled' : ''} aria-pressed="${i === level}"><b>${T.names[id]}</b><span>${shut ? T.locked : save.best[i] ? `${T.beaten}, ${T.best} ${secs(save.best[i])}` : T.about[id]}</span></button></li>`; }).join('');
  $('mute').textContent = save.mute ? T.soundOff : T.soundOn; $('mute').setAttribute('aria-pressed', save.mute);
}
/** The choice of perspective, in the menu and in the pause. */
function bends() { for (const box of document.querySelectorAll('.bends')) { box.setAttribute('aria-label', T.bend); box.replaceChildren(...Object.keys(BENDS).map(k => { const b = document.createElement('button'); b.type = 'button'; b.textContent = T.bends[k]; b.dataset.bend = k; b.setAttribute('aria-pressed', k === save.bend); b.onclick = () => { save.bend = k; keep(); bends(); view.bend(BENDS[k], calmMotion); box.querySelector(`[data-bend=${k}]`).focus({ preventScroll: true }); }; return b; })); } }

/* ---------- the brush ---------- */
const ink = $('ink'), x = ink.getContext('2d'); let W = 1, H = 1, K = 1, stroke = null, still = 0; const old = [];
function brush(p, color, alpha, wide = 1) {
  if (p.length < 2) return; x.fillStyle = color; x.globalAlpha = alpha; const l = [], r = [];
  for (let i = 0; i < p.length; i++) { const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], d = Math.hypot(b.x - a.x, b.y - a.y) || 1, w = (p[i].w || 6) * wide, nx = -(b.y - a.y) / d * w, ny = (b.x - a.x) / d * w; l.push([p[i].x + nx, p[i].y + ny]); r.push([p[i].x - nx, p[i].y - ny]); }
  x.beginPath(); l.forEach((q, i) => (i ? x.lineTo(...q) : x.moveTo(...q))); r.reverse().forEach(q => x.lineTo(...q)); x.closePath(); x.fill(); x.beginPath(); x.arc(p[0].x, p[0].y, (p[0].w || 6) * wide * 1.15, 0, 7); x.fill(); x.globalAlpha = 1;
}
const feel = () => Math.max(26, Math.min(44, Math.min(W, H) * 0.06));
function commit(hold) {
  const s = stroke; if (!s || s.done) return; const m = read(s.p, { least: feel() }); if (!m) return;
  s.done = true; s.hold = hold; const ok = game.act(m, hold); s.color = ok ? '#1d1916' : '#8d8172'; if (ok && game.state.phase !== 'down') label(m.type === 'combo' && m.n > 2 ? T.moves.triple : T.moves[m.type], s.p);
}
const down = e => { if (mode !== 'fight' || stroke) return; sound.wake(); e.preventDefault(); stroke = { id: e.pointerId, p: [{ x: e.clientX, y: e.clientY, w: 3 }], t: 0 }; still = 0; try { $('stage').setPointerCapture(e.pointerId); } catch { /* synthetic */ } };
const move = e => { if (!stroke || e.pointerId !== stroke.id) return; for (const c of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) { const a = stroke.p[stroke.p.length - 1], d = Math.hypot(c.clientX - a.x, c.clientY - a.y); if (d < 3) continue; still = 0; if (stroke.done) continue; if (stroke.p.length < 400) stroke.p.push({ x: c.clientX, y: c.clientY, w: a.w * 0.7 + 0.3 * Math.max(2.5, 11 - d * 0.22) }); } };
const up = e => { if (!stroke || e.pointerId !== stroke.id) return; const s = stroke; if (!s.done) commit(false); if (!s.done) { s.color = '#8d8172'; if (s.p.length > 5) label(T.unread, s.p); } game.release(); s.t = 0; old.push(s); stroke = null; };
const labels = []; const label = (text, p) => { const a = p.reduce((m, q) => (q.y < m.y ? q : m)); labels.length = 0; labels.push({ text, x: Math.min(W - 80, Math.max(80, a.x)), y: Math.max(130, a.y - 16), t: 0 }); };
let ghost = null;
function drawInk(dt) {
  x.setTransform(K, 0, 0, K, 0, 0); x.clearRect(0, 0, W, H);
  if (ghost && mode === 'fight') { // the teacher's stroke runs along its way again and again
    ghost.t += dt; const gx = W > H ? W * 0.76 : W / 2, size = Math.min(W, H) * 0.34, k = Math.min(1, ghost.t % 1.1 / 0.7), p = SAMPLE[ghost.k].map((o, i, l) => ({ x: gx + (o.x - 0.5) * size, y: H * 0.7 + (o.y - 0.5) * size, w: 4 + 4 * Math.sin(i / l.length * 3.1) })), n = Math.max(2, Math.round(p.length * k)); brush(p, '#c8321f', 0.2); brush(p.slice(0, n), '#c8321f', 0.85); x.font = '600 17px "Hanken Grotesk",sans-serif'; x.textAlign = 'center'; x.lineWidth = 6; x.lineJoin = 'round'; x.strokeStyle = '#f8f3e8'; const y = H * 0.7 - size / 2 - 16; x.strokeText(ghost.text, gx, y); x.fillStyle = '#1d1916'; x.fillText(ghost.text, gx, y);
  }
  for (let i = old.length - 1; i >= 0; i--) { const s = old[i]; s.t += dt; if (s.t > 0.45) old.splice(i, 1); else brush(s.p, s.color || '#1d1916', 0.8 * (1 - s.t / 0.45), 1 + s.t * 0.7); }
  if (stroke) brush(stroke.p, stroke.color || '#1d1916', stroke.done ? 0.45 : 0.85);
  for (let i = labels.length - 1; i >= 0; i--) { const l = labels[i]; l.t += dt; if (l.t > 0.8) { labels.splice(i, 1); continue; } x.globalAlpha = Math.min(1, (0.8 - l.t) * 4); x.font = '26px "Caveat Brush",cursive'; x.textAlign = 'center'; x.lineWidth = 6; x.lineJoin = 'round'; x.strokeStyle = '#f8f3e8'; x.strokeText(l.text, l.x, l.y - l.t * 14); x.fillStyle = '#1d1916'; x.fillText(l.text, l.x, l.y - l.t * 14); x.globalAlpha = 1; }
}

/* ---------- what happened ---------- */
let noteT = 0; const note = (t, long = 1.4, red = false) => { $('note').textContent = t; $('note').className = red ? 'on red' : 'on'; noteT = long; };
const pick = a => a[Math.floor(Math.random() * a.length)], KEYS = { slip: 'slipR', duck: 'duck' };
const teaching = k => (game.state.training ? (game.state.seen[k] || 0) < 4 : save.coach && (level < 3 ? (game.state.seen[k] || 0) < 2 : (game.state.seen[k] || 0) < 1));
function events() {
  const st = game.state;
  for (const e of st.events) switch (e.type) {
    case 'bell': sound.bell(2); note(T.bell, 0.9); break;
    case 'hint': sound.tell(); break;
    case 'wind': if (teaching(e.kind)) { const b = BEST[e.kind]; ghost = { k: b === 'block' ? 'block' + e.side : KEYS[b], t: 0, text: T.sign[e.kind][1] + ': ' + T.sign[e.kind][2] }; } break;
    case 'whoosh': sound.swish(0.3); break; case 'swing': sound.swish(e.kind === 'enso' ? 0 : 1); if (e.kind === 'enso') view.kick(0, 5); break;
    case 'land': if (e.heavy || e.counter) view.space.hit(e.kind === 'enso' ? 1 : 0.45); sound.crack(e.kind === 'enso' ? 1 : e.heavy ? 0.7 : 0.35); fx.splat(e, e.kind === 'enso' ? 12 : e.heavy ? 6 : 2.5); view.kick(calmMotion ? 0 : e.heavy ? 0.035 : 0.012, e.heavy ? 3 : 0); if (e.heavy || e.counter) fx.word({ ...e, x: e.x - 0.25, y: e.y - 0.45 }, pick(T.land), e.kind === 'enso', e.kind === 'enso' ? 1.5 : 0.8); break;
    case 'stopped': sound.knock(3); note(T.stopped[e.guard], 1.5); break;
    case 'perfect': ghost = null; sound.pluck(); sound.pluck(); note(T.perfect, 0.9, true); view.kick(0, 2.5); break;
    case 'guarded': case 'evaded': ghost = null; if (e.type === 'guarded') sound.knock(5); note(T[e.type], 0.7); break;
    case 'hurt': ghost = null; sound.crack(0.8); view.space.hit(0.8, e.side === 'L' ? 1 : -1); fx.splat({ ...e, z: e.z + 0.1 }, 3); view.kick(calmMotion ? 0 : 0.05, 0); note(`${T.sign[e.kind][0]}: ${T.sign[e.kind][1]}. ${T.sign[e.kind][2]}.`, 3.2); $('hit').classList.remove('on'); void $('hit').offsetWidth; $('hit').classList.add('on'); break;
    case 'tired': note(T.tired, 0.8); break; case 'noki': note(T.noki, 1); break; case 'broken': note(T.broken, 0.9, true); break;
    case 'foedown': case 'ko': sound.drum(); ghost = null; if (e.type === 'ko') { sound.bell(3); note(T.win, 2, true); } break;
    case 'medown': sound.drum(); note(T.rise, 9); break; case 'push': sound.leap(); break;
    case 'count': sound.knock(4); fx.word({ ...(st.phase === 'down' ? game.me : game.foe).doll.pos }, String(e.n), false, 1.7); break;
    case 'foeup': note(T.foeup, 1.2); sound.bell(1); break; case 'meup': note(T.meup, 1.2); sound.bell(1); break; case 'lost': sound.finish(false); break;
  }
  st.events.length = 0;
}
let shown = {};
const bar = (id, v) => { const n = Math.round(Math.max(0, v) * 200) / 2; if (shown[id] !== n) { shown[id] = n; $(id).style.width = n + '%'; } };
function hud(dt) {
  const st = game.state; bar('hp', st.hp / 100); bar('foehp', st.training ? 1 : st.foeHp / st.foeMax); bar('breath', st.breath / 100); const k = Math.round(st.ki); if (shown.ki !== k) { shown.ki = k; $('ring').style.strokeDashoffset = 100 - k; $('ki').classList.toggle('full', k >= 100); }
  const n = st.training ? '' : '●'.repeat(Math.max(0, st.foeDowns)); if (shown.n !== n) { shown.n = n; $('downs').textContent = n; } if (noteT > 0 && (noteT -= dt) <= 0) $('note').className = '';
  const r = st.phase === 'down'; if (shown.r !== r) { shown.r = r; $('rise').hidden = !r; } if (r) $('risebar').style.width = st.rise * 100 + '%';
}

/* ---------- running ---------- */
function load(l) { game?.free(); level = l; game = createGame(RAPIER, { level: l, seed: ++seed }); window.game = game; view.cast(game); fx.clear(); ghost = null; view.space.reset(); old.length = labels.length = 0; stroke = null; acc = 0; shown = {}; $('foename').textContent = T.names[LEVELS[l].id]; $('note').className = ''; }
function screen(s) { mode = s; document.body.dataset.mode = s; for (const n of ['menu', 'paused', 'end']) $(n).hidden = n !== s; sound.setMuted(save.mute); }
function fight(l) { sound.wake(); load(l); screen('fight'); endAt = 0; }
function menu() { load(Math.min(level || 1, save.open)); screen('menu'); list(); }
function finish() {
  const st = game.state, won = st.won, rec = won && (!save.best[level] || st.fight < save.best[level]); if (won) { if (rec) save.best[level] = st.fight; save.open = Math.max(save.open, Math.min(4, level + 1)); keep(); sound.finish(rec); }
  $('verdict').textContent = won ? T.win : T.lose; $('extra').textContent = won ? (level === 4 ? T.all : rec ? T.record : '') : T.about[LEVELS[level].id]; $('stats').innerHTML = [[T.time, secs(st.fight)], [T.perfects, st.stats.perfect], [T.landed, st.stats.landed], [T.taken, st.stats.taken]].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
  $('hurts').innerHTML = [['foe', T.him], ['me', T.you]].map(([k, who]) => { const r = game[k].damage.report(DE ? 'de' : 'en').slice(0, 2); return `<li><b>${who}:</b> ${r.length ? r.map(o => `${o.where} (${o.what})`).join(', ') : T.whole}</li>`; }).join('');
  $('next').hidden = !won || level >= 4; screen('end'); (won && level < 4 ? $('next') : $('again')).focus({ preventScroll: true });
}
const pause = () => { if (mode === 'fight') { screen('paused'); stroke = null; $('resume').focus({ preventScroll: true }); } };
function advance(dt) {
  const st = game.state; let k = 1; if (st.stop > 0) { st.stop -= dt; k = 0.06; } else if (st.slow > 0) { st.slow -= dt; k = 0.35; } else if (ghost) { k = 0.36; }
  acc += dt * k; let n = 0; while (acc >= STEP && n++ < 8) { game.step(); acc -= STEP; } if (acc > STEP * 2) acc = 0; events();
  if (stroke) { still += dt; if (!stroke.done && still > 0.07) commit(true); }
  if (st.phase === 'over') { endAt += dt; if (endAt > 2.6) finish(); }
}
function tick(now) {
  requestAnimationFrame(tick); const dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now; if (window.frozen) return;
  if (mode === 'fight') advance(dt); else if (mode === 'menu' || mode === 'end') { if (mode === 'menu') game.state.ready = 1; acc += dt; let n = 0; while (acc >= STEP && n++ < 7) { game.step(); acc -= STEP; } if (acc > STEP * 2) acc = 0; }
  view.show(game, acc, mode === 'paused' ? 0 : dt, mode === 'menu'); fx.draw(mode === 'paused' ? 0 : dt, 0); drawInk(dt); hud(dt);
}
const s = $('stage'); s.addEventListener('pointerdown', down); s.addEventListener('pointermove', move); for (const t of ['pointerup', 'pointercancel']) s.addEventListener(t, up);
addEventListener('keydown', e => { if (e.key === 'Escape') { if (mode === 'fight') pause(); else if (mode === 'paused') screen('fight'); } }); addEventListener('blur', pause); document.addEventListener('visibilitychange', () => document.hidden && pause()); document.addEventListener('contextmenu', e => mode === 'fight' && e.preventDefault());
$('go').onclick = () => fight(level); $('train').onclick = () => fight(0); $('again').onclick = () => fight(level); $('next').onclick = () => fight(level + 1); $('resume').onclick = () => screen('fight'); $('pause').onclick = pause; for (const b of document.querySelectorAll('.tomenu')) b.onclick = menu;
$('foes').onclick = e => { const b = e.target.closest('button'); if (b && !b.disabled) { load(+b.dataset.level); list(); $('foes').querySelector(`[data-level="${level}"]`).focus({ preventScroll: true }); } }; $('coach').onchange = e => { save.coach = e.target.checked; keep(); }; $('mute').onclick = () => { save.mute = !save.mute; keep(); sound.setMuted(save.mute); list(); };
(async () => {
  words(); try {
    await RAPIER.init(); view = createView($('scene'), $('hall')); bends(); view.bend(BENDS[save.bend], calmMotion); fx = createFx($('fx'), view.stage.project); level = save.open; menu();
    const fit = () => { W = s.clientWidth; H = s.clientHeight; if (!W || !H) return; view.stage.resize(W, H); fx.resize(W, H); K = Math.min(2, devicePixelRatio); ink.width = W * K; ink.height = H * K; view.bend(BENDS[save.bend], calmMotion); }; fit(); new ResizeObserver(fit).observe(s);
    window.test = { fight, advance, glove: (i = 1) => { const p = view.glove('foe', i); return view.stage.project(p.x, p.y, p.z); }, draw: dt => { view.show(game, 0, dt, mode === 'menu'); fx.draw(dt, 0); drawInk(dt); hud(dt); } }; requestAnimationFrame(tick); $('wait').hidden = true; document.documentElement.dataset.ready = '1';
  } catch (e) { console.error(e); $('wait').textContent = T.fail; }
})();
