// Every word on screen, in German and English.
const WORDS = {
  de: {
    none: 'Noch kein Rekord', best: 'Rekord {n} m', push: 'Abstoßen!', him: 'Er', her: 'Sie', doll: 'Puppe', ink: 'Tusche', hop: 'Sprung', mute: 'Ton aus', unmute: 'Ton an', other: 'English', pause: 'Pause', resume: 'Weiter', again: 'Noch mal!', result: 'Ergebnis',
    keys: '<b>Leertaste halten</b> rollt die Puppe ein, das kostet Tusche. <b>Loslassen</b> lässt sie im Flug gleiten. <b>Pfeil hoch</b> springt, <b>links und rechts</b> lenken. Rote Tropfen füllen die Tusche auf.',
    touch: '<b>Finger halten</b> rollt die Puppe ein, das kostet Tusche. <b>Loslassen</b> lässt sie im Flug gleiten. <b>Seitlich ziehen</b> lenkt. Rote Tropfen füllen die Tusche auf.',
    load: 'Der Berg wird gezeichnet …', webgl: 'Das Spiel braucht WebGL. Schalte die Hardwarebeschleunigung im Browser ein oder nimm einen anderen Browser.', fail: 'Das Spiel konnte nicht starten. Lade die Seite neu.',
    damage: 'Schaden {n} von 100.', unhurt: 'Kein Kratzer!', crack: 'Knacks!',
    newBest: 'Neuer Rekord, {n} m weiter!', first: 'Dein erster Rekord!', close: 'Nur {n} m fehlten zum Rekord.', stands: 'Dein Rekord steht bei {n} m.',
    flight: 'Längster Flug {a} s, Spitze {v} km/h', flips: '1 Salto|{n} Saltos', men: '1 Schneemann|{n} Schneemänner', got: '+{n} Tropfen', purse: 'Du hast {n} Tropfen', cost: '{n} Tropfen', full: 'Voll', level: 'Stufe {n} von {m}',
    bend: 'Perspektive', 'bend.flat': 'Gerade', 'bend.curved': 'Gekrümmt', 'bend.wild': 'Stark',
    full_push: 'Voller Schwung!', knocks: 'Bonk!|Autsch!|Rumms!|Uff!', bye: 'Tschüss, Schneemann!', boom: 'BUMM!', flip: 'Salto!', air: '{a} s Flug', record: 'Rekord!',
    'u.push': 'Abstoß|Schneller vom Gipfel los', 'u.tank': 'Tuschetank|Länger rollen, öfter springen', 'u.glide': 'Gleiten|Weiter fliegen', 'u.jump': 'Sprungkraft|Höher springen',
  },
  en: {
    none: 'No record yet', best: 'Best {n} m', push: 'Push off!', him: 'Him', her: 'Her', doll: 'Doll', ink: 'Ink', hop: 'Jump', mute: 'Sound off', unmute: 'Sound on', other: 'Deutsch', pause: 'Paused', resume: 'Continue', again: 'Again!', result: 'Result',
    keys: '<b>Hold space</b> to curl up and roll, which uses ink. <b>Let go</b> to glide in the air. <b>Arrow up</b> jumps, <b>left and right</b> steer. Red drops refill your ink.',
    touch: '<b>Hold a finger down</b> to curl up and roll, which uses ink. <b>Let go</b> to glide in the air. <b>Drag sideways</b> to steer. Red drops refill your ink.',
    load: 'Drawing the mountain …', webgl: 'This game needs WebGL. Turn on hardware acceleration in your browser or try another one.', fail: 'The game could not start. Reload the page.',
    damage: 'Damage {n} out of 100.', unhurt: 'Not a scratch!', crack: 'Crack!',
    newBest: 'New record, {n} m further!', first: 'Your first record!', close: 'Only {n} m short of your record.', stands: 'Your record stands at {n} m.',
    flight: 'Longest flight {a} s, top speed {v} km/h', flips: '1 somersault|{n} somersaults', men: '1 snowman|{n} snowmen', got: '+{n} drops', purse: 'You have {n} drops', cost: '{n} drops', full: 'Full', level: 'Level {n} of {m}',
    bend: 'Perspective', 'bend.flat': 'Straight', 'bend.curved': 'Curved', 'bend.wild': 'Extra',
    full_push: 'Full swing!', knocks: 'Bonk!|Ouch!|Thud!|Oof!', bye: 'Bye, snowman!', boom: 'BOOM!', flip: 'Flip!', air: '{a} s in the air', record: 'Record!',
    'u.push': 'Push|Leave the summit faster', 'u.tank': 'Ink tank|Roll longer, jump more often', 'u.glide': 'Glide|Fly further', 'u.jump': 'Leg power|Jump higher',
  },
};
const KEY = 'talfahrt-lang'; let lang = 'en';
try { lang = localStorage.getItem(KEY) || ''; } catch { lang = ''; }
if (!WORDS[lang]) lang = (navigator.language || '').toLowerCase().startsWith('de') ? 'de' : 'en';
export const getLang = () => lang;
export const swapLang = () => { lang = lang === 'de' ? 'en' : 'de'; try { localStorage.setItem(KEY, lang); } catch { /* stays for this visit */ } };
/** t('key', { n }) fills in values; "one|many" picks by n. */
export function t(key, v = {}) { let s = WORDS[lang][key] ?? key; if (typeof v.count === 'number') { const p = s.split('|'); s = v.count === 1 ? p[0] : p[1]; v = { n: v.count, ...v }; } return s.replace(/\{(\w+)\}/g, (_, k) => (typeof v[k] === 'number' && k !== 'a' ? new Intl.NumberFormat(lang === 'de' ? 'de-DE' : 'en-GB').format(v[k]) : v[k])); }
export const parts = key => WORDS[lang][key].split('|');
export const dec = x => x.toFixed(1).replace('.', lang === 'de' ? ',' : '.');
export function apply() { document.documentElement.lang = lang; for (const e of document.querySelectorAll('[data-t]')) e.innerHTML = WORDS[lang][e.dataset.t]; for (const e of document.querySelectorAll('[data-t-label]')) e.setAttribute('aria-label', WORDS[lang][e.dataset.tLabel]); }
