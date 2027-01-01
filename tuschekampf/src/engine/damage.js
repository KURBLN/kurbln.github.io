// What impacts do to the doll. Real contact points and energies from the physics, an anatomical map that decides how a
// spot answers (bone close under the skin swells, deep flesh bruises wide, long bones bend when it is far too much),
// and the days afterwards. Drawing is left to Figure.wound(). Simplified for games and drawing, not medicine.
import { Vector3 as V, MathUtils } from 'three';
import { S, STEP } from './ragdoll.js';
const clamp = MathUtils.clamp, smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

// zone: [German, English, how close the bone is (0 deep flesh, 1 right under the skin), what a break does to the shape]
const Z = {
  crown: ['Scheitel', 'crown', 1], forehead: ['Stirn', 'forehead', 1], back: ['Hinterkopf', 'back of the head', 0.95], temple: ['Schläfe', 'temple', 0.85], cheek: ['Wangenbein', 'cheekbone', 0.9, 'flat'], eye: ['Auge', 'eye', 0.5], nose: ['Nase', 'nose', 0.9, 'nose'], mouth: ['Mund', 'mouth', 0.35], chin: ['Kinn', 'chin', 0.95, 'jaw'], jaw: ['Kiefer', 'jaw', 0.75, 'jaw'],
  breastbone: ['Brustbein', 'breastbone', 0.85], ribs: ['Rippen', 'ribs', 0.6, 'flat'], flank: ['Flanke', 'flank', 0.35, 'flat'], collar: ['Schlüsselbein', 'collarbone', 0.95, 'flat'], blade: ['Schulterblatt', 'shoulder blade', 0.6], spine: ['Wirbelsäule', 'spine', 0.8], belly: ['Bauch', 'belly', 0.05], crest: ['Beckenkamm', 'hip bone', 0.9], buttock: ['Gesäß', 'buttock', 0.02], tail: ['Steißbein', 'tailbone', 0.85],
  shoulder: ['Schulter', 'shoulder', 0.55], upper: ['Oberarm', 'upper arm', 0.2, 'bend'], elbow: ['Ellbogen', 'elbow', 1], fore: ['Unterarm', 'forearm', 0.45, 'bend'], wrist: ['Handgelenk', 'wrist', 0.85], hand: ['Hand', 'hand', 0.7], hip: ['Hüfte', 'hip', 0.5], quad: ['Oberschenkel vorn', 'front of the thigh', 0.05, 'bend'], ham: ['Oberschenkel hinten', 'back of the thigh', 0.03, 'bend'], knee: ['Knie', 'knee', 1], shinbone: ['Schienbein', 'shin', 1, 'bend'], calf: ['Wade', 'calf', 0.1, 'bend'], ankle: ['Knöchel', 'ankle', 0.95], foot: ['Fuß', 'foot', 0.7],
};
const MIDDLE = /^(crown|forehead|back|nose|mouth|chin|breastbone|spine|belly|tail)$/;
/** Which part of the body is this? joint and a point in its own frame, in heads -> zone key */
export function zone(joint, [x, y, z]) {
  const a = Math.abs(x);
  switch (joint.replace(/[LR]$/, '')) {
    case 'head': if (z > 0.2) { if (y > 0.335) return 'forehead'; if (a < 0.085 && y > 0.01) return 'nose'; if (y > 0.19) return a > 0.24 ? 'temple' : 'eye'; if (y > 0.04) return 'cheek'; if (y < -0.12) return 'chin'; return a < 0.13 ? 'mouth' : 'jaw'; } if (y > 0.62) return 'crown'; if (z < -0.22) return 'back'; return y > 0.14 ? 'temple' : 'jaw';
    case 'chest': if (y > 1.38 && z > -0.1) return 'collar'; if (z > 0.12) return y < 0.5 ? 'belly' : a < 0.13 ? 'breastbone' : 'ribs'; if (z < -0.15) return a < 0.11 ? 'spine' : y > 0.75 ? 'blade' : 'ribs'; return y < 0.45 ? 'flank' : 'ribs';
    case 'pelvis': if (z < -0.15) return a < 0.1 && y > 0 ? 'tail' : 'buttock'; return a > 0.38 ? 'crest' : 'belly';
    case 'arm': return y > -0.35 ? 'shoulder' : y < -1.15 ? 'elbow' : 'upper'; case 'fore': return y > -0.18 ? 'elbow' : y < -0.88 ? 'wrist' : 'fore'; case 'hand': return 'hand';
    case 'thigh': return y > -0.3 ? 'hip' : y < -1.62 ? 'knee' : z > -0.05 ? 'quad' : 'ham'; case 'shin': return y > -0.24 ? 'knee' : y < -1.45 ? 'ankle' : z > 0 ? 'shinbone' : 'calf'; default: return y > -0.1 ? 'ankle' : 'foot';
  }
}
const KINDS = { bruise: ['Bluterguss', 'bruise'], swell: ['Beule', 'swelling'], scrape: ['Schürfung', 'graze'], break: ['Bruch', 'fracture'] }, LEVEL = [['leicht', 'slight'], ['deutlich', 'clear'], ['schwer', 'severe']];
/** "Schienbein links" / "left shin" */
export function place(key, joint, x, lang) { const side = joint.endsWith('L') ? 1 : joint.endsWith('R') ? -1 : MIDDLE.test(key) ? 0 : Math.sign(x); return lang === 'de' ? Z[key][0] + (side ? (side > 0 ? ' links' : ' rechts') : '') : (side ? (side > 0 ? 'left ' : 'right ') : '') + Z[key][1]; }

/**
 * createDamage(doll, { tough }) -> step() after every world.step() and before doll.after().
 * tough: 1 normal; higher shrugs more off. It only watches; the fall itself stays as it is.
 */
export function createDamage(doll, { tough = 1 } = {}) {
  const wounds = [], open = [], n = new V(), fresh = []; let days = 0, clock = 0, seed = 1, changed = true;
  /** New wound or a stronger old one. size 0..1.5 */
  function add(kind, joint, at, normal, size, more = {}) {
    const key = more.zone || zone(joint, at), near = wounds.find(w => w.kind === kind && w.joint === joint && (kind === 'break' || Math.hypot(...w.at.map((v, i) => v - at[i])) < w.r * 0.8)); changed = true;
    if (near) { const was = near.size; if (size > was * 1.5) { near.at = [...at]; near.normal = [...normal]; near.seat = null; } near.size = Math.min(1.5, Math.hypot(near.size, size * 0.7)); near.r = Math.max(near.r, more.r || 0) * (1 + 0.1 * (near.size - was)); near.day = Math.min(near.day, days); if (near.size > was * 1.25) near.born = clock; return near; }
    const w = { kind, joint, zone: key, at: [...at], normal: [...normal], size, r: 0.1, born: clock, day: days, seed: seed++ * 7.3 % 100, ...more }; wounds.push(w); fresh.push(w);
    const same = wounds.filter(o => o.joint === joint && (o.kind === 'bruise' || o.kind === 'scrape')); if (same.length > 8) wounds.splice(wounds.indexOf(same.sort((a, b) => a.size - b.size)[0]), 1); return w;
  }
  /** One blow: energy in joules at a spot. Also for weapons and balls a game handles itself. */
  function blow(joint, at, normal, joule) {
    const key = zone(joint, at), [, , bone, shape] = Z[key], e = joule / tough, hard = e / (joint === 'chest' || joint === 'pelvis' ? 1.9 : joint === 'head' ? 1.5 : /thigh|arm/.test(joint) ? 1.25 : 1); if (hard < 16) return 0;
    const s = clamp(Math.sqrt((hard - 12) / 420), 0, 1.5); add('bruise', joint, at, normal, s, { r: (0.13 + 0.24 * s) * (1.35 - 0.65 * bone) * (/hand|foot|fore/.test(joint) ? 0.7 : 1) });
    if (bone > 0.45 && s > 0.38) add('swell', joint, at, normal, s * bone, { r: 0.11 + 0.06 * s });
    if (shape && hard > 260) add('break', joint, at, normal, clamp((hard - 160) / 380, 0.3, 1), { shape });
    return s;
  }
  /** touch: false only lets time pass, for games that place their blows themselves with blow(). */
  function step(touch = true) {
    clock += STEP; fresh.length = 0; if (clock % 0.05 < STEP && wounds.some(w => clock - w.born < 5)) changed = true;
    if (touch) doll.contacts((joint, p, nor, impulse, v) => {
      const into = Math.max(0, -(v.x * nor.x + v.y * nor.y + v.z * nor.z)), e = impulse * into / 2, at = [p.x / S, p.y / S, p.z / S], local = doll.inward(joint, nor);
      // everything that lands on about the same spot within a moment is one blow
      if (e > 0.4) { const o = open.find(x => x.joint === joint && Math.hypot(...x.at.map((a, i) => a - at[i])) < 0.35); if (o) { const k = e / (o.e + e); o.at = o.at.map((a, i) => a + (at[i] - a) * k); o.e += e; } else open.push({ joint, at, normal: [-local.x, -local.y, -local.z], e, t: clock }); }
      const along = n.set(v.x, v.y, v.z).addScaledVector(nor, into), slide = along.length(); if (slide > 3.5 && impulse > 0.5) {
        const work = impulse * slide * 0.5, o = open.find(x => x.slide && x.joint === joint) || (open.push({ slide: true, joint, at, normal: [-local.x, -local.y, -local.z], e: 0, t: clock }), open.at(-1)); o.e += work; const d = doll.inward(joint, along.normalize()); o.dir = [-d.x, -d.y, -d.z];
      }
    });
    for (let i = open.length - 1; i >= 0; i--) { const o = open[i]; if (clock - o.t < (o.slide ? 0.35 : 0.07)) continue; open.splice(i, 1); if (!o.slide) blow(o.joint, o.at, o.normal, o.e); else if (o.e / tough > 90) { const s = clamp(Math.sqrt(o.e / tough / 1500), 0.2, 1.2); add('scrape', o.joint, o.at, o.normal, s, { dir: o.dir, r: 0.1 + 0.12 * s }); } }
    return fresh;
  }
  /** How a wound looks right now: strength of colour, height of the swelling, age in days. */
  function look(w) { const d = Math.max(0, days - w.day), up = smooth(0, 3.5, clock - w.born), gone = w.kind === 'bruise' ? 1 - smooth(9 + 5 * w.size, 13 + 7 * w.size, d) : w.kind === 'scrape' ? 1 - smooth(6, 11, d) : 1; return { ...w, day: d + 0.9 * up, strength: clamp(0.55 + 0.6 * w.size, 0, 1) * (0.55 + 0.45 * up) * gone, height: w.kind === 'swell' ? (0.028 + 0.062 * w.size) * Math.round((0.3 + 0.7 * up) * Math.exp(-d / 3.5) * 6) / 6 : 0 }; }
  /** Hand everything to the drawn doll. Cheap when nothing changed. */
  function show(fig) { if (!changed) return; changed = false; const by = {}; for (const w of wounds) { w.seat ||= fig.seat(w.joint, w.at, w.normal); (by[w.joint] ||= []).push(look(w)); } fig.wound(by); }
  /** The findings, one line per place, worst first: [{ where, kinds, level, text, size }] */
  function report(lang = 'en') {
    const L = lang === 'de' ? 0 : 1, rank = { break: 2, swell: 0.6, bruise: 0.5, scrape: 0.3 }, by = new Map();
    for (const w of wounds) { const now = look(w); if (now.strength < 0.05 || (w.kind === 'swell' && now.height < 0.012)) continue; const where = place(w.zone, w.joint, w.at[0], lang), o = by.get(where) || by.set(where, { where, zone: w.zone, kinds: {}, size: 0, weight: 0 }).get(where); o.kinds[w.kind] = Math.max(o.kinds[w.kind] || 0, w.size); o.size = Math.max(o.size, w.size); o.weight = Math.max(o.weight, w.size * rank[w.kind]); }
    return [...by.values()].sort((a, b) => b.weight - a.weight).map(o => { const kinds = Object.keys(o.kinds).sort((a, b) => rank[b] - rank[a]), level = o.size > 0.95 ? 2 : o.size > 0.5 ? 1 : 0, what = kinds.map(k => KINDS[k][L]).join(', '); return { ...o, kinds, level, what, how: LEVEL[level][L], text: `${o.where}: ${what} (${LEVEL[level][L]})` }; });
  }
  return {
    step, blow, add, show, report, wounds,
    /** 0 untouched to 100 */
    get score() { return Math.round(100 * (1 - Math.exp(-wounds.reduce((a, w) => a + w.size * { break: 1.1, swell: 0.18, bruise: 0.14, scrape: 0.07 }[w.kind], 0) / 2.2))); },
    /** Days since the accident, for the colours of healing. */
    get days() { return days; }, set days(v) { days = Math.max(0, v); changed = true; },
    /** Go on with another doll (a new run) and keep the wounds. */
    attach(d) { doll = d; open.length = 0; changed = true; },
    heal() { wounds.length = open.length = 0; days = 0; changed = true; }, refresh() { changed = true; },
  };
}
