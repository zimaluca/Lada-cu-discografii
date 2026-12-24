// Discurile pe server: aceleași desene ca pe site (public/discuri.js). Nivelurile vin din progres (unl: „d-<disc>-<nivel>”).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { h, img, LOGO, lada } from './_card.js';

let LD = null;
export function ld() {
  if (!LD) { const w = {}; new Function('window', readFileSync(join(process.cwd(), 'public', 'discuri.js'), 'utf8'))(w); LD = w.LadaDisc; }
  return LD;
}
// id -> [română, engleză, ce înseamnă, în engleză]
const D = {
  colectia: ['Colecția', 'The Collection', 'proiecte ascultate', 'projects listened to', [1, 10, 50, 150, 400]],
  turistul: ['Turistul', 'The Tourist', 'artiști ascultați', 'artists listened to', [3, 8, 20, 45, 75]],
  epoci: ['Epoci', 'Eras', 'decenii de rap', 'decades of rap', [1, 2, 3, 4, 5]],
  vanatorul: ['Vânătorul', 'The Hunter', 'single-uri și featuring-uri', 'singles and features', [10, 50, 150, 400, 1000]],
  legaturi: ['Legături', 'Connections', 'colaborări ascultate', 'collabs listened to', [1, 10, 30, 70, 150]],
  faraskip: ['Fără skip', 'No Skips', 'proiecte fără nicio piesă sărită', 'projects with zero skips', [1, 5, 15, 30, 60]],
  arhitectul: ['Arhitectul', 'The Architect', 'tier list-uri complete', 'finished tier lists', [1, 3, 7, 15, 30]],
  orele: ['Orele', 'The Hours', 'ore ascultate', 'hours listened', [5, 25, 75, 200, 500]],
  prima: ['Prima săptămână', 'First Week', 'proiecte ascultate la lansare', 'projects heard on release week', [1, 3, 8, 15, 30]],
  capcoada: ['Cap-coadă', 'Front to Back', 'discografii în ordine', 'discographies in order', [1, 3, 5, 10, 20]],
  ureche: ['Ureche fină', 'Good Ear', 'piese ghicite', 'songs guessed', [10, 50, 150, 400, 1000]],
  dinprima: ['Din prima', 'At First Listen', 'piese ghicite sub 3 secunde', 'songs guessed under 3 seconds', [1, 5, 15, 40, 100]]
};
const SEC = { noapte: ['Bufnița', 'Night Owl'], maraton: ['Maraton', 'Marathon'], intoarcere: ['Întoarcerea', 'The Return'], prima_editie: ['Prima ediție', 'First Edition'] };
const NIV = [['', ''], ['Vinil', 'Vinyl'], ['Disc de argint', 'Silver disc'], ['Disc de aur', 'Gold disc'], ['Disc de platină', 'Platinum disc'], ['Disc de diamant', 'Diamond disc']];
const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const nr = (n, l, en) => en || n % 100 < 20 && n % 100 > 0 || n < 20 ? `${n} ${l}` : `${n} de ${l}`;

export function disc(id, p, en) { // „d:colectia”, „a:yeat”, „m:zero”, „m:2027-01”, „s:noapte”, „t:rage” -> tot ce trebuie pentru desen, sau null
  const m = /^([damst]):([a-z0-9_-]{1,60})$/.exec(String(id || '')); if (!m) return null;
  const [, k, key] = m, unl = p.unl || {}, L = ld(), e = en ? 1 : 0;
  let lv = 0; for (let i = 1; i <= 5; i++) if (unl[`d-${k === 'd' ? key : k + '-' + key}-${i}`]) lv = i;
  if (k === 'd') { if (!own(D, key) || !lv) return null; const d = D[key], n = d[4][lv - 1]; return { l: lv, art: L.ART[key], t: d[e], s: NIV[lv][e], x: n > 1 ? (en ? `${n}+ ${d[3]}` : `peste ${nr(n, d[2])}`) : d[2 + e], c: ['', '#8f8f9b', '#cfd6e2', '#ffd84c', '#a9c4e6', '#c9b6ff'][lv] }; }
  if (k === 'a') { const a = lada().artists.find(x => x.key === key); if (!a || !lv) return null; return { l: lv, art: L.own(a.name, a.color, a.key), t: a.name, s: NIV[lv][e], x: lv > 4 ? (en ? 'the full discography' : 'discografia completă') : lv > 2 ? (en ? 'every studio album' : 'toate albumele de studio') : '', c: a.color }; }
  if (k === 't') { const t = L.TRASEE.find(x => x[0] === key); if (!t || !lv) return null; return { l: lv, art: L.own(t[1], t[5], 't-' + t[0]), t: t[1 + e], s: NIV[lv][e], x: en ? `${t[6].length} albums, front to back` : `${t[6].length} albume, cap-coadă`, c: t[5] }; }
  if (k === 's') { if (!own(SEC, key) || !lv) return null; return { l: 1, art: L.ART[key], t: SEC[key][e], s: en ? 'Secret disc' : 'Disc secret', x: '', c: '#c08cff' }; }
  if (!p.checks || !/^(zero|\d{4}-\d\d)$/.test(key)) return null;
  const { A, ITEM } = idx(), P = L.prese(p.checks, i => ITEM[i] && { color: A[ITEM[i].a].color, min: ITEM[i].min, a: ITEM[i].a })[key]; if (!P || !P.length) return null;
  const top = L.topArt(P), a = A[top[0]], zero = key === 'zero';
  const luna = zero ? '' : new Date(key + '-15T12:00:00Z').toLocaleDateString(en ? 'en-US' : 'ro-RO', { month: 'long', year: 'numeric', timeZone: 'UTC' });
  return { l: 1, press: [P.map(x => [x[0], x[1]]), L.bazaPresei(key), 'p' + key + P[0][3]], art: L.own(a.name, a.color, a.key), t: zero ? (en ? 'Disc Zero' : 'Discul zero') : luna[0].toUpperCase() + luna.slice(1), s: zero ? (en ? 'Everything I knew before' : 'Tot ce știam înainte de Lada') : en ? 'Disc of the month' : 'Discul lunii', x: top.slice(0, 3).map(x => A[x].name).join(', '), c: a.color };
}
let IDX = null;
function idx() {
  if (IDX) return IDX; const A = {}, ITEM = {};
  for (const a of lada().artists) { A[a.key] = a; for (const l of ['projects', 'singles', 'features']) for (const it of a[l]) ITEM[it.id] = { a: a.key, min: it.min || 0 }; }
  return IDX = { A, ITEM };
}
export function vitrina(p, en) { // cele 3 discuri din ramă: alese de om sau cele mai bune
  const pins = ((p.meta || {}).pins || []).filter(x => typeof x === 'string').map(x => disc(x, p, en)).filter(Boolean).slice(0, 3); if (pins.length) return pins;
  const lv = {}; Object.keys(p.unl || {}).forEach(k => { const m = /^d-(.+)-([1-5])$/.exec(k); if (m) lv[m[1]] = Math.max(lv[m[1]] || 0, +m[2]); });
  const best = f => Object.keys(lv).filter(f).sort((x, y) => lv[y] - lv[x] || (x < y ? -1 : 1))[0], a = best(k => k.startsWith('a-')), d = best(k => own(D, k));
  return [lv['m-zero'] && disc('m:zero', p, en), a && disc('a:' + a.slice(2), p, en), d && disc('d:' + d, p, en)].filter(Boolean);
}
export const poza = (o, k) => 'data:image/svg+xml;base64,' + Buffer.from(ld().disc({ l: o.l, art: o.art, f: 1, press: o.press || null, k: k || (o.press ? .46 : .62), rot: -14 })).toString('base64');

export function discTree(p, id, en) { // cardul de story al unui singur disc (1080×1920)
  const o = disc(id, p, en); if (!o) return null;
  const c = /^#[0-9a-f]{6}$/i.test(o.c) ? o.c : '#ffd84c', big = o.t.length > 15 ? 92 : o.t.length > 10 ? 122 : 158;
  return h('div', { width: 1080, height: 1920, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'space-between', background: '#0b0b0d', color: '#f1efe9', fontFamily: 'Manrope', padding: '150px 70px 170px', backgroundImage: `radial-gradient(circle at 50% 40%, ${c}66, ${c}00 58%)` },
    h('div', { display: 'flex', alignItems: 'center', gap: 16 }, img(LOGO, { width: 58, height: 58 }), h('div', { display: 'flex', fontFamily: 'Anton', fontSize: 38, letterSpacing: 1 }, h('span', { color: '#f1efe9' }, 'LADA'), h('span', { color: '#9a98a3', marginLeft: 12 }, 'CU DISCOGRAFII'))),
    img(poza(o, o.press ? .44 : .6), { width: 880, height: 880 }),
    h('div', { display: 'flex', flexDirection: 'column', alignItems: 'center', width: 940 },
      h('div', { display: 'flex', fontSize: 38, fontWeight: 800, color: '#0b0b0d', background: c, borderRadius: 99, padding: '10px 34px' }, o.s),
      h('div', { display: 'flex', fontFamily: 'Anton', fontSize: big, lineHeight: 1.08, textTransform: 'uppercase', textAlign: 'center', justifyContent: 'center', marginTop: 26 }, o.t),
      o.x ? h('div', { display: 'flex', fontSize: 40, fontWeight: 500, color: '#c9c7cf', textAlign: 'center', justifyContent: 'center', marginTop: 14 }, o.x) : null,
      h('div', { display: 'flex', fontSize: 34, fontWeight: 800, color: '#f1efe9', marginTop: 54 }, `ladacudiscografii.com/u/${p.username}`)));
}
