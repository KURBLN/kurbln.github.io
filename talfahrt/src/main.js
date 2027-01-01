import RAPIER from '../lib/rapier.js';
import { createSim, STEP, UPGRADES, price } from './sim.js';
import { createView, paintBackdrop } from './view.js';
import { createFx } from './fx.js';
import * as sound from './sound.js';
import { BENDS } from './space.js';
import { t, parts, dec, apply, swapLang, getLang } from './words.js';

const $ = id => document.getElementById(id), KEY = 'talfahrt:v1', nf = { format: n => new Intl.NumberFormat(getLang() === 'de' ? 'de-DE' : 'en-GB').format(n) }, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const save = { best: 0, runs: 0, drops: 0, levels: {}, female: false, muted: false, bend: 'curved' };
try { const o = JSON.parse(localStorage.getItem(KEY)) || {}; for (const k of ['best', 'runs', 'drops']) if (Number.isFinite(o[k])) save[k] = clamp(Math.floor(o[k]), 0, 1e7); for (const k in UPGRADES) if (Number.isInteger(o.levels?.[k])) save.levels[k] = clamp(o.levels[k], 0, UPGRADES[k].max); save.female = o.female === true; save.muted = o.muted === true; if (Object.hasOwn(BENDS, o.bend)) save.bend = o.bend; } catch { /* no storage here: play without it */ }
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* same */ } };

let sim, view, fx, phase = 'load', power = 0, swing = 0, acc = 0, last = 0, slow = 0, count = 0, ended = 0, hitAt = 0, paused = false;
const input = { left: false, right: false, ball: false, touchBall: false, touchSteer: 0 };

function fresh() {
  sim?.free(); sim = createSim(RAPIER, { seed: 7, levels: save.levels, female: save.female }); view.attach(sim, save.female, save.best); fx.clear(); phase = 'ready'; swing = 0; acc = 0; input.touchBall = false; input.touchSteer = 0;
  document.body.dataset.phase = 'ready'; $('end').hidden = true; $('title').hidden = false; bestLine(); $('go').focus({ preventScroll: true }); hud(true);
}
const bestLine = () => { $('best').textContent = save.best ? t('best', { n: save.best }) : t('none'); };
function launch() { if (phase !== 'ready') return; sound.wake(); sound.calm(); sim.launch(power); sound.leap(); phase = 'run'; document.body.dataset.phase = 'run'; $('title').hidden = true; $('go').blur(); if (power > 0.93) fx.word(view.body, t('full_push'), true); }

function finish() {
  phase = 'end'; ended = performance.now(); const s = sim.state, m = Math.floor(s.distance), won = m > save.best, before = save.best, bonus = Math.floor(m / 25), got = s.drops + bonus; save.runs++; save.drops += got; if (won) save.best = m; keep(); sound.finish(won && before > 0); sound.blow(0);
  $('far').textContent = `${nf.format(m)} m`; $('verdict').textContent = won ? (before ? t('newBest', { n: m - before }) : t('first')) : m > before * 0.9 ? t('close', { n: Math.max(1, before - m) }) : t('stands', { n: before }); $('verdict').classList.toggle('red', won);
  $('facts').textContent = [t('flight', { a: dec(s.bestAir), v: Math.round(s.topSpeed * 3.6) }), s.flips && t('flips', { count: s.flips }), s.men && t('men', { count: s.men })].filter(Boolean).join(', ') + '.';
  diagnosis();
  $('got').textContent = t('got', { n: got }); shop(); document.body.dataset.phase = 'end'; $('end').hidden = false; $('again').focus({ preventScroll: true });
}
/** What the fall did to the doll, worst three places. */
function diagnosis() { const d = sim.damage, r = d.report(getLang()).slice(0, 3), b = document.createElement('b'); b.textContent = d.score ? t('damage', { n: d.score }) : t('unhurt'); $('hurt').replaceChildren(b, r.length ? ' ' + r.map(x => `${x.where} (${x.what})`).join(', ') + '.' : ''); }
function shop() {
  $('purse').textContent = t('purse', { n: save.drops });
  $('shop').replaceChildren(...Object.entries(UPGRADES).map(([k, u]) => {
    const lv = save.levels[k] || 0, full = lv >= u.max, cost = price(lv), b = document.createElement('button'); b.type = 'button'; b.dataset.k = k; b.disabled = full || save.drops < cost;
    const add = (tag, text, cls) => { const e = document.createElement(tag); e.textContent = text; if (cls) e.className = cls; b.append(e); }; const [name, text] = parts('u.' + k); add('strong', name); add('span', text); const dots = document.createElement('i'); dots.setAttribute('aria-label', t('level', { n: lv, m: u.max })); for (let i = 0; i < u.max; i++) { const d = document.createElement('b'); if (i < lv) d.className = 'on'; dots.append(d); } b.append(dots); add('em', full ? t('full') : t('cost', { n: cost }));
    b.onclick = () => { if (save.drops < cost) return; save.drops -= cost; save.levels[k] = lv + 1; keep(); sound.wake(); sound.pluck(); shop(); ($('shop').querySelector(`[data-k=${k}]:not(:disabled)`) || $('again')).focus({ preventScroll: true }); }; return b;
  }));
}

function events() {
  for (const e of sim.state.events) {
    const now = performance.now();
    if (e.type === 'hit') { if (now - hitAt > 70) { hitAt = now; sound.knock(e.force); if (e.force > 5) { fx.splat(e, e.force); view.shake(e.force * 0.008); } else if (Math.random() < 0.5) fx.snow(e, 3, 1); } }
    else if (e.type === 'crash') { fx.word(e, parts('knocks')[Math.floor(Math.random() * 4)], false, 1.15); view.shake(0.2); }
    else if (e.type === 'break') { fx.word(e, t('crack'), true, 1.2); view.shake(0.15); }
    else if (e.type === 'drop') { sound.pluck(); view.take(e.id); }
    else if (e.type === 'snowman') { sound.poof(); view.take(e.id); fx.snow(e, 14, 16); fx.word(e, t('bye'), false, 0.85); }
    else if (e.type === 'drum') { sound.drum(); view.pop(e.id); fx.word(e, t('boom'), true, 1.5); view.shake(0.18); }
    else if (e.type === 'jump') { sound.leap(); fx.snow(e, 5, 5); }
    else if (e.type === 'flip') fx.word(e, t('flip'), true, 0.9);
    else if (e.type === 'land') { fx.snow(e, 8, 7); if (e.air > 2) fx.word(e, t('air', { a: dec(e.air) }), false, 0.9); }
  }
  sim.state.events.length = 0;
}
let shownM = -1; function hud(force) {
  const s = sim.state, m = Math.floor(s.distance); if (m !== shownM || force) { if (save.best > 30 && shownM >= 0 && shownM <= save.best && m > save.best && phase === 'run') { fx.word(view.body, t('record'), true, 1.5); sound.drum(); } shownM = m; $('m').textContent = nf.format(m); }
  $('v').textContent = `${Math.round(s.speed * 3.6)} km/h`; const k = s.ink / s.inkMax; $('ink').style.clipPath = `inset(0 ${(1 - k) * 100}% 0 0)`; $('bar').classList.toggle('low', s.empty || k < 0.18);
}

function tick(now) {
  requestAnimationFrame(tick); const dt = Math.min(0.05, (now - last) / 1000 || 0.016); const raw = now - last; last = now; if (paused || phase === 'load') return;
  if (phase === 'ready') { swing += dt; power = 0.5 - 0.5 * Math.cos(swing * 3.1); $('needle').style.left = power * 100 + '%'; }
  else {
    const i = sim.state.input; i.ball = input.ball || input.touchBall; i.steer = clamp((input.left ? 1 : 0) - (input.right ? 1 : 0) - input.touchSteer, -1, 1);
    if (phase === 'run') { acc += dt; let n = 0; while (acc >= STEP && n++ < 7) { sim.step(); acc -= STEP; } if (acc > STEP * 2) acc = 0; events(); hud(); sound.blow(sim.state.speed, sim.state.air > 0.2); if (sim.state.phase === 'done') finish(); }
    else if (now - ended < 2500) { acc += dt; let n = 0; while (acc >= STEP && n++ < 7) { sim.step(); acc -= STEP; } sim.state.events.length = 0; }
  }
  view.frame(dt, { power: phase === 'ready' ? power : 0, ahead: phase === 'run' ? acc : 0 }); fx.draw(dt, phase === 'run' ? sim.state.speed : 0);
  // keep it fluid: draw a little coarser when frames take too long
  if (raw < 200) { slow += raw; if (++count === 45) { if (slow / count > 23) view.slower(); slow = count = 0; } }
}

/* ---------- controls ---------- */
const HOLD = { ArrowLeft: 'left', a: 'left', ArrowRight: 'right', d: 'right', ' ': 'ball', ArrowDown: 'ball', s: 'ball' }, keyOf = e => HOLD[e.key] || HOLD[e.key.toLowerCase()];
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return; const k = keyOf(e), onButton = document.activeElement?.tagName === 'BUTTON';
  if (phase === 'ready' && (e.key === ' ' || e.key === 'Enter') && (!onButton || document.activeElement.id === 'go')) { e.preventDefault(); if (!e.repeat) { launch(); } return; }
  if (e.key.toLowerCase() === 'r' && (phase === 'end' || phase === 'run')) { fresh(); return; } if (e.key.toLowerCase() === 'm') { $('mute').click(); return; } if (e.key.toLowerCase() === 'p' || e.key === 'Escape') { if (phase === 'run') setPaused(!paused); return; }
  if (phase !== 'run') return; if (k) { e.preventDefault(); input[k] = true; } if ((e.key === 'ArrowUp' || e.key.toLowerCase() === 'w') && !e.repeat) { e.preventDefault(); sim.state.input.jump = true; }
});
addEventListener('keyup', e => { const k = keyOf(e); if (k) input[k] = false; });
let finger = null; const stage = $('stage');
stage.addEventListener('pointerdown', e => { if (e.button) return; if (paused) { setPaused(false); return; } if (phase === 'ready') { launch(); return; } if (phase !== 'run') return; if (finger) { sim.state.input.jump = true; return; } finger = { id: e.pointerId, x: e.clientX }; input.touchBall = true; try { stage.setPointerCapture(e.pointerId); } catch { /* gone */ } });
stage.addEventListener('pointermove', e => { if (finger?.id === e.pointerId) input.touchSteer = clamp((e.clientX - finger.x) / 70, -1, 1); });
const lift = e => { if (finger?.id === e.pointerId) { finger = null; input.touchBall = false; input.touchSteer = 0; } }; stage.addEventListener('pointerup', lift); stage.addEventListener('pointercancel', lift);
stage.addEventListener('contextmenu', e => e.preventDefault());
$('hop').addEventListener('pointerdown', e => { e.stopPropagation(); e.preventDefault(); if (phase === 'run') sim.state.input.jump = true; });
$('go').onclick = launch; $('again').onclick = fresh;
$('mute').onclick = () => { save.muted = !save.muted; sound.setMuted(save.muted); label(); keep(); }; const label = () => { apply(); bestLine(); bends(); $('mute').textContent = t(save.muted ? 'unmute' : 'mute'); for (const b of document.querySelectorAll('[data-doll]')) b.setAttribute('aria-pressed', (b.dataset.doll === 'f') === save.female); };
$('lang').onclick = () => { swapLang(); label(); if (phase === 'end') { shop(); diagnosis(); } };
for (const b of document.querySelectorAll('[data-doll]')) b.onclick = () => { const f = b.dataset.doll === 'f'; if (f !== save.female) { save.female = f; keep(); label(); fresh(); } };
/** The choice of perspective, on the title page and in the pause. */
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
function bends() { view?.bend(BENDS[save.bend], still); for (const box of document.querySelectorAll('.bends')) box.replaceChildren(...Object.keys(BENDS).map(k => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t('bend.' + k); b.dataset.bend = k; b.setAttribute('aria-pressed', k === save.bend); b.onclick = () => { save.bend = k; keep(); bends(); box.querySelector(`[data-bend=${k}]`).focus({ preventScroll: true }); if (paused) view.frame(0, {}); }; return b; })); }
function setPaused(p) { paused = p; $('pause').hidden = !p; sound.pause(p); if (!p) last = performance.now(); }
$('resume').onclick = () => setPaused(false); addEventListener('blur', () => { input.left = input.right = input.ball = false; }); document.addEventListener('visibilitychange', () => { if (document.hidden && phase === 'run') setPaused(true); });
const fit = () => { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; paintBackdrop($('sky')); view.resize(w, h); fx.resize(w, h); };

/* ---------- start ---------- */
apply();
(async () => {
  try {
    await RAPIER.init(); view = createView($('scene'), $('sky')); fx = createFx($('fx'), view.project); sound.setMuted(save.muted); label(); fit(); new ResizeObserver(fit).observe(stage); fresh(); document.fonts?.load('40px "Caveat Brush"').catch(() => {}); last = performance.now(); requestAnimationFrame(tick); document.documentElement.dataset.ready = '1';
    window.talfahrt = { get sim() { return sim; }, get phase() { return phase; }, view, step: n => { for (let i = 0; i < n && sim.state.phase === 'run'; i++) sim.step(); } };
  } catch (e) { console.error(e); $('load').textContent = /WebGL|context/i.test(e?.message) ? t('webgl') : t('fail'); $('load').hidden = false; }
})();
