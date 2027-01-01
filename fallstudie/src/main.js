import RAPIER from '../lib/rapier.js';
import { createGame, createReplay, cost, ZONES, LEAST, FULL } from './game.js';
import { LEVELS } from './levels.js';
import { createView } from './view.js';
import { STEP } from './engine/ragdoll.js';
import { TXT, fill } from './words.js';
import * as sound from './engine/sound.js';

const $ = id => document.getElementById(id), calm = matchMedia('(prefers-reduced-motion: reduce)').matches, clamp = (x, a, b) => Math.min(b, Math.max(a, x));
/* ---------- what is kept ---------- */
const KEY = 'fallstudie-1', save = { lang: (navigator.language || '').toLowerCase().startsWith('de') ? 'de' : 'en', muted: false, figure: 'male', best: {}, seals: {}, deep: 0 };
try { const s = JSON.parse(localStorage.getItem(KEY) || '{}'); if (TXT[s.lang]) save.lang = s.lang; save.muted = !!s.muted; if (s.figure === 'female') save.figure = 'female'; for (const l of LEVELS) { if (Number.isFinite(s.best?.[l.id])) save.best[l.id] = s.best[l.id]; if (Array.isArray(s.seals?.[l.id])) save.seals[l.id] = [0, 1, 2].map(i => !!s.seals[l.id][i]); } if (Number.isFinite(s.deep)) save.deep = s.deep; } catch { /* a fresh start */ }
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* not kept */ } };
const T = () => TXT[save.lang], num = n => Math.round(n).toLocaleString(save.lang === 'de' ? 'de-DE' : 'en-GB'), solved = l => !!save.seals[l.id]?.[0], open = n => n === 0 || solved(LEVELS[n - 1]), latest = () => { const n = LEVELS.findIndex(l => !solved(l)); return n < 0 ? LEVELS.length - 1 : n; };
const zones = l => l.zone.filter((z, i, a) => a.indexOf(z.replace(/R$/, 'L')) === i || !z.endsWith('R')).filter(z => !z.startsWith('arm')).map(z => T().groups[z]).join(T().or);
const daily = () => { const d = new Date(); return { id: 'endless', endless: true, seed: d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(), zone: [], goal: 1e12 }; };

let view, game, level = LEVELS[0], mode = 'title', acc = 0, last = 0, shown = 0, freeze = 0, slow = 0, lastFlash = 0, hitSound = 0, tick0 = 0, dive = false, replay = null, emptied = false, taught = 0;
const old = new Set(), discard = g => { if (g && !old.has(g)) { old.add(g); g.free(); } };

/* ---------- screens ---------- */
function show(next) { mode = next; $('hud').hidden = next !== 'play'; $('title').hidden = next !== 'title'; $('cases').hidden = next !== 'cases'; $('result').hidden = $('cap').hidden = next !== 'result'; $('rest').hidden = next !== 'pause'; if (next !== 'result') { view.offset(0, 0); stopReplay(); } if (next !== 'play') release(true); }
function load(l, screen = 'play') {
  stopReplay(); aim = press = null; $('dim').classList.remove('on'); sound.muffle(false); const before = game; level = l; game = createGame(RAPIER, { level: l, figure: save.figure }); view.attach(game, { label: l.endless ? null : { zone: zones(l), need: num(l.need) + ' J' } }); discard(before); acc = 0; shown = 0; freeze = slow = 0; dive = emptied = false; taught = 0;
  for (const p of $('body').querySelectorAll('[data-z]')) p.classList.toggle('want', l.zone.includes(p.dataset.z)); const t = T(), n = LEVELS.indexOf(l), b = $('brief'); b.classList.remove('gone'); b.children[0].textContent = (n < 0 ? '' : fill(t.case, { n: n + 1 }) + ': ') + t.names[l.id]; b.children[1].textContent = t.hints[l.id]; b.children[2].textContent = n < 0 ? '' : `${fill(t.goal, { j: num(l.need) })}, ${fill(t.best, { z: zones(l) })}.`; show(screen); hud();
}
function words() {
  const t = T(), n = latest(), any = Object.keys(save.seals).length; document.documentElement.lang = save.lang; document.title = t.title; $('title').querySelector('h1').textContent = t.title; $('sub').textContent = t.sub; $('play').textContent = any ? fill(t.on, { n: n + 1 }) : t.play; const s = $('shaft'), free = solved(LEVELS[2]), a = document.createElement('small'); s.disabled = !free; a.textContent = free ? fill(t.shaftInfo, { m: save.deep }) : t.shaftLocked; s.replaceChildren(t.shaft, a);
  $('all').textContent = t.cases; $('sound').textContent = save.muted ? t.soundOff : t.soundOn; $('who').textContent = save.figure === 'male' ? t.him : t.her; $('lang').textContent = t.lang; $('back').textContent = t.back; $('cases').querySelector('h2').textContent = t.cases; $('r-menu').textContent = t.menu; $('r-again').textContent = t.again; $('r-next').textContent = t.next; $('cap').textContent = t.replay;
  $('rest').querySelector('h2').textContent = t.paused; $('p-on').textContent = t.resume; $('p-again').textContent = t.again; $('p-end').textContent = t.end; $('p-menu').textContent = t.menu; $('end').textContent = t.end; $('pause').ariaLabel = t.paused; $('retry').ariaLabel = t.again;
  $('sum').textContent = Object.values(save.seals).flat().filter(Boolean).length + ' / 36'; $('grid').replaceChildren(...LEVELS.map((l, i) => { const b = document.createElement('button'), h = document.createElement('b'), d = document.createElement('span'), r = document.createElement('span'), q = document.createElement('div'); q.className = 'seals'; for (let k = 0; k < 3; k++) { const e = document.createElement('i'); if (save.seals[l.id]?.[k]) e.className = 'on'; q.append(e); } b.disabled = !open(i); h.textContent = t.names[l.id]; d.textContent = b.disabled ? t.locked : `${fill(t.case, { n: i + 1 })}, ${fill(t.deep, { m: l.depth })}`; r.textContent = save.best[l.id] ? `${t.record}: ${num(save.best[l.id])}` : ''; b.append(h, d, r); if (!b.disabled) b.append(q); b.onclick = () => { sound.wake(); load(l); }; return b; }));
}
function finish() {
  const t = T(), s = game.state, l = level, seals = game.seals(), deep = Math.round(s.drop), rec = l.endless ? deep > save.deep : (s.gong || s.score > (save.best[l.id] || 0)) && s.score > (save.best[l.id] || 0), win = l.endless || !!s.gong;
  if (l.endless) { if (rec) save.deep = deep; } else { if (rec) save.best[l.id] = s.score; if (seals[0]) { const a = save.seals[l.id] || [false, false, false]; save.seals[l.id] = a.map((v, i) => v || seals[i]); } } keep(); words();
  $('r-head').firstElementChild.textContent = l.endless ? t.names.endless : win ? t.won : t.lost; $('r-rec').textContent = rec ? t.newRecord : ''; $('r-score').textContent = l.endless ? `${num(deep)} m` : '0'; countUp = l.endless ? null : { to: s.score, t: 0 };
  const texts = l.endless ? [] : [fill(t.seal1, { j: num(l.need) }), fill(t.seal2, { z: zones(l) }), fill(t.seal3, { n: num(l.goal) })]; $('r-seals').replaceChildren(...texts.map((x, i) => { const li = document.createElement('li'), e = document.createElement('i'); li.className = seals[i] ? 'on' : ''; e.style.animationDelay = 0.55 + i * 0.28 + 's'; li.append(e, x); if (seals[i]) setTimeout(() => mode === 'result' && sound.stamp(), 700 + i * 280); return li; }));
  const info = [[t.hardest, s.top ? `${t.zones[s.top.zone]}, ${num(s.top.joule)} J` : '0 J'], [t.chain, '×' + s.best]]; if (l.endless) info.push([t.score, num(s.score)]); $('r-info').replaceChildren(...info.map(([a, b]) => { const d = document.createElement('div'), m = document.createElement('small'), v = document.createElement('b'); m.textContent = a; v.textContent = b; d.append(m, v); return d; }));
  const found = game.damage.report(save.lang).slice(0, 3), head = document.createElement('b'); head.textContent = t.report + ': '; $('r-list').replaceChildren(head, found.length ? found.map(x => x.text).join('. ') + '.' : t.unhurt); if (!win) { $('r-list').prepend(fill(t.lostInfo, { j: num(l.need) }) + ' '); }
  const n = LEVELS.indexOf(l), go = n >= 0 && n < LEVELS.length - 1 && solved(l); $('r-next').hidden = !go; $('r-again').classList.toggle('big', !go); show('result'); $('result').scrollTop = 0; fitPanel(); setTimeout(() => mode === 'result' && sound.finish(rec && win), 120); startReplay();
}
let countUp = null;
function fitPanel() { if (mode !== 'result') return; const r = $('result').getBoundingClientRect(); if (r.width < innerWidth * 0.8) view.offset(r.width / 2, 0); else view.offset(0, $('result').offsetHeight / 2); }

/* ---------- replay: the same run from its inputs ---------- */
function startReplay() { const s = game.state; if (!s.top) return; replay = { opts: { level, figure: game.figure }, log: s.log, from: Math.max(1, s.top.step - 130), to: s.top.step + 95, run: null, on: null, wait: 0.5 }; }
function stopReplay() { if (!replay) return; if (replay.run) discard(replay.run.game); if (replay.on) discard(replay.on.game); replay = null; }
function playReplay(dt) {
  const r = replay; if (!r.run && !r.on) { r.run = createReplay(RAPIER, r.opts, r.log); } if (r.run) { const t = performance.now(); while (r.run.game.state.step < r.from && performance.now() - t < 9) { r.run.step(); r.run.game.state.events.length = 0; } if (r.run.game.state.step >= r.from) { r.on = r.run; r.run = null; view.attach(r.on.game, { keepWall: true }); acc = 0; } return 0; }
  const g = r.on.game, s = g.state, near = s.step > r.to - 105 && s.step < r.to - 55; if (s.step >= r.to) { r.wait -= dt; if (r.wait < -0.9) { discard(g); r.on = null; r.wait = 0.5; } return 0; } const own = dt * (near ? 0.13 : 0.45); acc += own; while (acc >= STEP) { r.on.step(); acc -= STEP; } for (const e of s.events) effects(e, g, true); s.events.length = 0; return own;
}

/* ---------- what happens looks and sounds like something ---------- */
function flash() { if (calm || performance.now() - lastFlash < 1300) return; lastFlash = performance.now(); $('neg').style.opacity = 1; setTimeout(() => { $('neg').style.opacity = 0; }, 85); }
const shakes = (a, p) => view.kick(calm ? a * 0.2 : a, calm ? 0 : p), buzz = ms => { try { if (!save.muted) navigator.vibrate?.(ms); } catch { /* not here */ } };
function effects(e, g, again) {
  const t = T(), now = performance.now(), snd = (f, ...a) => again || f(...a);
  switch (e.type) {
    case 'pull': snd(sound.twang, e.power); view.fx.splat(e, 3 + 4 * e.power); if (!again) { view.paint(e, 0.05 + 0.05 * e.power, true); buzz(8); } break;
    case 'curl': if (e.on) snd(sound.poof); break;
    case 'hit': {
      const k = Math.min(1, e.joule / 1800); if (now - hitSound > 45) { hitSound = now; snd(sound.knock, 4 + 13 * k); } view.fx.splat(e, 3 + 8 * k); if (!again) view.paint(e, 0.05 + 0.17 * k, false); shakes(0.015 + 0.07 * k, k * 0.7);
      if (e.fresh || e.joule > 700) view.mark(e, `${t.zones[e.zone]}  ${num(e.joule)} J`, e.late ? `${t.late} ×1,5`.replace(',', save.lang === 'de' ? ',' : '.') : '', e.fresh, 0.8 + 0.4 * k); if (again) break; if (e.fresh) { sound.combo(g.state.chain.size - 1); pop(); } buzz(Math.round(8 + 30 * k)); if (k > 0.45) freeze = Math.max(freeze, 0.05 + 0.09 * k); if (e.joule > 1700) flash(); break;
    }
    case 'break': view.wreck(e); ({ paper: () => snd(sound.rip), plank: () => { snd(sound.crack); shakes(0.06, 0.4); if (!again) freeze = Math.max(freeze, 0.05); }, vase: () => snd(sound.shatter), barrel: () => { snd(sound.boom); shakes(0.14, 0.9); view.fx.splat(e, 16); if (!again) { view.paint(e, 0.5, false); freeze = 0.1; flash(); buzz(60); } } })[e.k]?.(); break;
    case 'drum': snd(sound.boing); view.answer(e.item); shakes(0.05, 0.4); view.fx.word({ x: e.x, y: e.y - 0.5, z: 0 }, t.drum, false, 0.9); break;
    case 'bell': snd(sound.bell, e.item.id); view.answer(e.item); view.fx.word({ x: e.x, y: e.y - 0.4, z: 0 }, t.bell, true, 0.9); break;
    case 'soft': snd(sound.poof); view.answer(e.item); view.fx.snow({ x: e.x, y: e.y + 0.2, z: 0.4 }, 7, 14); if (!again) { view.fx.word({ x: e.x, y: e.y + 0.1, z: 0 }, t.soft, false, 1.3); pop(); } break;
    case 'cold': if (!again) view.fx.word(e, e.had > 2 ? t.cold : '', false, 0.9); break;
    case 'whole': if (!again) { view.fx.word({ x: e.x, y: e.y + 0.3, z: 0 }, t.whole, true, 1.7); sound.finish(true); slow = 0.7; } break;
    case 'weak': view.answer(e.item); if (!again) { sound.drum(); view.fx.word({ x: 0, y: e.y + 0.3, z: 0 }, fill(t.weak, { j: num(e.joule), n: num(e.need) }), true, 1); } break;
    case 'gong': view.answer(e.item); shakes(0.14, 1); view.fx.splat(e, 18); if (!again) { view.paint(e, 0.42, true); sound.gong(1); flash(); freeze = 0.2; slow = 1.1; buzz([40, 40, 90]); } break;
  }
}
const pop = () => { const f = $('factor'); f.classList.add('pop'); clearTimeout(pop.t); pop.t = setTimeout(() => f.classList.remove('pop'), 90); };
const parts = new Map([...document.querySelectorAll('#body [data-z]')].map(p => [p.dataset.z, p])); let hudKey = '';
function hud() {
  const s = game.state; shown = shown + 1 >= s.score ? s.score : shown + Math.ceil((s.score - shown) * 0.16); const key = [shown, [...s.chain].join(), Math.round(s.ink), s.zones.size, aim?.on ? Math.round(aim.power * 20) : '', s.phase, s.still > 1.2, level.endless ? Math.round(s.drop) : 0, save.lang].join('|'); if (key === hudKey) return; hudKey = key;
  $('score').textContent = level.endless ? `${Math.round(s.drop)} m` : num(shown); $('factor').textContent = s.chain.size > 1 ? '×' + s.chain.size : ''; for (const [z, p] of parts) { p.classList.toggle('in', s.chain.has(z)); p.classList.toggle('was', s.zones.has(z)); }
  $('ink').style.transform = `scaleY(${s.ink / FULL})`; const c = aim?.on ? Math.min(s.ink, cost(aim.power)) : 0, h = $('inkbox').clientHeight - 12; $('spend').style.height = `${c / FULL * h}px`; $('spend').style.bottom = `${6 + (s.ink - c) / FULL * h}px`; $('inkbox').classList.toggle('low', s.ink < LEAST && s.phase !== 'hang'); $('end').hidden = !(s.phase === 'run' && s.still > 1.2);
}

/* ---------- one finger: drag pulls, holding curls up ---------- */
let press = null, aim = null; const stageBox = $('stage'), reach = () => clamp(Math.min(innerWidth, innerHeight) * 0.34, 95, 190);
function release(cancel) { const a = aim; aim = press = null; $('dim').classList.remove('on'); sound.muffle(false); if (game?.doll.rolled && !(a?.on && !cancel)) game.input('curl', { on: false }); if (!cancel && a?.on && a.power > 0.07) { if (game.input('pull', { part: a.part, x: a.x, y: a.y, power: a.power })) { $('brief').classList.add('gone'); } } }
stageBox.addEventListener('pointerdown', e => { sound.wake(); if (mode !== 'play' || press || e.button) return; e.preventDefault(); try { stageBox.setPointerCapture(e.pointerId); } catch { /* synthetic */ } press = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now(), part: view.partAt(e.clientX, e.clientY) }; });
stageBox.addEventListener('pointermove', e => { if (!press || e.pointerId !== press.id) return; const dx = press.x - e.clientX, dy = press.y - e.clientY, l = Math.hypot(dx, dy), s = game.state; if (!aim && l > 16 && (s.phase === 'run' || s.phase === 'hang')) { aim = { on: true, part: press.part }; $('dim').classList.add('on'); sound.muffle(true); } if (aim) { aim.reach = reach(); aim.power = clamp((l - 10) / aim.reach, 0, 1); aim.x = l ? dx / l : 0; aim.y = l ? -dy / l : 1; aim.empty = s.ink < LEAST; } });
stageBox.addEventListener('pointerup', e => { if (press && e.pointerId === press.id) release(false); }); stageBox.addEventListener('pointercancel', e => { if (press && e.pointerId === press.id) release(true); }); stageBox.addEventListener('contextmenu', e => e.preventDefault());
addEventListener('keydown', e => { const k = e.key.toLowerCase(); if (e.repeat || e.ctrlKey || e.metaKey) return; sound.wake(); if (mode === 'play') { if (k === ' ') { e.preventDefault(); game.input('curl', { on: true }); } if (k === 'r') load(level); if (k === 'escape' || k === 'p') show('pause'); } else if (mode === 'pause' && k === 'escape') show('play'); else if (mode === 'result') { if (k === 'r') load(level); if (k === 'escape') home(); } });
addEventListener('keyup', e => { if (e.key === ' ' && mode === 'play') game.input('curl', { on: false }); });
document.addEventListener('visibilitychange', () => { sound.pause(document.hidden); if (document.hidden && mode === 'play' && game.state.phase === 'run') show('pause'); });
function home() { words(); load(LEVELS[latest()], 'title'); }
const on = (id, f) => { $(id).onclick = () => { sound.wake(); f(); }; };
on('play', () => load(LEVELS[latest()])); on('shaft', () => load(daily())); on('all', () => { words(); show('cases'); }); on('back', () => show('title')); on('sound', () => { save.muted = !save.muted; sound.setMuted(save.muted); keep(); words(); }); on('who', () => { save.figure = save.figure === 'male' ? 'female' : 'male'; keep(); home(); }); on('lang', () => { save.lang = save.lang === 'de' ? 'en' : 'de'; keep(); home(); });
on('pause', () => show('pause')); on('retry', () => load(level)); on('end', () => game.input('end')); on('p-on', () => show('play')); on('p-again', () => load(level)); on('p-end', () => { show('play'); game.input('end'); }); on('p-menu', home); on('r-again', () => load(level)); on('r-menu', home); on('r-next', () => load(LEVELS[LEVELS.indexOf(level) + 1]));

/* ---------- the clock ---------- */
function frame(now) {
  requestAnimationFrame(frame); const real = Math.min(0.05, (now - last) / 1000 || 0.016); last = now; advance(real);
}
function advance(real) {
  const s = game.state; let dt = 0, shownGame = game, o = { calm };
  if (mode === 'play') {
    if (press && !aim && s.phase === 'run' && !game.doll.rolled && performance.now() - press.t > 170) game.input('curl', { on: true });
    const gong = game.items.find(i => i.k === 'gong'), v = game.doll.bodies.chest.linvel(), p = game.doll.pos; if (gong && !dive && s.phase === 'run' && v.y < -8.5 && p.y - gong.y < 2.6 && Math.abs(p.x - gong.x) < gong.w / 2) { dive = true; slow = Math.max(slow, 0.55); } if (dive && p.y - gong.y > 4) dive = false;
    freeze = Math.max(0, freeze - real); slow = Math.max(0, slow - real); const rate = freeze > 0 ? 0.03 : aim ? 0.04 : press && !game.doll.rolled && s.phase === 'run' ? 0.25 : slow > 0 ? 0.28 : 1; dt = real * rate;
    acc += dt; let n = 0; while (acc >= STEP && n++ < 8) { game.step(); acc -= STEP; if (++tick0 % 5 === 0 && s.phase !== 'hang') view.trail(game.doll.pos, s.speed); for (const e of s.events) effects(e, game); s.events.length = 0; } if (acc > STEP * 2) acc = 0;
    if (aim) { o.aim = aim; o.zoom = 1.1; } else if (slow > 0) o.zoom = 0.8; if (s.phase === 'hang' && level.id === 'fall' && !aim && !press) o.teach = taught += real; if (s.ink < LEAST && !emptied) { emptied = true; view.fx.word(p, T().noInk, true, 1); } else if (s.ink >= LEAST) emptied = false; hud(); sound.blow(s.phase === 'run' ? s.speed * 1.5 : 0, true); if (s.phase === 'done') finish();
  } else if (mode === 'result') { if (replay) { dt = playReplay(real); if (replay?.on) { shownGame = replay.on.game; o.orbit = !calm; o.zoom = 0.62; } } if (countUp) { countUp.t += real / 0.9; const k = Math.min(1, countUp.t); $('r-score').textContent = num(countUp.to * (1 - (1 - k) ** 3)); if (k >= 1) countUp = null; } sound.blow(0, false); }
  else if (mode === 'title') { acc += real; let n = 0; while (acc >= STEP && n++ < 6) { game.step(); acc -= STEP; } if (acc > STEP * 2) acc = 0; dt = real; }
  sound.music(mode === 'play' || mode === 'title', mode === 'title' ? 0 : clamp(s.chain.size / 9 + s.speed / 60, 0, 1)); void shownGame; if (mode !== 'pause' && mode !== 'cases') view.frame(dt, real, Math.min(acc, STEP), o);
}
(async () => {
  try {
    await Promise.all([RAPIER.init(), document.fonts?.load('30px "Caveat Brush"').catch(() => 0)]); view = createView($('scene'), $('fx')); sound.setMuted(save.muted); const fit = () => { view.resize(stageBox.clientWidth, stageBox.clientHeight); fitPanel(); }; fit(); home(); new ResizeObserver(fit).observe(stageBox);
    requestAnimationFrame(frame); $('load').style.opacity = 0; setTimeout(() => $('load').remove(), 420); document.documentElement.dataset.ready = '1'; window.fall = { get game() { return game; }, get mode() { return mode; }, view, save, load, LEVELS, daily, advance, finish, words, get replay() { return replay; }, aim(a) { aim = a; } };
  } catch (e) { console.error(e); $('load').textContent = T().fail; }
})();
void ZONES;
