// Cardurile de share pentru Instagram: postare 4:5 (1080×1350) și story 9:16 (1080×1920).
// Omul alege ce intră pe card: statistici, vitrina de discuri, favorite, tier S, ascultate recent.
import { h, img, avatarData, LOGO, CHECK, tagPill, lada, discCount } from './_card.js';
import { vitrina, poza } from './_disc.js';

// textele cardului în engleză (?l=en, când omul folosește site-ul în engleză)
const EN = { 'proiecte ascultate': 'projects listened to', 'de muzică': 'of music', 'discuri': 'discs', 'ARTIST PREFERAT': 'FAVORITE ARTIST', 'ALBUM PREFERAT': 'FAVORITE ALBUM', 'VITRINA': 'SHOWCASE', 'ASCULTATE RECENT': 'RECENTLY PLAYED' };

let DATA = null;
function data() { // public/data.js (indexul site-ului): titluri, coperți, minute
  if (DATA) return DATA;
  const L = lada();
  const A = {}, ITEM = {};
  for (const a of L.artists) {
    A[a.key] = { name: a.name, color: a.color, art: (a.projects.find(p => p.art) || {}).art, img: a.img };
    for (const [k, kind] of [['projects', 'p'], ['singles', 's'], ['features', 'f']])
      for (const it of a[k]) ITEM[it.id] = { t: it.t, a: a.key, art: it.art, min: it.min || 0, kind, y: it.y };
  }
  return DATA = { A, ITEM };
}
const small = u => !u ? u : u.replace(/\d+x\d+bb/, '300x300bb').replace('ab67616d0000b273', 'ab67616d00001e02');
async function pic(u) { // copertă -> data URI (doar jpg/png), cu limită de timp
  if (!u) return null;
  try {
    const c = new AbortController(), to = setTimeout(() => c.abort(), 3000);
    const r = await fetch(small(u), { signal: c.signal }); clearTimeout(to);
    if (!r.ok) return null;
    const t = (r.headers.get('content-type') || '').split(';')[0];
    if (!/image\/(png|jpe?g)/.test(t)) return null;
    return `data:${t};base64,${Buffer.from(await r.arrayBuffer()).toString('base64')}`;
  } catch (e) { return null; }
}
const okCol = c => /^#[0-9a-f]{6}$/.test(c || '') ? c : '#5fd4ff';
const fmtH = m => m >= 60 ? Math.round(m / 60) + ' h' : m + ' min';

export async function shareTree(p, fmt, inc, lang) {
  const en = lang === 'en', T = s => en ? EN[s] || s : s;
  const W = 1080, H = fmt === 'story' ? 1920 : 1350, story = fmt === 'story';
  const { A, ITEM } = data(), ac = okCol(p.color);
  const checks = p.checks || {}, unl = p.unl || {};
  const done = Object.entries(checks).filter(([k, v]) => v && v.done !== false && ITEM[k]);
  const proj = done.filter(([k]) => ITEM[k].kind === 'p');
  // secțiunile alese (și pe care profilul le are)
  const S = [];
  if (inc.has('s') && p.checks) S.push(['s', [[proj.length, T('proiecte ascultate')], [fmtH(proj.reduce((s, [k]) => s + ITEM[k].min, 0)), T('de muzică')], [discCount(unl), T('discuri')]]]);
  if (inc.has('f') && (A[p.fav_artist] || ITEM[p.fav_album])) S.push(['f', null]);
  if (inc.has('b') && p.unl) {
    const list = vitrina(p, en);
    if (list.length) S.push(['b', list]);
  }
  if (inc.has('t') && p.tiers) { const L = Object.keys(p.tiers).filter(k => p.tiers[k] === 'S' && ITEM[k]).slice(0, 5); if (L.length) S.push(['t', L]); }
  if (inc.has('r') && p.checks && (p.can || {}).activity) { const L = proj.sort((x, y) => (y[1].ts || 0) - (x[1].ts || 0)).slice(0, 5).map(x => x[0]); if (L.length) S.push(['r', L]); }
  // cât loc ocupă fiecare secțiune la mărime normală; dacă nu încap, micșorez totul cu același factor
  const covW = n => Math.floor((W - 120 - 18 * (n - 1)) / Math.max(n, 4));
  const est = ([t, v]) => t === 's' ? 165 : t === 'f' ? (story ? 2 * 178 + 20 : 178) : t === 'b' ? 372 : 46 + covW(v.length);
  const GAP = story ? 54 : 34, head = (story ? 70 : 40) + (story ? 276 : 226) + 50, foot = 70;
  const avail = H - (story ? 200 : 106) - head - (story ? 70 : 42) - foot;
  const needH = S.reduce((a, x) => a + est(x), 0) + GAP * Math.max(0, S.length - 1);
  const k = Math.min(1, avail * .95 / (needH || 1));
  // poze în paralel
  const need = new Set();
  S.forEach(([t, v]) => { if (t === 't' || t === 'r') v.forEach(id => need.add(ITEM[id].art)); });
  if (S.some(x => x[0] === 'f')) { if (A[p.fav_artist]) { need.add(A[p.fav_artist].img); need.add(A[p.fav_artist].art); } if (ITEM[p.fav_album]) need.add(ITEM[p.fav_album].art); }
  const P = {}; await Promise.all([...need].filter(Boolean).map(async u => { P[u] = await pic(u); }));
  const av = await avatarData(p.avatar);
  const cov = (u, s, r = 18) => P[u] ? img(P[u], { width: s, height: s, borderRadius: r, objectFit: 'cover' }) : h('div', { width: s, height: s, borderRadius: r, background: '#22222a', display: 'flex' });
  const label = t => h('div', { fontSize: 24 * k, fontWeight: 800, letterSpacing: 4, color: ac, display: 'flex', marginBottom: 18 * k }, t);
  const sec = ([t, v]) => {
    if (t === 's') return h('div', { display: 'flex', gap: 22 * k }, v.map(([n, l]) => h('div', { display: 'flex', flexDirection: 'column', flex: 1, padding: `${26 * k}px ${28 * k}px`, borderRadius: 26, background: '#17171c', border: '2px solid #26262e' },
      h('div', { fontFamily: 'Anton', fontSize: 74 * k, lineHeight: 1, display: 'flex' }, String(n)), h('div', { fontSize: 24 * k, color: '#9a98a3', fontWeight: 800, marginTop: 8, display: 'flex' }, l))));
    if (t === 'f') { const fa = A[p.fav_artist], fl = ITEM[p.fav_album];
      const tile = (pic2, round, kick, title, sub, c) => h('div', { display: 'flex', alignItems: 'center', gap: 24 * k, flex: story ? 'none' : 1, padding: 18 * k, borderRadius: 28, background: '#17171c', border: `2px solid ${c}66`, minWidth: 0 },
        cov(pic2, 130 * k, round ? 999 : 18),
        h('div', { display: 'flex', flexDirection: 'column', flex: 1, minWidth: 0 },
          h('div', { fontSize: 19 * k, fontWeight: 800, letterSpacing: 3, color: c, display: 'flex' }, kick),
          h('div', { fontFamily: 'Anton', fontSize: 44 * k, lineHeight: 1.05, textTransform: 'uppercase', display: 'flex', marginTop: 6, overflow: 'hidden', maxHeight: 96 * k }, title.length > 26 ? title.slice(0, 25) + '…' : title),
          sub ? h('div', { fontSize: 22 * k, color: '#9a98a3', fontWeight: 800, display: 'flex', marginTop: 4 }, sub) : null));
      return h('div', { display: 'flex', flexDirection: story ? 'column' : 'row', gap: 20 * k },
        fa ? tile(P[fa.img] ? fa.img : fa.art, true, T('ARTIST PREFERAT'), fa.name, null, fa.color) : null,
        fl ? tile(fl.art, false, T('ALBUM PREFERAT'), fl.t, A[fl.a].name + ' · ' + fl.y, A[fl.a].color) : null); }
    if (t === 'b') return h('div', { display: 'flex', flexDirection: 'column' }, label(T('VITRINA')), h('div', { display: 'flex', gap: 22 * k }, v.map(b => h('div', { display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1, padding: `${24 * k}px 12px`, borderRadius: 26, background: '#17171c', border: '2px solid #26262e' },
      img(poza(b), { width: 190 * k, height: 190 * k }),
      h('div', { fontFamily: 'Anton', fontSize: 34 * k, textTransform: 'uppercase', textAlign: 'center', marginTop: 16 * k, display: 'flex', lineHeight: 1.05 }, b.t.length > 22 ? b.t.slice(0, 21) + '…' : b.t),
      h('div', { fontSize: 20 * k, fontWeight: 800, color: '#9a98a3', textAlign: 'center', marginTop: 6 * k, display: 'flex' }, b.press ? (en ? 'Pressed by me' : 'Presat de mine') : b.s)))));
    const L = v.slice(0, 5), s = Math.floor(covW(L.length) * k);
    return h('div', { display: 'flex', flexDirection: 'column' }, label(t === 't' ? 'TIER S' : T('ASCULTATE RECENT')),
      h('div', { display: 'flex', gap: 18 }, L.map(id => cov(ITEM[id].art, s, 18))));
  };
  const name = p.name || '', big = (name.length > 14 ? (name.length > 20 ? 64 : 84) : 108) * (story ? 1.08 : 1);
  const avS = story ? 260 : 210;
  return h('div', { width: W, height: H, display: 'flex', flexDirection: 'column', background: '#0b0b0d', color: '#f1efe9', fontFamily: 'Manrope', position: 'relative', padding: story ? '110px 60px 90px' : '56px 60px 50px' },
    h('div', { position: 'absolute', top: -300, right: -260, width: 900, height: 900, borderRadius: 900, background: `radial-gradient(circle, ${ac}55, ${ac}00 68%)`, display: 'flex' }),
    h('div', { position: 'absolute', bottom: -320, left: -240, width: 800, height: 800, borderRadius: 800, background: 'radial-gradient(circle, rgba(255,90,140,.18), rgba(255,90,140,0) 70%)', display: 'flex' }),
    h('div', { display: 'flex', alignItems: 'center', gap: 14 },
      img(LOGO, { width: 50, height: 50 }),
      h('div', { display: 'flex', fontFamily: 'Anton', fontSize: 32, letterSpacing: 1 }, h('span', { color: '#f1efe9' }, 'LADA'), h('span', { color: '#9a98a3', marginLeft: 10 }, 'CU DISCOGRAFII'))),
    h('div', { display: 'flex', alignItems: 'center', gap: 36, marginTop: story ? 70 : 40 },
      av ? img(av, { width: avS, height: avS, borderRadius: 999, objectFit: 'cover', border: `8px solid ${ac}` })
         : h('div', { width: avS, height: avS, borderRadius: 999, display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundImage: `linear-gradient(135deg, ${ac}, #c08cff)`, color: '#000', fontFamily: 'Anton', fontSize: avS * .5, border: `8px solid ${ac}` }, (name.trim()[0] || '?').toUpperCase()),
      h('div', { display: 'flex', flexDirection: 'column', flex: 1, minWidth: 0 },
        h('div', { display: 'flex', alignItems: 'center' },
          h('div', { fontFamily: 'Anton', fontSize: big, lineHeight: 1, textTransform: 'uppercase', display: 'flex' }, name),
          p.verified ? img(CHECK, { width: big * .5, height: big * .5, marginLeft: 14 }) : null),
        h('div', { fontSize: 34, fontWeight: 800, color: ac, marginTop: 10, display: 'flex' }, '@' + p.username),
        (p.tags || []).length ? h('div', { display: 'flex', gap: 10, marginTop: 14 }, p.tags.map(t => tagPill(t, lang, true, '6px 16px'))) : null)),
    h('div', { display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: GAP * k, marginTop: story ? 70 : 42, flex: 1 }, S.map(sec)),
    h('div', { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 24 },
      h('div', { fontSize: 26, fontWeight: 800, color: ac, display: 'flex' }, `ladacudiscografii.com/u/${p.username}`),
      h('div', { display: 'flex', alignItems: 'center', gap: 10, color: '#9a98a3', fontSize: 20, fontWeight: 800, letterSpacing: 2 }, 'LADA', img(LOGO, { width: 34, height: 34 }))));
}
