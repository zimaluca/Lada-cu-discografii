// Cardurile de share pentru Instagram: postare 4:5 (1080×1350) și story 9:16 (1080×1920).
// Omul alege ce intră pe card: statistici, vitrina de insigne, favorite, tier S, ascultate recent.
import { h, img, avatarData, LOGO, CHECK, tagPill, lada } from './_card.js';

// insignele fixe (aceleași ca în app.js): id -> [icon, titlu, raritate]
const INSIGNE = false; // ascunse până revin ca discuri (la fel ca în app.js)
const BADGES = {"first": ["🎧", "Primul disc", 1], "p10": ["💿", "Colecționar", 1], "p25": ["📀", "Raft plin", 2], "p50": ["🗄️", "Arhivar", 2], "p100": ["🏛️", "Muzeu", 3], "p250": ["🌌", "Biblioteca din Alexandria", 4], "h10": ["⏱️", "10 ore", 1], "h24": ["🌙", "O zi întreagă", 2], "h50": ["🔋", "Maratonist", 3], "h100": ["🌍", "Turneu mondial", 4], "perf1": ["💯", "Fără skip", 1], "perf5": ["✨", "Gust impecabil", 3], "critic": ["🧊", "Critic dur", 2], "tier10": ["🏆", "Tier master", 2], "tierS": ["👑", "Doar legende", 2], "sf50": ["🎯", "Vânător de single-uri", 2], "sf200": ["📻", "Radio ambulant", 3], "sf500": ["🛰️", "Antena satelit", 4], "old": ["🦕", "Arheolog", 2], "fresh": ["📅", "La zi", 2], "tour": ["🧳", "Turistul", 3], "pick3": ["🎲", "Lasă soarta", 1], "vs": ["⚔️", "Duelist", 1], "bl10": ["👂", "Ureche fină", 1], "bl50": ["🎼", "Shazam uman", 2], "st5": ["🔥", "În formă", 2], "st10": ["☄️", "De neoprit", 3], "bl6k": ["🧠", "Enciclopedie", 4], "night": ["🦉", "Bufnița", 2], "binge": ["🍿", "Binge", 2], "loyal": ["🫡", "Fan devotat", 3]};
const BADGES_EN = {"first": "First record", "p10": "Collector", "p25": "Full shelf", "p50": "Archivist", "p100": "Museum", "p250": "Library of Alexandria", "h10": "10 hours", "h24": "A whole day", "h50": "Marathoner", "h100": "World tour", "perf1": "No skips", "perf5": "Flawless taste", "critic": "Tough critic", "tier10": "Tier master", "tierS": "Legends only", "sf50": "Singles hunter", "sf200": "Walking radio", "sf500": "Satellite dish", "old": "Archaeologist", "fresh": "Up to date", "tour": "The tourist", "pick3": "Leave it to fate", "vs": "Duelist", "bl10": "Good ear", "bl50": "Human Shazam", "st5": "On a roll", "st10": "Unstoppable", "bl6k": "Encyclopedia", "night": "Night owl", "binge": "Binge", "loyal": "Die-hard fan"};
// textele cardului în engleză (?l=en, când omul folosește site-ul în engleză)
const EN = { 'proiecte ascultate': 'projects listened to', 'de muzică': 'of music', 'insigne': 'badges', 'single-uri și feat-uri': 'singles & features', 'ARTIST PREFERAT': 'FAVORITE ARTIST', 'ALBUM PREFERAT': 'FAVORITE ALBUM', 'VITRINA': 'SHOWCASE', 'ASCULTATE RECENT': 'RECENTLY PLAYED', 'BRONZ': 'BRONZE', 'ARGINT': 'SILVER', 'AUR': 'GOLD', 'DIAMANT': 'DIAMOND' };
const TIERC = ['', ['#8a5a35', '#f3c49a'], ['#80868f', '#f4f7fa'], ['#a87b16', '#fff0b0'], ['#4fc8f5', '#e7c8ff']];
const TIERN = ['', 'BRONZ', 'ARGINT', 'AUR', 'DIAMANT'];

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
function badge(id, A, en) {
  if (BADGES[id]) return { ic: BADGES[id][0], t: en ? BADGES_EN[id] || BADGES[id][1] : BADGES[id][1], tier: BADGES[id][2] };
  const m = /^(half|all)-(.+)$/.exec(id); if (!m || !A[m[2]]) return null;
  return m[1] === 'half' ? { ic: '🌗', t: (en ? 'Half of ' : 'Jumătate din ') + A[m[2]].name, tier: 2 } : { ic: '🏁', t: en ? A[m[2]].name + "'s discography" : 'Discografia lui ' + A[m[2]].name, tier: 4 };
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
  if (inc.has('s') && p.checks) S.push(['s', [[proj.length, T('proiecte ascultate')], [fmtH(proj.reduce((s, [k]) => s + ITEM[k].min, 0)), T('de muzică')], [done.length - proj.length, T('single-uri și feat-uri')]]]);
  if (inc.has('f') && (A[p.fav_artist] || ITEM[p.fav_album])) S.push(['f', null]);
  if (INSIGNE && inc.has('b') && p.unl) {
    const got = Object.keys(unl).map(id => [id, badge(id, A, en)]).filter(x => x[1]);
    const pins = ((p.meta || {}).pins || []).filter(id => unl[id] && badge(id, A, en));
    const list = (pins.length ? pins.map(id => badge(id, A, en)) : got.sort((x, y) => y[1].tier - x[1].tier || String(unl[y[0]]).localeCompare(String(unl[x[0]]))).map(x => x[1])).slice(0, 3);
    if (list.length) S.push(['b', list]);
  }
  if (inc.has('t') && p.tiers) { const L = Object.keys(p.tiers).filter(k => p.tiers[k] === 'S' && ITEM[k]).slice(0, 5); if (L.length) S.push(['t', L]); }
  if (inc.has('r') && p.checks && (p.can || {}).activity) { const L = proj.sort((x, y) => (y[1].ts || 0) - (x[1].ts || 0)).slice(0, 5).map(x => x[0]); if (L.length) S.push(['r', L]); }
  // cât loc ocupă fiecare secțiune la mărime normală; dacă nu încap, micșorez totul cu același factor
  const covW = n => Math.floor((W - 120 - 18 * (n - 1)) / Math.max(n, 4));
  const est = ([t, v]) => t === 's' ? 165 : t === 'f' ? (story ? 2 * 178 + 20 : 178) : t === 'b' ? 350 : 46 + covW(v.length);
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
      h('div', { width: 128 * k, height: 128 * k, borderRadius: 999, display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundImage: `linear-gradient(135deg, ${TIERC[b.tier][1]}, ${TIERC[b.tier][0]} 55%, ${TIERC[b.tier][1]})` },
        h('div', { width: 108 * k, height: 108 * k, borderRadius: 999, background: '#16161c', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 58 * k }, b.ic)),
      h('div', { fontFamily: 'Anton', fontSize: 34 * k, textTransform: 'uppercase', textAlign: 'center', marginTop: 16 * k, display: 'flex', lineHeight: 1.05 }, b.t.length > 22 ? b.t.slice(0, 21) + '…' : b.t),
      h('div', { fontSize: 17 * k, fontWeight: 800, letterSpacing: 2, color: '#000', background: TIERC[b.tier][1], borderRadius: 99, padding: '4px 14px', marginTop: 10 * k, display: 'flex' }, T(TIERN[b.tier]))))));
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
