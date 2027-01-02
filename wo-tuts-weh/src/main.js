// The app around the figure: body map, region, exercise, guided round. The address after # is the state, so Back works.
import { REGIONS, REGION_IDS } from './regions.js';
import { MOVES, IDS, start, fullTime } from './moves.js';
import { UI, MOVES_TEXT, REGIONS_TEXT, SOURCES } from './texts.js';

const $ = s => document.querySelector(s), stage = $('#stage'), canvas = $('#scene'), panel = $('#panel'), tag = $('#tag'), cue = $('#cue'), tools = $('#tools'), runBar = $('#run'), about = $('#about'), live = $('#live');
const ROUND = 4, esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* ---- what is remembered in this browser ---- */
const KEY = 'wo-tuts-weh', saved = (() => { try { const o = JSON.parse(localStorage.getItem(KEY)); return o && typeof o === 'object' ? o : {}; } catch { return {}; } })();
const pick = (v, ok, or) => (ok.includes(v) ? v : or), keep = { lang: pick(saved.lang, ['de', 'en'], (navigator.language || 'de').startsWith('de') ? 'de' : 'en'), who: pick(saved.who, ['female', 'male'], 'female'), look: pick(saved.look, ['brush', 'pen', 'tone'], 'brush'), voice: saved.voice !== false, reps: {}, log: Array.isArray(saved.log) ? saved.log.filter(l => l && REGIONS[l.r] && ['better', 'same', 'worse'].includes(l.f) && Number.isFinite(l.t)).slice(-60) : [] };
for (const k of IDS) { const n = saved.reps?.[k]; if (Number.isInteger(n) && n >= 1 && n <= 30) keep.reps[k] = n; }
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(keep)); } catch { /* private window: nothing is kept */ } };

let L = 0; const t = (k, o = {}) => UI[k][L].replace(/\{(\w)\}/g, (_, x) => o[x]), mt = id => { const m = MOVES_TEXT[id]; return { name: m.name[L], why: m.why[L], steps: m.steps[L], feel: m.feel[L], easy: m.easy[L], cues: m.cues[L], care: m.care?.[L], src: m.src }; };
const careful = m => (m.care ? `<div class="warn"><h3>${t('dont')}</h3><p class="plain">${m.care}</p></div>` : '');
const regionName = (id, side) => REGIONS_TEXT[id].name[L] + (REGIONS[id].pair && side ? ` ${UI.of[side][L]}` : ''), reps = id => keep.reps[id] ?? MOVES[id].reps;
// The chest shows its exercises only after the question whether a doctor has checked it; asked again on every visit.
let checked = false; const shut = () => REGIONS[reg.id]?.gate && !checked, rule = () => REGIONS_TEXT[reg.id]?.rule?.[L] ?? t('rule');
const reg = { id: null, side: 'L' }; let move = null, view, playing = true, run = null, cur = null, done = null;

/* ---- drawing the panel ---- */
const row = id => { const m = mt(id); return `<li><button data-move="${id}"><img src="./img/${id}.webp" alt="" loading="lazy" width="112" height="84"><span><b>${m.name}</b><span>${m.why}</span></span></button></li>`; };
const ER = new Set(['knee', 'foot', 'elbow', 'hand', 'hip']);
const link = k => `<a href="${esc(SOURCES[k][1])}" target="_blank" rel="noopener noreferrer">${esc(SOURCES[k][0])}</a>`;
const mins = ids => Math.max(1, Math.round(ids.reduce((s, id) => s + fullTime(id, reps(id)) + (MOVES[id].both ? 12 : 6), 0) / 60));
function warning(id) { const r = REGIONS_TEXT[id]; return `<section class="warn"><h3>${t('stop')}</h3><div><p>${t(ER.has(id) ? 'hospital' : 'call')}</p><ul>${r.now[L].map(x => `<li>${x}</li>`).join('')}</ul></div><div><p>${t('doctor')}</p><ul>${r.soon[L].map(x => `<li>${x}</li>`).join('')}</ul></div></section>`; }
const sides = (on, all) => `<div class="seg" role="group" aria-label="${t('side')}">${[['L', 'left'], ['R', 'right'], ...(all ? [['B', 'both']] : [])].map(([s, k]) => `<button data-side="${s}" aria-pressed="${on === s}">${t(k)}</button>`).join('')}</div>`;

function drawPanel(focus) {
  const r = reg.id && REGIONS[reg.id]; let h = '';
  if (run && run.list[run.i]) { const it = run.list[run.i], m = mt(it.id); h = `<h2>${m.name}</h2><p class="lead">${m.why}</p><ol class="how">${m.steps.map(s => `<li><span>${s}</span></li>`).join('')}</ol>${careful(m)}<div class="facts"><div><h3>${t('feel')}</h3><p>${m.feel}</p></div><div><h3>${t('easy')}</h3><p>${m.easy}</p></div></div><p>${rule()}</p>${run.list[run.i + 1] ? `<p class="soft">${t('next')}: ${mt(run.list[run.i + 1].id).name}${MOVES[run.list[run.i + 1].id].both ? `, ${UI.of[run.list[run.i + 1].side][L]}` : ''}</p>` : ''}`; }
  else if (done) h = `<button class="back" data-go="${reg.id}">← ${regionName(reg.id, reg.side)}</button><h2>${t('done')}</h2>${done.said ? `<p class="lead">${(done.said === 'worse' && REGIONS_TEXT[reg.id].worse?.[L]) || t('said' + done.said[0].toUpperCase() + done.said.slice(1))}</p><button class="back" data-go="">${t('body')}</button>` : `<p class="lead">${t('ask')}</p><div class="feel">${['better', 'same', 'worse'].map(k => `<button data-feel="${k}">${t(k)}</button>`).join('')}</div>`}`;
  else if (move) {
    const m = mt(move), M = MOVES[move], l = r.moves, i = l.indexOf(move);
    h = `<button class="back" data-go="${reg.id}">← ${regionName(reg.id, reg.side)}</button><h2>${m.name}</h2><p class="lead">${m.why}</p>${M.both ? sides(reg.at, false) : ''}
<ol class="how">${m.steps.map(s => `<li><span>${s}</span></li>`).join('')}</ol>${careful(m)}
<div class="step"><h3>${t('reps')}${M.both ? `, ${t('perSide')}` : ''}</h3><button data-rep="-1" aria-label="${t('less')}">−</button><output>${reps(move)}</output><button data-rep="1" aria-label="${t('plus')}">+</button></div>
<div class="start"><button class="go" data-run="one">${t('go')}</button></div>
<div class="facts"><div><h3>${t('feel')}</h3><p>${m.feel}</p></div><div><h3>${t('easy')}</h3><p>${m.easy}</p></div></div><p>${rule()}</p>
<p class="small soft">${t('source')}: ${m.src.map(link).join(', ')}</p>
<div class="walk"><button data-move="${l[(i + l.length - 1) % l.length]}">← ${t('prev')}</button><button data-move="${l[(i + 1) % l.length]}">${t('next')} →</button></div>`;
  } else if (reg.id) {
    const round = r.moves.slice(0, ROUND), rest = r.moves.slice(ROUND), log = keep.log.filter(x => x.r === reg.id).slice(-3).reverse(), T = REGIONS_TEXT[reg.id];
    h = `<button class="back" data-go="">← ${t('body')}</button><h2>${T.name[L]}</h2>${r.pair ? sides(reg.side, true) : ''}`;
    if (shut()) h += `<p class="lead">${t('noEx')}</p>${warning(reg.id)}<div class="gate"><h3>${t('gateHead')}</h3><p>${T.gate[L]}</p><button data-checked="1">${t('gateYes')}</button></div><div><button data-go="${T.other}">${t('other', { r: REGIONS_TEXT[T.other].name[L] })}</button></div>`;
    else h += `${warning(reg.id)}${T.care ? `<p>${T.care[L]}</p>` : ''}<div class="start"><button class="go" data-run="all">${t('round')}</button><span>${t('minutes', { n: round.length, m: mins(round) })}</span></div><ul class="moves">${round.map(row).join('')}</ul>${rest.length ? `<h3>${t('more')}</h3><ul class="moves">${rest.map(row).join('')}</ul>` : ''}<p>${rule()}</p>`;
    if (log.length) h += `<div><h3>${t('last')}</h3><ul class="log">${log.map(x => `<li><span>${new Date(x.t).toLocaleDateString(keep.lang === 'de' ? 'de-DE' : 'en-GB', { day: 'numeric', month: 'long' })}</span><span>${t(x.f)}</span></li>`).join('')}</ul><button class="back small" data-forget="1">${t('forget')}</button></div>`;
    if (T.src.length) h += `<p class="small soft">${t('source')}: ${T.src.map(link).join(', ')}</p>`;
  } else h = `<h1>${t('title')}</h1><p class="lead">${t('lead')}</p><p class="soft">${t('turn')}</p><div><h3>${t('list')}</h3><div class="parts">${REGION_IDS.map(id => `<button data-go="${id}">${REGIONS_TEXT[id].name[L]}</button>`).join('')}</div></div>`;
  if (!run) h += `<div class="extras">${extras()}</div>`; panel.innerHTML = h; if (focus) { panel.scrollTop = 0; if (innerWidth <= 900) scrollTo(0, 0); panel.focus({ preventScroll: true }); }
}
const set = (name, list, on, attr) => `<div class="set" role="group" aria-label="${name}">${list.map(([v, k]) => `<button data-${attr}="${v}" aria-pressed="${on === v}">${t(k)}</button>`).join('')}</div>`;
/** Figure, line, about and language: on the stage where there is room, under the text on a phone. */
const extras = () => (view || view === undefined ? set(t('figure'), [['female', 'woman'], ['male', 'man']], keep.who, 'who') + set(t('look'), [['brush', 'brush'], ['pen', 'pen'], ['tone', 'tone']], keep.look, 'look') : '') + `<div class="set push"><button data-about="1">${t('about')}</button><button data-lang="1" lang="${keep.lang === 'de' ? 'en' : 'de'}">${t('lang')}</button></div>`;
function drawTools() {
  tools.innerHTML = (view === null ? '' : move ? `<button data-play="1">${playing ? t('pause') : t('play')}</button>` : `<div class="set"><button data-face="0">${t('front')}</button><button data-face="180">${t('back')}</button></div>`) + `<div class="extras">${extras()}</div>`; tools.hidden = !!run;
  const x = panel.querySelector('.extras'); if (x) x.innerHTML = extras();
}
const refocus = q => { for (const b of document.querySelectorAll(q)) if (b.offsetParent) return b.focus(); };
function drawAbout() { const list = [...new Set([...Object.values(MOVES_TEXT), ...Object.values(REGIONS_TEXT)].flatMap(x => x.src))]; about.innerHTML = `<h2>${t('about')}</h2>${UI.aboutText[L].map(([a, b]) => `<h3>${a}</h3><p>${b}</p>`).join('')}<h3>${t('sources')}</h3><ul>${list.map(k => `<li>${link(k)}</li>`).join('')}</ul><p><a href="./#start">${t('home')}</a></p><button data-shut="1">${t('close')}</button>`; about.setAttribute('aria-label', t('about')); }
function words() { L = keep.lang === 'de' ? 0 : 1; document.documentElement.lang = keep.lang; document.title = t('title'); canvas.setAttribute('aria-label', t('stage')); drawTools(); drawPanel(); drawAbout(); drawRun(); shown = ''; }

/* ---- where we are ---- */
const go = (r, m, side) => { const s = r ? `#${r}${REGIONS[r].pair ? '-' + (side ?? reg.side).toLowerCase() : ''}${m ? '/' + m : ''}` : '#'; if (location.hash === s || (!r && !location.hash)) route(); else location.hash = s; };
function route(first) {
  const [a, m] = decodeURIComponent(location.hash.slice(1)).split('/'), [id, sd] = a.split('-'), was = move, old = reg.id; stopRun(); done = null;
  reg.id = Object.hasOwn(REGIONS, id) ? id : null; if (reg.id && REGIONS[id].pair) reg.side = { l: 'L', r: 'R', b: 'B' }[sd] ?? 'L'; else reg.side = reg.id ? '' : 'L';
  if (old !== reg.id) checked = false; move = reg.id && !shut() && REGIONS[reg.id].moves.includes(m) ? m : null; if (!was || old !== reg.id || first) reg.at = reg.side === 'R' ? 'R' : 'L';
  playing = true; drawPanel(!first); drawTools(); figure(first ? 0 : undefined);
}
function figure(secs) {
  if (!view) return; view.hover(null); tag.hidden = true; view.region(reg.id, reg.side);
  if (move) show(move, reg.at, secs); else { cur = null; say(''); view.stand(reg.id, secs, reg.side); }
}
/** Start an exercise on the stage, from its resting pose. */
function show(id, side, secs) { const s = MOVES[id].both ? side : 'L'; view.exercise(id, s, secs); cur = { id, side: s, w: 0, from: start(id), part: 'go', t: 0, rep: 0 }; }

/* ---- words on the stage, and spoken ---- */
let shown = ''; function say(big, n = '', quiet = true) { const k = big + '|' + n + quiet; if (k === shown) return; shown = k; cue.firstElementChild.textContent = big; cue.lastElementChild.textContent = n; cue.classList.toggle('quiet', quiet); }
const talks = 'speechSynthesis' in window; function speak(s) { if (!keep.voice || !talks || !s) return; try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(s); u.lang = keep.lang === 'de' ? 'de-DE' : 'en-GB'; u.rate = 0.92; speechSynthesis.speak(u); } catch { /* no voice, the words on screen remain */ } }

/* ---- movement through time ---- */
function play(dt) {
  if (!cur || !playing || view.v.glide) return; const M = MOVES[cur.id], [to, secs, hold] = M.way[cur.w], words2 = mt(cur.id).cues, stay = run ? hold : Math.min(hold, 1.4);
  if (run?.wait > 0) { run.wait -= dt; say(run.title, String(Math.max(1, Math.ceil(run.wait))), false); return; }
  if (cur.part === 'go') {
    if (!cur.t && run && cur.rep < 2) speak(words2[cur.w]);
    cur.t += dt; const text = words2[cur.w] || (M.flow ? words2[0] : ''); view.step(cur.from, to, Math.min(1, cur.t / secs)); say(text, run ? String(cur.rep + 1) : '', !run);
    if (cur.t >= secs) { cur.part = 'stay'; cur.t = 0; if (run && hold >= 5 && cur.rep < 2 && M.rest !== cur.w) speak(t('hold')); }
  } else {
    cur.t += dt; if (run && hold >= 3) say(t(M.rest === cur.w ? 'ease' : 'hold'), String(Math.max(1, Math.ceil(hold - cur.t))), false);
    if (cur.t >= stay) { cur.part = 'go'; cur.t = 0; cur.from = to; cur.w = (cur.w + 1) % M.way.length; if (!cur.w) { cur.rep++; if (run) { if (cur.rep >= run.list[run.i].reps) nextItem(); else { if (cur.rep >= 2) speak(String(cur.rep + 1)); drawRun(); } } } }
  }
}
/* ---- the guided round ---- */
let lock = null; const awake = async on => { try { if (on) lock = await navigator.wakeLock?.request('screen'); else { await lock?.release(); lock = null; } } catch { lock = null; } };
function startRun(all) {
  const ids = all ? REGIONS[reg.id].moves.slice(0, ROUND) : [move], first = all ? (reg.side === 'R' ? 'R' : 'L') : reg.at, second = first === 'L' ? 'R' : 'L';
  run = { all, i: -1, list: ids.flatMap(id => (MOVES[id].both ? [first, second] : ['L']).map((side, k) => ({ id, side, k, reps: reps(id) }))) }; playing = true; document.body.classList.add('live'); drawTools(); awake(true); nextItem(); if (innerWidth <= 900) scrollTo(0, 0); view?.size(); runBar.querySelector('button')?.focus();
}
function nextItem() {
  run.i++; if (run.i >= run.list.length) { const all = run.all; finish(all); return; } const it = run.list[run.i], name = mt(it.id).name, b = MOVES[it.id].both;
  run.title = it.k ? t('other2') : name; run.wait = it.k ? 5 : 7; show(it.id, it.side); const s = `${run.title}${b ? `, ${UI.of[it.side][L]}` : ''}`; say(run.title, '', false); speak(`${it.k ? '' : run.i ? '' : t('ready') + '. '}${s}`); live.textContent = s; drawRun(); drawPanel();
}
function drawRun() { runBar.hidden = !run; if (!run) return; const it = run.list[run.i], f = document.activeElement?.dataset?.act; runBar.innerHTML = `<p>${mt(it.id).name}${MOVES[it.id].both ? `, ${UI.of[it.side][L]}` : ''}<br><span class="soft">${t('step', { a: Math.min(cur.rep + 1, it.reps), b: it.reps })}</span></p><button class="main" data-act="pause">${playing ? t('pause') : t('play')}</button><button data-act="skip">${t('skip')}</button>${talks ? `<button data-act="voice" aria-pressed="${keep.voice}">${t('voice')}</button>` : ''}<button data-act="end">${t('end')}</button>`; if (f) runBar.querySelector(`[data-act=${f}]`)?.focus(); }
function stopRun() { if (!run) return; run = null; document.body.classList.remove('live'); runBar.hidden = true; awake(false); if (talks) speechSynthesis.cancel(); shown = ''; requestAnimationFrame(() => view?.size()); }
function finish(all) { stopRun(); playing = true; live.textContent = t('done'); done = {}; speak(t('done')); drawPanel(true); drawTools(); if (all && !move) { cur = null; say(''); view.stand(reg.id, undefined, reg.side); } else if (move) show(move, reg.at); }

/* ---- hands on ---- */
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if ('go' in d) go(d.go || null, null, d.go === reg.id ? reg.side : 'B'); else if (d.move) go(reg.id, d.move);
  else if (d.checked) { checked = true; drawPanel(true); }
  else if (d.side) { if (move) { reg.at = d.side; drawPanel(); show(move, d.side); } else go(reg.id, null, d.side); }
  else if (d.rep) { keep.reps[move] = Math.min(30, Math.max(1, reps(move) + +d.rep)); store(); panel.querySelector('.step output').textContent = reps(move); }
  else if (d.run) startRun(d.run === 'all'); else if (d.play) { playing = !playing; drawTools(); tools.querySelector('[data-play]').focus(); }
  else if (d.face) view.look(+d.face); else if (d.who) { keep.who = d.who; store(); const k = cur && { ...cur }; view.setWho(d.who); if (k) cur = k; drawTools(); refocus(`[data-who=${d.who}]`); }
  else if (d.look) { keep.look = d.look; store(); view.setLook(d.look); drawTools(); refocus(`[data-look=${d.look}]`); }
  else if (d.about) about.showModal(); else if (d.shut) about.close(); else if (d.lang) { keep.lang = keep.lang === 'de' ? 'en' : 'de'; store(); words(); refocus('[data-lang]'); }
  else if (d.feel) { done.said = d.feel; keep.log.push({ r: reg.id, s: reg.side, f: d.feel, t: Date.now() }); keep.log = keep.log.slice(-60); store(); drawPanel(true); }
  else if (d.forget) { keep.log = keep.log.filter(x => x.r !== reg.id); store(); drawPanel(); }
  else if (d.act === 'pause') { playing = !playing; if (!playing && talks) speechSynthesis.cancel(); drawRun(); } else if (d.act === 'skip') nextItem(); else if (d.act === 'voice') { keep.voice = !keep.voice; store(); if (!keep.voice && talks) speechSynthesis.cancel(); drawRun(); }
  else if (d.act === 'end') { const all = run.all; stopRun(); playing = true; drawTools(); if (all) { drawPanel(true); figure(); } else { drawPanel(true); show(move, reg.at); } }
});
// the list and the figure point at each other
for (const [on, off] of [['pointerover', 'pointerout'], ['focusin', 'focusout']]) { panel.addEventListener(on, e => { const id = e.target.closest?.('.parts button')?.dataset.go; if (id && view && !view.v.glide) view.hover({ id, side: '' }); }); panel.addEventListener(off, e => { if (e.target.closest?.('.parts button')) view?.hover(null); }); }
about.addEventListener('click', e => { if (e.target === about) about.close(); });
let grip = null; const label = (r, x, y) => { tag.hidden = !r; canvas.classList.toggle('hit', !!r); if (r) { tag.textContent = regionName(r.id, r.side); const w = tag.offsetWidth; tag.style.transform = `translate(${Math.min(stage.clientWidth - w - 8, Math.max(8, x + 16))}px,${Math.max(70, y - 44)}px)`; } };
canvas.addEventListener('pointerdown', e => { if (e.button) return; grip = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, far: false }; canvas.setPointerCapture(e.pointerId); });
canvas.addEventListener('pointermove', e => {
  if (!view) return; const b = canvas.getBoundingClientRect();
  if (grip) { const dx = e.clientX - grip.x, dy = e.clientY - grip.y; grip.x = e.clientX; grip.y = e.clientY; if (Math.hypot(e.clientX - grip.x0, e.clientY - grip.y0) > 7) grip.far = true; if (grip.far) { view.turn(-dx * 0.45, e.pointerType === 'mouse' || innerWidth > 900 ? dy * 0.3 : 0); canvas.classList.add('grip'); view.hover(null); label(null); } return; }
  if (e.pointerType === 'mouse' && !move && !run) { const r = view.pick(e.clientX, e.clientY); view.hover(r); label(r, e.clientX - b.left, e.clientY - b.top); }
});
const drop = e => { const g = grip; grip = null; canvas.classList.remove('grip'); if (!g || g.far || !view || move || run || e.type !== 'pointerup') return; const r = view.pick(e.clientX, e.clientY); if (r) { label(null); go(r.id, null, r.side || ''); } };
canvas.addEventListener('pointerup', drop); canvas.addEventListener('pointercancel', drop); canvas.addEventListener('pointerleave', () => { if (!grip) { view?.hover(null); label(null); } });
canvas.addEventListener('keydown', e => { const d = { ArrowLeft: [8, 0], ArrowRight: [-8, 0], ArrowUp: [0, 5], ArrowDown: [0, -5] }[e.key]; if (d && view) { e.preventDefault(); view.turn(...d); } });
addEventListener('keydown', e => { if (run && e.key === 'Escape') runBar.querySelector('[data-act=end]').click(); });
addEventListener('hashchange', () => route()); document.addEventListener('visibilitychange', () => { if (!document.hidden && run) awake(true); });

/* ---- go ---- */
if (location.protocol === 'https:') navigator.serviceWorker?.register('./sw.js').catch(() => {}); // works offline; sw.js is written when the page is published
words(); route(true);
try {
  const { createView } = await import('./view.js'); view = createView(canvas); view.setLook(keep.look); view.v.who = keep.who; view.setWho(keep.who); drawTools(); figure(0);
  let last = 0; const frame = now => { requestAnimationFrame(frame); const dt = Math.min(0.1, (now - last) / 1000); last = now; if (document.hidden) return; play(dt); view.tick(dt); }; requestAnimationFrame(frame); document.documentElement.dataset.ready = '1';
} catch (e) { console.warn(e); view = null; canvas.hidden = true; drawTools(); say(t('noGl')); document.documentElement.dataset.ready = 'flat'; }
export { view, route };
