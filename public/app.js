/* Lada cu discografii — v2 (site local) */
function ladaMain() {
'use strict';
const L = window.LADA;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const app = $('#app'), layer = $('#layer');
/* ---------- limbă ----------
   Limba o alege scriptul din <head> (window.LADA_LANG). Textele în engleză stau în i18n/en.js și se încarcă doar pentru engleză.
   Cheile sunt chiar textele în română: _t('Text') dă engleza dacă există, altfel rămâne româna.
   _t('Ai {n} albume', { n }) pune valorile în locul {n}. Pentru plurale: _n(n, '{n} album', '{n} albume', '{n} de albume'). */
const LANG = window.LADA_LANG === 'en' ? 'en' : 'ro';
const LOC = LANG === 'en' ? 'en-US' : 'ro-RO';
const DICT = LANG === 'en' ? window.LADA_EN || {} : {};
const _t = (s, v) => { let r = DICT[s] ?? s; if (v) r = r.replace(/\{(\w+)\}/g, (m, k) => (k in v ? v[k] : m)); return r; };
const builtLbl = () => { const RM = ['ianuarie', 'februarie', 'martie', 'aprilie', 'mai', 'iunie', 'iulie', 'august', 'septembrie', 'octombrie', 'noiembrie', 'decembrie'], m = String(L.built || '').match(/^(\d+)\s+([a-zăâîșț]+)\s+(\d{4})$/i);
  return LANG === 'en' && m && RM.includes(m[2].toLowerCase()) ? fmtDate(`${m[3]}-${String(RM.indexOf(m[2].toLowerCase()) + 1).padStart(2, '0')}-${m[1].padStart(2, '0')}`) : L.built || ''; };
const fmtN = n => (+n || 0).toLocaleString(LOC);
// a treia formă e pentru 20, 21, …, 100, 120 („20 de albume”); în engleză contează doar 1 sau mai mulți
const _n = (n, one, few, many) => _t(n === 1 ? one : LANG === 'ro' && many && n && (n % 100 === 0 || n % 100 > 19) ? many : few, { n: fmtN(n) });
const TYPE = {album:_t('Albume de studio'), mixtape:_t('Mixtape-uri'), collab:_t('Colaborări'), playlist:_t('Playlist'), compilation:_t('Compilații'), soundtrack:_t('Coloane sonore'), remix:_t('Remixuri'), other:_t('Ediții deluxe și extinse'), ep:_t('EP-uri')};
const TYPE1 = {album:_t('Album'), mixtape:_t('Mixtape'), collab:_t('Colaborare'), playlist:_t('Playlist'), compilation:_t('Compilație'), soundtrack:_t('Soundtrack'), remix:_t('Remix'), other:_t('Ediție extinsă'), ep:_t('EP')};
const TIERS = [['S','#ff5a6e'],['A','#ffa24c'],['B','#ffd84c'],['C','#7ee08a'],['D','#5fb4ff']];
const MONTHS = LANG === 'en' ? ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'] : ['ian','feb','mar','apr','mai','iun','iul','aug','sep','oct','nov','dec'];
const HOMEC = '#5fd4ff';
const tx = (o, k) => (o && LANG === 'en' && o[k + '_en'] != null && o[k + '_en'] !== '' ? o[k + '_en'] : o ? o[k] : undefined);

/* ---------- index ---------- */
const A = Object.create(null), ITEM = Object.create(null);
L.artists.forEach(a => {
  A[a.key] = a;
  [['projects','p'],['singles','s'],['features','f']].forEach(([k, kind]) =>
    a[k].forEach(it => { it.kind = kind; it.a = a.key; ITEM[it.id] = it; }));
});
let ALL = Object.values(ITEM);
// colaborări: același album/piesă la mai mulți artiști are un singur progres (id-ul canonic)
const ALIAS = Object.create(null);
ALL.forEach(it => { if (it.g && ITEM[it.g]) ALIAS[it.id] = it.g; });
const CK = id => ALIAS[id] || id;
/* piesele și preview-urile stau în date/<artist>.<hash>.json și se încarcă doar când e nevoie */
const TRK = {};
const trkReady = k => !L.v || !L.v[k] || !!(TRK[k] && TRK[k].ok);
function loadA(k) {
  if (trkReady(k)) return Promise.resolve();
  if (TRK[k]) return TRK[k];
  const p = fetch(`date/${k}.${L.v[k]}.json`).then(r => { if (!r.ok) throw new Error('net'); return r.json(); }).then(j => {
    for (const id in j.t) if (ITEM[id]) ITEM[id].tr = j.t[id];
    for (const id in j.p) if (ITEM[id]) ITEM[id].pv = j.p[id];
    for (const id in j.x || {}) if (ITEM[id]) Object.assign(ITEM[id], j.x[id]);
    if (j.a && A[k]) Object.assign(A[k], j.a);
    p.ok = true;
  }).catch(e => { delete TRK[k]; throw e; });
  return TRK[k] = p;
}
const loadAll = keys => Promise.all(keys.map(loadA));
let PIESE = null, pieseP = null; // titlurile pieselor, doar pentru căutare
function loadPiese() { if (pieseP) return pieseP; if (!L.v || !L.v._piese) return pieseP = Promise.resolve(); return pieseP = fetch(`date/piese.${L.v._piese}.json`).then(r => r.json()).then(j => { PIESE = j; }).catch(() => { pieseP = null; }); }
const trTitles = it => it.tr ? it.tr.map(t => t[0]) : PIESE && PIESE[it.id] || null;
const hasPv = it => !!(it.hp || it.pv || (it.tr && it.tr.some(t => t[2])));
// pe iPhone sunetul pornește doar dintr-un click; „deblochez” elementul audio înainte să aștept datele
const SIL = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=';
function unlockAudio(el) { if (!el || !el.paused) return; try { el.src = SIL; const q = el.play(); if (q) q.then(() => { if (el.src === SIL) el.pause(); }).catch(() => {}); } catch (e) {} }
function whenReady(keys, fn) { // rulează fn după ce piesele artiștilor sunt încărcate; până atunci arată un loader
  keys = keys.filter(k => !trkReady(k)); if (!keys.length) return fn();
  const h0 = location.hash;
  app.innerHTML = `<div class="ldg" role="status" aria-label="${_t('Se încarcă')}"><span></span><span></span><span></span></div>`;
  loadAll(keys).then(() => { if (location.hash === h0) fn(); }, () => { if (location.hash !== h0) return; app.innerHTML = `<div class="ldg err"><p>${_t('Nu am putut încărca datele. Ești online?')}</p><button class="btn pri" data-act="retry">${_t('Încearcă din nou')}</button></div>`; });
}
const uq = arr => { const seen = new Set(); return arr.filter(p => { const k = CK(p.id); if (seen.has(k)) return false; seen.add(k); return true; }); };

/* ---------- cont + sincronizare (Supabase) ---------- */
// curățenie: profilele locale vechi nu mai există
try { Object.keys(localStorage).filter(k => k === 'lada-profiles' || k === 'lada-v2' || k.startsWith('lada-v2:') || k.startsWith('lada-sp') || k === 'lada-enrich-v3').forEach(k => localStorage.removeItem(k)); } catch (e) {}
const CFG = window.LADA_CFG || {};
const SB = (window.supabase && CFG.url && CFG.key && !/PUNE_AICI/.test(CFG.url + CFG.key)) ? window.supabase.createClient(CFG.url, CFG.key, { auth: { flowType: 'pkce', persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } }) : null;
let USER = null;
const me = () => USER ? { id: USER.id, name: (typeof PROF !== 'undefined' && PROF && PROF.display_name) || (USER.user_metadata && (USER.user_metadata.name || USER.user_metadata.full_name)) || (USER.email || '?').split('@')[0], email: USER.email, since: (USER.created_at || '').slice(0, 10), user: typeof PROF !== 'undefined' && PROF ? PROF.username : null, avatar: typeof PROF !== 'undefined' && PROF ? PROF.avatar_url : null } : null;
const ckey = () => 'lada-acc:' + (USER ? USER.id : 'x');
const fresh = () => ({ v: 3, checks: {}, tiers: {}, tt: {}, del: {}, blind: {}, meta: {}, unl: {}, resetAt: 0 });
let S = fresh();
let SNAP = { c: {}, t: {} };
// Progresul poate veni dintr-un fișier importat sau din contul altcuiva: păstrez doar tipurile corecte (fără text sau HTML în loc de numere)
function curata(o) {
  const zi = d => typeof d === 'string' && /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(d), nr = (x, max) => typeof x === 'number' && x >= 0 && x <= max;
  for (const id in o.checks) {
    const c = o.checks[id]; if (!c || typeof c !== 'object' || Array.isArray(c)) { delete o.checks[id]; continue; }
    if (c.ts != null && !nr(c.ts, 4e12)) delete c.ts;
    for (const k of ['kept', 'total']) if (c[k] != null && !nr(c[k], 9999)) delete c[k];
    if (c.date != null && !zi(c.date)) c.date = null;
    if (c.note != null && typeof c.note !== 'string') delete c.note;
    if (c.hearts != null && !(Array.isArray(c.hearts) && c.hearts.every(h => ['string', 'number'].includes(typeof h)))) delete c.hearts;
  }
  for (const id in o.tiers) if (!['S', 'A', 'B', 'C', 'D'].includes(o.tiers[id])) delete o.tiers[id];
  for (const k of ['tt', 'del']) for (const id in o[k]) if (!nr(o[k][id], 4e12)) delete o[k][id];
  for (const id in o.unl) if (!zi(o.unl[id])) delete o.unl[id];
  for (const k in o.blind) if (typeof o.blind[k] !== 'number' || !isFinite(o.blind[k])) delete o.blind[k];
  if (!nr(o.resetAt, 4e12)) o.resetAt = 0;
}
function norm(x) {
  const o = Object.assign(fresh(), x || {}); ['checks', 'tiers', 'tt', 'del', 'blind', 'meta', 'unl'].forEach(k => { if (!o[k] || typeof o[k] !== 'object') o[k] = {}; });
  curata(o);
  // mută progresul salvat pe id-ul vechi al unei colaborări pe id-ul comun (păstrează varianta mai nouă)
  for (const id in o.checks) { const k = CK(id); if (k === id) continue; const a = o.checks[id], b = o.checks[k]; if (!b || (a.ts || 0) > (b.ts || 0)) o.checks[k] = a; delete o.checks[id]; }
  for (const id in o.tiers) { const k = CK(id); if (k === id) continue; if (!o.tiers[k] || (o.tt[id] || 0) > (o.tt[k] || 0)) { o.tiers[k] = o.tiers[id]; if (o.tt[id]) o.tt[k] = o.tt[id]; } delete o.tiers[id]; }
  for (const id in o.tt) if (CK(id) !== id) { o.tt[CK(id)] = Math.max(o.tt[CK(id)] || 0, o.tt[id]); delete o.tt[id]; }
  for (const id in o.del) if (CK(id) !== id) { if (!o.checks[CK(id)]) o.del[CK(id)] = Math.max(o.del[CK(id)] || 0, o.del[id]); delete o.del[id]; }
  return o;
}
function snap() { SNAP = { c: Object.fromEntries(Object.entries(S.checks).map(([k, v]) => [k, v.ts || 0])), t: { ...S.tiers } }; }
function stamp() { // marchează ștergeri și schimbări de tier, ca să se poată uni corect între dispozitive
  const now = Date.now();
  for (const id in SNAP.c) if (!S.checks[CK(id)]) S.del[CK(id)] = now;
  for (const id in S.checks) if (S.del[CK(id)] && (S.checks[CK(id)].ts || 0) >= S.del[CK(id)]) delete S.del[CK(id)];
  const ids = new Set([...Object.keys(SNAP.t), ...Object.keys(S.tiers)]);
  ids.forEach(id => { if (SNAP.t[id] !== S.tiers[CK(id)]) S.tt[CK(id)] = now; });
  snap();
}
function merge(A1, B1) {
  const a = norm(A1), b = norm(B1), o = fresh();
  o.resetAt = Math.max(a.resetAt || 0, b.resetAt || 0);
  const R = o.resetAt;
  const ids = new Set([...Object.keys(a.checks), ...Object.keys(b.checks), ...Object.keys(a.del), ...Object.keys(b.del)]);
  ids.forEach(id => {
    const ca = a.checks[id], cb = b.checks[id], ta = ca ? ca.ts || 0 : -1, tb = cb ? cb.ts || 0 : -1;
    const best = ta >= tb ? ca : cb, bt = Math.max(ta, tb), dt = Math.max(a.del[id] || 0, b.del[id] || 0);
    if (best && bt >= dt && bt >= R) o.checks[id] = best; else if (dt && dt >= R) o.del[id] = dt;
  });
  const tids = new Set([...Object.keys(a.tiers), ...Object.keys(b.tiers), ...Object.keys(a.tt), ...Object.keys(b.tt)]);
  tids.forEach(id => {
    const xa = a.tt[id] || 0, xb = b.tt[id] || 0, src = xa >= xb ? a : b, t = Math.max(xa, xb);
    if (t && t < R) return;
    if (src.tiers[id]) o.tiers[id] = src.tiers[id];
    if (t) o.tt[id] = t;
  });
  const keepA = (a.resetAt || 0) >= R, keepB = (b.resetAt || 0) >= R;
  const mx = (x, y) => { const r = {}; new Set([...Object.keys(x), ...Object.keys(y)]).forEach(k => { const p = x[k], q = y[k]; r[k] = typeof p === 'number' || typeof q === 'number' ? Math.max(+p || 0, +q || 0) : (p ?? q); }); return r; };
  o.blind = mx(keepA ? a.blind : {}, keepB ? b.blind : {});
  o.meta = mx(keepA ? a.meta : {}, keepB ? b.meta : {});
  { const ma = keepA ? a.meta || {} : {}, mb = keepB ? b.meta || {} : {}; if ((mb.pinsTs || 0) > (ma.pinsTs || 0)) o.meta.pins = mb.pins; } // vitrina: câștigă alegerea cea mai nouă
  const ua = keepA ? a.unl : {}, ub = keepB ? b.unl : {};
  new Set([...Object.keys(ua), ...Object.keys(ub)]).forEach(k => { o.unl[k] = [ua[k], ub[k]].filter(Boolean).sort()[0]; });
  return o;
}
function loadState() { S = fresh(); if (!USER) return snap(); try { const x = JSON.parse(localStorage.getItem(ckey())); if (x) S = norm(x); } catch (e) {} snap(); }
let pushT = null, syncSt = 'ok', lastPull = 0;
function setSync(s) { syncSt = s; const d = $('#bMe .sy'); if (d) d.className = 'sy ' + s; }
function save() {
  if (!USER) return;
  stamp();
  try { localStorage.setItem(ckey(), JSON.stringify(S)); } catch (e) { toast(_t('Nu pot salva în browser')); }
  if (typeof queueBadges === 'function') queueBadges();
  clearTimeout(pushT); setSync('wait'); pushT = setTimeout(push, 1500);
}
async function pullRemote() {
  const { data, error } = await SB.from('progress').select('data, updated_at').eq('user_id', USER.id).maybeSingle();
  if (error) throw error;
  return data ? data.data : null;
}
async function push() {
  if (!SB || !USER) return;
  if (!navigator.onLine) return setSync('off');
  try {
    setSync('wait');
    const remote = await pullRemote();
    const before = JSON.stringify(S.checks) + JSON.stringify(S.tiers);
    S = merge(S, remote); snap();
    localStorage.setItem(ckey(), JSON.stringify(S));
    const { error } = await SB.from('progress').upsert({ user_id: USER.id, data: S, updated_at: new Date().toISOString() });
    if (error) throw error;
    lastPull = Date.now(); setSync('ok');
    if (JSON.stringify(S.checks) + JSON.stringify(S.tiers) !== before) refresh();
  } catch (e) { console.warn('sync', e); setSync('err'); }
}
async function pull(force) {
  if (!SB || !USER || (!force && Date.now() - lastPull < 20000)) return;
  try {
    setSync('wait');
    const remote = await pullRemote(); lastPull = Date.now();
    const before = JSON.stringify(S);
    S = merge(S, remote); snap();
    localStorage.setItem(ckey(), JSON.stringify(S));
    if (JSON.stringify(S) !== before) { refresh(); if (!remote || JSON.stringify(remote) !== JSON.stringify(S)) push(); }
    setSync('ok');
  } catch (e) { console.warn('pull', e); setSync(navigator.onLine ? 'err' : 'off'); }
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') pull(); });
addEventListener('online', () => push());
setInterval(() => { if (document.visibilityState === 'visible') pull(); }, 120000);

/* ---------- verificare Apple Music RO (rulează în browserul tău) ---------- */
const EKEY = 'lada-enrich-v3';
let EN = {}; try { EN = JSON.parse(localStorage.getItem(EKEY)) || {}; } catch (e) {}
const REMOVED = [];
function applyEnrich() {
  L.artists.forEach(a => ['projects', 'singles', 'features'].forEach(k => {
    a[k] = a[k].filter(it => {
      const r = EN[it.id];
      if (r && r.ok) { Object.assign(it, r.d); it.unc = false; it.av = 'am'; }
      // nu e pe Spotify RO: îl ascund, dar nu dacă e deja bifat în profilul tău
      if (it.nosp && !S.checks[CK(it.id)]) { delete ITEM[it.id]; return false; }
      return true;
    });
  }));
  ALL = Object.values(ITEM);
}
applyEnrich();
const st = id => S.checks[CK(id)] || {};
const done = id => !!st(id).done;
function setCheck(id, patch) {
  const cur = { ...st(id), ...patch, ts: Date.now() };
  if (!cur.done && cur.kept == null && !cur.note && !(cur.hearts || []).length) delete S.checks[CK(id)];
  else S.checks[CK(id)] = cur;
  save(); if (cur.done && patch.done) setTimeout(dBurst, 600);
}
const pct = it => { const c = st(it.id); const tot = c.total || it.n; return c.done && c.kept != null && tot ? c.kept / tot : null; };

/* ---------- utilitare ---------- */
const ymd = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; // data locală; toISOString dă data UTC, adică ziua (sau luna) de dinainte în România
const today = () => ymd(new Date());
const YEAR = new Date().getFullYear(); // anul curent, pentru filtrul de la blind test
const fmtMin = m => m == null ? '' : m >= 60 ? `${Math.floor(m / 60)} h ${m % 60 ? (m % 60) + ' min' : ''}`.trim() : `${m} min`;
const fmtSec = s => s ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : '';
const fmtDate = d => { if (!d) return ''; const [y, m, dd] = d.split('-'); return !dd ? y : LANG === 'en' ? `${MONTHS[+m - 1]} ${+dd}, ${y}` : `${+dd} ${MONTHS[+m - 1]} ${y}`; };
const size = (u, n) => u ? u.replace(/\d+x\d+bb/, `${n}x${n}bb`) : u;
const amLink = it => it.am || `https://music.apple.com/ro/search?term=${encodeURIComponent(A[it.a].name + ' ' + it.t)}`;
const spLink = it => it.sp || `https://open.spotify.com/search/${encodeURIComponent((it.lead && it.kind === 'f' ? it.lead : A[it.a].name) + ' ' + it.t)}`;
const scLink = it => `https://soundcloud.com/search?q=${encodeURIComponent(A[it.a].name + ' ' + it.t)}`;
function hash(s) { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
function gen(it) {
  const a = A[it.a], h = hash(it.id), c = a.color, h2 = (h % 360);
  const sh = h % 3;
  const t = esc(it.t.toUpperCase()).slice(0, 40);
  const shapes = [
    `<circle cx="${60 + h % 180}" cy="${50 + (h >>> 3) % 150}" r="${60 + h % 70}" fill="${c}" opacity=".85"/><circle cx="${200 - h % 120}" cy="${170 - (h >>> 5) % 90}" r="${30 + (h >>> 7) % 50}" fill="hsl(${h2} 70% 60%)" opacity=".7"/>`,
    `<path d="M0 ${150 + h % 80}L300 ${40 + (h >>> 4) % 120}V300H0z" fill="${c}" opacity=".85"/><path d="M0 ${230 + h % 40}L300 ${170 + (h >>> 6) % 80}V300H0z" fill="hsl(${h2} 60% 45%)" opacity=".8"/>`,
    Array.from({length: 7}, (_, i) => `<rect x="${i * 46}" y="${(h >>> i) % 120}" width="30" height="${120 + (h >>> (i + 2)) % 160}" rx="15" fill="${i % 2 ? c : `hsl(${h2} 65% 55%)`}" opacity="${.5 + i * .07}"/>`).join('')
  ][sh];
  return `<svg viewBox="0 0 300 300" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:100%"><rect width="300" height="300" fill="hsl(${h2} 25% 11%)"/>${shapes}<rect y="200" width="300" height="100" fill="#000" opacity=".55"/><text x="16" y="246" font-family="Anton,Impact,sans-serif" font-size="${t.length > 18 ? 22 : 30}" fill="#fff">${t}</text><text x="16" y="276" font-family="Manrope,sans-serif" font-weight="700" font-size="14" fill="#ffffffaa">${esc(a.name)} · ${it.y}</text></svg>`;
}
function cover(it, n = 300) {
  return it.art ? `<img src="${esc(size(it.art, n))}" alt="" loading="lazy" decoding="async" data-fb="${esc(it.id)}">` : gen(it);
}
// Poza artistului: cea de profil de pe Spotify (a.img, linkul ținut la zi de tools/actualizari/lansari.py), altfel coperta celui mai nou proiect
function artPic(a, n, attr = '') {
  const p = a.projects.find(x => x.art), c = p ? size(p.art, n) : '';
  if (a.img) return `<img src="${esc(a.img)}" alt="" ${attr} data-alt="${esc(c)}">`;
  return p ? `<img src="${esc(c)}" alt="" ${attr} data-fb="${esc(p.id)}">` : '';
}
document.addEventListener('error', e => {
  const t = e.target;
  if (t.tagName === 'IMG' && t.dataset.alt) { const c = t.dataset.alt; delete t.dataset.alt; t.src = c; return; } // poza artistului nu merge: coperta
  if (t.tagName === 'IMG' && t.dataset.fb && ITEM[t.dataset.fb]) {
    const w = document.createElement('span'); w.style.cssText = 'display:block;width:100%;height:100%';
    w.innerHTML = gen(ITEM[t.dataset.fb]); t.replaceWith(w);
  }
}, true);
function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 2200); }
function confetti(x, y, c) {
  const cols = [c, '#fff', '#ffd84c', c];
  for (let i = 0; i < 26; i++) {
    const p = document.createElement('i'); p.className = 'confetti'; p.style.background = cols[i % 4];
    p.style.left = x + 'px'; p.style.top = y + 'px'; document.body.appendChild(p);
    const ang = Math.random() * Math.PI * 2, v = 80 + Math.random() * 140;
    p.animate([{ transform: 'translate(0,0) rotate(0)', opacity: 1 }, { transform: `translate(${Math.cos(ang) * v}px,${Math.sin(ang) * v + 120}px) rotate(${Math.random() * 720}deg)`, opacity: 0 }], { duration: 900 + Math.random() * 500, easing: 'cubic-bezier(.2,.7,.3,1)' }).onfinish = () => p.remove();
  }
}
function badges(it) {
  let b = '';
  if (it.av === 'sc') b += `<span class="badge sc">${_t('Doar SoundCloud')}</span>`;
  else if (it.av === 'st' || it.nosp) b += `<span class="badge na">${_t('Nu e pe Spotify RO')}</span>`;
  if (it.unc || it.av === 'uk') b += `<span class="badge unc">${_t('Neconfirmat')}</span>`;
  return b;
}
const ic = {
  user: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8.5" r="3.8"/><path d="M4.5 20c1.2-4 4.1-6 7.5-6s6.3 2 7.5 6"/></svg>',
  check: '<svg viewBox="0 0 24 24"><path d="M5 12.5 10 17 19 7"/></svg>',
  play: '<svg viewBox="0 0 24 24"><path d="M7 4v16l13-8z"/></svg>',
  pause: '<svg viewBox="0 0 24 24"><path d="M7 4h4v16H7zM14 4h4v16h-4z"/></svg>',
  heart: '<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-9-9.2C1.6 7.3 3.7 4 7 4c2 0 3.4 1.1 5 3 1.6-1.9 3-3 5-3 3.3 0 5.4 3.3 4 6.8-2 4.8-9 9.2-9 9.2z"/></svg>',
  x: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  am: '<svg viewBox="0 0 24 24"><path d="M9 18V6l11-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/></svg>',
  sp: '<svg viewBox="0 0 24 24" style="fill:currentColor;stroke:none"><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm4.6 14.4a.6.6 0 0 1-.9.2c-2.4-1.5-5.4-1.8-9-1a.6.6 0 1 1-.3-1.2c3.9-.9 7.3-.5 10 1.1.3.2.4.6.2.9zm1.2-2.7a.8.8 0 0 1-1 .3c-2.7-1.7-6.9-2.2-10.2-1.2a.8.8 0 1 1-.4-1.5c3.7-1.1 8.3-.6 11.4 1.4.3.2.4.7.2 1zm.1-2.8C14.7 9 9.4 8.8 6.3 9.8a.9.9 0 1 1-.5-1.8c3.5-1.1 9.4-.9 13.1 1.3a.9.9 0 0 1-.9 1.6z"/></svg>',
  ext: '<svg viewBox="0 0 24 24"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>',
};

/* ---------- calcule ---------- */
function aStats(a, solo) {
  const own = L2 => solo ? L2.filter(x => CK(x.id) === x.id) : L2;
  const P = own(a.projects), pd = P.filter(p => done(p.id));
  const sc = pd.map(pct).filter(x => x != null);
  const kept = pd.reduce((s, p) => s + (st(p.id).kept || 0), 0), tot = pd.reduce((s, p) => s + ((st(p.id).kept != null && (st(p.id).total || p.n)) || 0), 0);
  const left = P.filter(p => !done(p.id));
  return {
    p: P.length, pd: pd.length, s: own(a.singles).length, sd: own(a.singles).filter(x => done(x.id)).length,
    f: own(a.features).length, fd: own(a.features).filter(x => done(x.id)).length,
    avg: sc.length ? sc.reduce((x, y) => x + y, 0) / sc.length : null, kept, tot,
    min: pd.reduce((s, p) => s + (p.min || 0), 0), leftMin: left.reduce((s, p) => s + (p.min || 0), 0),
  };
}
function gStats() {
  const r = { p: 0, pd: 0, s: 0, sd: 0, f: 0, fd: 0, min: 0, leftMin: 0, kept: 0, tot: 0 };
  L.artists.forEach(a => { const s = aStats(a, true); for (const k in r) r[k] += s[k]; });
  return r;
}

/* ---------- nav & router ---------- */
// pe laptopuri (1280–1440 px) meniul nu încăpea și „Prieteni” ieșea din ecran: strângem antetul în trepte până încape
function navFit() {
  const hd = $('#top'), n = $('#nav'); if (!hd || !n || innerWidth <= 760) { hd && hd.classList.remove('t1', 't2', 't3', 't4', 't5'); return; }
  hd.classList.add('fit'); hd.classList.remove('t1', 't2', 't3', 't4', 't5');
  for (const t of ['t1', 't2', 't3', 't4', 't5']) { if (n.scrollWidth - n.clientWidth <= 1) break; hd.classList.add(t); }
  void n.offsetWidth; hd.classList.remove('fit');
  if (hd.classList.contains('t5')) { const on = $('#nav .on'); if (on) n.scrollLeft = Math.max(0, on.offsetLeft - n.clientWidth / 2); }
}
const JOC = ['joaca', 'blind', 'zi', 'duel', 'cate', 'trasee', 'harta'];
function nav(cur) {
  const ca = A[cur];
  $('#nav').innerHTML = `<a href="#/" class="${cur === 'home' ? 'on' : ''}">${_t('Acasă')}</a>
    <button class="nl ${ca ? 'on' : ''}" data-act="artists" style="--c:${ca ? ca.color : 'var(--tx)'}">${ca ? `<span class="dot"></span><span class="nn">${esc(ca.name)}</span>` : _t('Artiști')}<svg viewBox="0 0 24 24" class="cv"><path d="m6 9 6 6 6-6"/></svg></button>
    <a href="#/stats" class="${cur === 'stats' ? 'on' : ''}">${_t('Statistici')}</a>
    <a href="#/top" class="${cur === 'top' ? 'on' : ''}">${_t('Clasament')}</a>
    <a href="#/vs" class="${cur === 'vs' ? 'on' : ''}">${_t('Comparații')}</a>
    <a href="#/joaca" class="${JOC.includes(cur) ? 'on' : ''}">${_t('Joacă')}</a>
    <a href="#/discuri" class="${cur === 'discuri' ? 'on' : ''}">${_t('Discuri')}</a>
    <a href="#/prieteni" class="${cur === 'prieteni' ? 'on' : ''}">${_t('Prieteni')}<i class="frn"></i></a>`;
  const more = ['stats', 'vs', 'discuri', 'prieteni', 'profile', ...JOC].includes(cur);
  const tb = $('#tabbar');
  if (tb) tb.innerHTML = `<a href="#/" class="${cur === 'home' ? 'on' : ''}"><svg viewBox="0 0 24 24"><path d="M3 11 12 4l9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg><span>${_t('Acasă')}</span></a>
    <button data-act="artists" class="${ca ? 'on' : ''}" style="--c:${ca ? ca.color : 'var(--ac)'}"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/></svg><span>${ca ? esc(ca.name.length > 10 ? ca.name.split(' ')[0] : ca.name) : _t('Artiști')}</span></button>
    <button data-act="pick" class="mid"><i><svg viewBox="0 0 24 24"><path d="M7 4v16l13-8z" fill="currentColor" stroke="none"/></svg></i><span>${_t('Alege-mi')}</span></button>
    <a href="#/top" class="${cur === 'top' ? 'on' : ''}"><svg viewBox="0 0 24 24"><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM7 6H4v1a3 3 0 0 0 3 3M17 6h3v1a3 3 0 0 1-3 3"/></svg><span>${_t('Clasament')}</span></a>
    <button data-act="more" class="${more ? 'on' : ''}"><svg viewBox="0 0 24 24"><circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/></svg><i class="frn"></i><span>${more ? ({ stats: _t('Statistici'), vs: _t('Comparații'), discuri: _t('Discuri'), prieteni: _t('Prieteni'), profile: _t('Profil') })[cur] || _t('Joacă') : _t('Mai mult')}</span></button>`;
  setTimeout(frBadge, 0);
  requestAnimationFrame(navFit);
  const m = me();
  $('#bMe').classList.toggle('guest', !m);
  $('#bMe').title = m ? _t('Contul tău') : _t('Intră în cont sau fă-ți unul');
  $('#bMe').innerHTML = m
    ? `${avHtml(m.name, m.avatar, '', `<i class="sy ${syncSt}"></i>`)}<span class="nm">${esc(m.name)}</span>`
    : `<span class="avh"><span class="av guest">${ic.user}</span><i class="hat" aria-hidden="true"></i></span><span class="nm">${_t('Intră în cont')}</span>`;
}
function openMore() {
  const cur = document.body.dataset.page;
  const L2 = [['#/prieteni', 'prieteni', _t('Prieteni'), _t('Cereri, prieteni, caută oameni'), '<circle cx="9" cy="8" r="3.5"/><path d="M2 20a7 7 0 0 1 14 0M16 4a3.5 3.5 0 0 1 0 7M18 14a6 6 0 0 1 4 6"/>'],
    ['#/stats', 'stats', _t('Statistici'), _t('Progres, ore, scoruri'), '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'],
    ['#/vs', 'vs', _t('Comparații'), _t('Doi artiști față în față'), '<path d="M7 7h11l-3-3M17 17H6l3 3"/>'],
    ['#/joaca', 'joaca', _t('Joacă'), _t('Piesa zilei, blind test, duel, trasee'), '<path d="M3 14v-2a9 9 0 0 1 18 0v2"/><rect x="2" y="14" width="5" height="7" rx="2"/><rect x="17" y="14" width="5" height="7" rx="2"/>'],
    ['#/discuri', 'discuri', _t('Discuri'), _t('Vinil, argint, aur și discul lunii'), '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3.2"/><path d="M12 6.5a5.5 5.5 0 0 1 5.500 5.500"/>']];
  layer.innerHTML = `<div class="ovl sheet"><div class="sht"><i class="grab"></i>
    <div class="shg">${L2.map(x => `<a href="${x[0]}" class="${cur === x[1] ? 'on' : ''}"><svg viewBox="0 0 24 24">${x[4]}</svg>${x[1] === 'prieteni' ? '<i class="frn"></i>' : ''}<b>${x[2]}</b><span>${x[3]}</span></a>`).join('')}${me() && me().user ? `<a href="#/u/${esc(me().user)}" class="${cur === 'profile' ? 'on' : ''}"><svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg><b>${_t('Profilul meu')}</b><span>@${esc(me().user)}</span></a>` : ''}</div>
    <div class="shl"><button data-act="search"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>${_t('Caută')}</button><a href="${LANG === 'en' ? '/discography' : '/discografie'}"><svg viewBox="0 0 24 24"><path d="M4 5h16M4 12h16M4 19h10"/></svg>${_t('Toate discografiile')}</a><button data-act="theme"><svg viewBox="0 0 24 24"><path d="M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10z"/></svg>${_t('Schimbă tema')}</button><button data-act="fb"><svg viewBox="0 0 24 24"><path d="M5 21V4h11l-1 4 1 4H5"/></svg>${_t('Feedback')}</button></div></div></div>`;
  document.body.style.overflow = 'hidden'; frBadge();
  const o = $('.ovl', layer); o.addEventListener('click', e => { if (e.target === o || e.target.closest('.shg a,.shl a')) closeLayer(); });
}
function accent(c) { document.documentElement.style.setProperty('--ac', c); }
function openArtists() {
  const r = $('#top').getBoundingClientRect();
  layer.innerHTML = `<div class="ovl mg"><div class="mega" style="top:${r.bottom + 6}px">
    <div class="mh"><input id="mq" placeholder="${_t('Caută un artist…')}" autocomplete="off"><span class="mc">${_n(L.artists.length, '{n} artist', '{n} artiști', '{n} de artiști')}</span></div>
    <div class="mgrid">${L.artists.map((a, i) => { const s = aStats(a); return `<a class="ma" href="#/a/${a.key}" data-n="${esc(a.name.toLowerCase())}" style="--c:${a.color}">
      <span class="mi">${artPic(a, 160, 'loading="lazy"')}</span>
      <span class="mt2"><b>${esc(a.name)}</b><span>${_t('{a}/{b} proiecte', { a: s.pd, b: s.p })} · ${s.avg != null ? Math.round(s.avg * 100) + '%' : '—'}</span><span class="bar"><i style="width:${s.p ? s.pd / s.p * 100 : 0}%"></i></span></span>
      </a>`; }).join('')}</div></div></div>`;
  const o = $('.ovl', layer); o.addEventListener('mousedown', e => { if (e.target === o) closeLayer(); });
  const q = $('#mq'); if (matchMedia('(pointer:fine)').matches) q.focus();
  q.oninput = () => $$('.ma', layer).forEach(x => x.hidden = !x.dataset.n.includes(q.value.toLowerCase().trim()));
  q.onkeydown = e => { if (e.key === 'Enter') { const f = $$('.ma', layer).find(x => !x.hidden); if (f) { location.hash = f.getAttribute('href'); } } };
}
let view = { tab: 'p', filt: 'all', q: '' };
function route() {
  const go = () => {
    const h = location.hash.replace(/^#\/?/, '').split('/');
    if (!location.hash.startsWith('#/blind')) { bau.pause(); clearInterval(bTimer); G = null; }
    if (layer.innerHTML && !$('[data-keep], .onb.pedit-o', layer)) { layer.innerHTML = ''; document.body.style.overflow = ''; dlgId = null; }
    if (XT.stop) XT.stop();
    window.scrollTo({ top: 0 });
    app.onclick = null; // profilul și prietenii își pun handler-ul pe #app; altfel rămânea activ pe alte pagini și bloca bifele din „Alege-mi”
    document.body.dataset.page = h[0] || 'home';
    if (h[0] === 'a' && A[h[1]]) { if (view.artist !== h[1]) view = { artist: h[1], tab: h[2] || 'p', filt: 'all', q: '' }; else view.tab = h[2] || 'p'; renderArtist(); }
    else if (h[0] === 'al' && ITEM[decodeURIComponent(h[1] || '')]) { const id = decodeURIComponent(h[1]); nav(ITEM[id].a); accent(A[ITEM[id].a].color); whenReady([ITEM[id].a], () => renderAlbum(id)); }
    else if (h[0] === 'gen') { view = {}; nav('home'); renderGen(+h[1]); }
    else if (h[0] === 'stats') { view = {}; nav('stats'); accent(HOMEC); renderStats(); }
    else if (h[0] === 'top') { view = {}; topN = 60; nav('top'); accent('#ffd84c'); renderTop(h[1] || 'rank'); }
    else if (h[0] === 'vs') { view = {}; nav('vs'); accent('#ff6a9a'); renderVs(h[1], h[2]); S.meta = S.meta || {}; if (!S.meta.vs) { S.meta.vs = 1; save(); } }
    else if (h[0] === 'insigne') { history.replaceState(null, '', '#/discuri'); return route(); }
    else if (h[0] === 'discuri') { view = {}; nav('discuri'); accent('#ffd84c'); renderDiscs(h[1]); }
    else if (h[0] === 'prieteni') { view = {}; nav('prieteni'); accent(HOMEC); renderFriends(); }
    else if (h[0] === 'u' && h[1]) { view = {}; nav('profile'); accent(HOMEC); renderProfile(decodeURIComponent(h[1]).toLowerCase()); }
    else if (h[0] === 'blind') { view = {}; nav('blind'); accent('#7ee08a'); G ? bRound() : renderBlind(); }
    else if (JOC.includes(h[0])) { view = {}; nav(h[0]); accent('#ffd84c'); extra(h[0], h[1]); }
    else { nav('home'); accent(HOMEC); view = {}; renderHome(); }
    guestDecor(h[0]);
    setTitle(h);
    countUp();
  };
  if (document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) { const vt = document.startViewTransition(go); vt.ready.catch(() => {}); vt.finished.catch(() => {}); } else go(); // tranziția sărită la navigare rapidă nu e o eroare
}
window.addEventListener('hashchange', route);
document.addEventListener('visibilitychange', () => { if (!document.hidden && USER && PROF && Date.now() - frT > 60000) loadFriends(); });
function setTitle(h) {
  const T = 'Lada cu discografii', P = { stats: _t('Statistici'), top: 'Top', vs: _t('Comparații'), discuri: _t('Discuri'), blind: _t('Blind test'), prieteni: _t('Prieteni'), joaca: _t('Joacă'), zi: _t('Piesa zilei'), duel: _t('Duel de albume'), cate: _t('Câte din 10'), trasee: _t('Trasee'), harta: _t('Harta colaborărilor') };
  let t = T + _t(': discografii rap complete, bifate album cu album');
  if (h[0] === 'a' && A[h[1]]) t = `${_t('{a}: discografie completă', { a: A[h[1]].name })} | ${T}`;
  else if (h[0] === 'al') { const it = ITEM[decodeURIComponent(h[1] || '')]; if (it) t = `${it.t} – ${A[it.a].name} | ${T}`; }
  else if (h[0] === 'gen') { const g = GENS.find(x => x[0] === +h[1]); if (g) t = `${_t('Artiști rap din {g}', { g: g[1].toLowerCase() })} | ${T}`; }
  else if (h[0] === 'cate' && A[h[1]]) t = `${_t('Câte din 10: {a}', { a: A[h[1]].name })} | ${T}`;
  else if (P[h[0]]) t = `${P[h[0]]} | ${T}`;
  else if (h[0] === 'u') return;
  document.title = t;
}

/* ---------- carduri ---------- */
function card(it, opts = {}, i) {
  if (typeof opts === 'number') opts = {};
  if (i != null) opts.i = i;
  const a = A[it.a], c = st(it.id), p = pct(it);
  const meta = opts.meta ?? [it.d ? it.y : it.y, it.kind === 'p' ? (TYPE1[it.ty] || '') : '', it.min ? fmtMin(it.min) : ''].filter(Boolean).join(' · ');
  return `<button class="card ${c.done ? 'done' : ''}" data-open="${esc(it.id)}" style="--c:${a.color};--i:${Math.min(opts.i ?? 0, 24)}">
    <div class="sl"><div class="vin"></div><div class="cov">${cover(it)}</div>
      <span class="chk" data-tick="${esc(it.id)}" title="${_t('Bifează')}">${ic.check}</span>
      ${p != null ? `<span class="sc">${c.kept}/${c.total || it.n}</span>` : ''}
      ${hasPv(it) ? `<span class="pp" data-play="${esc(it.id)}" title="${_t('Ascultă preview')}">${ic.play}</span>` : ''}
    </div>
    <div class="tt">${esc(it.t)}</div>
    ${opts.who ? `<div class="mt who" style="color:${a.color}">${esc(a.name)}</div>` : ''}<div class="mt">${esc(meta)} ${badges(it)}</div>
  </button>`;
}
function row(it) {
  const a = A[it.a], c = st(it.id);
  const sub = it.kind === 'f' ? `${esc(it.lead)} feat. ${esc(a.name)}${it.alb ? ' · ' + esc(it.alb) : ''}` : `${it.w ? _t('cu {w}', { w: esc(it.w) }) : esc(a.name)}${it.alb ? ' · ' + esc(it.alb) : ''}`;
  return `<div class="row ${c.done ? 'done' : ''}" data-open="${esc(it.id)}" style="--c:${a.color}">
    <button class="ck" data-tick="${esc(it.id)}" title="${_t('Bifează')}">${ic.check}</button>
    ${it.art ? `<img src="${esc(size(it.art, 120))}" alt="" loading="lazy" data-fb="${esc(it.id)}">` : `<span class="ph">${gen(it)}</span>`}
    <div class="rt"><b>${esc(it.t)}</b><span>${sub}</span> ${badges(it)}</div>
    <span class="yr">${it.d ? fmtDate(it.d) : it.y}</span>
    <span class="ext"><a href="${esc(spLink(it))}" target="_blank" rel="noopener" title="${_t('Deschide în Spotify')}" class="spl">Spotify</a></span>
    ${hasPv(it) ? `<button class="pb ${nowId === it.id ? 'on' : ''}" data-play="${esc(it.id)}" title="Preview">${ic.play}</button>` : '<span></span>'}
  </div>`;
}

/* ---------- home ---------- */
function ringSvg(v, c, bg = 'var(--w08)') {
  const r = 54, C = 2 * Math.PI * r;
  return `<svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="${r}" stroke="${bg}"/><circle cx="60" cy="60" r="${r}" stroke="${c}" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - v)}" style="transition:stroke-dashoffset 1.2s cubic-bezier(.2,.8,.2,1)"/></svg>`;
}
/* tema zilei (calendarul e în index.html): bandă mică pe Acasă, se poate închide */
const TEMA = window.LADA_TEMA || null;
// „-2”: mesajul de Crăciun s-a schimbat, deci banda reapare o dată și celor care o închiseseră
const temaKey = () => { if (!TEMA) return ''; const d = new Date(); return 'lada-tema-x:' + TEMA.id + (TEMA.id === 'craciun' ? '-2' : '') + ':' + (d.getMonth() < 6 ? d.getFullYear() - 1 : d.getFullYear()); }; // sezonul de iarnă ține de anul în care a început, ca banda închisă pe 31 să nu reapară pe 1
/* butonul de efecte din bandă, pe teme: [când sunt pornite, când sunt oprite] */
const TEMA_FX = { craciun: () => [_t('❄ Oprește zăpada'), _t('❄ Pornește zăpada')], revelion: () => [_t('✨ Oprește artificiile'), _t('✨ Pornește artificiile')] };
const temaFxLbl = off => TEMA_FX[TEMA.id]()[off ? 1 : 0];
function temaBand() {
  if (!TEMA || !TEMA.msg) return '';
  try { if (localStorage.getItem(temaKey())) return ''; } catch (e) {}
  const [t, sub] = TEMA.msg.split('|'), off = document.documentElement.classList.contains('fx-off');
  const d = new Date(), v = { y: d.getMonth() === 11 ? d.getFullYear() + 1 : d.getFullYear() };
  return `<div class="tema-b"><div class="tx"><b>${esc(_t(t, v))}</b>${sub ? `<span>${esc(_t(sub, v))}</span>` : ''}</div>${TEMA_FX[TEMA.id] && !(window.LADA_SEASON && window.LADA_SEASON.festive === false) ? `<button class="fxb" data-act="fx">${temaFxLbl(off)}</button>` : ''}<button class="ib" data-act="temax" title="${_t('Ascunde')}">${ic.x}</button>${TEMA.id === 'craciun' && !(window.LADA_SEASON && window.LADA_SEASON.festive === false) ? `<canvas class="tema-sc" role="img" aria-label="${_t('Bradul de Crăciun și Nașterea Domnului')}"></canvas>` : ''}</div>`;
}
function renderHome() {
  const g = gStats();
  const share = g.p ? g.pd / g.p : 0;
  const dk = p => p.d || (p.y + '-01-01');
  const newest = uq(L.artists.flatMap(a => a.projects)).filter(p => p.y && !p.nosp).sort((x, y) => dk(y).localeCompare(dk(x))).slice(0, 16);
  const recent = Object.entries(S.checks).filter(([id, c]) => c.done && ITEM[id] && ITEM[id].kind === 'p').sort((x, y) => (y[1].ts || 0) - (x[1].ts || 0) || (y[1].date || '').localeCompare(x[1].date || '')).slice(0, 14).map(([id]) => ITEM[id]);
  app.innerHTML = `${temaBand()}${guestBand()}
  <section class="hero">
    <div><h1>Lada cu<br><em>discografii</em></h1>
      <p>${_t('Aici bifezi ce ai ascultat. Albume, EP-uri, single-uri și featuring-uri de la {n} artiști de rap, cu preview-uri, scorurile tale și tier list.', { n: L.artists.length })}</p>
      <div class="cta"><button class="btn pri" data-act="pick">${ic.play} ${_t('Alege-mi un album')}</button><a class="btn" href="#/stats">${_t('Statistici')}</a><a class="btn" href="#/top">${_t('Clasament și tier list')}</a></div></div>
    <div class="ring">${ringSvg(share, 'var(--ac)')}<div class="rc"><b>${Math.round(share * 100)}%</b><span>${_t('din proiecte ascultate')}<br>${_t('{a} din {b}', { a: g.pd, b: g.p })}</span></div></div>
  </section>
  ${homeX()}
  <div class="kpis">
    <div class="kpi"><b>${g.pd}<small style="font-size:18px;color:var(--mut)">/${g.p}</small></b><span>${_t('albume, EP-uri, mixtape-uri')}</span></div>
    <div class="kpi"><b>${g.tot ? Math.round(g.kept / g.tot * 100) + '%' : '—'}</b><span>${_t('piese păstrate în medie')}</span></div>
    <div class="kpi"><b>${Math.round(g.min / 60)} h</b><span>${_t('de muzică ascultată (proiecte)')}</span></div>
    <div class="kpi"><b>${Math.round(g.leftMin / 60)} h</b><span>${_t('îți mai rămân de ascultat')}</span></div>
  </div>
  ${pickSection()}
  <div id="homefr"></div>
  <div id="hometop"></div>
  <h2 class="sec">${_t('Cele mai noi lansări')} <small>${_t('din toți cei {n} artiști', { n: L.artists.length })}</small></h2><div class="strip">${newest.map(it => card(it, { who: 1, meta: it.d ? fmtDate(it.d) : String(it.y) })).join('')}</div>
  ${recent.length ? `<h2 class="sec">${_t('Ultimele ascultate')}</h2><div class="strip">${recent.map(it => card(it, { who: 1 })).join('')}</div>` : ''}
  <h2 class="sec">${_t('Artiștii pe generații')} <small>${_t('după anul primului album de studio')}</small></h2>
  <div class="gens">${GENS.map(genBox).join('')}</div>
  <div class="gask"><button class="btn sm ghost" data-act="fbartist">${_t('+ Lipsește un artist? Spune-mi pe cine vrei pe Lada')}</button></div>`;
  bindPick(app); homeFriends(); homeTop(); favDecor();
  if (pickPending) { pickPending = false; setTimeout(() => { const el = $('#alege'); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 120); }
}

/* ---------- generații: după anul primului album de studio ---------- */
const GENS = [
  [2020, _t('Anii 2020'), _t('Rage, drill și noua școală'), '#ff5fa2'],
  [2010, _t('Anii 2010'), _t('Trap peste tot, mixtape-uri și generația SoundCloud'), '#5fd4ff'],
  [2000, _t('Anii 2000'), _t('Sudul la putere: crunk, snap și primul trap'), '#ffa24c'],
  [1990, _t('Anii ’90'), _t('Epoca de aur: boom bap, G-funk și clasicii'), '#ffd84c']
];
const genOf = a => Math.floor((a.first || 2020) / 10) * 10;
const genArts = y => L.artists.filter(a => genOf(a) === y);
function genBox([y, t, d, c]) {
  const G2 = genArts(y); if (!G2.length) return '';
  let pd = 0, p = 0; G2.forEach(a => { const s = aStats(a); pd += s.pd; p += s.p; });
  return `<a class="gen" href="#/gen/${y}" style="--c:${c}">
    <div class="gpics">${G2.slice(0, 8).map(a => `<span style="--c:${a.color}" title="${esc(a.name)}">${aThumb(a, 160)}</span>`).join('')}${G2.length > 8 ? `<em>+${G2.length - 8}</em>` : ''}</div>
    <div class="gi"><b>${t}</b><p>${d}</p><div class="bar"><i style="width:${p ? pd / p * 100 : 0}%"></i></div>
    <small>${_n(G2.length, '{n} artist', '{n} artiști', '{n} de artiști')} · ${_t('{a}/{b} proiecte ascultate', { a: pd, b: p })}</small><span class="gfav" data-favg="${y}" hidden></span></div></a>`;
}
function crateH(a) {
  const s = aStats(a), pics = a.projects.filter(p => p.art).slice(0, 6);
  while (pics.length < 6 && pics.length) pics.push(pics[pics.length % Math.max(1, pics.length)]);
  return `<a class="crate" href="#/a/${a.key}" style="--c:${a.color}"><div class="mos">${pics.map(p => `<img src="${esc(size(p.art, 300))}" alt="" loading="lazy" data-fb="${esc(p.id)}">`).join('')}</div><div class="ov"></div>
    <span class="ffav" data-favk="${a.key}" hidden></span>
    <div class="ci"><h3${a.name.length > 15 ? ' class="long"' : a.name.length > 11 ? ' class="mid"' : ''}>${esc(a.name)}</h3><div class="bar"><i style="width:${s.p ? s.pd / s.p * 100 : 0}%"></i></div>
    <div class="cm"><span>${_t('{a}/{b} proiecte', { a: s.pd, b: s.p })}</span><span>${a.first ? _t('debut {y}', { y: a.first }) : ''}</span></div></div></a>`;
}
function renderGen(y) {
  const g = GENS.find(x => x[0] === y) || GENS[0], G2 = genArts(g[0]).slice().sort((x, z) => (x.first || 0) - (z.first || 0) || x.name.localeCompare(z.name));
  accent(g[3]);
  app.innerHTML = `<section class="ghead" style="--c:${g[3]}">
    <div class="kick">${_t('Generație')} · ${_n(G2.length, '{n} artist', '{n} artiști', '{n} de artiști')}</div><h1>${g[1]}</h1><p>${g[2]}. ${_t('Fiecare artist e pus după anul primului lui album de studio.')}</p>
    <div class="seg gseg">${GENS.filter(x => genArts(x[0]).length).map(x => `<a href="#/gen/${x[0]}" class="${x[0] === g[0] ? 'on' : ''}">${x[1]}</a>`).join('')}</div></section>
    <div class="crates">${G2.map(crateH).join('')}<button class="crate ask" data-act="fbartist"><span>+</span><b>${_t('Lipsește un artist?')}</b><small>${_t('Spune-mi pe cine vrei pe Lada')}</small></button></div>`;
  favDecor();
}
/* „Preferatul lui …”: prietenii care au artistul ca preferat */
function favMap() {
  const m = Object.create(null);
  (FR || []).filter(f => f.rel === 'friends' && f.fav_artist && A[f.fav_artist]).forEach(f => (m[f.fav_artist] = m[f.fav_artist] || []).push(f));
  return m;
}
const fName = f => ((f.name || '').trim().split(/\s+/)[0] || '@' + f.username);
function favWho(L2, link) {
  const n = L2.map(f => link ? `<a href="#/u/${encodeURIComponent(f.username)}">${esc(fName(f))}</a>` : esc(fName(f)));
  return n.length === 1 ? _t('lui {a}', { a: n[0] }) : n.length === 2 ? _t('lui {a} și {b}', { a: n[0], b: n[1] }) : n.length === 3 ? _t('lui {a}, {b} și {c}', { a: n[0], b: n[1], c: n[2] }) : _t('a {n} prieteni', { n: n.length });
}
const favAvs = L2 => `<span class="favs">${L2.slice(0, 3).map(f => avHtml(f.name || f.username, f.avatar, 'xs')).join('')}</span>`;
function favDecor() {
  const m = favMap();
  $$('[data-favk]').forEach(el => { const L2 = m[el.dataset.favk]; el.hidden = !L2; el.innerHTML = L2 ? `${favAvs(L2)}<span>${_t('Preferatul {who}', { who: favWho(L2) })}</span>` : ''; if (L2) el.title = _t('Artistul preferat al: {who}', { who: L2.map(fName).join(', ') }); });
  $$('[data-favg]').forEach(el => { const L2 = genArts(+el.dataset.favg).flatMap(a => m[a.key] || []); el.hidden = !L2.length; el.innerHTML = L2.length ? `${favAvs(L2)}<span>${L2.length === 1 ? _t('preferatul unui prieten e aici') : _t('preferații a {n} prieteni sunt aici', { n: L2.length })}</span>` : ''; });
  const af = $('#afav');
  if (af) { const L2 = m[af.dataset.k]; af.hidden = !L2; af.innerHTML = L2 ? `${favAvs(L2)}<span>❤ ${L2.length <= 3 ? _t('Artistul preferat al {who}', { who: favWho(L2, true) }) : _t('Artistul preferat {who}', { who: favWho(L2, true) })}</span>` : ''; }
}

/* ---------- artist ---------- */
function renderArtist() {
  if (view.artist && !trkReady(view.artist)) { // biografia, link-urile și piesele vin din fișierul artistului
    const k = view.artist;
    app.innerHTML = `<div class="ldg" role="status" aria-label="${_t('Se încarcă')}"><span></span><span></span><span></span></div>`;
    loadA(k).then(() => { if (view.artist === k && location.hash.startsWith('#/a/' + k)) renderArtist(); }, () => { if (view.artist === k) app.innerHTML = `<div class="ldg err"><p>${_t('Nu am putut încărca datele. Ești online?')}</p><button class="btn pri" data-act="retry">${_t('Încearcă din nou')}</button></div>`; });
    return;
  }
  const a = A[view.artist]; nav(a.key); accent(a.color);
  const s = aStats(a);
  const wall = a.projects.concat(a.singles).filter(p => p.art).slice(0, 24);
  const tabs = [['p', _t('Albume și mixtape-uri'), a.projects.filter(p => p.ty !== 'ep').length], ['ep', _t('EP-uri'), a.projects.filter(p => p.ty === 'ep').length], ['s', _t('Single-uri'), a.singles.length], ['f', _t('Featuring-uri'), a.features.length], ['tl', _t('Cronologie'), null]];
  app.innerHTML = `
  <section class="ahead" style="--c:${a.color}">
    <div class="wall">${wall.map(p => `<img src="${esc(size(p.art, 200))}" alt="" loading="lazy" data-fb="${esc(p.id)}">`).join('')}</div>
    <div class="kick">${_t('Discografie')} · ${_n(s.p + s.s + s.f, '{n} intrare', '{n} intrări', '{n} de intrări')}</div>
    <h1${a.name.length > 14 ? ' class="long"' : ''}>${esc(a.name)}</h1>
    <div class="afav" id="afav" data-k="${a.key}" hidden></div>
    <div class="bio" id="abio">${esc(tx(a, 'bio'))}</div><button class="bmore" data-act="biomore" hidden>${_t('Citește tot')}</button>
    <div class="facts">${a.real ? `<span>${_t('Nume real:')} <b>${esc(tx(a, 'real'))}</b></span>` : ''}<span>${_t('Din:')} <b>${esc(tx(a, 'from'))}</b></span><a href="${a.sp ? 'https://open.spotify.com/artist/' + a.sp : 'https://open.spotify.com/search/' + encodeURIComponent(a.name)}" target="_blank" rel="noopener">${_t('Profil Spotify ↗')}</a></div>
    <div class="astats">
      <div class="kpi"><b>${s.pd}/${s.p}</b><span>${_t('proiecte ascultate')}</span></div>
      <div class="kpi"><b>${s.avg != null ? Math.round(s.avg * 100) + '%' : '—'}</b><span>${_t('scor mediu (păstrate/total)')}</span></div>
      <div class="kpi"><b>${s.sd + s.fd}/${s.s + s.f}</b><span>${_t('single-uri și featuring-uri')}</span></div>
      <div class="kpi"><b>${fmtMin(s.leftMin) || '0 min'}</b><span>${_t('mai ai de ascultat din proiecte')}</span></div>
    </div>
    <div class="tl">${(tx(a, 'moments') || []).map(m => `<div><b>${m[0]}</b><p>${esc(m[1])}</p></div>`).join('')}</div>
  </section>
  <div class="tabs" style="--c:${a.color}">
    ${tabs.map(t => `<button class="tab ${view.tab === t[0] ? 'on' : ''}" data-tab="${t[0]}">${t[1]}${t[2] != null ? `<i>${t[2]}</i>` : ''}</button>`).join('')}
    <span class="sp"></span>
    <label class="fbox"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg><input id="fq" placeholder="${_t('Filtrează…')}" value="${esc(view.q)}"></label>
    <div class="seg">${[['all', _t('Toate')], ['todo', _t('De ascultat')], ['done', _t('Ascultate')]].map(f => `<button data-filt="${f[0]}" class="${view.filt === f[0] ? 'on' : ''}">${f[1]}</button>`).join('')}</div>
  </div>
  <div id="list" style="--c:${a.color}"></div>`;
  renderList();
  $('#fq').addEventListener('input', e => { view.q = e.target.value; renderList(); });
  favDecor();
  const bio = $('#abio'); if (bio && bio.scrollHeight > bio.clientHeight + 4) $('[data-act="biomore"]').hidden = false;
}
function filt(list) {
  const q = view.q.trim().toLowerCase();
  return list.filter(it => (view.filt === 'all' || (view.filt === 'done') === done(it.id)) && (!q || (it.t + ' ' + (it.lead || '') + ' ' + (it.w || '') + ' ' + (it.alb || '')).toLowerCase().includes(q)));
}
function renderList() {
  const a = A[view.artist], el = $('#list'); if (!el) return;
  let h = '';
  if (view.tab === 'p') {
    const P = filt(a.projects.filter(p => p.ty !== 'ep'));
    const order = ['album', 'mixtape', 'collab', 'other', 'playlist', 'compilation', 'soundtrack', 'remix'];
    for (const ty of order) {
      const g = P.filter(p => p.ty === ty); if (!g.length) continue;
      h += `<h3 class="grp">${TYPE[ty]} <small>${g.filter(p => done(p.id)).length}/${g.length}</small></h3><div class="grid">${g.map((p, i) => card(p, {}, i)).join('')}</div>`;
    }
  } else if (view.tab === 'ep') {
    const P = filt(a.projects.filter(p => p.ty === 'ep'));
    h = P.length ? `<div class="grid" style="margin-top:6px">${P.map((p, i) => card(p, {}, i)).join('')}</div>` : '';
  } else if (view.tab === 's' || view.tab === 'f') {
    const P = filt(view.tab === 's' ? a.singles : a.features);
    let y = null;
    h = `<div class="rows">${P.map(it => { const yh = it.y !== y ? `<div class="yhead">${it.y}</div>` : ''; y = it.y; return yh + row(it); }).join('')}</div>`;
    if (P.length) h = `<div style="display:flex;gap:8px;margin:0 0 8px"><button class="btn sm" data-act="playall">${ic.play} ${_t('Ascultă preview-urile la rând')}</button><button class="btn sm" data-act="tickvis">${_t('Bifează tot ce vezi')}</button></div>` + h;
  } else if (view.tab === 'tl') {
    const items = filt(a.projects.concat(a.singles)).filter(x => x.kind === 'p' || x.d);
    const years = [...new Set(items.map(i => i.y))].sort((x, y) => y - x);
    h = years.map(y => `<h3 class="grp">${y} <small>${_n(items.filter(i => i.y === y && i.kind === 'p').length, '{n} proiect', '{n} proiecte', '{n} de proiecte')} · ${_n(items.filter(i => i.y === y && i.kind === 's').length, '{n} single', '{n} single-uri', '{n} de single-uri')}</small></h3><div class="grid">${items.filter(i => i.y === y).map(i => card(i, { meta: (i.kind === 's' ? _t('Single') + ' · ' : (TYPE1[i.ty] || '') + ' · ') + (i.d ? fmtDate(i.d) : i.y) })).join('')}</div>`).join('');
  }
  el.innerHTML = h || `<div class="empty">${_t('Nimic aici cu filtrul ăsta.')}</div>`;
}

/* ---------- dialog album ---------- */
let dlgId = null;
function openLayer(html, c) {
  layer.innerHTML = `<div class="ovl">${html}</div>`;
  const o = $('.ovl', layer); if (c) o.style.setProperty('--c', c);
  o.addEventListener('mousedown', e => { if (e.target === o) closeLayer(); });
  document.body.style.overflow = 'hidden';
  return o;
}
function closeLayer() { if (!layer.innerHTML || $('[data-keep]', layer)) return; layer.innerHTML = ''; document.body.style.overflow = ''; dlgId = null; refresh(); }
function refresh() {
  const h = location.hash;
  if (view.artist && $('#list')) renderList();
  else if (h.startsWith('#/al/')) { const y = scrollY; renderAlbum(decodeURIComponent(h.slice(5)), true); scrollTo(0, y); }
  else if (h.startsWith('#/top')) renderTop(topMode);
  else if (h.startsWith('#/stats')) renderStats();
  else if (h.startsWith('#/vs')) { const p = h.split('/'); renderVs(p[2], p[3]); }
  else if (h.startsWith('#/discuri')) renderDiscs();
  else if (h.startsWith('#/blind')) { if (!G) renderBlind(); }
  else if ($('.hero')) { const y = scrollY; renderHome(); scrollTo(0, y); }
}
function openItem(id) {
  const it = ITEM[id]; if (!it) return;
  if (it.kind === 'p') { const h = '#/al/' + encodeURIComponent(id); if (location.hash === h) route(); else location.hash = h; return; }
  dlgId = id; openSmall(it);
}
function openSmall(it) {
  const a = A[it.a], c = st(it.id);
  if (!trkReady(it.a)) loadA(it.a).then(() => { const l = $('.dlg .spb', layer); if (l) l.href = spLink(it); }).catch(() => {});
  const o = openLayer(`<div class="dlg" style="width:min(640px,100%)"><button class="ib x" data-close>${ic.x}</button>
    <div class="alb smd">
      <div class="bigc">${cover(it, 600)}</div>
      <div><div class="kick">${it.kind === 's' ? _t('Single') : _t('Featuring')} · ${esc(a.name)}</div>
        <h2>${esc(it.t)}</h2>
        <div class="meta"><span>${it.d ? fmtDate(it.d) : it.y}</span>${it.kind === 'f' ? `<span>${_t('al lui {a}', { a: esc(it.lead) })}</span>` : it.w ? `<span>${_t('cu {w}', { w: esc(it.w) })}</span>` : ''}${it.alb ? `<span>${_t('de pe {a}', { a: esc(it.alb) })}</span>` : ''}${it.sec ? `<span>${fmtSec(it.sec)}</span>` : ''} ${badges(it)}</div>
        <div class="links">${hasPv(it) ? `<button class="btn sm pri" data-play="${esc(it.id)}">${ic.play} ${_t('Preview 30s')}</button>` : ''}<a class="btn sm spb" href="${esc(spLink(it))}" target="_blank" rel="noopener">${ic.sp} ${_t('Deschide în Spotify')}</a><a class="btn sm ghost" href="#" data-act="fb" data-id="${esc(it.id)}">${_t('⚑ Raportează')}</a></div>
        <div class="panel"><div class="tg ${c.done ? 'on' : ''}" id="sDone"><span class="sw"></span><span>${_t('Ascultat')}</span></div></div>
      </div></div></div>`, a.color);
  $('#sDone', o).onclick = e => { const v = !done(it.id); setCheck(it.id, { done: v }); e.currentTarget.classList.toggle('on', v); if (v) { const r = e.currentTarget.getBoundingClientRect(); confetti(r.left + 20, r.top, a.color); } };
}

/* ---------- bifare rapidă ---------- */
function quickTick(id, el) {
  const it = ITEM[id];
  if (it.kind === 'p' && !done(id)) return openItem(id);  // proiectele cer scor
  const v = !done(id);
  setCheck(id, v ? { done: true, date: st(id).date || dataBifa() } : { done: false, date: null });
  if (v && el) { const r = el.getBoundingClientRect(); confetti(r.left + r.width / 2, r.top + r.height / 2, A[it.a].color); }
  const host = el && el.closest('.card,.row');
  if (host) { host.classList.toggle('done', v); host.classList.add('pop'); setTimeout(() => host.classList.remove('pop'), 600); }
  if (it.kind === 'p' && !v) { delete S.tiers[CK(id)]; save(); toast(_t('Debifat')); refresh(); }
}

/* ---------- player ---------- */
const au = $('#audio');
let queue = [], qi = 0, nowId = null, nowIdx = -1;
function trackOf(id, i) {
  const it = ITEM[id], a = A[it.a];
  if (it.kind === 'p') { const t = it.tr && it.tr[i]; return t && t[2] ? { id, i, t: t[0], sub: `${a.name} · ${it.t}`, art: it.art, pv: t[2], am: spLink(it), c: a.color, g: it } : null; }
  return it.pv ? { id, i: 0, t: it.t, sub: it.kind === 'f' ? `${it.lead} feat. ${a.name}` : a.name, art: it.art, pv: it.pv, am: spLink(it), c: a.color, g: it } : null;
}
function playQueue(q, start = 0) { queue = q.filter(Boolean); if (!queue.length) return toast(_t('Nu există preview pentru asta')); qi = Math.min(start, queue.length - 1); playCur(); }
function playItem(id, i = 0) {
  const it = ITEM[id]; if (!it) return;
  if (!trkReady(it.a)) { unlockAudio(au); loadA(it.a).then(() => playItem(id, i), () => toast(_t('Nu pot încărca preview-ul (ești online?)'))); return; }
  if (nowId === id && nowIdx === i && !au.paused) { au.pause(); return; }
  if (it.kind === 'p') { const q = (it.tr || []).map((_, k) => trackOf(id, k)); const idx = q.slice(0, i).filter(Boolean).length; playQueue(q, idx); }
  else playQueue([trackOf(id)]);
}
function playCur() {
  const t = queue[qi]; if (!t) return;
  nowId = t.id; nowIdx = t.i;
  au.src = t.pv; au.play().catch(() => toast(_t('Nu pot porni preview-ul (ești online?)')));
  $('#player').hidden = false; document.body.classList.add('pl');
  const pa = $('#plArt'); pa.src = t.art ? size(t.art, 120) : ''; pa.style.visibility = t.art ? '' : 'hidden';
  $('#plT').textContent = t.t; $('#plA').textContent = t.sub; $('#plAM').href = t.am;
  $('#player').style.setProperty('--ac', t.c); $('#plProg').style.background = t.c; $('#plPlay').style.background = t.c;
  markPlaying();
}
function markPlaying() {
  const v = $('#vin'); if (v) v.classList.toggle('spin', nowId === dlgId && !au.paused);
  $$('.trk .t').forEach(r => { const on = nowId === dlgId && +r.dataset.ti === nowIdx; r.classList.toggle('on', on); $('.n', r).innerHTML = on && !au.paused ? '<span class="eq"><i></i><i></i><i></i></span>' : (+r.dataset.ti + 1); });
  $$('.pb[data-play]').forEach(b => { const on = b.dataset.play === nowId && !au.paused; b.classList.toggle('on', on); b.innerHTML = on ? ic.pause : ic.play; });
}
au.onplay = () => { if (au.src === SIL) return; $('#plIcon').innerHTML = '<path d="M7 4h4v16H7zM14 4h4v16h-4z"/>'; document.body.classList.add('playing'); markPlaying(); };
au.onpause = () => { if (au.src === SIL) return; $('#plIcon').innerHTML = '<path d="M7 4v16l13-8z"/>'; document.body.classList.remove('playing'); markPlaying(); };
au.ontimeupdate = () => { $('#plProg').style.width = (au.duration ? au.currentTime / au.duration * 100 : 0) + '%'; };
au.onended = () => { if (au.src === SIL) return; if (qi < queue.length - 1) { qi++; playCur(); } else { au.pause(); } };
$('#plPlay').onclick = () => au.paused ? au.play() : au.pause();
// volum (salvat în browser; pe iPhone volumul îl controlează doar butoanele telefonului)
let VOL = 0.8; try { const v = parseFloat(localStorage.getItem('lada-vol')); if (v >= 0 && v <= 1) VOL = v; } catch (e) {}
function setVol(v, keep) {
  VOL = Math.max(0, Math.min(1, v)); au.volume = VOL; try { bau.volume = VOL; } catch (e) {}
  const r = $('#plVol'); if (r && !keep) r.value = VOL;
  $('#plVolB').innerHTML = VOL === 0 ? '<svg viewBox="0 0 24 24"><path d="M11 5 6 9H2v6h4l5 4zM22 9l-6 6M16 9l6 6"/></svg>' : `<svg viewBox="0 0 24 24"><path d="M11 5 6 9H2v6h4l5 4z"/>${VOL > .05 ? '<path d="M15.5 8.5a5 5 0 0 1 0 7"/>' : ''}${VOL > .5 ? '<path d="M19 5a10 10 0 0 1 0 14"/>' : ''}</svg>`;
  try { localStorage.setItem('lada-vol', VOL); } catch (e) {}
}
let VOL0 = VOL;
$('#plVol').oninput = e => setVol(+e.target.value, true);
const IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
$('#plVolB').onclick = () => {
  if (matchMedia('(pointer:coarse)').matches) { if (IOS) return toast(_t('Pe iPhone volumul se reglează din butoanele telefonului')); $('.plVol').classList.toggle('open'); return; }
  if (VOL > 0) { VOL0 = VOL; setVol(0); } else setVol(VOL0 || .8);
};
$('#player').addEventListener('wheel', e => { if (e.target.closest('.plVol')) { e.preventDefault(); setVol(VOL + (e.deltaY < 0 ? .05 : -.05)); } }, { passive: false });
setVol(VOL);
$('#plNext').onclick = () => { if (qi < queue.length - 1) { qi++; playCur(); } };
$('#plPrev').onclick = () => { if (au.currentTime > 3 || qi === 0) au.currentTime = 0; else { qi--; playCur(); } };
$('#plX').onclick = () => { au.pause(); au.removeAttribute('src'); nowId = null; nowIdx = -1; $('#player').hidden = true; document.body.classList.remove('pl', 'playing'); markPlaying(); };
$('.plBar').onclick = e => { const r = e.currentTarget.getBoundingClientRect(); if (au.duration) au.currentTime = (e.clientX - r.left) / r.width * au.duration; };
$('#plArt').onclick = () => nowId && openItem(nowId);

/* ---------- alege-mi un album ---------- */
let pickSet = { mins: 40, arts: new Set(L.artists.map(a => a.key)), seen: new Set() };
let pickPending = false;
function openPick() {
  if (location.hash.replace(/^#\/?/, '') === '' && $('#alege')) { $('#alege').scrollIntoView({ behavior: 'smooth', block: 'start' }); $('#alege').classList.remove('flash'); void $('#alege').offsetWidth; $('#alege').classList.add('flash'); return; }
  pickPending = true; location.hash = '#/';
}
function pickSection() {
  const left = uq(L.artists.filter(a => pickSet.arts.has(a.key)).flatMap(a => a.projects)).filter(p => !done(p.id) && p.min && p.av !== 'uk').length;
  return `<section class="pk" id="alege">
    <div class="pk-l"><div class="pk-deck"><div class="disc" id="pD"><div class="lbl"></div></div><div class="arm"></div></div></div>
    <div class="pk-r">
      <div class="kick">${_t('Nu știi ce să asculți?')}</div>
      <h2>${_t('Alege-mi ce să ascult')}</h2>
      <p class="s">${_t('Spune cât timp ai și din ce artiști. Primești ceva nebifat care încape exact acolo: un album sau 2–3 proiecte scurte.')}</p>
      <div class="pk-time"><div class="mins"><span id="pM">${pickSet.mins}</span> <small>${_t('minute')}</small></div>
        <div class="pk-pre">${[20, 40, 60, 90, 120].map(m => `<button class="chip ${pickSet.mins === m ? 'on' : ''}" data-pm="${m}">${m < 60 ? m + ' min' : (m / 60 % 1 ? (m / 60).toFixed(1).replace('.', LANG === 'en' ? '.' : ',') : m / 60) + ' h'}</button>`).join('')}</div></div>
      <input type="range" id="pR" min="10" max="150" step="5" value="${pickSet.mins}">
      <div class="pk-ah"><b>${_t('Din ce artiști')}</b><em id="pLeft">${_n(left, '{n} proiect nebifat', '{n} proiecte nebifate', '{n} de proiecte nebifate')}</em></div>
      <div class="pk-asel"><button type="button" class="pk-ab" id="pAB" aria-expanded="false"><span class="pk-dots" id="pAD"></span><span class="pk-as" id="pAS"></span><svg viewBox="0 0 24 24" class="cv"><path d="m6 9 6 6 6-6"/></svg></button>
        <div class="pk-pop" id="pPop" hidden><div class="pk-ph"><input id="pAQ" placeholder="${_t('Caută un artist…')}" autocomplete="off"><button type="button" class="chip" data-pall>${_t('Toți')}</button><button type="button" class="chip" data-pclr>${_t('Niciunul')}</button></div>
        <div class="pk-list">${L.artists.map(a => `<label class="pk-it" data-n="${esc(a.name.toLowerCase())}" style="--c:${a.color}"><input type="checkbox" data-pk="${a.key}" ${pickSet.arts.has(a.key) ? 'checked' : ''}><i></i><span>${esc(a.name)}</span></label>`).join('')}</div>
        <div class="pk-pf"><button type="button" class="btn sm pri" id="pDone">${_t('Gata')}</button></div></div></div>
      <button class="btn pri big" id="pGo">${ic.play} ${_t('Învârte discul')}</button>
    </div>
    <div id="pOut" class="pk-out"></div>
  </section>`;
}
function bindPick(o) {
  const sec = $('#alege', o); if (!sec) return;
  const upd = () => {
    const n = uq(L.artists.filter(a => pickSet.arts.has(a.key)).flatMap(a => a.projects)).filter(p => !done(p.id) && p.min && p.av !== 'uk').length;
    const sel = L.artists.filter(a => pickSet.arts.has(a.key));
    $('#pLeft', sec).textContent = sel.length ? _n(n, '{n} proiect nebifat', '{n} proiecte nebifate', '{n} de proiecte nebifate') : _t('alege cel puțin un artist');
    $$('[data-pk]', sec).forEach(b => { b.checked = pickSet.arts.has(b.dataset.pk); });
    $('#pAS', sec).textContent = !sel.length ? _t('Niciun artist ales') : sel.length === L.artists.length ? _t('Toți artiștii ({n})', { n: sel.length }) : sel.length <= 2 ? sel.map(a => a.name).join(', ') : `${sel.slice(0, 2).map(a => a.name).join(', ')} +${sel.length - 2}`;
    $('#pAD', sec).innerHTML = sel.slice(0, 5).map(a => `<i style="--c:${a.color}"></i>`).join('');
  };
  const pop = $('#pPop', sec), ab = $('#pAB', sec);
  const openPop = v => { pop.hidden = !v; ab.setAttribute('aria-expanded', v); if (v) { const q = $('#pAQ', sec); q.value = ''; $$('.pk-it', sec).forEach(x => x.hidden = false); if (matchMedia('(pointer:fine)').matches) q.focus(); } };
  ab.onclick = () => openPop(pop.hidden);
  $('#pDone', sec).onclick = () => openPop(false);
  $('#pAQ', sec).oninput = e => { const v = e.target.value.trim().toLowerCase(); $$('.pk-it', sec).forEach(x => x.hidden = !!v && !x.dataset.n.includes(v)); };
  $('#pAQ', sec).onkeydown = e => { if (e.key === 'Escape') { e.stopPropagation(); openPop(false); } if (e.key === 'Enter') { const f = $$('.pk-it', sec).find(x => !x.hidden); if (f) { const k = $('input', f).dataset.pk; pickSet.arts.has(k) ? pickSet.arts.delete(k) : pickSet.arts.add(k); upd(); } } };
  if (!bindPick.doc) { bindPick.doc = 1; document.addEventListener('click', e => { const p = $('#pPop'); if (p && !p.hidden && !e.target.closest('.pk-asel')) { p.hidden = true; $('#pAB') && $('#pAB').setAttribute('aria-expanded', false); } }); }
  const setM = m => { pickSet.mins = m; $('#pM', sec).textContent = m; $('#pR', sec).value = m; $$('[data-pm]', sec).forEach(b => b.classList.toggle('on', +b.dataset.pm === m)); };
  $('#pR', sec).oninput = e => setM(+e.target.value);
  $$('[data-pm]', sec).forEach(b => b.onclick = () => setM(+b.dataset.pm));
  $$('[data-pk]', sec).forEach(b => b.onchange = () => { const k = b.dataset.pk; b.checked ? pickSet.arts.add(k) : pickSet.arts.delete(k); upd(); });
  $('[data-pall]', sec).onclick = e => { e.preventDefault(); L.artists.forEach(a => pickSet.arts.add(a.key)); upd(); };
  $('[data-pclr]', sec).onclick = e => { e.preventDefault(); pickSet.arts.clear(); upd(); };
  $('#pGo', sec).onclick = () => { if (!pickSet.arts.size) { openPop(true); return toast(_t('Alege cel puțin un artist')); } openPop(false); spin(sec); };
  upd();
}
/* Ce propunem: un proiect sau o combinație de 2–4 care umple cât mai exact timpul ales, fără ce ai bifat.
   Depășește cel mult cu câteva minute. Din mai multe variante la fel de bune alege la întâmplare, cu prioritate la ce n-a mai fost propus. */
const albBase = p => p.a + '|' + String(p.t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[(\[].*$/, '').replace(/\b(deluxe|extended|expanded|complete|edition|version|bonus|anniversary)\b.*$/, '').replace(/[^a-z0-9]+/g, '');
function choose() {
  const m = pickSet.mins, over = Math.min(5, Math.max(2, Math.round(m * .04))), tol = Math.max(1, Math.round(m * .025));
  const pool = uq(L.artists.filter(a => pickSet.arts.has(a.key)).flatMap(a => a.projects)).filter(p => !done(p.id) && p.min && p.av !== 'uk');
  const dif = s => s > m + over ? Infinity : s > m ? (s - m) * 1.5 : m - s; // mai bine puțin sub decât peste
  const same = L2 => new Set(L2.map(albBase)).size < L2.length; // același album, normal și deluxe: nu le punem împreună
  const tryFrom = P => {
    P = P.filter(p => p.min <= m + over);
    for (let i = P.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [P[i], P[j]] = [P[j], P[i]]; }
    const cls = [0, 1, 2, 3, 4].map(() => ({ n: 0, r: null })); let best = null, bd = Infinity, bn = 0;
    const see = (...r) => {
      const d = dif(r.reduce((a, b) => a + b.min, 0));
      if (d > bd && d > tol || r.length > 1 && same(r)) return;
      if (d < bd) { bd = d; bn = 0; }
      if (d === bd && Math.random() < 1 / ++bn) best = r;
      if (d <= tol) { const c = cls[r.length]; if (Math.random() < 1 / ++c.n) c.r = r; }
    };
    P.forEach(p => see(p));
    const Q = P.slice(0, 70), n = Q.length;
    for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) {
      const s = Q[a].min + Q[b].min; if (s > m + over) continue;
      see(Q[a], Q[b]);
      for (let c = b + 1; c < n; c++) if (s + Q[c].min <= m + over) see(Q[a], Q[b], Q[c]);
    }
    if (bd > tol) { const q = Q.slice(0, 26); // timp mult și proiecte scurte: abia acum și câte patru
      for (let a = 0; a < q.length; a++) for (let b = a + 1; b < q.length; b++) for (let c = b + 1; c < q.length; c++) { const s = q[a].min + q[b].min + q[c].min; if (s < m + over) for (let d = c + 1; d < q.length; d++) if (s + q[d].min <= m + over) see(q[a], q[b], q[c], q[d]); } }
    let x = Math.random() * [0, 5, 3, 2, 1].reduce((a, w, k) => a + (cls[k].r ? w : 0), 0), r = best;
    for (const [k, w] of [[1, 5], [2, 3], [3, 2], [4, 1]]) if (cls[k].r) { r = cls[k].r; if ((x -= w) < 0) break; }
    return { r: (r || []).slice().sort((a, b) => b.min - a.min), d: r ? dif(r.reduce((a, b) => a + b.min, 0)) : Infinity };
  };
  let x = tryFrom(pool.filter(p => !pickSet.seen.has(p.id)));
  if (x.d > tol) { // ce n-a mai fost propus nu umple bine timpul: luăm din nou și din restul, dar nu exact ce e pe ecran
    const now = new Set(choose.last || []), rest = pool.filter(p => !now.has(p.id));
    let y = tryFrom(rest); if (!y.r.length) y = tryFrom(pool);
    if (y.d + 2 < x.d) { pickSet.seen.clear(); x = y; }
  }
  choose.last = x.r.map(p => p.id);
  choose.shortest = x.r.length ? null : pool.slice().sort((a, b) => a.min - b.min)[0] || null;
  return x.r;
}
function spin(o) {
  S.meta = S.meta || {}; S.meta.picks = (S.meta.picks || 0) + 1; save();
  const d = $('#pD', o), out = $('#pOut', o); out.innerHTML = ''; o.classList.add('playing');
  d.className = 'disc spin'; $('#pGo', o).disabled = true;
  const res = choose();
  setTimeout(() => {
    d.className = 'disc slow'; $('#pGo', o).disabled = false; $('#pGo', o).innerHTML = `${ic.play} ${_t('Altceva')}`;
    const lb = $('.lbl', d); if (lb) lb.style.backgroundImage = res[0] && res[0].art ? `url("${size(res[0].art, 300)}")` : '';
    if (!res.length) { const sh = choose.shortest; out.innerHTML = `<p class="sum">${sh ? _t('Nimic nebifat nu încape în {m} min. Cel mai scurt e <b>{t}</b> ({d}), deci mărește timpul sau alege alți artiști.', { m: pickSet.mins, t: esc(sh.t), d: fmtMin(sh.min) }) : _t('N-am găsit nimic nebifat pentru timpul ăsta. Încearcă alt interval sau alți artiști.')}</p>`; return; }
    res.forEach(p => pickSet.seen.add(p.id));
    const tot = res.reduce((s, p) => s + p.min, 0);
    out.innerHTML = `<div class="results">${res.map(p => `<div class="res" style="--c:${A[p.a].color}"><div class="rc" data-open="${esc(p.id)}">${cover(p, 400)}</div><b>${esc(p.t)}</b><span style="color:${A[p.a].color}">${esc(A[p.a].name)}</span> <span>· ${TYPE1[p.ty] || ''} · ${p.n ? _n(p.n, '{n} piesă', '{n} piese', '{n} de piese') + ' · ' : ''}${fmtMin(p.min)}</span>
      <div style="display:flex;gap:6px;margin-top:8px"><a class="btn sm spb" href="${esc(spLink(p))}" target="_blank" rel="noopener">${ic.sp} Spotify</a>${hasPv(p) ? `<button class="btn sm" data-play="${esc(p.id)}" title="Preview">${ic.play}</button>` : ''}</div></div>`).join('')}</div>
      <p class="sum">${res.length > 1 ? _t('{n} proiecte, ', { n: res.length }) : ''}${_t('în total <b>{t}</b> din cele {m} pe care le ai.', { t: fmtMin(tot), m: pickSet.mins })}</p>`;
    out.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, 1300);
}

/* ---------- căutare ---------- */
function openSearch() {
  const o = openLayer(`<div class="dlg sdlg"><div class="sin"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg><input id="sQ" placeholder="${_t('Caută un album, o piesă, un artist…')}" autocomplete="off"><kbd>Esc</kbd></div><div class="sres" id="sR"></div></div>`, HOMEC);
  const q = $('#sQ', o), R = $('#sR', o); let sel = 0, res = [];
  const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const draw = () => {
    const v = norm(q.value.trim());
    if (!v) { R.innerHTML = `<p style="color:var(--mut);padding:10px 12px;margin:0">${_t('Scrie ceva: <i>„iceman”</i>, <i>„magic johnson”</i>, <i>„metro”</i>… Săgeți + Enter ca să deschizi.')}</p>`; res = []; return; }
    const words = v.split(/\s+/);
    res = ALL.map(it => { const hay = norm(`${it.t} ${A[it.a].name} ${it.lead || ''} ${it.w || ''} ${it.alb || ''} ${(trTitles(it) || []).join(' ')}`); const tt = norm(it.t); if (!words.every(w => hay.includes(w))) return null; return [it, (tt === v ? 0 : tt.startsWith(v) ? 1 : tt.includes(v) ? 2 : 3) + (it.kind === 'p' ? 0 : .5)]; }).filter(Boolean).sort((x, y) => x[1] - y[1] || y[0].y - x[0].y).slice(0, 40).map(x => x[0]);
    sel = 0;
    R.innerHTML = res.length ? res.map((it, i) => { const a = A[it.a]; const tts = trTitles(it), trk = tts && !norm(it.t).includes(words[0]) ? tts.find(t => norm(t).includes(words[0])) : null; return `<div class="row ${i === sel ? 'sel' : ''} ${done(it.id) ? 'done' : ''}" data-open="${esc(it.id)}" style="--c:${a.color}">${it.art ? `<img src="${esc(size(it.art, 120))}" alt="" data-fb="${esc(it.id)}">` : `<span class="ph">${gen(it)}</span>`}<div class="rt"><b>${esc(it.t)}</b><span><span style="color:${a.color}">${esc(a.name)}</span> · ${it.kind === 'p' ? TYPE1[it.ty] : it.kind === 's' ? _t('Single') : _t('Feat. pe piesa lui {a}', { a: esc(it.lead) })} · ${it.y}${trk ? ' · ' + _t('conține „{t}”', { t: esc(trk) }) : ''}</span></div><span class="yr">${done(it.id) ? '✓' : ''}</span></div>`; }).join('') : `<p style="color:var(--mut);padding:10px 12px;margin:0">${_t('Nimic găsit.')}</p>`;
  };
  q.oninput = draw; draw(); q.focus();
  if (!PIESE) loadPiese().then(() => { if (q.isConnected && q.value.trim()) draw(); });
  q.onkeydown = e => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(0, Math.min(res.length - 1, sel + (e.key === 'ArrowDown' ? 1 : -1))); $$('.row', R).forEach((r, i) => r.classList.toggle('sel', i === sel)); $$('.row', R)[sel]?.scrollIntoView({ block: 'nearest' }); }
    if (e.key === 'Enter' && res[sel]) { const id = res[sel].id; goTo(id); }
  };
}
function goTo(id) {
  const it = ITEM[id]; closeLayer();
  const tab = it.kind === 'p' ? (it.ty === 'ep' ? 'ep' : 'p') : it.kind;
  view = { artist: it.a, tab, filt: 'all', q: '' };
  if (location.hash !== `#/a/${it.a}`) { history.replaceState(null, '', `#/a/${it.a}`); }
  renderArtist(); setTimeout(() => openItem(id), 60);
}

/* ---------- statistici ---------- */
function bars(rows, c) {
  return rows.map(r => `<div class="hb${r.x ? ' ' + r.x : ''}"><span style="color:${r.c || c}">${esc(r.l)}</span><div class="bar" style="--c:${r.c || c}"><i style="width:${Math.max(0, Math.min(100, r.v * 100))}%"></i></div><span>${esc(r.t)}</span></div>`).join('');
}
// listă de artiști scurtă: primii 8 (5 pe telefon), restul sub „Arată toți”
function barsMore(rows) {
  const out = rows.map((r, i) => Object.assign({}, r, { x: i >= 8 ? 'hx' : i >= 5 ? 'hxm' : '' }));
  return bars(out) + (rows.length > 5 ? `<div class="hbm${rows.length > 8 ? '' : ' mob'}"><button class="btn" data-act="hbmore" aria-expanded="false">${_t('Arată toți ({n})', { n: rows.length })}</button></div>` : '');
}
function renderStats() {
  const g = gStats();
  const projDone = uq(L.artists.flatMap(a => a.projects.filter(p => done(p.id))));
  // lună de lună (ultimele 12 luni)
  const now = new Date(); const months = [];
  for (let i = 11; i >= 0; i--) { const d = new Date(now.getFullYear(), now.getMonth() - i, 1); months.push({ k: ymd(d).slice(0, 7), l: MONTHS[d.getMonth()], y: d.getFullYear() }); }
  const byM = {}; projDone.forEach(p => { const d = st(p.id).date; if (d) { const k = d.slice(0, 7); (byM[k] = byM[k] || []).push(p); } });
  const maxM = Math.max(1, ...months.map(m => (byM[m.k] || []).reduce((s, p) => s + (p.min || 0), 0)));
  const W = 720, H = 210, bw = W / 12;
  const monthSvg = `<svg viewBox="0 0 ${W} ${H + 30}">${months.map((m, i) => {
    const ps = byM[m.k] || []; let y = H; const parts = [];
    ps.forEach(p => { const h = (p.min || 0) / maxM * (H - 20); y -= h; parts.push(`<rect x="${i * bw + 10}" y="${y}" width="${bw - 20}" height="${Math.max(0, h - 1.5)}" rx="4" fill="${A[p.a].color}"><title>${esc(p.t)} · ${fmtMin(p.min)}</title></rect>`); });
    const tot = ps.reduce((s, p) => s + (p.min || 0), 0);
    return parts.join('') + (tot ? `<text x="${i * bw + bw / 2}" y="${y - 6}" text-anchor="middle">${Math.round(tot / 60 * 10) / 10}h</text>` : '') + `<text x="${i * bw + bw / 2}" y="${H + 18}" text-anchor="middle">${m.l}</text>`;
  }).join('')}<line x1="0" x2="${W}" y1="${H}" y2="${H}" stroke="#ffffff22"/></svg>`;
  // distribuția scorurilor
  const sc = projDone.map(pct).filter(x => x != null);
  const bk = [[_t('sub 50%'), x => x < .5], ['50–69%', x => x >= .5 && x < .7], ['70–79%', x => x >= .7 && x < .8], ['80–89%', x => x >= .8 && x < .9], ['90–99%', x => x >= .9 && x < 1], ['100%', x => x >= 1]];
  const bkc = bk.map(b => sc.filter(b[1]).length), bmax = Math.max(1, ...bkc);
  // top & fun facts
  const ranked = projDone.filter(p => pct(p) != null).sort((x, y) => pct(y) - pct(x) || (st(y.id).total || y.n) - (st(x.id).total || x.n));
  const longest = projDone.filter(p => p.min).sort((x, y) => y.min - x.min)[0];
  const shortTodo = uq(L.artists.flatMap(a => a.projects)).filter(p => !done(p.id) && p.min).sort((x, y) => x.min - y.min)[0];
  const typeCnt = {}; projDone.forEach(p => typeCnt[p.ty] = (typeCnt[p.ty] || 0) + 1);
  // artiștii cu progres primii, de la cel mai departe; apoi restul, alfabetic
  const AS = L.artists.map(a => ({ a, s: aStats(a) }));
  const byName = (x, y) => x.a.name.localeCompare(y.a.name);
  const byProg = AS.slice().sort((x, y) => (y.s.p ? y.s.pd / y.s.p : 0) - (x.s.p ? x.s.pd / x.s.p : 0) || y.s.pd - x.s.pd || byName(x, y))
    .map(({ a, s }) => ({ l: a.name, v: s.p ? s.pd / s.p : 0, t: `${s.pd}/${s.p}`, c: a.color }));
  const byAvg = AS.slice().sort((x, y) => (y.s.avg ?? -1) - (x.s.avg ?? -1) || byName(x, y))
    .map(({ a, s }) => ({ l: a.name, v: s.avg || 0, t: s.avg != null ? Math.round(s.avg * 100) + '%' : '—', c: a.color }));
  app.innerHTML = `<section style="padding:40px 0 10px"><h1 style="font:clamp(52px,8vw,96px)/.9 var(--disp);text-transform:uppercase;margin:0">${_t('Statistici')}</h1><p style="color:var(--mut);margin:10px 0 24px">${_t('Calculate din bifele și scorurile tale. Minutele vin din duratele oficiale ale pieselor.')}</p></section>
  <div class="kpis">
    <div class="kpi"><b>${g.pd}/${g.p}</b><span>${_t('proiecte ascultate ({p}%)', { p: Math.round(g.pd / g.p * 100) })}</span></div>
    <div class="kpi"><b>${g.tot ? Math.round(g.kept / g.tot * 100) + '%' : '—'}</b><span>${_t('piese păstrate: {a} din {b}', { a: g.kept, b: g.tot })}</span></div>
    <div class="kpi"><b>${(g.min / 60).toFixed(1)} h</b><span>${_t('{n} minute din proiecte', { n: fmtN(g.min) })}</span></div>
    <div class="kpi"><b>${g.sd + g.fd}</b><span>${_t('single-uri și featuring-uri bifate')}</span></div>
  </div>
  <div class="sgrid">
    <div class="box hbl"><h3>${_t('Progres pe artist')}</h3><p class="d">${_t('Proiecte ascultate din discografie. Sus sunt artiștii la care ai ajuns cel mai departe.')}</p>${barsMore(byProg)}</div>
    <div class="box hbl"><h3>${_t('Scor mediu pe artist')}</h3><p class="d">${_t('Media „păstrate/total” la proiectele cu scor. Sus sunt cei cu cel mai mare scor.')}</p>${barsMore(byAvg)}</div>
    <div class="box e"><h3>${_t('Lună de lună')}</h3><p class="d">${_t('Ore ascultate pe lună, pe ultimele 12 luni (doar proiectele cu dată). Fiecare bucată e un album; ține mouse-ul pe ea.')}</p><div class="chart">${monthSvg}</div></div>
    <div class="box t"><h3>${_t('Cât de bune au fost')}</h3><p class="d">${_t('Câte proiecte au intrat în fiecare interval de scor')}</p>${bars(bk.map((b, i) => ({ l: b[0], v: bkc[i] / bmax, t: String(bkc[i]) })), 'var(--ac)')}</div>
    <div class="box"><h3>${_t('Top 10 după scor')}</h3><p class="d">${_t('Procent piese păstrate')}</p><div class="rows toplist">${ranked.slice(0, 10).map((p, i) => `<div class="row" data-open="${esc(p.id)}" style="--c:${A[p.a].color}"><span class="rk">${i + 1}</span>${p.art ? `<img src="${esc(size(p.art, 120))}" alt="" data-fb="${esc(p.id)}">` : `<span class="ph">${gen(p)}</span>`}<div class="rt"><b>${esc(p.t)}</b><span>${esc(A[p.a].name)} · ${st(p.id).kept}/${st(p.id).total || p.n}</span></div><span class="yr" style="color:${A[p.a].color}">${Math.round(pct(p) * 100)}%</span></div>`).join('') || `<p class="d">${_t('Încă nu ai scoruri.')}</p>`}</div></div>
    <div class="box"><h3>${_t('Curiozități')}</h3><p class="d">${_t('Câteva lucruri din bifele tale')}</p><div class="big3" style="grid-template-columns:1fr">
      ${longest ? `<div class="kpi" data-open="${esc(longest.id)}" style="cursor:pointer"><b style="font-size:24px">${esc(longest.t)}</b><span>${_t('cel mai lung proiect ascultat: {t}', { t: fmtMin(longest.min) })}</span></div>` : ''}
      ${shortTodo ? `<div class="kpi" data-open="${esc(shortTodo.id)}" style="cursor:pointer"><b style="font-size:24px">${esc(shortTodo.t)}</b><span>${_t('cel mai scurt proiect nebifat ({t}), bun pentru o pauză', { t: fmtMin(shortTodo.min) })}</span></div>` : ''}
      <div class="kpi"><b style="font-size:24px">${Object.entries(typeCnt).sort((a, b) => b[1] - a[1]).map(([t, n]) => `${n} ${(TYPE[t] || t).toLowerCase()}`).slice(0, 3).join(', ')}</b><span>${_t('ce ai ascultat cel mai des')}</span></div>
      <div class="kpi"><b style="font-size:24px">${_n(Math.round(g.leftMin / 60), '{n} oră', '{n} ore', '{n} de ore')}</b><span>${_t('atât mai ai din proiectele nebifate. La o oră pe seară, termini în {n} de seri.', { n: Math.ceil(g.leftMin / 60) })}</span></div>
    </div></div>
  </div>`;
}

/* ---------- clasament & tier list ---------- */
let topMode = 'rank', selTok = null, rankSort = 'pct', topN = 60;
function renderTop(mode) {
  topMode = mode;
  const projDone = uq(L.artists.flatMap(a => a.projects.filter(p => done(p.id))));
  const head = `<section style="padding:40px 0 10px"><h1 style="font:clamp(52px,8vw,96px)/.9 var(--disp);text-transform:uppercase;margin:0">${mode === 'tier' ? 'Tier list' : _t('Clasament')}</h1>
    <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin:16px 0 22px"><div class="seg"><button class="${mode === 'rank' ? 'on' : ''}" data-go="#/top/rank">${_t('Clasament')}</button><button class="${mode === 'tier' ? 'on' : ''}" data-go="#/top/tier">Tier list</button></div>
    ${mode === 'rank' ? `<div class="seg">${[['pct', _t('După scor')], ['kept', _t('După piese păstrate')], ['date', _t('După dată')]].map(s => `<button data-rs="${s[0]}" class="${rankSort === s[0] ? 'on' : ''}">${s[1]}</button>`).join('')}</div>` : `<span style="color:var(--mut);font-size:13.5px">${_t('Trage albumele în rânduri. Pe telefon: apasă pe album, apoi pe rând.')}</span>`}</div></section>`;
  if (mode === 'rank') {
    const sorters = { pct: (x, y) => (pct(y) ?? -1) - (pct(x) ?? -1) || (st(y.id).total || y.n || 0) - (st(x.id).total || x.n || 0), kept: (x, y) => (st(y.id).kept || 0) - (st(x.id).kept || 0), date: (x, y) => (st(y.id).date || '').localeCompare(st(x.id).date || '') };
    const L2 = projDone.slice().sort(sorters[rankSort]), more = L2.length - topN;
    app.innerHTML = head + `<div class="rows toplist rankl">${L2.slice(0, topN).map((p, i) => { const c = st(p.id), v = pct(p); return `<div class="row" data-open="${esc(p.id)}" style="--c:${A[p.a].color};grid-template-columns:40px 56px 1fr auto auto"><span class="rk" style="font-size:${i < 3 ? 34 : 24}px;color:${i < 3 ? A[p.a].color : 'var(--dim)'}">${i + 1}</span>${p.art ? `<img src="${esc(size(p.art, 160))}" style="width:56px;height:56px" alt="" data-fb="${esc(p.id)}">` : `<span class="ph" style="width:56px;height:56px">${gen(p)}</span>`}<div class="rt"><b>${esc(p.t)}</b><span><span style="color:${A[p.a].color}">${esc(A[p.a].name)}</span> · ${p.y}${c.date ? ' · ' + _t('ascultat {d}', { d: fmtDate(c.date) }) : ''}</span></div><span class="yr">${S.tiers[CK(p.id)] ? `<span class="badge" style="background:${TIERS.find(t => t[0] === S.tiers[CK(p.id)])[1]};color:#000">${S.tiers[CK(p.id)]}</span>` : ''}</span><span class="yr" style="min-width:90px;text-align:right">${c.kept != null ? `${c.kept}/${c.total || p.n} · <b style="color:var(--tx)">${v != null ? Math.round(v * 100) + '%' : ''}</b>` : _t('fără scor')}</span></div>`; }).join('')}</div>${more > 0 ? `<div class="tmore"><button class="btn" data-act="topmore">${_t('Arată încă {n}', { n: Math.min(60, more) })} <small>${_t('(mai sunt {n})', { n: more })}</small></button></div>` : ''}`;
    return;
  }
  const tok = p => `<div class="tk ${selTok === p.id ? 'sel' : ''}" draggable="true" data-tk="${esc(p.id)}" title="${esc(p.t)} · ${esc(A[p.a].name)}">${p.art ? `<img src="${esc(size(p.art, 160))}" alt="" draggable="false" data-fb="${esc(p.id)}">` : gen(p)}<span class="k">${esc(p.t)}</span></div>`;
  app.innerHTML = head + `<div class="tiers">${TIERS.map(([t, c]) => `<div class="tier" style="--tc:${c}"><div class="lb">${t}</div><div class="dz" data-dz="${t}">${projDone.filter(p => S.tiers[CK(p.id)] === t).map(tok).join('')}</div></div>`).join('')}</div>
    <div class="pool"><h3 class="grp">${_t('Nesortate')} <small>${_t('albumele ascultate care n-au încă tier')}</small></h3><div class="dz" data-dz="">${projDone.filter(p => !S.tiers[CK(p.id)]).map(tok).join('')}</div></div>`;
  $$('.tk').forEach(t => {
    t.addEventListener('dragstart', e => { e.dataTransfer.setData('text/plain', t.dataset.tk); e.dataTransfer.effectAllowed = 'move'; t.style.opacity = .4; });
    t.addEventListener('dragend', () => t.style.opacity = '');
    t.addEventListener('click', e => { e.stopPropagation(); selTok = selTok === t.dataset.tk ? null : t.dataset.tk; $$('.tk').forEach(x => x.classList.toggle('sel', x.dataset.tk === selTok)); if (selTok) toast(_t('Acum apasă pe rândul unde vrei să-l pui')); });
    t.addEventListener('dblclick', () => openItem(t.dataset.tk));
  });
  $$('[data-dz]').forEach(z => {
    z.addEventListener('dragover', e => { e.preventDefault(); z.classList.add('over'); });
    z.addEventListener('dragleave', () => z.classList.remove('over'));
    z.addEventListener('drop', e => { e.preventDefault(); z.classList.remove('over'); setTier(e.dataTransfer.getData('text/plain'), z.dataset.dz); });
    z.addEventListener('click', () => { if (selTok) { setTier(selTok, z.dataset.dz); selTok = null; } });
  });
}
function setTier(id, t) { if (!ITEM[id] || needAcc('tick')) return; if (t) S.tiers[CK(id)] = t; else delete S.tiers[CK(id)]; save(); renderTop('tier'); }

/* ---------- meniu, export/import, ajutor ---------- */
function openMenu() {
  layer.innerHTML = `<div class="ovl" style="background:transparent;backdrop-filter:none;display:block"><div class="menu">
    <button data-act="search">Caută <kbd style="margin-left:auto">/</kbd></button>
    <button data-act="pick">Alege-mi un album <kbd style="margin-left:auto">R</kbd></button>
    <button data-act="help">Scurtături de la tastatură <kbd style="margin-left:auto">?</kbd></button>
    <button data-act="fblist">Feedback trimis (${FB.length})</button>
    <hr>
    <button data-act="export">Salvează o copie a bifelor (.json)</button>
    <label>Încarcă bifele dintr-un fișier<input type="file" accept=".json,application/json" id="imp" hidden></label>
    <hr>
    <small>Date: Apple Music (RO) + research, actualizate ${esc(L.built)}. Bifele stau în browserul ăsta.</small>
  </div></div>`;
  frBadge();
  const o = $('.ovl', layer); o.addEventListener('mousedown', e => { if (e.target === o) closeLayer(); });
  $('#imp').onchange = e => { const f = e.target.files[0]; if (!f) return; f.text().then(t => { try { const j = JSON.parse(t); if (!j.checks) throw 0; S = { v: 2, checks: j.checks, tiers: j.tiers || {} }; save(); toast(_t('Bife încărcate ✓')); closeLayer(); route(); } catch (err) { toast(_t('Fișierul nu pare o copie a lăzii')); } }); };
}
function exportJson() {
  const blob = new Blob([JSON.stringify({ app: 'lada-cu-discografii', v: 2, exported: new Date().toISOString(), checks: S.checks, tiers: S.tiers, blind: S.blind, meta: S.meta, unl: S.unl, enrich: EN, feedback: FB }, null, 1)], { type: 'application/json' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `lada-bife-${today()}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  toast(_t('Copie salvată în Descărcări'));
}
function openHelp() {
  openLayer(`<div class="dlg" style="width:min(560px,100%)"><button class="ib x" data-close>${ic.x}</button><div class="help"><h2>${_t('Scurtături')}</h2><table>
    ${[[_t('/ sau Ctrl+K'), 'Caută orice'], ['R', 'Alege-mi un album'], ['H', 'Acasă'], ['1 – 9', 'Sari la un artist'], ['S', 'Statistici'], ['T', 'Clasament / tier list'], ['C', 'Comparații'], ['J', 'Joacă'], ['B', 'Blind test'], ['D', 'Discuri'], ['1 – 4', 'Răspuns în blind test'], ['A', 'Lista de artiști'], ['L', 'Temă luminoasă / întunecată'], ['← →', 'Album mai nou / mai vechi (pe pagina de album)'], ['Space', 'Play / pauză la preview'], ['N / P', 'Piesa următoare / anterioară'], ['Esc', 'Închide fereastra'], ['?', 'Fereastra asta']].map(r => `<tr><td><kbd>${r[0]}</kbd></td><td>${_t(r[1])}</td></tr>`).join('')}
  </table></div></div>`, HOMEC);
}

/* ---------- pagina de album ---------- */
let saveT = null;
function renderAlbum(id, keep) {
  const it = ITEM[id], a = A[it.a]; dlgId = id; view = {};
  nav(a.key); accent(a.color);
  const c = st(id), tr = it.tr || [], hearts = new Set(c.hearts || []);
  const sib = a.projects, ix = sib.indexOf(it), newer = sib[ix - 1], older = sib[ix + 1];
  const playing = nowId === id && !au.paused;
  const navBtn = (p, lbl, dir) => p ? `<a class="btn sm nb" href="#/al/${encodeURIComponent(p.id)}" title="${esc(p.t)}">${dir < 0 ? '←' : ''} ${lbl}: <b>${esc(p.t)}</b> ${dir > 0 ? '→' : ''}</a>` : '';
  app.innerHTML = `
  <section class="alp ${keep ? 'keep' : ''}" id="alp" style="--c:${a.color}">
    <div class="alp-bg">${it.art ? `<img src="${esc(size(it.art, 300))}" alt="">` : ''}</div>
    <div class="alp-nav"><a class="btn sm" href="#/a/${a.key}${it.ty === 'ep' ? '/ep' : ''}">← ${esc(a.name)}</a><span class="sp"></span>${navBtn(newer, _t('Mai nou'), -1)}${navBtn(older, _t('Mai vechi'), 1)}</div>
    <div class="alp-top">
      <div class="alp-art"><div class="vinyl ${playing ? 'spin' : ''}" id="vin"><div class="vd"><span class="lbl">${cover(it, 200)}</span></div></div><div class="cov" id="acov">${cover(it, 600)}<span class="glint"></span></div></div>
      <div class="alp-info">
        <div class="kick">${esc(a.name)} · ${TYPE1[it.ty] || ''}</div>
        <h1>${esc(it.t)}</h1>
        <div class="meta"><span>${it.d ? fmtDate(it.d) : it.y}</span>${it.n ? `<span>${_n(it.n, '{n} piesă', '{n} piese', '{n} de piese')}</span>` : ''}${it.min ? `<span>${fmtMin(it.min)}</span>` : ''}${it.w ? `<span>${_t('cu {w}', { w: esc(it.w) })}</span>` : ''} ${badges(it)}</div>
        ${tx(it, 'note') ? `<div class="note">${esc(tx(it, 'note'))}</div>` : ''}
        <div class="links">${tr.some(t => t[2]) ? `<button class="btn pri" data-act="playalb">${ic.play} ${_t('Ascultă preview-urile')}</button>` : ''}
          <a class="btn spb" href="${esc(spLink(it))}" target="_blank" rel="noopener">${ic.sp} ${it.sp ? _t('Deschide în Spotify') : _t('Caută în Spotify')}</a>
          ${it.av === 'sc' ? `<a class="btn" href="${esc(scLink(it))}" target="_blank" rel="noopener">${ic.ext} SoundCloud</a>` : ''}
          <a class="btn ghost" href="#" data-act="fb" data-id="${esc(it.id)}" title="${_t('Raportează o problemă la albumul ăsta')}">${_t('⚑ Raportează')}</a></div>
        <div class="bigscore" id="bs"></div>
        <div class="alfr" id="alfr"></div>
      </div>
    </div>
    <div class="alp-body">
      ${tr.length ? `<div class="panel trkp"><h4>${_t('Piese')} · ${tr.length}</h4><p class="hint">${_t('Inimă = păstrez piesa. Scorul se calculează singur. Click pe piesă = 30 de secunde preview.')}</p>
        <div class="trk">${tr.map((t, i) => `<div class="t" data-ti="${i}" style="--i:${Math.min(i, 30)}"><span class="n">${i + 1}</span><span class="nm">${esc(t[0])}</span><span class="du">${fmtSec(t[1])}</span><button class="hk ${hearts.has(i) ? 'on' : ''}" data-h="${i}" title="${_t('Păstrez piesa')}">${ic.heart}</button></div>`).join('')}</div></div>`
      : `<div class="panel trkp"><h4>${_t('Piese')}</h4><p class="hint">${_t('N-am lista de piese pentru proiectul ăsta. Poți pune scorul de mână în dreapta.')}</p></div>`}
      <aside class="panel score"><h4>${_t('Scorul tău')} <span class="sv" id="sv"></span></h4>
        <div class="tg ${c.done ? 'on' : ''}" id="dDone"><span class="sw"></span><span>${_t('Ascultat')}</span></div>
        <div class="fr"><label>${_t('Păstrate')}<input type="number" id="dK" min="0" value="${c.kept ?? ''}"></label><span class="big">/</span><label>${_t('Total')}<input type="number" id="dT" min="1" value="${c.total || it.n || ''}"></label></div>
        <div class="fr"><label>${_t('Data')}<input type="date" id="dD" value="${c.date || ''}" ${c.done && !c.date ? 'disabled' : ''}></label><label class="cb"><input type="checkbox" id="dNo" ${c.done && !c.date ? 'checked' : ''}> ${_t('Nu țin minte')}</label></div>
        <div class="fr"><label class="wide">${_t('Notă')}<textarea id="dN" placeholder="${_t('Ce ți-a plăcut, ce n-a mers…')}">${esc(c.note || '')}</textarea></label></div>
        <div class="fr"><label>Tier</label><div class="tiers-mini">${TIERS.map(([t, tc]) => `<button data-tier="${t}" style="--tc:${tc}" class="${S.tiers[CK(id)] === t ? 'on' : ''}">${t}</button>`).join('')}</div></div>
        <p class="hint" style="margin:14px 0 0">${USER ? _t('Se salvează singur în contul tău.') : _t('<a href="#" data-act="join">Fă-ți cont</a> ca să bifezi și să-ți păstrezi scorul.')}</p>
      </aside>
    </div>
  </section>`;
  const K = $('#dK'), T = $('#dT'), D = $('#dD'), NO = $('#dNo'), DN = $('#dDone');
  let isDone = !!c.done;
  if (!isDone && DTREC) { NO.checked = true; D.disabled = true; }
  { const cele = Object.entries(S.checks).filter(([k, x]) => x.done && x.ts && ITEM[k] && ITEM[k].kind === 'p').sort((x, y) => x[1].ts - y[1].ts)[0]; if (USER && cele && cele[0] === CK(id) && Date.now() - cele[1].ts > 30 * 864e5 && !(S.meta || {}).back) { S.meta.back = 1; save(); } }
  const big = () => {
    const k = K.value === '' ? null : +K.value, t = +T.value;
    const tier = S.tiers[CK(id)];
    $('#bs').innerHTML = isDone ? `<div class="bsn">${k != null && t ? Math.round(k / t * 100) + '<small>%</small>' : '✓'}</div><div class="bsl">${k != null && t ? _t('{k} din {t} piese păstrate', { k, t }) : _t('ascultat, fără scor')}${c.date || D.value ? ' · ' + fmtDate(D.value) : ''}</div>${tier ? `<span class="tierb" style="background:${TIERS.find(x => x[0] === tier)[1]}">${tier}</span>` : ''}`
      : `<div class="bsn off">—</div><div class="bsl">${_t('încă nu l-ai ascultat')}</div>`;
  };
  const persist = (silent) => {
    setCheck(id, { done: isDone, kept: K.value === '' ? null : +K.value, total: T.value === '' ? null : +T.value, date: isDone ? (NO.checked ? null : D.value || null) : null, note: $('#dN').value.trim() || undefined, hearts: [...hearts] });
    if (!isDone && S.tiers[CK(id)]) { delete S.tiers[CK(id)]; save(); $$('[data-tier]').forEach(x => x.classList.remove('on')); }
    big(); if (!silent) { const sv = $('#sv'); sv.textContent = _t('salvat ✓'); sv.classList.add('on'); clearTimeout(saveT); saveT = setTimeout(() => sv.classList.remove('on'), 1400); }
  };
  big();
  const fixKT = () => {
    if (T.value !== '') { const t = Math.max(1, Math.round(+T.value) || 1); if (+T.value !== t) T.value = t; K.max = t; }
    if (K.value !== '') { let k = Math.max(0, Math.round(+K.value) || 0); if (T.value !== '' && k > +T.value) { k = +T.value; toast(_t('Maxim {k}: nu poți păstra mai multe piese decât are albumul', { k })); } if (+K.value !== k) K.value = k; }
  };
  if (T.value !== '') K.max = T.value;
  K.oninput = T.oninput = () => { fixKT(); persist(); };
  D.onchange = () => persist();
  NO.onchange = () => { D.disabled = NO.checked; if (NO.checked) D.value = ''; persist(); };
  let nT; $('#dN').oninput = () => { clearTimeout(nT); nT = setTimeout(persist, 500); };
  DN.onclick = e => {
    isDone = !isDone; DN.classList.toggle('on', isDone);
    if (isDone && !D.value && !NO.checked) D.value = today();
    persist();
    if (isDone) { const r = DN.getBoundingClientRect(); confetti(r.left + 24, r.top + 10, getComputedStyle($('#alp')).getPropertyValue('--c')); }
  };
  $$('.hk').forEach(b => b.onclick = e => {
    e.stopPropagation(); const i = +b.dataset.h;
    hearts.has(i) ? hearts.delete(i) : hearts.add(i); b.classList.toggle('on'); b.animate([{ transform: 'scale(1.5)' }, { transform: 'scale(1)' }], { duration: 300 });
    K.value = hearts.size; if (!T.value) T.value = tr.length;
    if (!isDone) { isDone = true; DN.classList.add('on'); if (!D.value && !NO.checked) D.value = today(); }
    persist();
  });
  $$('.trk .t').forEach(r => r.onclick = () => playItem(id, +r.dataset.ti));
  $$('[data-tier]').forEach(b => b.onclick = () => {
    const t = b.dataset.tier; if (S.tiers[CK(id)] === t) delete S.tiers[CK(id)]; else { S.tiers[CK(id)] = t; if (!isDone) { isDone = true; DN.classList.add('on'); if (!D.value && !NO.checked) D.value = today(); persist(true); } }
    save(); $$('[data-tier]').forEach(x => x.classList.toggle('on', S.tiers[CK(id)] === x.dataset.tier)); big();
  });
  markPlaying();
  loadAnim(it);
  albumFriends(id);
  coverColor(it, col => { if (!col || dlgId !== id) return; const el = $('#alp'); if (el) { el.style.setProperty('--c', col); accent(col); } });
}

/* ---------- coperți animate ---------- */
const IDB = (() => { let p; return () => p || (p = new Promise((res, rej) => { const r = indexedDB.open('lada', 2); r.onupgradeneeded = () => { const db = r.result; ['anim', 'sp'].forEach(n => { if (!db.objectStoreNames.contains(n)) db.createObjectStore(n); }); }; r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); })); })();
async function animGet(id) { try { const db = await IDB(); return await new Promise(r => { const q = db.transaction('anim').objectStore('anim').get(id); q.onsuccess = () => r(q.result || null); q.onerror = () => r(null); }); } catch (e) { return null; } }
async function animSet(id, v) { const db = await IDB(); return new Promise((r, j) => { const t = db.transaction('anim', 'readwrite'); v == null ? t.objectStore('anim').delete(id) : t.objectStore('anim').put(v, id); t.oncomplete = r; t.onerror = () => j(t.error); }); }
const animFile = id => id.replace(/[^a-z0-9-]/gi, '-');
let animURL = null;
async function loadAnim(it) {
  const box = $('#acov'); if (!box) return;
  box.classList.remove('anim-on', 'alive'); $$('.anim', box).forEach(x => x.remove());
  if (animURL) { URL.revokeObjectURL(animURL); animURL = null; }
  const cands = [];
  if (it.anim) cands.push([it.anim, /\.gif(\?|$)/i.test(it.anim) ? 'img' : 'video']);
  const tryNext = i => {
    if (dlgId !== it.id) return;
    if (i >= cands.length) { box.classList.add('alive'); return; }
    const [src, kind] = cands[i];
    const el = document.createElement(kind === 'img' ? 'img' : 'video');
    el.className = 'anim';
    if (kind === 'video') { el.muted = true; el.loop = true; el.playsInline = true; el.autoplay = true; el.preload = 'auto'; }
    el.onerror = () => { el.remove(); tryNext(i + 1); };
    const ok = () => { if (dlgId !== it.id) return el.remove(); box.classList.add('anim-on'); if (kind === 'video') el.play().catch(() => {}); };
    if (kind === 'video') el.addEventListener('loadeddata', ok, { once: true }); else el.onload = ok;
    el.src = src; box.appendChild(el);
  };
  tryNext(0);
}
function openAnim() {
  const it = ITEM[dlgId]; if (!it) return;
  const fname = animFile(it.id);
  const o = openLayer(`<div class="dlg" style="width:min(600px,100%)"><button class="ib x" data-close>${ic.x}</button><div class="help">
    <h2>Copertă animată</h2>
    <p style="color:var(--mut);margin:-4px 0 16px">Pe pagina albumului coperta rulează animată, iar în liste rămâne poza normală. Merge cu mp4, webm sau gif.</p>
    <div class="panel" style="margin:0 0 12px"><h4>Din fișier (rămâne în browserul ăsta)</h4>
      <label class="btn sm" style="cursor:pointer">Alege fișierul<input type="file" id="anF" accept="video/mp4,video/webm,image/gif" hidden></label></div>
    <div class="panel" style="margin:0 0 12px"><h4>Dintr-un link direct (.mp4 / .gif)</h4>
      <div style="display:flex;gap:8px"><input id="anU" class="fq2" placeholder="https://…/coperta.mp4"><button class="btn sm" id="anUb">Folosește</button></div></div>
    <div class="panel" style="margin:0 0 12px"><h4>Permanent, din folder</h4>
      <p style="margin:0 0 8px;color:var(--mut);font-size:13.5px">Pune fișierul în <b>Lada cu discografii → animate</b> cu numele:</p>
      <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><code class="fn">${esc(fname)}.mp4</code><button class="btn sm" id="anC">Copiază numele</button></div></div>
    <div style="display:flex;justify-content:flex-end"><button class="btn sm" id="anX">Scoate animația din browser</button></div>
  </div></div>`, A[it.a].color);
  $('#anF', o).onchange = async e => { const f = e.target.files[0]; if (!f) return; if (f.size > 60e6) return toast('Fișierul e prea mare (max 60 MB)'); await animSet(it.id, f); toast('Copertă animată salvată ✓'); closeLayer(); };
  $('#anUb', o).onclick = async () => { const u = $('#anU', o).value.trim(); if (!/^https?:\/\//.test(u)) return toast('Pune un link care începe cu http'); await animSet(it.id, u); toast('Salvat ✓'); closeLayer(); };
  $('#anC', o).onclick = () => { (navigator.clipboard ? navigator.clipboard.writeText(fname + '.mp4') : Promise.reject()).then(() => toast('Copiat'), () => toast(fname + '.mp4')); };
  $('#anX', o).onclick = async () => { await animSet(it.id, null); toast('Scoasă'); closeLayer(); };
}

/* ---------- feedback ---------- */
const FBKEY = 'lada-feedback';
let FB = []; try { FB = JSON.parse(localStorage.getItem(FBKEY)) || []; } catch (e) {}
const FBT = [['info', _t('Info greșită')], ['lipsa', _t('Lipsește ceva')], ['artist', _t('Artist lipsă')], ['bug', _t('Nu merge ceva')], ['idee', _t('Idee')]];
function openFeedback(id, t0) {
  const it = id && ITEM[id];
  const o = openLayer(`<div class="dlg" style="width:min(620px,100%)"><button class="ib x" data-close>${ic.x}</button><div class="help">
    <h2>${_t('Trimite feedback')}</h2>
    <p style="color:var(--mut);margin:-4px 0 16px">${_t('Ai văzut o dată greșită, o piesă care lipsește, ceva ce nu merge sau ai o idee? Scrie aici.')}</p>
    ${it ? `<div class="fbit">${it.art ? `<img src="${esc(size(it.art, 120))}" alt="">` : `<span class="ph">${gen(it)}</span>`}<div><b>${esc(it.t)}</b><span>${esc(A[it.a].name)} · ${it.kind === 'p' ? TYPE1[it.ty] : it.kind === 's' ? _t('Single') : _t('Featuring')} · ${it.y}</span></div></div>` : ''}
    <div class="seg fbt" style="margin:14px 0">${FBT.map(([k, l], i) => `<button data-fbt="${k}" class="${(t0 ? k === t0 : it ? i === 0 : k === 'idee') ? 'on' : ''}">${l}</button>`).join('')}</div>
    <textarea id="fbM" class="fbm" placeholder="${it ? _t('Ce e greșit? De exemplu: data corectă e 14 martie, lipsește piesa X…') : _t('Scrie aici…')}"></textarea>
    <div style="display:flex;gap:10px;justify-content:flex-end;margin-top:14px;flex-wrap:wrap"><button class="btn" data-close>${_t('Renunță')}</button><button class="btn pri" id="fbS">${_t('Trimite')}</button></div>
    <p style="color:var(--dim);font-size:12.5px;margin:12px 0 0">${_t('Feedback-ul ajunge direct la Luca, împreună cu numele contului tău.')}</p>
  </div></div>`, it ? A[it.a].color : HOMEC);
  let type = t0 || (it ? 'info' : 'idee');
  const PH = { artist: _t('Ce artist vrei pe Lada? Poți scrie mai mulți, plus de ce merită (opțional)…'), bug: _t('Ce nu merge? Pe ce pagină, de pe ce telefon sau browser?'), idee: _t('Scrie aici…'), lipsa: _t('Ce lipsește? Un album, o piesă, un featuring…') };
  const setPH = () => { if (!it) $('#fbM', o).placeholder = PH[type] || _t('Scrie aici…'); };
  $$('[data-fbt]', o).forEach(b => b.onclick = () => { type = b.dataset.fbt; $$('[data-fbt]', o).forEach(x => x.classList.toggle('on', x === b)); setPH(); });
  setPH();
  setTimeout(() => $('#fbM', o)?.focus(), 100);
  $('#fbS', o).onclick = () => {
    const m = $('#fbM', o).value.trim(); if (!m) { $('#fbM', o).classList.add('err'); return toast(_t('Scrie ce vrei să ne spui')); }
    FB.push({ id: id || null, t: it ? it.t : null, a: it ? A[it.a].name : null, type, m, who: me()?.name || null, at: new Date().toISOString(), page: location.hash });
    try { localStorage.setItem(FBKEY, JSON.stringify(FB)); } catch (e) {}
    if (SB && USER) SB.from('feedback').insert({ user_id: USER.id, who: me().name, item_id: id || null, item: it ? it.t : null, artist: it ? A[it.a].name : null, type, message: m, page: location.hash }).then(({ error }) => { if (error) console.warn('feedback', error); });
    closeLayer(); toast(_t('Mulțumesc! Feedback salvat ✓'));
  };
}
function openFeedbackList() {
  openLayer(`<div class="dlg" style="width:min(680px,100%)"><button class="ib x" data-close>${ic.x}</button><div class="help"><h2>${_t('Feedback trimis')}</h2>
    ${FB.length ? `<div class="rows">${FB.slice().reverse().map((f, i) => `<div class="fbrow"><span class="badge">${esc((FBT.find(x => x[0] === f.type) || [, f.type])[1])}</span><div><b>${f.t ? esc(f.t) + ' · ' + esc(f.a) : _t('General')}</b><p>${esc(f.m)}</p><small>${fmtDate(f.at.slice(0, 10))}${f.who ? ' · ' + esc(f.who) : ''}</small></div><button class="ib" data-fbdel="${FB.length - 1 - i}" title="${_t('Șterge')}">${ic.x}</button></div>`).join('')}</div>` : `<p style="color:var(--mut)">${_t('Nimic încă.')}</p>`}
    <div style="display:flex;gap:10px;justify-content:flex-end;margin-top:16px"><button class="btn" data-act="fb">${_t('+ Feedback nou')}</button></div>
  </div></div>`, HOMEC);
  $$('[data-fbdel]', layer).forEach(b => b.onclick = () => { FB.splice(+b.dataset.fbdel, 1); try { localStorage.setItem(FBKEY, JSON.stringify(FB)); } catch (e) {} openFeedbackList(); });
}

/* ---------- sincronizare Spotify (PKCE, rulează în browserul tău) ---------- */
const SPK = 'lada-sp';
let SP = {}; try { SP = JSON.parse(localStorage.getItem(SPK)) || {}; } catch (e) {}
const saveSP = () => { try { localStorage.setItem(SPK, JSON.stringify(SP)); } catch (e) {} };
const SP_REDIRECT = () => location.origin + '/';
const b64url = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const SPIDS = { future: '1RyvyyTE3xzB2ZywiAwp0i', zukenee: '3FFfAZsrsx8ot1m6H5vzQc', drake: '3TVXtAsR1Inumwj472S9r4' };
const spOK = () => SP.tok && (SP.exp > Date.now() || SP.ref);
async function spLogin() {
  if (!SP.cid) return toast('Pune întâi Client ID-ul');
  const ver = b64url(crypto.getRandomValues(new Uint8Array(48)));
  localStorage.setItem('lada-sp-ver', ver);
  const ch = b64url(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(ver)));
  location.href = 'https://accounts.spotify.com/authorize?' + new URLSearchParams({ client_id: SP.cid, response_type: 'code', redirect_uri: SP_REDIRECT(), code_challenge_method: 'S256', code_challenge: ch });
}
async function spToken(body) {
  const r = await fetch('https://accounts.spotify.com/api/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(body) });
  const j = await r.json();
  if (!j.access_token) throw new Error(j.error_description || j.error || 'token');
  SP.tok = j.access_token; if (j.refresh_token) SP.ref = j.refresh_token; SP.exp = Date.now() + (j.expires_in || 3600) * 1000 - 60000; saveSP();
}
async function spHandleRedirect() {
  const q = new URLSearchParams(location.search);
  if (!q.has('code') && !q.has('error')) return;
  const code = q.get('code');
  history.replaceState(null, '', location.pathname + '#/spotify');
  if (!code) return toast('Spotify a refuzat conectarea');
  try { await spToken({ client_id: SP.cid, grant_type: 'authorization_code', code, redirect_uri: SP_REDIRECT(), code_verifier: localStorage.getItem('lada-sp-ver') || '' }); toast('Conectat la Spotify ✓'); }
  catch (e) { toast('Eroare la conectare: ' + e.message); }
}
async function spRefresh() { if (!SP.ref) return false; try { await spToken({ grant_type: 'refresh_token', refresh_token: SP.ref, client_id: SP.cid }); return true; } catch (e) { return false; } }
let spLogEl = null;
const spLog = m => { console.log('[spotify]', m); if (spLogEl) { spLogEl.textContent += m + '\n'; spLogEl.scrollTop = 1e9; } };
async function spGet(path) {
  let fails = 0, back = 5;
  while (true) {
    if (Date.now() > SP.exp) await spRefresh();
    let r;
    try { r = await fetch('https://api.spotify.com/v1' + path, { headers: { Authorization: 'Bearer ' + SP.tok } }); }
    catch (e) { if (++fails > 5) throw new Error('Nu ajung la Spotify (internet?)'); spLog('rețea: reîncerc în 10s'); await sleep(10000); continue; }
    if (r.status === 429) {
      const ra = +(r.headers.get('Retry-After') || 0);
      let body = {}; try { body = await r.json(); } catch (e) {}
      const reason = body.reason || (body.error && body.error.reason) || '';
      if (reason === 'QUOTA_EXCEEDED') {
        // cota contului: nu reîncercăm automat (așa cer regulile Spotify)
        const until = Date.now() + (ra ? ra * 1000 : 3600e3);
        try { localStorage.setItem('lada-sp-wait', String(until)); } catch (e) {}
        const e = new Error('quota'); e.until = until; throw e;
      }
      if (++fails > 5) throw new Error('Spotify tot cere pauze. Mai încearcă peste câteva minute.');
      const w = ra || back; back = Math.min(back * 2, 60);
      spLog(`Spotify cere o pauză scurtă: aștept ${w}s… (${fails}/5)`); await sleep((w + 1) * 1000); continue;
    }
    if (r.status === 401) { if (!(await spRefresh())) throw new Error('auth'); continue; }
    if (r.status === 403) throw new Error('403');
    if (r.status >= 500) { if (++fails > 5) throw new Error('Spotify are probleme acum (' + r.status + ')'); await sleep(8000); continue; }
    if (!r.ok) { const e = new Error(r.status + ' ' + path); e.status = r.status; throw e; }
    try { localStorage.removeItem('lada-sp-wait'); } catch (e) {}
    await sleep(700);
    return r.json();
  }
}
let SP_PL = 10; // aplicațiile Personal: maxim 10 pe pagină
async function spPaged(path) {
  const out = [];
  const sep = path.includes('?') ? '&' : '?';
  let url = `${path}${sep}limit=${SP_PL}`;
  while (url) {
    let j;
    try { j = await spGet(url); }
    catch (e) { if (e.status === 400 && SP_PL > 10) { SP_PL = 10; url = `${path}${sep}limit=10`; out.length = 0; continue; } throw e; }
    out.push(...(j.items || []));
    url = j.next ? j.next.replace('https://api.spotify.com/v1', '') : null;
    await sleep(120);
  }
  return out;
}
async function spResolve(a) {
  if (SPIDS[a.key]) return SPIDS[a.key];
  const j = await spGet(`/search?type=artist&limit=10&q=${encodeURIComponent(a.name)}`);
  const cands = ((j.artists && j.artists.items) || []).filter(x => nk(x.name) === nk(a.name));
  if (cands.length === 1) return cands[0].id;
  const titles = new Set(a.projects.concat(a.singles).map(p => nk(p.t)));
  let best = null, bs = -1;
  for (const c of cands.slice(0, 6)) {
    const al = await spGet(`/artists/${c.id}/albums?include_groups=album,single&market=RO&limit=10`);
    const sc = (al.items || []).filter(x => titles.has(nk(x.name))).length;
    spLog(`  candidat ${c.name} (${c.id}): ${sc} titluri comune`);
    if (sc > bs) { bs = sc; best = c.id; }
  }
  return best;
}
const spTrk = (t) => [t.id, t.name, t.duration_ms, t.disc_number, t.track_number, (t.artists || []).map(x => x.name), t.explicit ? 1 : 0];
async function spArtist(a, onStep, partial) {
  const id = (partial && partial.id) || await spResolve(a);
  if (!id) throw new Error('n-am găsit artistul ' + a.name);
  spLog(`${a.name}: Spotify ID ${id}`);
  const res = partial && partial.id ? partial : { key: a.key, id, groups: {} };
  for (const g of ['album', 'single']) {
    if (res.groups[g]) { spLog(`  ${g}: deja luat (${res.groups[g].length})`); continue; }
    const albums = await spPaged(`/artists/${id}/albums?include_groups=${g}&market=RO`);
    res.groups[g] = albums.map(al => ({ id: al.id, n: al.name, d: al.release_date, t: al.total_tracks, type: al.album_type, img: (al.images && al.images[0] && al.images[0].url) || null, ar: (al.artists || []).map(x => x.name) }));
    spLog(`  ${g}: ${albums.length}`);
    res.partial = true; await spSave(a.key, res);
    onStep && onStep(albums.length);
  }
  delete res.partial;
  return res;
}
async function spDB() { return IDB(); }
async function spSave(key, v) { const db = await IDB(); return new Promise((r, j) => { const t = db.transaction('sp', 'readwrite'); t.objectStore('sp').put(v, key); t.oncomplete = r; t.onerror = () => j(t.error); }); }
async function spLoadAll() { const db = await IDB(); return new Promise(r => { const out = {}; const q = db.transaction('sp').objectStore('sp').openCursor(); q.onsuccess = () => { const c = q.result; if (c) { out[c.key] = c.value; c.continue(); } else r(out); }; q.onerror = () => r(out); }); }
async function spClear() { const db = await IDB(); return new Promise(r => { const t = db.transaction('sp', 'readwrite'); t.objectStore('sp').clear(); t.oncomplete = r; }); }
let spRunning = false;
function spWaitMsg() { let u = 0; try { u = +localStorage.getItem('lada-sp-wait') || 0; } catch (e) {} if (u <= Date.now()) return ''; return 'Pauză de cotă Spotify: reia după ' + new Date(u).toLocaleTimeString(LOC, { hour: '2-digit', minute: '2-digit' }) + '.'; }
async function renderSpotify() {
  const file = location.protocol === 'file:';
  const done = await spLoadAll().catch(() => ({}));
  app.innerHTML = `<section class="spsync"><h1 class="pt">Sincronizare Spotify</h1>
    <p style="color:var(--mut);margin:-6px 0 22px">Ia discografiile direct de pe Spotify, cu ce se poate asculta în România. O rulezi o singură dată, din contul tău Premium. Rezultatul mi-l trimiți și îl pun în site pentru toată lumea.</p>
    ${file ? `<div class="panel" style="border-color:var(--bad)"><b>Deschide site-ul prin server</b><p style="margin:6px 0 0;color:var(--mut)">Conectarea la Spotify merge doar de pe adresa <code>http://127.0.0.1:5500/</code> (comanda <code>npx.cmd http-server -p 5500 -c-1</code> în folderul lăzii).</p></div>` : ''}
    <div class="panel"><h4>1 · Aplicația ta de dezvoltator</h4>
      <ol><li>Intră pe <a href="https://developer.spotify.com/dashboard" target="_blank" rel="noopener"><b>developer.spotify.com/dashboard</b></a> și fă o aplicație (Create app).</li>
      <li>La Redirect URI pune exact <code>${esc(SP_REDIRECT())}</code>, la API bifează <b>Web API</b>.</li>
      <li>Copiază <b>Client ID</b> aici:</li></ol>
      <div style="display:flex;gap:8px;margin-top:10px"><input id="spC" class="fq2" placeholder="Client ID" value="${esc(SP.cid || '')}" autocomplete="off"><button class="btn sm" id="spCs">Salvează</button></div></div>
    <div class="panel"><h4>2 · Conectează-te</h4>
      ${spOK() ? `<p style="margin:0 0 10px">Conectat la Spotify ✓</p>` : ''}
      <button class="btn spb" id="spL" ${!SP.cid || file ? 'disabled' : ''}>${ic.sp} ${spOK() ? 'Reconectează-te' : 'Conectează-te cu Spotify'}</button></div>
    <div class="panel"><h4>3 · Sincronizează</h4>
      <p style="margin:0 0 10px;color:var(--mut)">Durează câteva minute (iau doar albumele, EP-urile și single-urile). Spotify mai cere pauze din când în când, e normal; lasă fila deschisă. Dacă se oprește, apasă din nou „Pornește” și continuă de unde a rămas.</p>
      <div>${L.artists.map(a => `<span class="chip ${done[a.key] && done[a.key].groups && done[a.key].groups.single ? 'on' : ''}" style="--c:${a.color};display:inline-flex;margin:0 6px 6px 0"><i></i>${esc(a.name)}${done[a.key] ? (done[a.key].groups && done[a.key].groups.single ? ' ✓' : ' …') : ''}</span>`).join('')}</div>
      <div class="spbar"><i id="spB"></i></div><div id="spS" style="font-weight:700;margin-bottom:8px">${spWaitMsg()}</div>
      <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn pri" id="spGo" ${!spOK() ? 'disabled' : ''}>Pornește</button><button class="btn" id="spDl" ${Object.keys(done).length ? '' : 'disabled'}>Descarcă rezultatul (.json)</button><button class="btn ghost" id="spRs">Reia de la zero</button></div>
      <pre class="splog" id="spLog"></pre></div>
  </section>`;
  spLogEl = $('#spLog');
  $('#spCs').onclick = () => { SP.cid = $('#spC').value.trim(); saveSP(); toast('Salvat'); renderSpotify(); };
  $('#spL').onclick = spLogin;
  $('#spRs').onclick = async () => { if (!confirm('Ștergi ce s-a sincronizat până acum?')) return; await spClear(); renderSpotify(); };
  $('#spDl').onclick = async () => {
    const all = await spLoadAll();
    const blob = new Blob([JSON.stringify({ app: 'lada-spotify', at: new Date().toISOString(), market: 'RO', artists: all })], { type: 'application/json' });
    const el = document.createElement('a'); el.href = URL.createObjectURL(blob); el.download = `lada-spotify-${today()}.json`; el.click();
    toast('Descărcat. Trimite-i fișierul lui Claude.');
  };
  $('#spGo').onclick = async () => {
    if (spRunning) return; spRunning = true; $('#spGo').disabled = true;
    const full = r => r && r.groups && r.groups.album && r.groups.single;
    const todo = L.artists.filter(a => !full(done[a.key]));
    let steps = 0; const est = todo.reduce((s, a) => s + a.projects.length + a.singles.length + a.features.length, 0) || 1;
    const bar = () => { const b = $('#spB'); if (b) b.style.width = Math.min(100, steps / est * 100) + '%'; };
    try {
      for (const a of todo) {
        const st2 = $('#spS'); if (st2) st2.textContent = `Acum: ${a.name}`;
        const r = await spArtist(a, n => { steps += n || 1; bar(); }, done[a.key]);
        await spSave(a.key, r); done[a.key] = r;
        spLog(`✓ ${a.name} gata`);
      }
      const st2 = $('#spS'); if (st2) st2.textContent = 'Gata! Apasă „Descarcă rezultatul” și trimite-mi fișierul.';
      $('#spB') && ($('#spB').style.width = '100%');
      $('#spDl') && ($('#spDl').disabled = false);
      toast('Sincronizare gata ✓');
    } catch (e) {
      const st3 = $('#spS');
      if (e.message === 'quota') {
        const t = new Date(e.until).toLocaleTimeString(LOC, { hour: '2-digit', minute: '2-digit' });
        spLog(`OPRIT: ai atins cota de cereri a contului de dezvoltator. Ce s-a luat până acum e salvat. Reia după ora ${t}.`);
        if (st3) st3.textContent = `Pauză de cotă: apasă „Pornește” din nou după ${t}.`;
      } else if (e.message === '403') {
        spLog('OPRIT (403): verifică să fii conectat cu contul care are Premium și e proprietarul aplicației (sau e adăugat la User Management).');
      } else { spLog('OPRIT: ' + e.message); if (e.message === 'auth') toast('Conectează-te din nou la Spotify'); }
    }
    spRunning = false; const g = $('#spGo'); if (g) g.disabled = false;
  };
}

/* ---------- culori din copertă ---------- */
let COLORS = {}; try { COLORS = JSON.parse(localStorage.getItem('lada-colors')) || {}; } catch (e) {}
function coverColor(it, cb) {
  if (!it.art) return cb(null);
  if (COLORS[it.id] !== undefined) return cb(COLORS[it.id]);
  const img = new Image(); img.crossOrigin = 'anonymous';
  img.onload = () => {
    try {
      const cv = document.createElement('canvas'); cv.width = cv.height = 32;
      const x = cv.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0, 32, 32);
      const d = x.getImageData(0, 0, 32, 32).data;
      const buckets = {};
      for (let i = 0; i < d.length; i += 4) {
        const r = d[i] / 255, g = d[i + 1] / 255, b = d[i + 2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, s = mx === mn ? 0 : (mx - mn) / (1 - Math.abs(2 * l - 1));
        if (s < .25 || l < .12 || l > .9) continue;
        let h = mx === mn ? 0 : mx === r ? ((g - b) / (mx - mn)) % 6 : mx === g ? (b - r) / (mx - mn) + 2 : (r - g) / (mx - mn) + 4; h = (h * 60 + 360) % 360;
        const k = Math.round(h / 20); const w = s * (1 - Math.abs(l - .5));
        (buckets[k] = buckets[k] || { w: 0, h: 0, s: 0 }); buckets[k].w += w; buckets[k].h += h * w; buckets[k].s += s * w;
      }
      const best = Object.values(buckets).sort((p, q) => q.w - p.w)[0];
      const col = best && best.w > 3 ? `hsl(${Math.round(best.h / best.w)} ${Math.round(Math.min(90, Math.max(55, best.s / best.w * 100)))}% 62%)` : null;
      COLORS[it.id] = col; try { localStorage.setItem('lada-colors', JSON.stringify(COLORS)); } catch (e) {}
      cb(col);
    } catch (e) { cb(null); }
  };
  img.onerror = () => cb(null);
  img.src = size(it.art, 64);
}

/* ---------- comparații ---------- */

/* ---------- selector de artiști (popover) ---------- */
const aThumb = (a, n = 120) => artPic(a, n, 'loading="lazy"') || `<i style="background:${a.color}"></i>`;
function artPop(anchor, opt) {
  document.querySelectorAll('.apop').forEach(x => x.remove());
  const multi = !!opt.multi, sel = opt.sel || new Set();
  const box = document.createElement('div'); box.className = 'apop' + (multi ? ' multi' : '');
  const draw = () => {
    const q = (box.querySelector('input')?.value || '').toLowerCase();
    box.querySelector('.apg').innerHTML = L.artists.filter(a => !q || a.name.toLowerCase().includes(q)).map(a => `<button class="apt ${sel.has(a.key) ? 'on' : ''} ${opt.exclude === a.key ? 'dis' : ''}" data-k="${a.key}" style="--c:${a.color}">${aThumb(a)}<b>${esc(a.name)}</b>${multi ? '<s></s>' : ''}</button>`).join('');
  };
  box.innerHTML = `<div class="aph"><input placeholder="${_t('Caută artist…')}" autocomplete="off">${multi ? `<a href="#" data-all>${_t('toți')}</a><a href="#" data-none>${_t('niciunul')}</a>` : ''}</div><div class="apg"></div>${multi ? `<div class="apf"><button class="btn sm pri" data-ok>${_t('Gata')}</button></div>` : ''}`;
  anchor.style.position = anchor.style.position || 'relative';
  (opt.host || anchor).appendChild(box); draw();
  const inp = box.querySelector('input'); inp.oninput = draw; setTimeout(() => inp.focus({ preventScroll: true }), 30);
  box.onclick = e => {
    e.stopPropagation();
    const b = e.target.closest('.apt');
    if (b && !b.classList.contains('dis')) { const k = b.dataset.k; if (!multi) { box.remove(); return opt.onPick(k); } sel.has(k) ? sel.delete(k) : sel.add(k); draw(); opt.onChange && opt.onChange(sel); return; }
    if (e.target.closest('[data-all]')) { e.preventDefault(); L.artists.forEach(a => sel.add(a.key)); draw(); opt.onChange && opt.onChange(sel); }
    if (e.target.closest('[data-none]')) { e.preventDefault(); sel.clear(); draw(); opt.onChange && opt.onChange(sel); }
    if (e.target.closest('[data-ok]')) { box.remove(); opt.onClose && opt.onClose(sel); }
  };
  const off = e => { if (!box.contains(e.target) && !anchor.contains(e.target)) { box.remove(); document.removeEventListener('pointerdown', off, true); opt.onClose && opt.onClose(sel); } };
  setTimeout(() => document.addEventListener('pointerdown', off, true), 0);
  return box;
}
function renderVsPick(k1, k2) {
  const slot = (n, k) => { const a = A[k]; return `<div class="vslot ${a ? 'set' : ''}" data-slot="${n}" style="--c:${a ? a.color : 'var(--w10)'}">${a ? `<div class="vth">${aThumb(a, 300)}</div><b>${esc(a.name)}</b><span>${_t('schimbă ▾')}</span>` : `<div class="vth empty">+</div><b>${n === 1 ? _t('Primul artist') : _t('Al doilea artist')}</b><span>${_t('alege ▾')}</span>`}</div>`; };
  app.innerHTML = `<section class="vs"><h1 class="pt">${_t('Comparații')}</h1>
    <p style="color:var(--mut);margin:-6px 0 26px">${_t('Alege doi artiști și îți arăt cum stau unul față de altul în lada ta: cât ai ascultat, scoruri, ore, ce au făcut împreună.')}</p>
    <div class="vpickwrap">${slot(1, k1)}<div class="vbadge static">VS</div>${slot(2, k2)}</div>
    <p class="vhint">${A[k1] || A[k2] ? _t('Mai alege unul și comparația apare imediat.') : _t('Apasă pe un pătrat ca să alegi.')}</p>
    <div class="vquick"><h4 class="bh">${_t('Sau încearcă direct')}</h4><div class="chips" style="justify-content:flex-start">${[['yeat', 'playboi-carti'], ['drake', 'future'], ['kendrick-lamar', 'drake'], ['kanye-west', 'jay-z'], ['eminem', 'lil-wayne'], ['young-thug', 'gunna'], ['lil-baby', '21-savage'], ['travis-scott', 'don-toliver']].filter(([x, y]) => A[x] && A[y]).map(([x, y]) => `<a class="chip" href="#/vs/${x}/${y}">${esc(A[x].name)} vs ${esc(A[y].name)}</a>`).join('')}</div></div>
  </section>`;
  $$('[data-slot]').forEach(el => el.onclick = e => {
    if (e.target.closest('.apop')) return;
    const n = +el.dataset.slot, other = n === 1 ? k2 : k1;
    artPop(el, { exclude: other, sel: new Set([n === 1 ? k1 : k2].filter(Boolean)), onPick: k => { const a = n === 1 ? k : k1, b = n === 1 ? k2 : k; if (A[a] && A[b]) location.hash = `#/vs/${a}/${b}`; else renderVsPick(a, b); } });
  });
}
function renderVs(k1, k2) {
  if (!A[k1] || !A[k2] || k1 === k2) return renderVsPick(A[k1] ? k1 : null, A[k2] && k2 !== k1 ? k2 : null);
  const a1 = A[k1], a2 = A[k2];
  const m = a => { const s = aStats(a); const ys = a.projects.map(p => p.y); return { ...s, share: s.p ? s.pd / s.p : 0, sf: s.sd + s.fd, top: a.projects.filter(p => ['S', 'A'].includes(S.tiers[CK(p.id)])).length, y0: Math.min(...ys), y1: Math.max(...ys) }; };
  const m1 = m(a1), m2 = m(a2);
  const pc = v => v == null ? '—' : Math.round(v * 100) + '%';
  const rows = [
    [_t('Cât ai ascultat din discografie'), m1.share, m2.share, pc, 1],
    [_t('Proiecte ascultate'), m1.pd, m2.pd, v => v, 1],
    [_t('Scor mediu'), m1.avg, m2.avg, pc, 1],
    [_t('Piese păstrate în total'), m1.kept, m2.kept, v => v, 1],
    [_t('Ore ascultate (proiecte)'), m1.min / 60, m2.min / 60, v => v.toFixed(1) + ' h', 1],
    [_t('Single-uri și feat. bifate'), m1.sf, m2.sf, v => v, 1],
    [_t('Albume în tier S sau A'), m1.top, m2.top, v => v, 1],
    [_t('Mai ai de ascultat'), m1.leftMin / 60, m2.leftMin / 60, v => v.toFixed(1) + ' h', 0],
    [_t('Proiecte în discografie'), m1.p, m2.p, v => v, 0],
    [_t('Activ (primul – ultimul proiect)'), m1.y0, m2.y0, (v, s) => s === 1 ? `${m1.y0}–${m1.y1}` : `${m2.y0}–${m2.y1}`, 0],
  ];
  let w1 = 0, w2 = 0;
  const rowsH = rows.map(([l, v1, v2, f, comp]) => {
    const n1 = v1 ?? -1, n2 = v2 ?? -1; let c1 = '', c2 = '';
    if (comp && n1 !== n2) { if (n1 > n2) { c1 = 'win'; w1++; } else { c2 = 'win'; w2++; } }
    const mx = Math.max(Math.abs(n1), Math.abs(n2), 1e-9);
    const b1 = comp ? Math.max(0, n1) / mx * 100 : 0, b2 = comp ? Math.max(0, n2) / mx * 100 : 0;
    return `<div class="vr ${comp ? '' : 'info'}"><div class="vv l ${c1}" style="--c:${a1.color}"><span>${v1 == null ? '—' : f(v1, 1)}</span><i style="width:${b1}%"></i></div><div class="vl">${l}</div><div class="vv r ${c2}" style="--c:${a2.color}"><i style="width:${b2}%"></i><span>${v2 == null ? '—' : f(v2, 2)}</span></div></div>`;
  }).join('');
  const best = a => a.projects.filter(p => pct(p) != null).sort((x, y) => pct(y) - pct(x)).slice(0, 4);
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const mentions = (it, b) => norm(`${it.w || ''} ${it.lead || ''}`).includes(norm(b.name));
  const links = [...a1.projects, ...a1.singles, ...a1.features].filter(x => mentions(x, a2)).concat([...a2.projects, ...a2.singles, ...a2.features].filter(x => mentions(x, a1)));
  const seen = new Set(); const shared = links.filter(x => { const k = norm(x.t); if (seen.has(k)) return false; seen.add(k); return true; }).sort((x, y) => y.y - x.y);
  const pick = side => `<button class="vsel" data-vsel="${side}">${_t('schimbă artistul ▾')}</button>`;
  app.innerHTML = `<section class="vs">
    <h1 class="pt">${_t('Comparații')}</h1>
    <div class="vhead">
      <div class="vside" style="--c:${a1.color}"><div class="vtop"><div class="vth sm">${aThumb(a1)}</div>${pick(1)}</div><a href="#/a/${k1}" class="vn">${esc(a1.name)}</a><div class="vsc">${w1}</div></div>
      <a class="vbadge" href="#/vs/${k2}/${k1}" title="${_t('Schimbă părțile')}">VS<small>⇄</small></a>
      <div class="vside r" style="--c:${a2.color}"><div class="vtop">${pick(2)}<div class="vth sm">${aThumb(a2)}</div></div><a href="#/a/${k2}" class="vn">${esc(a2.name)}</a><div class="vsc">${w2}</div></div>
    </div>
    <p class="vverdict">${w1 === w2 ? _t('Egalitate. Mai ascultă ceva ca să decizi.') : _t('{a} câștigă {x}–{y} la tine în ladă.', { a: `<b style="color:${(w1 > w2 ? a1 : a2).color}">${esc((w1 > w2 ? a1 : a2).name)}</b>`, x: Math.max(w1, w2), y: Math.min(w1, w2) })}</p>
    <div class="vrows">${rowsH}</div>
    <div class="sgrid" style="margin-top:28px">
      <div class="box"><h3 style="color:${a1.color}">Top ${esc(a1.name)}</h3><p class="d">${_t('Cele mai bune scoruri ale tale')}</p><div class="vbest">${best(a1).map(p => `<div class="res" data-open="${esc(p.id)}"><div class="rc">${cover(p, 300)}</div><b>${esc(p.t)}</b><span>${pc(pct(p))}</span></div>`).join('') || `<p class="d">${_t('Încă nu ai scoruri.')}</p>`}</div></div>
      <div class="box"><h3 style="color:${a2.color}">Top ${esc(a2.name)}</h3><p class="d">${_t('Cele mai bune scoruri ale tale')}</p><div class="vbest">${best(a2).map(p => `<div class="res" data-open="${esc(p.id)}"><div class="rc">${cover(p, 300)}</div><b>${esc(p.t)}</b><span>${pc(pct(p))}</span></div>`).join('') || `<p class="d">${_t('Încă nu ai scoruri.')}</p>`}</div></div>
      <div class="box w"><h3>${_t('Împreună')}</h3><p class="d">${_t('Proiecte, single-uri și featuring-uri unde apar amândoi')}</p>${shared.length ? `<div class="rows">${shared.map(row).join('')}</div>` : `<p class="d">${_t('N-am găsit nimic în care să apară amândoi.')}</p>`}</div>
    </div></section>`;
  $$('[data-vsel]').forEach(b => b.onclick = e => { if (e.target.closest('.apop')) return; const side = +b.dataset.vsel; artPop(b.closest('.vside'), { host: b.closest('.vside'), exclude: side === 1 ? k2 : k1, sel: new Set([side === 1 ? k1 : k2]), onPick: k => location.hash = side === 1 ? `#/vs/${k}/${k2}` : `#/vs/${k1}/${k}` }); });
}

/* ---------- vizitatori: se uită liber, contul apare doar când e nevoie de el ---------- */
const WHY = {
  tick: _t('Ca să bifezi ce ai ascultat și să-ți păstrezi scorurile, ai nevoie de un cont. E gratuit și durează câteva secunde.'),
  fb: _t('Ca să-mi trimiți feedback ai nevoie de un cont. Așa țin spam-ul departe.'),
  fr: _t('Ca să-ți adaugi prieteni și să vezi ce ascultă, ai nevoie de un cont.'),
  prof: _t('Ca să-ți faci profilul, ai nevoie de un cont.')
};
function needAcc(why) {
  if (USER || !SB) return false;
  onboarding('up', WHY[why] || why);
  return true;
}
function gnote(t) {
  return USER || !SB ? '' : `<div class="gnote"><span>${esc(t)}</span><button class="btn sm pri" data-act="join">${_t('Fă-mi cont')}</button><button class="btn sm ghost" data-act="login">${_t('Intră')}</button></div>`;
}
const GNOTE = {
  stats: _t('Aici apar statisticile tale: ce ai ascultat, câte ore, ce artiști. Fără cont, totul stă pe zero.'),
  top: _t('Clasamentul și tier list-ul se fac din albumele bifate de tine. Fă-ți cont și începe să bifezi.'),
  discuri: _t('Discurile se fac din ce bifezi și din blind test. Ai nevoie de cont ca să le păstrezi.'),
  vs: _t('Comparația pune față în față scorurile tale. Fără cont vezi doar cifrele artiștilor.')
};
function guestDecor(pg) { if (!USER && SB && GNOTE[pg] && !$('.gnote', app)) app.insertAdjacentHTML('afterbegin', gnote(GNOTE[pg])); }
function guestBand() {
  if (USER || !SB) return '';
  try { if (localStorage.getItem('lada-gband-x')) return ''; } catch (e) {}
  return `<div class="gband"><div class="gbt"><b>${_t('Bun venit în Ladă!')}</b><span>${_t('Uită-te liniștit prin discografii, ascultă preview-uri, joacă blind test. Când vrei să bifezi ce ai ascultat, îți faci cont gratuit în câteva secunde.')}</span></div>
    <div class="gbb"><button class="btn pri" data-act="join">${_t('Fă-mi cont')}</button><button class="btn ghost" data-act="login">${_t('Am deja cont')}</button></div>
    <button class="ib x" data-act="gbx" aria-label="${_t('Ascunde')}">${ic.x}</button></div>`;
}
// orice încercare de a bifa / nota ceva fără cont deschide fereastra de cont, înainte să se schimbe ceva
const GATED = '[data-tick], #sDone, #dDone, .trk .hk, .panel.score input, .panel.score textarea, .panel.score [data-tier], [data-act="tickvis"]';
['click', 'pointerdown', 'focusin'].forEach(ev => document.addEventListener(ev, e => {
  if (USER || !SB || !e.target.closest || !e.target.closest(GATED)) return;
  e.preventDefault(); e.stopImmediatePropagation();
  if (e.target.blur) e.target.blur();
  if (ev === 'click' && !$('.onb', layer)) needAcc('tick');
}, true));
function backSave() { try { localStorage.setItem('lada-back', JSON.stringify({ h: location.hash, t: Date.now() })); } catch (e) {} }
function backGo() { try { const b = JSON.parse(localStorage.getItem('lada-back') || 'null'); localStorage.removeItem('lada-back'); if (b && Date.now() - b.t < 7200000 && b.h && b.h !== location.hash && b.h !== '#/') location.hash = b.h; } catch (e) {} }

/* ---------- onboarding & profil ---------- */
// Browserul din Instagram, TikTok, Facebook etc.: Google refuză logarea acolo (403 disallowed_useragent), deci trimitem omul în browserul lui sau la email.
const INAPP = (u => { const m = [['Instagram', /Instagram/], ['TikTok', /musical_ly|Bytedance|TikTok/i], ['Facebook', /FBAN|FBAV|FB_IAB/], ['LinkedIn', /LinkedInApp/], ['Snapchat', /Snapchat/], ['X', /Twitter for|TwitterAndroid/]].find(([, r]) => r.test(u)); return m ? m[0] : /Android.*; wv\)/.test(u) ? _t('aplicația asta') : ''; })(navigator.userAgent);
const ANDROID = /Android/.test(navigator.userAgent);
const inappBox = () => { const l = location.origin + location.pathname; return `<div class="inapp"><b>${esc(_t('Google nu te lasă să intri din {a}', { a: INAPP }))}</b><p>${ANDROID ? _t('Deschide site-ul în browserul tău, sau folosește emailul, care merge și aici.') : _t('Apasă pe meniul ··· și alege „Deschide în browser”, sau folosește emailul, care merge și aici.')}</p><div>${ANDROID ? `<a class="btn sm pri" href="intent://${location.host}${location.pathname}#Intent;scheme=https;action=android.intent.action.VIEW;category=android.intent.category.BROWSABLE;S.browser_fallback_url=${encodeURIComponent(l)};end">${_t('Deschide în browser')}</a>` : ''}<button class="btn sm" type="button" data-ob="copy">${_t('Copiază linkul')}</button></div></div>`; };
function onboarding(mode, why) {
  mode = mode || 'in';
  if (why !== undefined) onboarding.why = why; else if (!$('.onb', layer)) onboarding.why = '';
  why = onboarding.why;
  backSave();
  const G = `<svg viewBox="0 0 48 48" width="18" height="18"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>`;
  layer.innerHTML = `<div class="ovl onb"${SB ? '' : ' data-keep'}><div class="ob auth">
    ${SB ? `<button class="ib x obx" data-obx aria-label="${_t('Închide')}">${ic.x}</button>` : ''}
    ${why ? `<div class="obwhy">${esc(why)}</div>` : '<div class="obv"><div class="disc slow"></div></div>'}
    <h1>Lada cu<br><em>discografii</em></h1>
    <p>${_t('Trackerul tău pentru discografiile a {n} artiști de hip-hop, rap și trap. Fără note publice și fără review-uri, deci nimeni nu te judecă pentru ce asculți. Progresul tău stă în cont, pe orice dispozitiv.', { n: L.artists.length })}</p>
    ${SB ? `<div class="seg atabs"><button data-am="in" class="${mode === 'in' ? 'on' : ''}">${_t('Intră în cont')}</button><button data-am="up" class="${mode === 'up' ? 'on' : ''}">${_t('Cont nou')}</button></div>
    ${INAPP ? inappBox() : `<button class="btn gbtn" data-ob="google">${G} ${_t('Continuă cu Google')}</button>`}
    <div class="or"><span>${_t('sau cu email')}</span></div>
    <form class="aform" autocomplete="on">
      ${mode === 'up' ? `<input class="obi" name="name" placeholder="${_t('Cum să-ți spunem?')}" maxlength="24" autocomplete="nickname" required>` : ''}
      <input class="obi" name="email" type="email" placeholder="Email" autocomplete="email" required>
      ${mode !== 'reset' ? `<input class="obi" name="pass" type="password" placeholder="${mode === 'up' ? _t('Parolă (minim 8 caractere)') : _t('Parolă')}" minlength="${mode === 'up' ? 8 : 1}" autocomplete="${mode === 'up' ? 'new-password' : 'current-password'}" required>` : ''}
      <div class="amsg" id="aMsg"></div>
      <button class="btn pri" type="submit">${mode === 'up' ? _t('Fă-mi cont') : mode === 'reset' ? _t('Trimite-mi link de resetare') : _t('Intră')}</button>
    </form>
    <p class="obnote">${mode === 'in' ? `<a href="#" data-am="reset">${_t('Am uitat parola')}</a>` : mode === 'reset' ? `<a href="#" data-am="in">${_t('← Înapoi la login')}</a>` : _t('Îți trimitem un email de confirmare.')}</p>`
    : `<div class="amsg err" style="display:block">Site-ul nu e încă legat de Supabase (lipsește config.js). Pune adresa proiectului și cheia publică în config.js.</div>`}
  </div></div>`;
  document.body.style.overflow = 'hidden';
  const o = $('.onb', layer); if (!SB) return;
  o.addEventListener('mousedown', e => { if (e.target === o) closeLayer(); });
  const msg = (t, ok) => { const m = $('#aMsg', o); m.textContent = t; m.className = 'amsg ' + (ok ? 'ok' : 'err'); m.style.display = t ? 'block' : 'none'; };
  o.addEventListener('click', async e => {
    if (e.target.closest('[data-obx]')) return closeLayer();
    const am = e.target.closest('[data-am]'); if (am) { e.preventDefault(); return onboarding(am.dataset.am); }
    if (e.target.closest('[data-ob="copy"]')) { const l = location.origin + location.pathname; try { await navigator.clipboard.writeText(l); toast(_t('Link copiat')); } catch (err) { prompt(_t('Copiază link-ul:'), l); } return; }
    if (e.target.closest('[data-ob="google"]')) {
      const { error } = await SB.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin + location.pathname } });
      if (error) msg(error.message.includes('provider is not enabled') ? _t('Login-ul cu Google nu e activat încă în Supabase.') : error.message);
    }
  });
  $('.aform', o).onsubmit = async e => {
    e.preventDefault();
    const f = new FormData(e.target), email = (f.get('email') || '').trim(), pass = f.get('pass') || '', btn = $('button[type=submit]', o);
    btn.disabled = true; msg('');
    try {
      if (mode === 'up') {
        const { data, error } = await SB.auth.signUp({ email, password: pass, options: { data: { name: (f.get('name') || '').trim() }, emailRedirectTo: location.origin + location.pathname } });
        if (error) throw error;
        if (!data.session) msg(_t('Gata! Ți-am trimis un email de confirmare. Apasă pe link și apoi intră în cont.'), true);
      } else if (mode === 'reset') {
        const { error } = await SB.auth.resetPasswordForEmail(email, { redirectTo: location.origin + location.pathname });
        if (error) throw error;
        msg(_t('Dacă există un cont pe adresa asta, ai primit un email cu link de resetare.'), true);
      } else {
        const { error } = await SB.auth.signInWithPassword({ email, password: pass });
        if (error) throw error;
      }
    } catch (err) {
      const m = String(err.message || err);
      msg(/Invalid login/i.test(m) ? _t('Email sau parolă greșită.') : /not confirmed/i.test(m) ? _t('Contul nu e confirmat. Verifică emailul (și Spam).') : /already registered/i.test(m) ? _t('Există deja un cont pe emailul ăsta. Intră în cont.') : /Password should/i.test(m) ? _t('Parola e prea scurtă sau prea simplă.') : m);
    }
    btn.disabled = false;
  };
}
function newPassword() {
  layer.innerHTML = `<div class="ovl onb" data-keep><div class="ob auth"><h1>${_t('Parolă nouă')}</h1><p>${_t('Alege o parolă nouă pentru cont.')}</p>
    <form class="aform"><input class="obi" name="pass" type="password" minlength="8" placeholder="${_t('Parola nouă (minim 8 caractere)')}" autocomplete="new-password" required><div class="amsg" id="aMsg"></div><button class="btn pri" type="submit">${_t('Salvează parola')}</button></form></div></div>`;
  document.body.style.overflow = 'hidden';
  $('.aform', layer).onsubmit = async e => { e.preventDefault(); const { error } = await SB.auth.updateUser({ password: new FormData(e.target).get('pass') }); if (error) { const m = $('#aMsg'); m.textContent = error.message; m.className = 'amsg err'; m.style.display = 'block'; } else { closeLayer(); toast(_t('Parola a fost schimbată')); } };
}
function openMe() {
  const m = me(); if (!m) return onboarding('in');
  const r = $('#bMe').getBoundingClientRect();
  const stTxt = _t({ ok: 'Sincronizat cu contul', wait: 'Se sincronizează…', off: 'Offline: se sincronizează când revine netul', err: 'Eroare la sincronizare, reîncerc' }[syncSt]);
  layer.innerHTML = `<div class="ovl" style="background:transparent;backdrop-filter:none;display:block"><div class="menu" style="top:${r.bottom + 8}px">
    <div class="mehead">${avHtml(m.name, m.avatar, 'big')}<div><b>${esc(m.name)}</b><small>${m.user ? '@' + esc(m.user) : esc(m.email || '')}</small></div></div>
    <div class="syl"><i class="sy ${syncSt}"></i>${stTxt}</div>
    ${m.user ? `<a href="#/u/${esc(m.user)}">${_t('Profilul meu')}</a><a href="#/prieteni">${_t('Prieteni')} <i class="frn" style="margin-left:auto"></i></a>` : ''}
    <button data-act="editprof">${m.user ? _t('Editează profilul și confidențialitatea') : _t('Fă-ți profilul')}</button>
    <hr>
    <button data-act="theme">${document.documentElement.dataset.theme === 'light' ? _t('Temă întunecată') : _t('Temă luminoasă')} <kbd style="margin-left:auto">L</kbd></button>
    <button data-act="export">${_t('Salvează o copie a progresului (.json)')}</button>
    <label>${_t('Încarcă progresul dintr-un fișier')}<input type="file" accept=".json,application/json" id="imp" hidden></label>
    <button data-act="help">${_t('Scurtături de la tastatură')} <kbd style="margin-left:auto">?</kbd></button>
    <button data-act="fblist">${_t('Feedback trimis ({n})', { n: FB.length })}</button>
    <button data-act="lang">${LANG === 'en' ? 'Limba: English · <b>Română</b>' : 'Language: Română · <b>English</b>'}</button>
    <hr>
    <button data-act="logout">${_t('Ieși din cont')}</button>
    <button data-act="delprof" class="danger">${_t('Șterge tot progresul')}</button>
    <button data-act="delacc" class="danger">${_t('Șterge-mi contul')}</button>
    <small>${_t('Date: Spotify + research, actualizate {d}. Cont din {s}.', { d: esc(builtLbl()), s: fmtDate(m.since) })}</small>
  </div></div>`;
  const o = $('.ovl', layer); o.addEventListener('mousedown', e => { if (e.target === o) closeLayer(); });
  $('#imp').onchange = e => { const f = e.target.files[0]; if (!f) return; f.text().then(t => { try { const j = JSON.parse(t); if (!j.checks) throw 0; const now = Date.now(); Object.values(j.checks).forEach(c => { c.ts = c.ts || now; }); S = merge(S, { checks: j.checks, tiers: j.tiers || {}, tt: Object.fromEntries(Object.keys(j.tiers || {}).map(k => [k, now])), blind: j.blind, meta: j.meta, unl: j.unl }); save(); closeLayer(); refresh(); toast(_t('Progres importat în cont')); } catch (err) { toast(_t('Fișierul nu pare o copie a lăzii')); } }); };
}
async function profAct(k) {
  const m = me(); if (!m) return;
  if (k === 'rename') { const n = prompt(_t('Numele nou:'), m.name); if (n && n.trim()) { const { data, error } = await SB.auth.updateUser({ data: { name: n.trim().slice(0, 24) } }); if (error) return toast(_t('N-am putut schimba numele')); USER = data.user; closeLayer(); nav(document.body.dataset.page === 'a' ? view.artist : ''); toast('Gata'); } return; }
  if (k === 'logout') { closeLayer(); await push(); await SB.auth.signOut(); return; }
  if (k === 'delacc') {
    const u = PROF ? PROF.username : (m.email || '').split('@')[0];
    const t = prompt(_t('Îți ștergi DEFINITIV contul: profilul, poza, progresul, prieteniile. Nu se poate anula.\n\nCa să confirmi, scrie: {u}', { u }));
    if (t == null) return;
    if (t.trim().toLowerCase() !== String(u).toLowerCase()) return toast(_t('Nu se potrivește, contul nu a fost șters'));
    closeLayer(); toast(_t('Șterg contul…'));
    try { await SB.storage.from('avatars').remove([`${USER.id}/avatar`]); } catch (e) {}
    const { error } = await SB.rpc('delete_my_account');
    if (error) return toast(_t('Nu s-a putut șterge: {e}', { e: error.message }));
    try { localStorage.removeItem(ckey()); localStorage.removeItem('lada-frseen:' + USER.id); } catch (e) {}
    await SB.auth.signOut().catch(() => {});
    location.hash = '#/'; toast(_t('Contul a fost șters. Îți mulțumim că ai trecut pe la ladă!'));
    return;
  }
  if (k === 'delprof') {
    if (!confirm(_t('Ștergi TOT progresul din cont (bife, scoruri, tier list, discuri, blind test), pe toate dispozitivele? Nu se poate anula.'))) return;
    const r = Date.now(); S = fresh(); S.resetAt = r; snap(); save(); closeLayer(); refresh(); toast(_t('Progresul a fost șters'));
  }
}

/* ---------- profiluri (faza 1) ---------- */
let PROF = null, ADMIN = false, AUTHK = false;
const PRIV = [['progress', _t('Progres și statistici'), _t('Ce ai ascultat, ore, discuri și vitrina ta')], ['tiers', _t('Tier list și scoruri'), _t('Tier list-ul și cât ai păstrat din fiecare album')], ['activity', _t('Activitate'), _t('Ce ai ascultat recent, în feed-ul prietenilor. Pe „Doar eu” nu ești numărat nici în topul anonim „Ce ascultă lumea”')], ['notes', _t('Notele de la albume'), _t('Ce scrii la „Notă” pe fiecare album')]];
const PDEF = { progress: 'friends', tiers: 'friends', activity: 'friends', notes: 'private', insta: 'friends' };
PRIV.push(['insta', 'Instagram', _t('Butonul spre contul tău de Instagram, dacă l-ai pus')]);
/* profil v2: culoare, favorite, Instagram, vitrina de discuri */
const PCOL = ['#5fd4ff', '#5fb4ff', '#8a7dff', '#c08cff', '#ff6ad5', '#ff5a6e', '#ff8a5b', '#ffa24c', '#ffd84c', '#7ee08a', '#2fd3a8', '#f1efe9'];
const okCol = c => /^#[0-9a-f]{6}$/.test(c || '') ? c : null;
const igName = v => { v = String(v || '').trim().toLowerCase(); const m = v.match(/instagram\.com\/([^/?#\s]+)/); if (m) v = m[1]; v = v.replace(/^@/, ''); return /^[a-z0-9._]{1,30}$/.test(v) ? v : null; };
const igLink = u => `https://www.instagram.com/${encodeURIComponent(u)}/`;
const IGI = '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.3" cy="6.7" r=".6" fill="currentColor"/></svg>';
const PLV = [['public', _t('Public')], ['friends', _t('Prieteni')], ['private', _t('Doar eu')]];
const RESERVED = new Set(['admin', 'admini', 'root', 'lada', 'discografie', 'discografii', 'api', 'u', 'null', 'undefined', 'support', 'help', 'login', 'settings', 'setari', 'profil']);
const VCHK = `<svg class="vchk" viewBox="0 0 24 24" aria-label="${_t('Verificat')}"><title>${_t('Email verificat')}</title><path d="M12 2l2.4 1.8 3-.2 1 2.8 2.6 1.6-.7 2.9L21.5 12l-1.2 2.7.7 2.9-2.6 1.6-1 2.8-3-.2L12 22l-2.4-1.8-3 .2-1-2.8L3 16l.7-2.9L2.5 12l1.2-2.7L3 6.4l2.6-1.6 1-2.8 3 .2z"/><path d="m8 12.2 2.7 2.7L16.2 9.4" class="ck"/></svg>`;
const TAGL = { founder: ['Founder', '✦'], og: ['OG', '★'], mod: ['Moderator', '⚑'] };
// Curator de artist: tag-ul „cur-<cheia artistului>” (ex. cur-yeat), pentru cine ajută la verificarea unei discografii. Îl dă doar adminul, din Supabase.
const curA = x => { const k = String(x).startsWith('cur-') ? String(x).slice(4) : ''; return k && Object.prototype.hasOwnProperty.call(A, k) ? A[k] : null; };
const curHtml = (a, cls) => `<a class="${cls}" href="#/a/${esc(a.key)}" style="--c:${a.color}" title="${esc(_t('A ajutat la verificarea discografiei {a}', { a: a.name }))}"><i></i>${esc(_t('Curator {a}', { a: a.name }))}</a>`;
const tagsHtml = t => (t || []).length ? `<span class="ptags">${t.map(x => { const ca = curA(x); if (ca) return curHtml(ca, 'ptag t-cur'); const [l, i] = TAGL[x] || [x, '•']; return `<span class="ptag t-${esc(x)}"><i>${i}</i>${esc(l)}</span>`; }).join('')}</span>` : '';
const profLink = u => `${location.origin}/u/${u}${LANG === 'en' ? '?l=en' : ''}`; // ?l=en: previzualizarea și pagina se deschid în engleză
const profShow = u => `${location.host}/u/${u}`;
// poza care nu se încarcă lasă locul inițialei (ascultător pe toată pagina: politica de securitate nu permite onerror="" în HTML)
document.addEventListener('error', e => { const t = e.target; if (t.matches && t.matches('.av img[data-i]')) { t.parentNode.classList.remove('img'); t.replaceWith(t.dataset.i); } }, true);
function avHtml(name, url, cls = '', extra = '') {
  const i = esc((name || '?').trim()[0] || '?').toUpperCase();
  const c = cls ? ' ' + cls : '';
  const pic = url ? `<img src="${esc(url)}" alt="" data-i="${i}" referrerpolicy="no-referrer">` : i;
  // .avh nu taie pălăria sezonieră; .av taie doar poza după forma avatarului (cerc / pătrat rotunjit)
  return `<span class="avh${c}"><span class="av${url ? ' img' : ''}${c}">${pic}</span>${extra}<i class="hat" aria-hidden="true"></i></span>`;
}
// Rândul meu din profiles, cu tot cu setări. Direct din tabel se citesc doar coloanele publice (sql/supabase-coloane.sql).
async function myRow() {
  let r = await SB.rpc('my_profile');
  if (r.error && r.error.code === 'PGRST202') r = await SB.from('profiles').select('*').eq('id', USER.id); // SQL-ul nu e rulat încă
  if (r.error) throw r.error;
  return (Array.isArray(r.data) ? r.data[0] : r.data) || null;
}
async function loadProfile() {
  PROF = null; ADMIN = false; loadProfile.ok = false;
  if (!SB || !USER) return;
  try {
    PROF = await myRow(); loadProfile.ok = true;
    const r = await SB.rpc('is_admin'); ADMIN = !!(r && r.data);
  } catch (e) { console.warn('profil', e); }
}
async function imgToBlob(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = url; });
    const s = Math.min(img.naturalWidth, img.naturalHeight), N = 320, c = document.createElement('canvas'); c.width = c.height = N;
    c.getContext('2d').drawImage(img, (img.naturalWidth - s) / 2, (img.naturalHeight - s) / 2, s, s, 0, 0, N, N);
    return await new Promise(ok => c.toBlob(ok, 'image/jpeg', .87)); // jpg: merge și în previzualizările de link
  } finally { URL.revokeObjectURL(url); }
}
function openProfileEdit(first) {
  if (!SB || !USER) return needAcc('prof');
  if (PROF && PROF.banned) return toast(_t('Profilul tău a fost suspendat. Scrie-ne la feedback dacă e o greșeală.'));
  const p = PROF || {}, pv = { ...PDEF, ...(p.privacy || {}) };
  const sug = (p.username || (me().name || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9_.]/g, '')).slice(0, 20);
  let avBlob = null, avDel = false;
  let fCol = okCol(p.color) || '', fArt = p.fav_artist && A[p.fav_artist] ? p.fav_artist : '', fAlb = p.fav_album && ITEM[p.fav_album] ? p.fav_album : '', igOld = null;
  const artTile = () => fArt ? `<span class="fsel" style="--c:${A[fArt].color}"><i class="th">${aThumb(A[fArt], 80)}</i><b>${esc(A[fArt].name)}</b><button type="button" class="ib" data-fx="art" title="${_t('Scoate')}">${ic.x}</button></span>` : `<button type="button" class="btn sm" id="pfArt">${_t('Alege artistul')}</button>`;
  const albTile = () => fAlb ? `<span class="fsel" style="--c:${A[ITEM[fAlb].a].color}"><i class="th">${cover(ITEM[fAlb], 80)}</i><b>${esc(ITEM[fAlb].t)}<small>${esc(A[ITEM[fAlb].a].name)}</small></b><button type="button" class="ib" data-fx="alb" title="${_t('Scoate')}">${ic.x}</button></span>` : `<div class="falb"><input id="pfAlbQ" placeholder="${_t('Caută albumul…')}" autocomplete="off"><div class="falr" id="pfAlbR"></div></div>`;
  const uLock = p.username_changed_at && Date.now() - new Date(p.username_changed_at).getTime() < 30 * 864e5 ? new Date(new Date(p.username_changed_at).getTime() + 30 * 864e5).toISOString().slice(0, 10) : null;
  layer.innerHTML = `<div class="ovl ${first ? 'onb' : ''} pedit-o"><form class="pedit" autocomplete="off">
    <h2>${first ? _t('Fă-ți profilul') : _t('Editează profilul')}</h2>
    ${first ? `<p class="d">${_t('Așa te găsesc prietenii. Username-ul îl poți schimba o dată pe lună.')}</p><p class="d fnote">${_t('👋 Ești automat prieten cu Luca, cel care a făcut Lada, ca să vezi ce ascultă și el. Îl poți scoate oricând din prieteni.')}</p>` : ''}
    <div class="pav">${avHtml(p.display_name || me().name, p.avatar_url, 'xl')}
      <div><label class="btn sm">${_t('Alege o poză')}<input type="file" accept="image/*" id="pfFile" hidden></label>
      ${p.avatar_url ? `<button type="button" class="btn sm ghost" id="pfDel">${_t('Scoate poza')}</button>` : ''}
      <small>${_t('Orice poză vrei. Pozele explicite sau jignitoare înseamnă ban.')}</small></div></div>
    ${USER.email_confirmed_at ? '' : `<div class="pfv"><span>${VCHK}${_t('<b>Verifică-ți emailul</b> ca să primești bifa pe profil.')}</span><button type="button" class="btn sm" id="pfVer">${_t('Trimite-mi emailul')}</button></div>`}
    <label class="pf">${_t('Nume afișat')}<input name="dname" maxlength="40" required value="${esc(p.display_name || me().name || '')}"></label>
    <label class="pf">${_t('Username')}<div class="unw"><span>@</span><input name="user" maxlength="20" required value="${esc(sug)}" spellcheck="false" autocapitalize="off" ${uLock ? 'readonly' : ''}></div><em id="pfU"></em>${uLock ? `<em>${_t('Username-ul se poate schimba o dată la 30 de zile. Următoarea dată: {d}.', { d: fmtDate(uLock) })}</em>` : p.username ? `<em>${_t('Atenție: după ce îl schimbi, poți să-l schimbi din nou abia peste 30 de zile.')}</em>` : ''}</label>
    <label class="pf">${_t('Despre tine')} <small>${_t('(opțional)')}</small><textarea name="bio" maxlength="160" rows="2" placeholder="${_t('Ce asculți, ce artist e top 1…')}">${esc(p.bio || '')}</textarea></label>
    <h3>${_t('Personalizare')}</h3>
    <div class="pf"><span>${_t('Culoarea profilului')}</span><div class="pcol" id="pfCol">${PCOL.map(c => `<button type="button" class="cs ${fCol === c || (!fCol && c === HOMEC) ? 'on' : ''}" data-col="${c}" style="--sw:${c}" title="${c}"></button>`).join('')}<label class="cs cust ${fCol && !PCOL.includes(fCol) ? 'on' : ''}" title="${_t('Altă culoare')}" style="--sw:${fCol && !PCOL.includes(fCol) ? fCol : 'transparent'}"><input type="color" id="pfColC" value="${fCol || HOMEC}"></label></div></div>
    <div class="pf"><span>${_t('Artist preferat')}</span><div class="fpick" id="pfArtW">${artTile()}</div></div>
    <div class="pf"><span>${_t('Album preferat')}</span><div class="fpick" id="pfAlbW">${albTile()}</div></div>
    <label class="pf">Instagram <small>${_t('(opțional)')}</small><div class="unw"><span>@</span><input name="ig" maxlength="80" spellcheck="false" autocapitalize="off" placeholder="${_t('numele tău de pe Instagram')}"></div><em id="pfIg">${_t('Poți lipi și link-ul profilului. Cine îl vede alegi mai jos.')}</em></label>
    <h3>${_t('Cine vede ce')}</h3>
    <div class="pvl">${PRIV.map(([k, t, d]) => `<div class="pvr"><div><b>${t}</b><small>${d}</small></div><div class="seg" data-pv="${k}">${PLV.map(([v, l]) => `<button type="button" data-v="${v}" class="${pv[k] === v ? 'on' : ''}">${l}</button>`).join('')}</div></div>`).join('')}</div>
    <p class="d small">${_t('„Prieteni” înseamnă doar oamenii cu care ai acceptat o cerere de prietenie. Pe Lada nu există note publice sau review-uri: ce asculți și ce notă dai rămân ale tale, iar ce arăți altora alegi tu.')}</p>
    <div class="amsg" id="pfMsg"></div>
    <div class="pfb">${first ? '' : `<button type="button" class="btn" data-x>${_t('Anulează')}</button>`}<button class="btn pri" type="submit">${first ? _t('Gata, intră în ladă') : _t('Salvează')}</button></div>
  </form></div>`;
  document.body.style.overflow = 'hidden';
  const f = $('.pedit', layer), msg = (t, ok) => { const m = $('#pfMsg', f); m.textContent = t; m.className = 'amsg ' + (ok ? 'ok' : 'err'); m.style.display = t ? 'block' : 'none'; };
  const uIn = f.user, uMsg = $('#pfU', f);
  let uT, uOk = true;
  const chkU = async () => {
    const u = uIn.value.trim().toLowerCase(); uIn.value = u.replace(/[^a-z0-9_.]/g, '');
    const v = uIn.value;
    if (!/^[a-z0-9_.]{3,20}$/.test(v)) { uOk = false; uMsg.textContent = _t('Între 3 și 20 de caractere: litere mici, cifre, _ și .'); uMsg.className = 'bad'; return; }
    if (RESERVED.has(v)) { uOk = false; uMsg.textContent = _t('Username rezervat, alege altul'); uMsg.className = 'bad'; return; }
    if (p.username === v) { uOk = true; uMsg.textContent = profShow(v); uMsg.className = ''; return; }
    uMsg.textContent = _t('Verific…'); uMsg.className = '';
    const { data } = await SB.from('profiles').select('id').eq('username', v).maybeSingle();
    if (uIn.value !== v) return;
    uOk = !data; uMsg.textContent = uOk ? _t('✓ Liber') + ' · ' + profShow(v) : _t('Username-ul e luat'); uMsg.className = uOk ? 'good' : 'bad';
  };
  uIn.oninput = () => { clearTimeout(uT); uT = setTimeout(chkU, 350); }; chkU();
  SB.from('profile_social').select('instagram').eq('user_id', USER.id).maybeSingle().then(({ data }) => { igOld = data ? data.instagram : null; if (igOld && !f.ig.value) f.ig.value = igOld; }, () => {});
  const igIn = f.ig, igMsg = $('#pfIg', f);
  igIn.oninput = () => { const v = igIn.value.trim(); if (!v) { igMsg.className = ''; igMsg.textContent = _t('Poți lipi și link-ul profilului. Cine îl vede alegi mai jos.'); return; } const u = igName(v); igMsg.className = u ? 'good' : 'bad'; igMsg.textContent = u ? '✓ instagram.com/' + u : _t('Doar litere, cifre, punct și _ (maxim 30)'); };
  igIn.onblur = () => { const u = igName(igIn.value); if (u && igIn.value !== u) { igIn.value = u; igIn.oninput(); } };
  const setCol = c => { fCol = c; $$('#pfCol .cs', f).forEach(x => x.classList.toggle('on', x.dataset.col ? x.dataset.col === (c || HOMEC) : !!c && !PCOL.includes(c))); const cu = $('#pfCol .cust', f); cu.style.setProperty('--sw', c && !PCOL.includes(c) ? c : 'transparent'); f.closest('.ovl').style.setProperty('--ac', c || HOMEC); };
  $('#pfColC', f).oninput = e => setCol(okCol(e.target.value.toLowerCase()));
  const albBind = () => {
    const q = $('#pfAlbQ', f), r = $('#pfAlbR', f); if (!q) return;
    const nrm = x => x.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
    q.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); const first = $('[data-alb]', r); if (first) first.click(); } };
    q.oninput = () => { const v = nrm(q.value.trim()); if (v.length < 2) { r.innerHTML = ''; return; }
      const res = uq(ALL.filter(it => it.kind === 'p' && !it.nosp && nrm(it.t + ' ' + A[it.a].name).includes(v))).sort((x, y) => (nrm(x.t).startsWith(v) ? 0 : 1) - (nrm(y.t).startsWith(v) ? 0 : 1) || y.y - x.y).slice(0, 8);
      r.innerHTML = res.length ? res.map(it => `<button type="button" class="fr1" data-alb="${esc(it.id)}"><i class="th">${cover(it, 80)}</i><b>${esc(it.t)}<small>${esc(A[it.a].name)} · ${it.y}</small></b></button>`).join('') : `<p class="d small">${_t('Nimic găsit.')}</p>`; };
  };
  albBind();
  f.addEventListener('click', e => {
    const sw = e.target.closest('[data-col]'); if (sw) return setCol(sw.dataset.col === HOMEC ? '' : sw.dataset.col);
    const fx = e.target.closest('[data-fx]'); if (fx) { if (fx.dataset.fx === 'art') { fArt = ''; $('#pfArtW', f).innerHTML = artTile(); } else { fAlb = ''; $('#pfAlbW', f).innerHTML = albTile(); albBind(); } return; }
    const al = e.target.closest('[data-alb]'); if (al) { fAlb = al.dataset.alb; $('#pfAlbW', f).innerHTML = albTile(); return; }
    if (e.target.closest('#pfArt')) { const w = $('#pfArtW', f); artPop(w, { host: w, onPick: k => { fArt = k; w.innerHTML = artTile(); } }); return; }
    const b = e.target.closest('[data-pv] button'); if (b) { $$('button', b.parentNode).forEach(x => x.classList.toggle('on', x === b)); return; }
    if (e.target.closest('[data-x]')) return closeLayer();
    if (e.target.closest('#pfVer')) { const b2 = e.target.closest('#pfVer'); b2.disabled = true; SB.auth.resend({ type: 'signup', email: USER.email, options: { emailRedirectTo: location.origin + '/' } }).then(({ error }) => { msg(error ? _t('N-am putut trimite emailul: {e}', { e: error.message }) : _t('Ți-am trimis un email pe {m}. Apasă pe link din el și bifa apare singură.', { m: USER.email }), !error); b2.disabled = false; }); }
    if (e.target.closest('#pfDel')) { avDel = true; avBlob = null; $('.pav .avh', f).outerHTML = avHtml(f.dname.value, null, 'xl'); e.target.closest('#pfDel').remove(); }
  });
  $('#pfFile', f).onchange = async e => {
    const file = e.target.files[0]; if (!file) return;
    if (file.size > 15e6) return msg(_t('Poza e prea mare (maxim 15 MB).'));
    try { avBlob = await imgToBlob(file); avDel = false; $('.pav .avh', f).outerHTML = avHtml(f.dname.value, URL.createObjectURL(avBlob), 'xl'); msg(''); }
    catch (err) { msg(_t('N-am putut citi poza. Încearcă JPG sau PNG.')); }
  };
  if (!first) { const o = $('.ovl', layer); o.addEventListener('mousedown', e => { if (e.target === o) closeLayer(); }); }
  f.onsubmit = async e => {
    e.preventDefault();
    await chkU(); if (!uOk) return msg(_t('Alege alt username.'));
    const btn = $('button[type=submit]', f); btn.disabled = true; msg('');
    const privacy = Object.fromEntries($$('[data-pv]', f).map(s => [s.dataset.pv, $('button.on', s).dataset.v]));
    const igV = igIn.value.trim(), ig = igV ? igName(igV) : null;
    if (igV && !ig) { btn.disabled = false; return msg(_t('Numele de Instagram nu e valid.')); }
    const row = { username: uIn.value, display_name: f.dname.value.trim().slice(0, 40), bio: f.bio.value.trim().slice(0, 160) || null, privacy, color: fCol || null, fav_artist: fArt || null, fav_album: fAlb ? CK(fAlb) : null };
    try {
      if (avBlob) {
        const path = `${USER.id}/avatar`;
        const up = await SB.storage.from('avatars').upload(path, avBlob, { upsert: true, contentType: avBlob.type, cacheControl: '3600' });
        if (up.error) throw up.error;
        row.avatar_url = SB.storage.from('avatars').getPublicUrl(path).data.publicUrl + '?v=' + Date.now();
      } else if (avDel) { row.avatar_url = null; await SB.storage.from('avatars').remove([`${USER.id}/avatar`]); }
      const q = PROF ? SB.from('profiles').update({ ...row, updated_at: new Date().toISOString() }).eq('id', USER.id)
                     : SB.from('profiles').insert({ id: USER.id, ...row });
      const { error } = await q;
      if (error) throw error;
      PROF = { ...(PROF || {}), ...row, id: USER.id };
      try { PROF = await myRow() || PROF; } catch (e) {} // și ce pune baza de date singură (tag-uri, data schimbării de username)
      if (ig !== igOld) { const r2 = ig ? await SB.from('profile_social').upsert({ user_id: USER.id, instagram: ig, updated_at: new Date().toISOString() }) : await SB.from('profile_social').delete().eq('user_id', USER.id); if (r2.error) toast(_t('Instagram-ul nu s-a salvat: {e}', { e: r2.error.message })); }
      closeLayer(); nav(document.body.dataset.page === 'a' ? view.artist : document.body.dataset.page);
      toast(first ? _t('Bun venit, @{u}!', { u: PROF.username }) : _t('Profil salvat')); if (first) loadFriends();
      if (location.hash.startsWith('#/u/')) location.hash = '#/u/' + PROF.username;
    } catch (err) {
      const m = String(err.message || err);
      const lim = m.match(/USERNAME_LIMIT:(\d{4}-\d\d-\d\d)/);
      if (lim) { msg(_t('Username-ul se poate schimba o dată la 30 de zile. Următoarea dată: {d}.', { d: fmtDate(lim[1]) })); btn.disabled = false; return; }
      msg(/profiles_nume_ok/.test(m) ? _t('Numele, username-ul sau descrierea conține un cuvânt interzis. Alege altceva.') : /duplicate|unique/i.test(m) ? _t('Username-ul e luat. Alege altul.') : /mime|type/i.test(m) ? _t('Formatul pozei nu e acceptat.') : /size|large/i.test(m) ? _t('Poza e prea mare.') : _t('Nu s-a putut salva: {e}', { e: m }));
    }
    btn.disabled = false;
  };
}
const SHF = [['link', 'Link', '1200×630'], ['post', _t('Postare'), '4:5'], ['story', 'Story', '9:16']];
const SHI = [['s', _t('Statistici')], ['b', _t('Vitrina')], ['f', _t('Favorite')], ['t', 'Tier S'], ['r', _t('Ascultate recent')]];
function openShare(P) {
  const link = profLink(P.username);
  let st = { f: 'story', post: ['s', 'f', 'b'], story: ['s', 'f', 'b', 't'] };
  try { st = { ...st, ...JSON.parse(localStorage.getItem('lada-share') || '{}') }; } catch (e) {}
  let blob = null, url = null, tok = 0, tmr = null;
  layer.innerHTML = `<div class="ovl"><div class="shr shr2"><button class="ib shx" data-sx="x" title="${_t('Închide')}"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
    <h3>${_t('Distribuie profilul')}</h3>
    <div class="seg shf">${SHF.map(([k, l, d]) => `<button data-shf="${k}"><b>${l}</b><small>${d}</small></button>`).join('')}</div>
    <div class="shopt">${SHI.map(([k, l]) => `<button class="chip" data-shi="${k}"><i></i>${l}</button>`).join('')}</div>
    <div class="shc2"><img alt="${_t('Cardul profilului {n}', { n: esc(P.name) })}"><span class="ldg"><span></span><span></span><span></span></span></div>
    <p class="d" id="shHint"></p>
    <div class="shb"><button class="btn pri" data-sx="send">${_t('Trimite')}</button><button class="btn" data-sx="dl">${_t('Descarcă')}</button><button class="btn" data-sx="copy">${_t('Copiază link-ul')}</button></div>
    <code>${esc(profShow(P.username))}</code></div></div>`;
  document.body.style.overflow = 'hidden';
  const o = $('.ovl', layer), box = $('.shc2', o), im = $('img', box);
  o.style.setProperty('--ac', okCol(P.color) || HOMEC);
  const inc = () => st.f === 'link' ? [] : st[st.f];
  const ui = () => {
    $$('[data-shf]', o).forEach(b => b.classList.toggle('on', b.dataset.shf === st.f));
    $('.shopt', o).hidden = st.f === 'link';
    const full = st.f === 'post' && inc().length >= 3;
    $$('[data-shi]', o).forEach(b => { const on = inc().includes(b.dataset.shi); b.classList.toggle('on', on); b.disabled = !on && full; });
    box.dataset.f = st.f;
    $('#shHint', o).textContent = (st.f === 'link' ? _t('Așa arată link-ul când îl trimiți pe WhatsApp, Discord sau Messenger.') : st.f === 'post' ? _t('Pentru o postare pe Instagram. Pe postare încap maximum 3 secțiuni.') : _t('Pentru story pe Instagram sau TikTok. Pune și link-ul profilului ca sticker.')) + (P.me ? '' : ' ' + _t('Cardul arată doar ce e public pe profil.'));
    try { localStorage.setItem('lada-share', JSON.stringify(st)); } catch (e) {}
  };
  const load = async () => {
    const my = ++tok; box.classList.add('busy');
    const q = st.f === 'link' ? '' : `&f=${st.f}&i=${inc().join('')}`;
    let headers = {};
    if (P.me && SB && st.f !== 'link') { try { const { data } = await SB.auth.getSession(); if (data && data.session) headers = { 'x-lada-token': data.session.access_token }; } catch (e) {} }
    try {
      const r = await fetch(`/api/og?u=${encodeURIComponent(P.username)}${q}${headers['x-lada-token'] ? '&o=1' : ''}${LANG === 'en' ? '&l=en' : ''}&t=${Date.now() >> 16}`, { headers });
      if (!r.ok) throw new Error(r.status);
      const b = await r.blob(); if (my !== tok) return;
      blob = b; if (url) URL.revokeObjectURL(url); url = URL.createObjectURL(b); im.src = url; box.classList.remove('busy', 'err');
    } catch (e) { if (my !== tok) return; blob = null; box.classList.remove('busy'); box.classList.add('err'); }
  };
  const later = () => { clearTimeout(tmr); tmr = setTimeout(load, 300); };
  ui(); load();
  const fname = () => `lada-${P.username}${st.f === 'link' ? '' : '-' + st.f}.png`;
  o.addEventListener('click', async e => {
    if (e.target === o || e.target.closest('[data-sx=x]')) { if (url) URL.revokeObjectURL(url); return closeLayer(); }
    const f = e.target.closest('[data-shf]'); if (f) { st.f = f.dataset.shf; ui(); return later(); }
    const c = e.target.closest('[data-shi]'); if (c && !c.disabled) { const L2 = st[st.f], k = c.dataset.shi; st[st.f] = L2.includes(k) ? L2.filter(x => x !== k) : [...L2, k]; ui(); return later(); }
    const b = e.target.closest('[data-sx]'); if (!b) return;
    const k = b.dataset.sx;
    if (k === 'copy') { try { await navigator.clipboard.writeText(link); toast(_t('Link copiat')); } catch (err) { prompt(_t('Copiază link-ul:'), link); } }
    if (k === 'dl') { if (!blob) return toast(_t('Cardul încă se încarcă')); const a = document.createElement('a'); a.href = url; a.download = fname(); document.body.appendChild(a); a.click(); a.remove(); }
    if (k === 'send') {
      const data = { title: _t('{n} pe Lada cu discografii', { n: P.name }), text: _t('Uite ce am ascultat pe Lada cu discografii:'), url: link };
      try {
        const file = blob ? new File([blob], fname(), { type: blob.type || 'image/png' }) : null;
        if (file && navigator.canShare && navigator.canShare({ files: [file] })) await navigator.share(st.f === 'link' ? { ...data, files: [file] } : { files: [file], title: data.title });
        else if (navigator.share) await navigator.share(data);
        else { await navigator.clipboard.writeText(link); toast(_t('Link copiat (browserul nu are meniu de trimis)')); }
      } catch (err) { if (err && err.name !== 'AbortError') { try { await navigator.clipboard.writeText(link); toast(_t('Link copiat')); } catch (e2) {} } }
    }
  });
}
function withState(o, fn) { const saved = S; S = o; try { return fn(); } finally { S = saved; } }
async function renderProfile(uname) {
  app.innerHTML = `<section class="prof"><div class="phead sk"><span class="avh xl"><span class="av xl"></span><i class="hat" aria-hidden="true"></i></span><div><h1>&nbsp;</h1><p>&nbsp;</p></div></div></section>`;
  if (!SB) { app.innerHTML = `<section class="prof"><p class="d">${_t('Profilurile au nevoie de conexiune.')}</p></section>`; return; }
  dDefs(); const tok = ++renderProfile.t;
  const { data: P, error } = await SB.rpc('profile_view', { uname });
  if (tok !== renderProfile.t || !location.hash.startsWith('#/u/')) return;
  if (error || !P) { app.innerHTML = `<section class="prof"><div class="pempty"><b>${_t('Profil negăsit')}</b><p>${error ? _t('Nu există niciun profil @{u} (sau nu s-a putut încărca).', { u: esc(uname) }) : _t('Nu există niciun profil @{u}.', { u: esc(uname) })}</p><a class="btn" href="#/">${_t('Înapoi acasă')}</a></div></section>`; return; }
  document.title = `${P.name} (@${P.username}) | Lada cu discografii`;
  const mine = !!P.me, can = P.can || {};
  const pc = okCol(P.color) || HOMEC; accent(pc);
  const favA = P.fav_artist && A[P.fav_artist], favP = P.fav_album && ITEM[P.fav_album];
  let body = (favA || favP) ? `<div class="pfav">${favA ? `<a class="pfa" href="#/a/${favA.key}" style="--c:${favA.color}"><span class="pfi">${aThumb(favA, 200)}</span><span class="pft"><small>${_t('Artist preferat')}</small><b>${esc(favA.name)}</b><em>${_n(favA.projects.length, '{n} proiect în ladă', '{n} proiecte în ladă', '{n} de proiecte în ladă')}</em></span></a>` : ''}${favP ? `<a class="pfa" href="#/al/${esc(favP.id)}" style="--c:${A[favP.a].color}"><span class="pfi">${cover(favP, 200)}</span><span class="pft"><small>${_t('Album preferat')}</small><b>${esc(favP.t)}</b><em>${esc(A[favP.a].name)} · ${favP.y}</em></span></a>` : ''}</div>`
    : mine ? `<div class="pfav"><button class="pfa add" data-pa="edit"><span class="pfi">＋</span><span class="pft"><small>${_t('Personalizează')}</small><b>${_t('Alege-ți artistul și albumul preferat')}</b><em>${_t('și culoarea profilului')}</em></span></button></div>` : '';
  if (P.checks || mine) {
    const O = mine ? S : norm({ checks: P.checks, tiers: P.tiers || {}, unl: P.unl || {}, blind: P.blind || {}, meta: P.meta || {} });
    const showT = mine || !!P.tiers;
    const R = withState(O, () => {
      const g = gStats(), arts = L.artists.map(a => [a, aStats(a)]).filter(x => x[1].pd || x[1].sd || x[1].fd).sort((x, y) => y[1].pd / y[1].p - x[1].pd / x[1].p);
      const X = dCalc(), dl = dToate(X);
      const recent = uq(Object.keys(O.checks).map(id => ITEM[id]).filter(it => it && it.kind === 'p' && (O.checks[CK(it.id)] || {}).done)).sort((x, y) => (O.checks[CK(y.id)].ts || 0) - (O.checks[CK(x.id)].ts || 0)).slice(0, 12);
      const tiers = showT ? TIERS.map(([t, c]) => [t, c, uq(Object.keys(O.tiers).filter(id => O.tiers[id] === t).map(id => ITEM[id]).filter(Boolean))]) : null;
      const notes = uq(Object.keys(O.checks).filter(id => O.checks[id].note && ITEM[id]).map(id => ITEM[id])).map(it => [it, O.checks[CK(it.id)]]).sort((x, y) => (y[1].ts || 0) - (x[1].ts || 0)).slice(0, 6);
      const vit = dVitrina(X, (O.meta || {}).pins);
      return { g, arts, dl, recent, tiers, notes, vit };
    });
    const g = R.g;
    body += `<div class="kpis pk4">
      <div class="kpi"><b>${g.pd}<small>/${g.p}</small></b><span>${_t('proiecte ascultate')}</span></div>
      <div class="kpi"><b>${fmtMin(g.min) || '0 min'}</b><span>${_t('de muzică (proiecte)')}</span></div>
      <div class="kpi"><b>${g.sd + g.fd}</b><span>${_t('single-uri și featuring-uri')}</span></div>
      <div class="kpi"><b>${dNr(R.dl)}</b><span>${_t('discuri pe raft')}</span></div></div>`;
    if (R.vit.list.length) body += `<div class="pvit"><div class="pvh"><h2 class="sec">${_t('Vitrina')}</h2>${mine ? `<button class="btn sm ghost" data-pa="pins">${R.vit.auto ? _t('📌 Alege ce arăți') : _t('📌 Schimbă')}</button>` : ''}</div>
      <div class="rame">${R.vit.list.map(o => rama(o)).join('')}</div></div>`;
    if (R.recent.length && (mine || can.activity)) body += `<h2 class="sec">${_t('Ascultate recent')}</h2><div class="prec">${R.recent.map(it => `<a class="prc" href="#/al/${esc(it.id)}" style="--c:${A[it.a].color}"><span class="cv">${cover(it, 200)}</span><b>${esc(it.t)}</b><span>${esc(A[it.a].name)}</span></a>`).join('')}</div>`;
    if (R.tiers) body += `<h2 class="sec">Tier list</h2>${R.tiers.some(x => x[2].length) ? `<div class="ptiers">${R.tiers.map(([t, c, L2]) => `<div class="ptr" style="--tc:${c}"><b>${t}</b><div>${L2.map(it => `<a href="#/al/${esc(it.id)}" title="${esc(it.t)} · ${esc(A[it.a].name)}">${cover(it, 120)}</a>`).join('') || '<em>—</em>'}</div></div>`).join('')}</div>` : `<p class="d">${_t('Încă nimic în tier list.')}</p>`}`;
    else body += lockCard(_t('Tier list-ul și scorurile'), P, can.tiers, true);
    if (R.notes.length) body += `<h2 class="sec">${_t('Note')}</h2><div class="pnotes">${R.notes.map(([it, c]) => `<a class="pnote" href="#/al/${esc(it.id)}" style="--c:${A[it.a].color}"><span class="cv">${cover(it, 120)}</span><span><b>${esc(it.t)}</b><small>${esc(A[it.a].name)}</small><q>${esc(c.note)}</q></span></a>`).join('')}</div>`;
    if (R.dl.length) body += `<h2 class="sec">${_t('Discuri')} <small>${mine ? `<a href="#/discuri">${_t('vezi raftul întreg')}</a>` : _t('{n} pe raft', { n: dNr(R.dl) })}</small></h2><div class="dsh dpr">${R.dl.slice(0, 40).map((o, i) => `<div class="dit ${i >= 14 ? 'x' : ''}">${dSvg(o)}<b>${esc(o.name)}</b><small>${dName(o)}</small></div>`).join('')}${R.dl.length > 14 ? `<button class="btn sm" data-pa="bmore">${_t('Arată toate ({n})', { n: Math.min(40, R.dl.length) })}</button>` : ''}</div>`;
    if (!g.pd && !g.sd && !g.fd) body += `<div class="pempty"><b>${_t('Lada e goală deocamdată')}</b><p>${mine ? _t('Bifează primele albume și apar aici.') : _t('{n} n-a bifat încă nimic.', { n: esc(P.name) })}</p></div>`;
  } else body += lockCard(_t('Progresul'), P, can.progress);
  app.innerHTML = `<section class="prof" style="--ac:${pc}">
    <div class="phead">${avHtml(P.name, P.avatar, 'xl')}<div class="pht">
      <h1>${esc(P.name)}${P.verified ? VCHK : ''}</h1><p class="pu">@${esc(P.username)}${P.banned ? ` <span class="pban">${_t('suspendat')}</span>` : ''}</p>
      ${tagsHtml(P.tags)}
      ${P.bio ? `<p class="pbio">${esc(P.bio)}</p>` : ''}
      <p class="psince">${_t('Pe Lada din {d}', { d: fmtDate(String(P.since || '').slice(0, 10)) })}${P.friends != null ? ` · ${mine ? '<a href="#/prieteni">' : '<b>'}${_n(P.friends, '{n} prieten', '{n} prieteni', '{n} de prieteni')}${mine ? '</a>' : '</b>'}` : ''}</p>
      <div class="pact">${mine ? `<button class="btn sm pri" data-pa="edit">${_t('Editează profilul')}</button>` : ''}
        ${!mine && USER && PROF && P.rel ? frBtns(P.rel, P.id, P.username) : ''}
        ${!mine && USER && !PROF ? `<button class="btn sm pri" data-act="editprof">${_t('Fă-ți profil ca să-l adaugi')}</button>` : ''}
        ${P.instagram ? `<a class="btn sm ig" href="${igLink(P.instagram)}" target="_blank" rel="noopener nofollow">${IGI}<span>@${esc(P.instagram)}</span></a>` : ''}
        ${!mine && USER && P.checks ? `<button class="btn sm pri" data-pa="match">${_t('Cât vă potriviți?')}</button>` : ''}
        <button class="btn sm" data-pa="share"><svg viewBox="0 0 24 24"><path d="M12 3v13M7 8l5-5 5 5M5 14v6h14v-6"/></svg> ${_t('Distribuie')}</button>
        ${!mine && USER ? `<button class="btn sm ghost" data-pa="report">${_t('⚑ Raportează')}</button>` : ''}
        ${ADMIN && !mine ? `<button class="btn sm ghost danger" data-pa="${P.banned ? 'unban' : 'ban'}">${P.banned ? _t('Ridică ban-ul') : 'Ban'}</button>` : ''}</div>
    </div></div>
    ${mine ? `<div class="pmine">${_t('Tu vezi tot. Ceilalți văd:')} ${PRIV.map(([k, t]) => `<span>${_t(({ progress: 'Progres', tiers: 'Tier', activity: 'Activitate', notes: 'Notele', insta: 'Instagram' })[k] || k)}: <b>${PLV.find(x => x[0] === ((P.privacy || PDEF)[k] || PDEF[k]))[1]}</b></span>`).join('')} <a href="#" data-pa="edit">${_t('schimbă')}</a></div>` : ''}
    ${!USER ? `<div class="pcta"><span>${_t('Și tu poți avea lada ta: bifezi albume, faci tier list, strângi discuri.')}</span><button class="btn pri sm" data-pa="join">${_t('Fă-ți cont gratuit')}</button></div>` : ''}
    ${body}</section>`;
  app.onclick = async e => {
    if (!location.hash.startsWith('#/u/')) return;
    const fb = e.target.closest('[data-fa]');
    if (fb) { e.preventDefault(); fb.disabled = true; await frAct(fb.dataset.fa, fb.dataset.fid, fb.dataset.fu); return renderProfile(P.username); }
    const b = e.target.closest('[data-pa]'); if (!b) return; e.preventDefault();
    const k = b.dataset.pa;
    if (k === 'edit') return openProfileEdit(false);
    if (k === 'pins') return openPins(P);
    if (k === 'bmore') { b.closest('.dpr').classList.add('open'); b.remove(); return; }
    if (k === 'join') return onboarding('up');
    if (k === 'share') return openShare(P);
    if (k === 'match') return extra('potrivire', { ...P, ...norm({ checks: P.checks, tiers: P.tiers || {} }) });
    if (k === 'link') { try { await navigator.clipboard.writeText(profLink(P.username)); toast(_t('Link copiat')); } catch (err) { prompt(_t('Copiază link-ul:'), profLink(P.username)); } return; }
    if (k === 'report') {
      const why = prompt(_t('De ce raportezi profilul @{u}? (poză nepotrivită, nume jignitor…)', { u: P.username })); if (why == null) return;
      const { error } = await SB.from('feedback').insert({ user_id: USER.id, who: me().name, type: 'profil', item: '@' + P.username, message: ('Raport profil @' + P.username + ': ' + (why || '-')).slice(0, 4000), page: location.hash });
      return toast(error ? _t('N-am putut trimite raportul') : _t('Mulțumim, ne uităm'));
    }
    if (k === 'ban' || k === 'unban') {
      if (!confirm(k === 'ban' ? _t('Dai ban lui @{u}? Profilul dispare pentru ceilalți și poza se șterge.', { u: P.username }) : _t('Ridici ban-ul lui @{u}?', { u: P.username }))) return;
      const { error } = await SB.rpc('admin_ban', { uname: P.username, ban: k === 'ban' });
      let ramas = false;
      if (!error && k === 'ban' && P.avatar) { const r = await SB.storage.from('avatars').remove([`${P.id}/avatar`]); ramas = !!r.error || !(r.data || []).length; }
      toast(error ? _t('Eroare: {e}', { e: error.message }) : k === 'ban' ? ramas ? 'Ban dat, dar poza n-a putut fi ștearsă. Șterge-o din Supabase, Storage, avatars.' : _t('Ban dat') : _t('Ban ridicat')); renderProfile(P.username);
    }
  };
}
renderProfile.t = 0;
function openPins(P) { // alege până la 3 discuri pentru vitrină (se salvează în progres, la meta.pins)
  dDefs(); const X = dCalc(), got = dToate(X), v0 = dVitrina(X, (S.meta || {}).pins); let sel = v0.auto ? [] : v0.list.map(o => o.id);
  const o = openLayer(`<div class="dlg pins" style="width:min(820px,100%)"><button class="ib x" data-close>${ic.x}</button>
    <h2>${_t('Vitrina ta')}</h2><p class="d">${_t('Alege până la 3 discuri de pus în ramă pe profilul tău. Dacă nu alegi, le pun eu pe cele mai bune.')}</p>
    <div class="dsh">${got.map(d => `<button class="dit ${sel.includes(d.id) ? 'sel' : ''}" data-pin="${esc(d.id)}">${dSvg(d)}<b>${esc(d.name)}</b><small>${dName(d)}</small></button>`).join('')}</div>
    <div class="pfb"><button class="btn ghost" data-pin-auto>${_t('Automat')}</button><button class="btn pri" data-pin-ok>${_t('Salvează')}</button></div></div>`, okCol(P.color) || HOMEC);
  o.onclick = e => {
    const b = e.target.closest('[data-pin]'), auto = e.target.closest('[data-pin-auto]');
    if (b) { const id = b.dataset.pin; if (sel.includes(id)) sel = sel.filter(x => x !== id); else { if (sel.length >= 3) return toast(_t('Maxim 3 discuri în vitrină')); sel.push(id); } $$('[data-pin]', o).forEach(x => x.classList.toggle('sel', sel.includes(x.dataset.pin))); return; }
    if (auto || e.target.closest('[data-pin-ok]')) { S.meta = S.meta || {}; S.meta.pins = auto ? [] : sel.slice(0, 3); S.meta.pinsTs = Date.now(); save(); closeLayer(); toast(_t('Vitrina e salvată')); renderProfile(P.username); }
  };
}
function lockCard(what, P, open, pl) {
  if (open) return '';
  return `<div class="plock"><svg viewBox="0 0 24 24"><rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg><div><b>${pl ? _t('{w} lui {n} nu sunt publice', { w: what, n: esc(P.name) }) : _t('{w} lui {n} nu e public', { w: what, n: esc(P.name) })}</b><span>${USER ? (P.rel === 'friends' ? _t('{n} a ales să nu le arate nimănui.', { n: esc(P.name) }) : pl ? _t('Se văd doar de prieteni. Trimite-i o cerere de prietenie.') : _t('Se vede doar de prieteni. Trimite-i o cerere de prietenie.')) : _t('Intră în cont ca să vezi mai mult.')}</span></div></div>`;
}

/* ---------- prieteni (faza 2) ---------- */
let FR = [], frT = 0;
async function loadFriends() {
  if (!SB || !USER || !PROF) { FR = []; return frBadge(); }
  try { const { data, error } = await SB.rpc('friends_list'); if (!error) FR = data || []; } catch (e) {}
  frT = Date.now(); frBadge(); frAccepted(); favDecor();
}
function frAccepted() {
  if (!USER) return;
  const key = 'lada-frseen:' + USER.id; let seen = 0;
  try { seen = +localStorage.getItem(key) || 0; } catch (e) {}
  const acc = FR.filter(f => f.rel === 'friends' && f.sent);
  const top = Math.max(0, ...FR.map(f => Date.parse(f.at) || 0));
  if (!seen) { try { localStorage.setItem(key, String(top || Date.now())); } catch (e) {} return; }
  const nou = acc.filter(f => (Date.parse(f.at) || 0) > seen);
  if (nou.length) toast(nou.length === 1 ? _t('🤝 @{u} ți-a acceptat cererea de prietenie', { u: nou[0].username }) : _t('🤝 {n} oameni ți-au acceptat cererea: {l}', { n: nou.length, l: nou.slice(0, 3).map(f => '@' + f.username).join(', ') }));
  if (top > seen) try { localStorage.setItem(key, String(top)); } catch (e) {}
}
const frIn = () => FR.filter(f => f.rel === 'in').length;
function frBadge() { const n = frIn(); document.body.classList.toggle('frq', n > 0); $$('.frn').forEach(x => x.textContent = n ? n : ''); }
async function frAct(k, id, uname) {
  if (!USER) return needAcc('fr');
  if (!PROF) { toast(_t('Fă-ți întâi profilul')); return openProfileEdit(true); }
  if (k === 'remove' && !confirm(_t('Îl ștergi pe @{u} din prieteni? Nu mai vedeți ce e pus pe „Prieteni” unul la altul.', { u: uname }))) return false;
  let r;
  if (k === 'add') r = await SB.from('friendships').insert({ requester: USER.id, addressee: id });
  else if (k === 'accept') r = await SB.from('friendships').update({ status: 'accepted', accepted_at: new Date().toISOString() }).eq('requester', id).eq('addressee', USER.id);
  else r = await SB.from('friendships').delete().or(`and(requester.eq.${USER.id},addressee.eq.${id}),and(requester.eq.${id},addressee.eq.${USER.id})`);
  const error = r && r.error;
  if (error) toast(/duplicate|unique/i.test(error.message) ? _t('Există deja o cerere între voi') : _t('N-a mers: {e}', { e: error.message }));
  else toast({ add: _t('Cerere trimisă'), accept: _t('Acum ești prieten cu @{u}!', { u: uname }), decline: _t('Cerere refuzată'), cancel: _t('Cerere anulată'), remove: _t('Șters din prieteni') }[k]);
  await loadFriends();
  return !error;
}
function frBtns(rel, id, u, sm = 'sm') {
  const d = `data-fid="${esc(id)}" data-fu="${esc(u)}"`;
  if (rel === 'friends') return `<button class="btn ${sm} frok" data-fa="remove" ${d} title="${_t('Apasă ca să-l ștergi din prieteni')}"><span>${_t('✓ Prieteni')}</span></button>`;
  if (rel === 'out') return `<button class="btn ${sm}" data-fa="cancel" ${d}>${_t('Cerere trimisă · anulează')}</button>`;
  if (rel === 'in') return `<button class="btn ${sm} pri" data-fa="accept" ${d}>${_t('Acceptă')}</button><button class="btn ${sm} ghost" data-fa="decline" ${d}>${_t('Refuză')}</button>`;
  return `<button class="btn ${sm} pri" data-fa="add" ${d}>${_t('+ Adaugă prieten')}</button>`;
}
function frRow(f, btns = true) {
  const tg = ((f.tags || []).includes('founder') ? '<em class="ftag">Founder</em>' : '') + (f.tags || []).map(curA).filter(Boolean).slice(0, 1).map(a => `<em class="ftag f-cur" style="--c:${a.color}">${esc(_t('Curator {a}', { a: a.name }))}</em>`).join('');
  return `<div class="frw"><a href="#/u/${esc(f.username)}" class="frp">${avHtml(f.name, f.avatar)}<span><b><span class="nm">${esc(f.name)}</span>${f.verified ? VCHK : ''}</b><small>@${esc(f.username)}</small>${tg ? `<span class="frt">${tg}</span>` : ''}</span></a>${btns ? `<div class="frb">${frBtns(f.rel, f.id, f.username)}</div>` : ''}</div>`;
}
async function renderFriends() {
  feedN = 5;
  if (!USER) { app.innerHTML = `<section class="frs"><h1 class="pgt">${_t('Prieteni')}</h1><div class="pempty"><b>${_t('Prietenii tăi, într-un singur loc')}</b><p>${_t('Vezi ce ascultă prietenii, ce au bifat săptămâna asta și cum stați în clasament. Nimic nu e public dacă nu vrei tu. Ai nevoie de un cont ca să începi.')}</p><div class="cta"><button class="btn pri" data-act="join">${_t('Fă-mi cont')}</button><button class="btn" data-act="login">${_t('Am deja cont')}</button></div></div></section>`; return; }
  const head = `<section class="frs"><h1 class="pgt">${_t('Prieteni')}</h1>`;
  if (!PROF) { app.innerHTML = head + `<div class="pempty"><b>${_t('Întâi profilul')}</b><p>${_t('Ca să-ți găsească prietenii, ai nevoie de un username.')}</p><button class="btn pri" data-act="editprof">${_t('Fă-ți profilul')}</button></div></section>`; return; }
  const draw = () => {
    const inn = FR.filter(f => f.rel === 'in'), fr = FR.filter(f => f.rel === 'friends'), out = FR.filter(f => f.rel === 'out');
    const q = $('#frq') ? $('#frq').value : '';
    app.innerHTML = head + `<p class="pgd">${_t('Prietenii îți văd ce ai pus pe „Prieteni” în setări, iar tu pe al lor. Cererile se acceptă de ambele părți.')}</p>
      ${inn.length ? `<h2 class="sec">${_t('Cereri primite')} <small>${inn.length}</small></h2><div class="frl">${inn.map(f => frRow(f)).join('')}</div>` : ''}
      <div class="fgrid"><div><h2 class="sec">${_t('Activitate')}</h2><div class="feed" id="fdx">${FEED ? feedHtml() : `<p class="d">${_t('Se încarcă…')}</p>`}</div></div>
      <div><h2 class="sec">${_t('Clasament')}</h2><div id="lbx">${FEED ? lbHtml() : `<p class="d">${_t('Se încarcă…')}</p>`}</div></div></div>
      <h2 class="sec">${_t('Găsește prieteni')}</h2>
      <div class="frsr"><input id="frq" placeholder="${_t('Caută după username sau nume…')}" autocomplete="off" value="${esc(q)}"><div id="frres"></div></div>
      <div class="frshare"><span>${_t('Link-ul tău:')} <b>${esc(profShow(PROF.username))}</b></span><button class="btn sm" data-fa="copy">${_t('Copiază')}</button></div>
      <h2 class="sec">${_t('Prietenii tăi')} <small>${fr.length}</small></h2>
      ${fr.length ? `<div class="frl grid2">${fr.map(f => frRow(f)).join('')}</div>` : `<p class="d">${_t('Încă n-ai prieteni pe Lada. Caută-i mai sus sau trimite-le link-ul tău.')}</p>`}
      ${out.length ? `<h2 class="sec">${_t('Cereri trimise')} <small>${out.length}</small></h2><div class="frl">${out.map(f => frRow(f)).join('')}</div>` : ''}
      <div id="frnew"></div></section>`;
    newProfiles();
    const inp = $('#frq'); let t;
    const search = async () => {
      const v = inp.value.trim(), box = $('#frres');
      if (v.length < 2) { box.innerHTML = ''; return; }
      box.innerHTML = `<p class="d">${_t('Caut…')}</p>`;
      const { data, error } = await SB.rpc('search_profiles', { q: v });
      if (inp.value.trim() !== v) return;
      box.innerHTML = error ? `<p class="d">${_t('Căutarea n-a mers.')}</p>` : (data || []).length ? `<div class="frl">${data.map(f => frRow(f)).join('')}</div>` : `<p class="d">${_t('Nimeni cu „{q}”. Verifică username-ul.', { q: esc(v) })}</p>`;
    };
    inp.oninput = () => { clearTimeout(t); t = setTimeout(search, 300); };
    if (q) search();
    return inp;
  };
  draw();
  app.onclick = async e => {
    if (!location.hash.startsWith('#/prieteni')) return;
    if (e.target.closest('[data-fmore]')) { feedN = Math.min(20, feedN + 5); $('#fdx').innerHTML = feedHtml(); return; }
    const b = e.target.closest('[data-fa]'); if (!b) return; e.preventDefault();
    if (b.dataset.fa === 'copy') { try { await navigator.clipboard.writeText(profLink(PROF.username)); toast(_t('Link copiat')); } catch (err) { prompt(_t('Copiază link-ul:'), profLink(PROF.username)); } return; }
    b.disabled = true;
    await frAct(b.dataset.fa, b.dataset.fid, b.dataset.fu);
    if (location.hash === '#/prieteni') { const y = scrollY; draw(); scrollTo(0, y); }
  };
  bindLb(app);
  await Promise.all([loadFriends(), loadFeed(true)]); if (location.hash === '#/prieteni') { const y = scrollY; draw(); scrollTo(0, y); }
}
let feedN = 5;
function feedHtml() {
  const ev = feedEvents(feedN + 1);
  if (ev.length) return ev.slice(0, feedN).map(evHtml).join('') + (ev.length > feedN && feedN < 20 ? `<button class="btn sm fmore" data-fmore>${_t('Mai multe')}</button>` : '');
  return FR.some(f => f.rel === 'friends') ? `<p class="d">${_t('Prietenii tăi n-au bifat nimic de curând (sau își țin activitatea privată).')}</p>` : `<p class="d">${_t('Aici apare ce ascultă prietenii tăi. Adaugă câțiva mai jos.')}</p>`;
}

/* ---------- feed și clasament (faza 3–4) ---------- */
let FEED = null, feedT = 0, lbPer = 'month', lbMet = 'p';
// datele vin din conturile altora: numerele rămân numere, orice altceva (text, HTML) se aruncă
function cleanFeed(p) {
  const nr = x => typeof x === 'number' && isFinite(x) ? x : null, max = Date.now() + 864e5, checks = {};
  for (const id in p.checks || {}) {
    const x = p.checks[id]; if (!x || typeof x !== 'object') continue;
    const ts = nr(x.ts);
    checks[id] = { ts: ts > 0 && ts < max ? ts : 0, d: /^\d{4}-\d\d-\d\d$/.test(x.d) ? x.d : null, k: nr(x.k), t: nr(x.t) };
  }
  return { ...p, checks };
}
async function loadFeed(force) {
  if (!SB || !USER || !PROF) { FEED = null; return null; }
  if (!force && FEED && Date.now() - feedT < 120000) return FEED;
  try { const { data, error } = await SB.rpc('friends_feed'); if (error) throw error; FEED = (data || []).map(cleanFeed); feedT = Date.now(); } catch (e) { console.warn('feed', e); FEED = FEED || []; }
  return FEED;
}
function myFeedRow() { // eu, din datele locale (mereu la zi)
  const ch = {}; for (const k in S.checks) { const c = S.checks[k]; if (c.done) ch[k] = { ts: c.ts, d: c.date, k: c.kept, t: c.total }; }
  return { id: USER.id, username: PROF.username, name: PROF.display_name, avatar: PROF.avatar_url, me: true, prog: true, act: true, sc: true, checks: ch, tiers: S.tiers };
}
function feedPeople() { if (!FEED) return []; return [myFeedRow(), ...FEED.filter(p => !p.me)]; }
const fmtAgo = ts => { const s = (Date.now() - ts) / 1000; if (s < 60) return _t('acum'); if (s < 3600) return _t('acum {n} min', { n: Math.floor(s / 60) }); if (s < 86400) return _t('acum {n} h', { n: Math.floor(s / 3600) }); const d = Math.floor(s / 86400); return d === 1 ? _t('ieri') : d < 7 ? _t('acum {n} zile', { n: d }) : fmtDate(new Date(ts).toISOString().slice(0, 10)); };
function feedEvents(limit = 40, withMe = false) {
  const ev = [];
  feedPeople().forEach(p => {
    if (!p.act || (p.me && !withMe)) return;
    const seen = new Set();
    for (const id in p.checks) {
      const it = ITEM[id], c = p.checks[id]; if (!it || it.kind !== 'p' || !c.ts) continue;
      const k = CK(id); if (seen.has(k)) continue; seen.add(k);
      ev.push({ p, it: ITEM[k] || it, c, tier: p.tiers ? p.tiers[k] : null, ts: c.ts });
    }
  });
  return ev.sort((x, y) => y.ts - x.ts).slice(0, limit);
}
function evHtml(e) {
  const sc = e.c.k != null && (e.c.t || e.it.n) ? `${_t('{a}/{b} piese', { a: esc(e.c.k), b: esc(e.c.t || e.it.n) })} · ${Math.round(e.c.k / (e.c.t || e.it.n) * 100)}%` : '';
  const tc = e.tier ? (TIERS.find(t => t[0] === e.tier) || [])[1] : null;
  return `<div class="fev" style="--c:${A[e.it.a].color}">
    <a class="fev-av" href="#/u/${esc(e.p.username)}">${avHtml(e.p.name, e.p.avatar)}</a>
    <div class="fev-t"><p>${_t(e.p.me ? '{p} ai ascultat {a}' : '{p} a ascultat {a}', { p: `<a href="#/u/${esc(e.p.username)}"><b>${esc(e.p.me ? _t('Tu') : e.p.name)}</b></a>`, a: `<a href="#/al/${esc(e.it.id)}"><b>${esc(e.it.t)}</b></a>` })} <span class="fa">· ${esc(A[e.it.a].name)}</span></p>
      <small>${fmtAgo(e.ts)}${sc ? ' · ' + sc : ''}</small></div>
    ${tc ? `<span class="ftier" style="--tc:${tc}">${e.tier}</span>` : ''}
    <a class="fev-cv" href="#/al/${esc(e.it.id)}">${cover(e.it, 160)}</a></div>`;
}
function lbRows() {
  const now = new Date(), mk = ymd(now).slice(0, 7), m0 = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
  return feedPeople().filter(p => p.prog).map(p => {
    const seen = new Set(); let n = 0, min = 0;
    for (const id in p.checks) {
      const it = ITEM[id], c = p.checks[id]; if (!it || it.kind !== 'p') continue;
      const k = CK(id); if (seen.has(k)) continue; seen.add(k);
      if (lbPer === 'month' && !((c.d && String(c.d).slice(0, 7) === mk) || (!c.d && (c.ts || 0) >= m0))) continue;
      n++; min += it.min || 0;
    }
    return { p, v: lbMet === 'p' ? n : Math.round(min / 6) / 10, n, min };
  }).sort((x, y) => y.v - x.v || y.n - x.n);
}
function lbHtml() {
  const R = lbRows(), mx = Math.max(1, ...R.map(r => r.v));
  return `<div class="lbh"><div class="seg" data-lbp>${[['month', _t('Luna asta')], ['all', _t('Total')]].map(([v, l]) => `<button data-v="${v}" class="${lbPer === v ? 'on' : ''}">${l}</button>`).join('')}</div>
    <div class="seg" data-lbm>${[['p', _t('Proiecte')], ['h', _t('Ore')]].map(([v, l]) => `<button data-v="${v}" class="${lbMet === v ? 'on' : ''}">${l}</button>`).join('')}</div></div>
    ${R.length > 1 ? `<div class="lb">${R.map((r, i) => `<a class="lbr ${r.p.me ? 'mine' : ''}" href="#/u/${esc(r.p.username)}"><span class="lbn">${['🥇', '🥈', '🥉'][i] || i + 1}</span>${avHtml(r.p.name, r.p.avatar)}<b>${esc(r.p.me ? _t('Tu') : r.p.name)}</b><span class="bar"><i style="width:${r.v / mx * 100}%"></i></span><em>${lbMet === 'p' ? r.v : r.v + ' h'}</em></a>`).join('')}</div>`
    : `<p class="d">${_t('Clasamentul apare când ai prieteni care își arată progresul.')}</p>`}`;
}
function bindLb(root) {
  if (root.dataset.lb) return; root.dataset.lb = 1;
  root.addEventListener('click', e => {
    const b = e.target.closest('[data-lbp] button,[data-lbm] button'); if (!b) return;
    if (b.closest('[data-lbp]')) lbPer = b.dataset.v; else lbMet = b.dataset.v;
    const box = $('#lbx', root); if (box) box.innerHTML = lbHtml();
  });
}
async function homeFriends() { // secțiunea „Ce ascultă prietenii” de pe Acasă
  const box = $('#homefr'); if (!box || !USER || !PROF) return;
  await loadFeed(); if (!$('#homefr')) return;
  const ev = feedEvents(8);
  if (!ev.length) { box.innerHTML = ''; return; }
  box.innerHTML = `<h2 class="sec">${_t('Ce ascultă prietenii')} <a class="more" href="#/prieteni">${_t('tot feed-ul →')}</a></h2><div class="feed hf">${ev.map(evHtml).join('')}</div>`;
  // fără rând început și lăsat gol: păstrăm doar rânduri pline (2 cel mult), oricâte coloane are ecranul
  const g = $('.feed.hf', box), cols = getComputedStyle(g).gridTemplateColumns.split(' ').length, n = g.children.length;
  const keep = cols <= 1 ? Math.min(n, 4) : n <= cols ? n : Math.min(cols * 2, n - n % cols);
  [...g.children].slice(keep).forEach(x => x.remove());
}
async function albumFriends(id) {
  const box = $('#alfr'); if (!box || !USER || !PROF) return;
  await loadFeed(); if (!$('#alfr') || dlgId !== id) return;
  const k = CK(id), who = feedPeople().filter(p => !p.me && p.checks && Object.keys(p.checks).some(x => CK(x) === k));
  if (!who.length) { box.innerHTML = ''; return; }
  box.innerHTML = `<div class="alfr-in"><span class="avs">${who.slice(0, 5).map(p => `<a href="#/u/${esc(p.username)}" title="${esc(p.name)}">${avHtml(p.name, p.avatar)}</a>`).join('')}</span><span>${who.length === 1 ? _t('{n} l-a ascultat', { n: `<b>${esc(who[0].name)}</b>` }) : _n(who.length - 1, '{who} și încă {n} prieten l-au ascultat', '{who} și încă {n} prieteni l-au ascultat', '{who} și încă {n} de prieteni l-au ascultat').replace('{who}', `<b>${esc(who[0].name)}</b>`)}</span></div>`;
}

/* ---------- „Ce ascultă lumea” + oameni noi ---------- */
let TOPW = null, topT = 0;
async function homeTop() {
  const box = $('#hometop'); if (!box || !SB) return;
  if (!TOPW || Date.now() - topT > 600000) { try { const { data, error } = await SB.rpc('top_week'); if (!error) { TOPW = data || []; topT = Date.now(); } } catch (e) {} }
  if (!$('#hometop') || !TOPW) return;
  const m = new Map(); TOPW.forEach(x => { const k = CK(x.id); if (ITEM[k]) m.set(k, Math.max(m.get(k) || 0, x.n)); });
  const L2 = [...m].sort((a, b) => b[1] - a[1]).slice(0, 8);
  if (!L2.length) { box.innerHTML = ''; return; }
  box.innerHTML = `<h2 class="sec">${_t('Ce ascultă lumea')} <small>${_t('cele mai bifate albume de pe Lada în ultimele 7 zile')}</small></h2>
    <div class="strip wtop">${L2.map(([id, n], i) => { const it = ITEM[id]; return `<a class="wt" href="#/al/${esc(id)}" style="--c:${A[it.a].color}"><span class="cv">${cover(it, 300)}<i>${i + 1}</i></span><b>${esc(it.t)}</b><span>${esc(A[it.a].name)}</span><em>${_n(n, 'bifat de {n} om', 'bifat de {n} oameni', 'bifat de {n} de oameni')}</em></a>`; }).join('')}</div>`;
}
async function newProfiles() {
  const box = $('#frnew'); if (!box || !SB || !USER) return;
  const { data, error } = await SB.from('profiles').select('id,username,display_name,avatar_url,tags,created_at').order('created_at', { ascending: false }).limit(16);
  if (error || !$('#frnew')) return;
  const known = new Map(FR.map(f => [f.id, f.rel]));
  const L2 = (data || []).filter(p => p.id !== USER.id && known.get(p.id) !== 'friends').slice(0, 8);
  box.innerHTML = L2.length ? `<h2 class="sec">${_t('Oameni noi pe Lada')} <small>${_t('cei care și-au făcut profil de curând')}</small></h2><div class="frl grid2">${L2.map(p => frRow({ id: p.id, username: p.username, name: p.display_name, avatar: p.avatar_url, tags: p.tags, rel: known.get(p.id) || 'none' })).join('')}</div>` : '';
}
/* ---------- temă ---------- */
function setTheme(t) {
  document.documentElement.dataset.theme = t;
  try { localStorage.setItem('lada-theme', t); } catch (e) {}
  $('#bTheme').innerHTML = t === 'light' ? '<svg viewBox="0 0 24 24"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>' : '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
}
function toggleTheme() {
  const nt = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
  const sw = () => setTheme(nt);
  if (document.startViewTransition) { const vt = document.startViewTransition(sw); vt.ready.catch(() => {}); vt.finished.catch(() => {}); } else sw();
}
setTheme((() => { try { return localStorage.getItem('lada-theme'); } catch (e) { return null; } })() || (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'));

/* ---------- mici animații ---------- */
function countUp() {
  $$('.kpi b, .ring .rc b').forEach(el => {
    const tn = el.firstChild; if (!tn || tn.nodeType !== 3) return;
    // în engleză 4,200 are virgulă de mii (nu zecimală): îl număr ca întreg și îl scriu tot cu virgulă
    const grp = LANG === 'en' && /^\d{1,3}(,\d{3})+/.test(tn.textContent);
    const mt = grp ? tn.textContent.match(/^(\d{1,3}(?:,\d{3})+)(.*)$/s) : tn.textContent.match(/^(\d+(?:[.,]\d+)?)(.*)$/s); if (!mt) return;
    const target = grp ? +mt[1].replace(/,/g, '') : parseFloat(mt[1].replace(',', '.')), dec = grp ? 0 : (mt[1].split(/[.,]/)[1] || '').length, rest = mt[2];
    if (!target) return;
    const t0 = performance.now(), dur = 900;
    const step = t => { const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3); tn.textContent = (grp ? Math.round(target * e).toLocaleString('en-US') : (target * e).toFixed(dec)) + rest; if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  });
}
let tiltEl = null;
document.addEventListener('pointermove', e => {
  if (e.pointerType !== 'mouse') return;
  const sl = e.target.closest && e.target.closest('.card .sl');
  if (tiltEl && tiltEl !== sl) { tiltEl.style.transform = ''; tiltEl = null; }
  if (!sl) return;
  const r = sl.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
  sl.style.transform = `perspective(700px) rotateY(${x * 14}deg) rotateX(${-y * 14}deg)`; tiltEl = sl;
});

/* ---------- verificare: runner ---------- */
const sleep = ms => new Promise(r => setTimeout(r, ms));
const saveEN = () => { try { localStorage.setItem(EKEY, JSON.stringify(EN)); } catch (e) {} };
function jsonp(url) {
  return new Promise((res, rej) => {
    const cb = '__lada' + Math.random().toString(36).slice(2), sc = document.createElement('script');
    const done = () => { clearTimeout(t); delete window[cb]; sc.remove(); };
    const t = setTimeout(() => { done(); rej(new Error('timeout')); }, 15000);
    window[cb] = d => { done(); res(d); };
    sc.onerror = () => { done(); rej(new Error('net')); };
    sc.src = url + (url.includes('?') ? '&' : '?') + 'callback=' + cb;
    document.head.appendChild(sc);
  });
}
const nk = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s*[\(\[](feat|with|ft)\.?[^\)\]]*[\)\]]/g, '').replace(/\s+-\s+(single|ep)$/, '').replace(/[^a-z0-9*]+/g, '');
function same(apple, mine) {
  const a = nk(apple), m = nk(mine); if (!a || !m) return false;
  if (a === m) return true;
  if (a.includes('*')) { try { if (new RegExp('^' + a.replace(/\*+/g, '[a-z]*') + '$').test(m)) return true; } catch (e) {} }
  return (a.startsWith(m) && m.length >= 4) || (m.startsWith(a) && a.length >= 4);
}
const aparts = s => String(s || '').split(/,|&| x | feat\.? | featuring | with /i).map(nk).filter(Boolean);
const artistOk = (an, whos) => { const A1 = aparts(an); return whos.filter(Boolean).some(w => aparts(w).some(p => A1.some(q => q === p || (p.length >= 5 && (q.startsWith(p) && q.length - p.length <= 3))))); };
const big = u => u ? u.replace(/\d+x\d+bb/, '600x600bb') : u;
const cleanU = u => u ? u.split('?')[0] : u;
async function findApple(it) {
  // întoarce {ok:true,d} / {ok:false} / null (= răspuns gol, probabil limitare Apple; reîncerc mai târziu)
  const a = A[it.a];
  if (it.kind === 'p') {
    const terms = [a.name + ' ' + it.t, it.t];
    let sawResults = false;
    for (const term of terms) {
      const d = await jsonp(`https://itunes.apple.com/search?term=${encodeURIComponent(term)}&entity=album&country=RO&explicit=Yes&limit=25`);
      const R = d.results || []; if (R.length) sawResults = true;
      const c = R.find(x => same(x.collectionName, it.t) && (artistOk(x.artistName, [a.name, it.w]) || nk(x.artistName).includes(nk(it.t))));
      if (c) {
        await sleep(4000);
        let tr = [];
        try { const t = await jsonp(`https://itunes.apple.com/lookup?id=${c.collectionId}&entity=song&country=RO&explicit=Yes&limit=200`); tr = (t.results || []).filter(x => x.wrapperType === 'track').sort((x, y) => (x.discNumber - y.discNumber) || (x.trackNumber - y.trackNumber)).map(x => [x.trackName, Math.round((x.trackTimeMillis || 0) / 1000), x.previewUrl || null]); } catch (e) {}
        const secs = tr.reduce((s2, x) => s2 + x[1], 0);
        return { ok: true, ts: Date.now(), d: { art: big(c.artworkUrl100), am: cleanU(c.collectionViewUrl), n: c.trackCount || tr.length, tr, min: secs ? Math.round(secs / 60) : it.min, d: it.d || (c.releaseDate || '').slice(0, 10) } };
      }
      await sleep(4000);
    }
    return sawResults ? { ok: false, ts: Date.now() } : null;
  }
  const lead = it.kind === 'f' ? it.lead : a.name;
  const first = String(lead).split(/,| & | feat/i)[0].trim();
  const terms = [first + ' ' + it.t, it.t + ' ' + a.name];
  let sawResults = false;
  for (const term of terms) {
    const d = await jsonp(`https://itunes.apple.com/search?term=${encodeURIComponent(term)}&entity=song&country=RO&explicit=Yes&limit=25`);
    const R = d.results || []; if (R.length) sawResults = true;
    const x = R.find(x => same(x.trackName, it.t) && artistOk(x.artistName, [lead, a.name]));
    if (x) {
      const single = / - Single$/.test(x.collectionName || '');
      return { ok: true, ts: Date.now(), d: { art: big(x.artworkUrl100), am: cleanU(x.trackViewUrl || x.collectionViewUrl), pv: x.previewUrl || null, sec: Math.round((x.trackTimeMillis || 0) / 1000) || null, alb: it.alb || (single ? undefined : x.collectionName) } };
    }
    await sleep(4000);
  }
  return sawResults ? { ok: false, ts: Date.now() } : null;
}
let enrRun = false;
async function enrich(force) {
  if (enrRun || !navigator.onLine) return;
  const need = Object.values(ITEM).concat(force ? REMOVED : []).filter(it => (it.kind === 'p' ? !it.am : !it.art) && !(it.id in EN));
  if (!need.length) return;
  enrRun = true;
  const pill = document.createElement('div'); pill.className = 'epill'; document.body.appendChild(pill);
  let found = 0, gone = 0, i = 0;
  const upd = () => pill.innerHTML = `<span class="ed"></span><span>Verific pe Apple Music RO · <b>${i}/${need.length}</b><small>${found} coperți noi găsite</small></span>`;
  upd();
  let empty = 0;
  for (const it of need) {
    while (document.hidden) await sleep(1500);
    let r = null;
    try { r = await findApple(it); } catch (e) { if (e.message === 'net') break; }
    if (r) { EN[it.id] = r; saveEN(); r.ok ? found++ : gone++; empty = 0; }
    else { empty++; if (empty >= 3) { pill.querySelector('small').textContent = 'Apple a cerut o pauză, reiau într-un minut…'; await sleep(60000); empty = 0; } }
    i++; upd();
    await sleep(4500);
  }
  pill.classList.add('out'); setTimeout(() => pill.remove(), 600);
  enrRun = false;
  applyEnrich(); refresh();
  if (found) toast(`Verificare gata: ${found} coperți noi găsite`);
}
function openRemoved() {
  openLayer(`<div class="dlg" style="width:min(720px,100%)"><button class="ib x" data-close>${ic.x}</button><div class="help"><h2>Scoase din ladă</h2>
    <p style="color:var(--mut);margin:-6px 0 14px">Nu le-am găsit pe Apple Music RO, așa că nu mai apar în site. Ce ai bifat deja rămâne. Dacă crezi că una există, apasă „Verifică din nou”.</p>
    ${REMOVED.length ? `<div class="rows">${REMOVED.map(it => `<div class="row" style="--c:${A[it.a].color};grid-template-columns:1fr auto"><div class="rt"><b>${esc(it.t)}</b><span>${esc(A[it.a].name)} · ${it.kind === 'p' ? TYPE1[it.ty] : it.kind === 's' ? 'Single' : 'Feat. la ' + esc(it.lead)} · ${it.y}</span></div><span class="ext"><a href="${esc(spLink(it))}" target="_blank" rel="noopener">SP</a></span></div>`).join('')}</div>
    <div style="display:flex;justify-content:flex-end;margin-top:16px"><button class="btn" data-act="recheck">Verifică din nou</button></div>` : '<p>Nimic scos încă. Verificarea pornește singură când deschizi site-ul cu internet.</p>'}
  </div></div>`, HOMEC);
}

/* ---------- discuri (fostele insigne) ----------
   Fiecare disc trece din vinil în argint, aur, platină și diamant. Desenul e în discuri.js; aici sunt regulile și pagina.
   Nivelurile câștigate se țin în S.unl ca „d-<disc>-<nivel>”: „YYYY-MM-DD”. Insignele vechi rămân în S.unl și se transformă o dată, în discMigr(). */
const LD = window.LadaDisc, DLV = [_t('Neînceput'), _t('Vinil'), _t('Argint'), _t('Aur'), _t('Platină'), _t('Diamant')];
const DNM = l => l < 2 ? DLV[l] : [_t('Disc de argint'), _t('Disc de aur'), _t('Disc de platină'), _t('Disc de diamant')][l - 2];
const DIN = [_t('vinil'), _t('argint'), _t('aur'), _t('platină'), _t('diamant')];
// [id, nume, ce numără, praguri, desen, grup]. h = pornește cu ce știai deja, a = doar de când ești pe Lada, j = jocuri
const DISCS = [
  ['colectia', _t('Colecția'), _t('proiecte ascultate'), [1, 10, 50, 150, 400], 'colectia', 'h'],
  ['turistul', _t('Turistul'), _t('artiști din care ai ascultat ceva'), [3, 8, 20, 45, 75], 'turistul', 'h'],
  ['epoci', _t('Epoci'), _t('decenii din care ai măcar 3 proiecte'), [1, 2, 3, 4, 5], 'epoci', 'h'],
  ['vanatorul', _t('Vânătorul'), _t('single-uri și featuring-uri bifate'), [10, 50, 150, 400, 1000], 'vanatorul', 'h'],
  ['legaturi', _t('Legături'), _t('featuring-uri între doi artiști din ladă'), [1, 10, 30, 70, 150], 'legaturi', 'h'],
  ['faraskip', _t('Fără skip'), _t('proiecte de minimum 7 piese, păstrate toate'), [1, 5, 15, 30, 60], 'faraskip', 'h'],
  ['arhitectul', _t('Arhitectul'), _t('artiști cu tier list-ul complet (minimum 5 proiecte)'), [1, 3, 7, 15, 30], 'arhitectul', 'h'],
  ['orele', _t('Orele'), _t('ore ascultate de când ai Discul zero'), [5, 25, 75, 200, 500], 'orele', 'a'],
  ['prima', _t('Prima săptămână'), _t('proiecte ascultate în săptămâna lansării'), [1, 3, 8, 15, 30], 'prima', 'a'],
  ['capcoada', _t('Cap-coadă'), _t('discografii ascultate în ordinea apariției'), [1, 3, 5, 10, 20], 'capcoada', 'a'],
  ['ureche', _t('Ureche fină'), _t('răspunsuri corecte la blind test'), [10, 50, 150, 400, 1000], 'ureche', 'j'],
  ['dinprima', _t('Din prima'), _t('piese ghicite în mai puțin de 3 secunde'), [1, 5, 15, 40, 100], 'dinprima', 'j']
];
const DSEC = [
  ['noapte', _t('Bufnița'), _t('Ai bifat 3 lucruri între miezul nopții și 5 dimineața.'), _t('Unele albume sună altfel după miezul nopții.')],
  ['maraton', _t('Maraton'), _t('3 proiecte ascultate în aceeași zi.'), _t('Două într-o zi e poftă. Trei e deja altceva.')],
  ['intoarcere', _t('Întoarcerea'), _t('Te-ai întors la primul proiect pe care l-ai bifat, după cel puțin o lună.'), _t('Mai știi cu ce ai început?')],
  ['prima_editie', _t('Prima ediție'), _t('Ai strâns insigne înainte să devină discuri. Nu se mai dă nimănui.'), _t('Ăsta nu se mai poate lua. Era pentru cei care au fost aici de la început.')]
];
const DGR = [['h', _t('Ce știai deja'), _t('Pornesc cu tot ce bifezi din trecut, deci nu începi de la zero.')], ['a', _t('De acum încolo'), _t('Numără doar ce asculți după Discul zero, bifat cu data la care l-ai ascultat. Nu se iau într-o seară.')], ['j', _t('Jocuri'), _t('Se iau din blind test.')]];
// Bifă „de acum”: are dată, e după Discul zero și a fost pusă cam atunci când ai ascultat
const DVIU = c => !!(c && c.done && c.date && c.date > LD.ZERO_PANA && (!c.ts || Math.abs(new Date(c.date + 'T12:00:00').getTime() - c.ts) < 8 * 864e5));
// Miezul discografiei: albumele de studio; la cine are sub 3, se adaugă mixtape-uri, colaborări, apoi EP-uri
const DCORE = {};
function dCore(a) {
  if (DCORE[a.key]) return DCORE[a.key];
  const vis = a.projects.filter(p => p.av !== 'uk'), c = vis.filter(p => p.ty === 'album');
  for (const t of ['mixtape', 'collab', 'ep']) { if (c.length >= 3) break; c.push(...vis.filter(p => p.ty === t)); }
  if (!c.length) c.push(...vis);
  return DCORE[a.key] = { core: c, main: vis.filter(p => p.ty !== 'other'), all: vis };
}
function dCalc() { // toate cifrele, din progresul curent (S)
  const g = gStats(), v = {}, art = {}, B = S.blind || {}, nm = dCalc.nm || (dCalc.nm = Object.fromEntries(L.artists.map(a => [a.name.toLowerCase(), a.key])));
  const pd = uq(L.artists.flatMap(a => a.projects.filter(p => done(p.id)))), dec = {};
  pd.forEach(p => { const d = Math.floor(p.y / 10); dec[d] = (dec[d] || 0) + 1; });
  v.colectia = pd.length; v.epoci = Object.values(dec).filter(n => n >= 3).length; v.vanatorul = g.sd + g.fd;
  v.turistul = L.artists.filter(a => a.projects.some(p => done(p.id))).length;
  v.legaturi = uq(L.artists.flatMap(a => a.features.filter(f => done(f.id) && String(f.lead || '').toLowerCase().split(/\s*(?:,|&| x )\s*/).some(n => nm[n] && nm[n] !== a.key)))).length;
  v.faraskip = pd.filter(p => { const c = st(p.id), t = c.total || p.n; return t >= 7 && c.kept != null && c.kept >= t; }).length;
  v.arhitectul = L.artists.filter(a => { const d = a.projects.filter(p => done(p.id)); return d.length >= 5 && d.every(p => S.tiers[CK(p.id)]); }).length;
  const viu = pd.filter(p => DVIU(st(p.id)));
  v.orele = Math.floor(viu.reduce((s, p) => s + (p.min || 0), 0) / 60);
  v.prima = viu.filter(p => p.d && (x => x >= -1 && x < 8)((new Date(st(p.id).date) - new Date(p.d)) / 864e5)).length;
  v.capcoada = L.artists.filter(a => { const c = dCore(a).core.slice().sort((x, y) => String(x.d || x.y).localeCompare(String(y.d || y.y))); return c.length >= 3 && c.every((p, i) => DVIU(st(p.id)) && (!i || st(p.id).date >= st(c[i - 1].id).date)); }).length;
  v.ureche = B.correct || 0; v.dinprima = B.fast || 0;
  L.artists.forEach(a => {
    const { core, main, all } = dCore(a), n = L2 => L2.filter(p => done(p.id)).length, c = n(core), m = n(main), t = n(all), full = c === core.length;
    art[a.key] = { c, core: core.length, m, main: main.length, t, all: all.length, now: t < 1 ? 0 : t === all.length ? 5 : full && m * 4 >= main.length * 3 ? 4 : full ? 3 : c * 2 >= core.length ? 2 : 1 };
  });
  const zi = {}; viu.forEach(p => { const c = st(p.id); (zi[c.date] = zi[c.date] || []).push(c.ts || 0); });
  const sec = { maraton: Object.entries(zi).some(([d, t]) => t.length >= 3 && ((S.meta || {}).azi === d || Math.max(...t) - Math.min(...t) > 90 * 6e4)), noapte: Object.entries(S.checks).filter(([id, c]) => DVIU(c) && ITEM[id] && c.ts && new Date(c.ts).getHours() < 5).length >= 3, intoarcere: !!(S.meta || {}).back, prima_editie: false };
  const pr = LD.prese(S.checks, id => { const it = ITEM[id]; return it && { color: A[it.a].color, min: it.min, a: it.a }; });
  return { v, art, sec, pr };
}
const dUnl = (id, l) => (S.unl || {})['d-' + id + '-' + l];
function dLv(id, now) { for (let i = 5; i > now; i--) if (dUnl(id, i)) return i; return now; } // un nivel luat rămâne luat
const luna = k => { const [y, m] = k.split('-'); const n = new Date(+y, +m - 1, 15).toLocaleDateString(LOC, { month: 'long' }); return n[0].toUpperCase() + n.slice(1) + ' ' + y; };
const dIds = X => [...(X.pr.zero.length ? ['m:zero'] : []), ...Object.keys(X.pr).filter(k => k !== 'zero').sort().map(k => 'm:' + k), ...DISCS.map(d => 'd:' + d[0]), ...L.artists.map(a => 'a:' + a.key), ...LD.TRASEE.map(t => 't:' + t[0]), ...DSEC.map(s => 's:' + s[0])];
function dGet(id, X) { // tot ce trebuie ca să desenez un disc: nivel, progres, nume, desen
  const i = id.indexOf(':'), k = id[0], key = id.slice(i + 1);
  if (k === 'd') { const d = DISCS.find(x => x[0] === key); if (!d) return null; const cur = X.v[key] || 0, l = dLv(key, d[3].filter(t => cur >= t).length), p = l ? d[3][l - 1] : 0;
    return { id, k, key, name: d[1], unit: d[2], th: d[3], cur, l, f: l > 4 ? 1 : Math.max(0, Math.min(1, (cur - p) / (d[3][l] - p))), art: LD.ART[d[4]], g: d[5], c: '#ffd84c' }; }
  if (k === 'a') { const a = A[key], q = X.art[key]; if (!a || !q) return null; const l = dLv('a-' + key, q.now);
    const [n, t] = l < 1 ? [0, 1] : l < 2 ? [q.c, Math.ceil(q.core / 2)] : l < 3 ? [q.c, q.core] : l < 4 ? [q.m, Math.ceil(q.main * .75)] : [q.t, q.all];
    return { id, k, key, name: a.name, l, f: l > 4 ? 1 : Math.min(1, n / Math.max(1, t)), art: LD.own(a.name, a.color), q, c: a.color }; }
  if (k === 't') { const t = LD.TRASEE.find(x => x[0] === key); if (!t) return null; const n = t[6].filter(done).length, g = n === t[6].length, l = dLv('t-' + key, g ? 3 : 0);
    return { id, k, key, name: LANG === 'en' ? t[2] : t[1], l, f: l > 2 ? 1 : n / t[6].length, art: LD.own(t[1], t[5]), n, nt: t[6].length, c: t[5] }; }
  if (k === 'm') { const L2 = /^(zero|\d{4}-\d\d)$/.test(key) && X.pr[key]; if (!L2 || !L2.length) return null; const T = LD.topArt(L2), top = A[T[0]], now = key === (today() > LD.ZERO_PANA ? today().slice(0, 7) : 'zero');
    return { id, k, key, name: key === 'zero' ? _t('Discul zero') : luna(key), l: 1, f: 1, press: [L2.map(x => [x[0], x[1]]), LD.bazaPresei(key), 'p' + key + (L2[0] || [])[3]], art: LD.own(top.name, top.color), top: T, n: L2.length, np: L2.filter(x => ITEM[x[3]].kind === 'p').length, now, c: top.color }; }
  const s = DSEC.find(x => x[0] === key); if (!s) return null; const on = X.sec[key] || !!dUnl('s-' + key, 1);
  return { id, k, key, name: s[1], unit: s[2], hint: s[3], l: on ? 1 : 0, f: 1, art: LD.ART[key], c: '#c08cff' };
}
const dName = o => o.k === 'm' ? (o.key === 'zero' ? _t('Tot ce știai înainte') : o.now ? _t('Se presează acum') : _t('Discul lunii')) : o.k === 's' ? _t('Disc secret') : DNM(o.l);
const dSvg = (o, x = {}) => `<span class="dsk">${LD.disc({ l: o.l, art: o.art, f: o.f, press: o.press || null, k: o.press ? .44 : .67, sh: 'use', ...x })}</span>`;
function dDefs() { if ($('#dmats')) return; const d = document.createElement('div'); d.id = 'dmats'; d.innerHTML = `<svg width="0" height="0" aria-hidden="true"><defs>${LD.LUCIU}</defs></svg>`; document.body.appendChild(d); }
const dRing = (a, b) => { const u = 'dr' + (dRing.n = (dRing.n || 0) + 1); return `<path id="${u}a" d="M7.5 50A42.5 42.5 0 0 1 92.5 50" fill="none"/><path id="${u}b" d="M4.5 50A45.5 45.5 0 0 0 95.5 50" fill="none"/><text class="drt"><textPath href="#${u}a" startOffset="50%" text-anchor="middle">${esc(a)}</textPath></text><text class="drt"><textPath href="#${u}b" startOffset="50%" text-anchor="middle">${esc(b)}</textPath></text>`; };

/* insignele vechi devin niveluri, o singură dată; nimeni nu pierde nimic */
const DVECHI = { first: 'colectia-1', p10: 'colectia-2', p50: 'colectia-3', p100: 'colectia-3', p250: 'colectia-4', sf50: 'vanatorul-2', sf200: 'vanatorul-3', sf500: 'vanatorul-4', bl10: 'ureche-1', bl50: 'ureche-2', tour: 'turistul-5', perf1: 'faraskip-1', perf5: 'faraskip-2', night: 's-noapte-1', binge: 's-maraton-1' };
function discMigr() {
  const U = S.unl, old = Object.keys(U).filter(k => !k.startsWith('d-')); if (!old.length || U['d-s-prima_editie-1']) return;
  const put = (id, d) => { const m = id.match(/^(.*)-(\d)$/); for (let i = 1; i <= +m[2]; i++) { const k = `d-${m[1]}-${i}`; if (!U[k] || U[k] > d) U[k] = d; } };
  old.forEach(k => { if (DVECHI[k]) put(DVECHI[k], U[k]); const h = k.match(/^(half|all)-(.+)$/); if (h && A[h[2]]) put(`a-${h[2]}-${h[1] === 'all' ? 5 : 2}`, U[k]); });
  U['d-s-prima_editie-1'] = old.map(k => U[k]).sort()[0];
}
const plicK = () => 'lada-plic:' + (USER ? USER.id : 'x');
const plicuri = () => { try { const l = JSON.parse(localStorage.getItem(plicK()) || '[]'); return Array.isArray(l) ? l.filter(x => typeof x === 'string') : []; } catch (e) { return []; } };
const plicSet = l => { try { l.length ? localStorage.setItem(plicK(), JSON.stringify(l)) : localStorage.removeItem(plicK()); } catch (e) {} };
let bT = null;
function queueBadges() { clearTimeout(bT); bT = setTimeout(checkBadges, 350); }
function checkBadges() {
  if (!me()) return;
  S.unl = S.unl || {}; const primaOara = !Object.keys(S.unl).some(k => k.startsWith('d-')), n0 = Object.keys(S.unl).length;
  discMigr();
  const X = dCalc(), t = today(), noi = [];
  if (X.pr.zero.length >= 3 && !S.unl['d-m-zero-1']) { S.unl['d-m-zero-1'] = t; noi.push('m:zero'); }
  dIds(X).forEach(id => {
    if (id[0] === 'm') return;
    const o = dGet(id, X), key = o.k === 'd' ? o.key : o.k + '-' + o.key; let nou = false;
    for (let i = 1; i <= o.l; i++) if (!dUnl(key, i)) { S.unl[`d-${key}-${i}`] = t; nou = true; }
    if (nou) noi.push(id);
  });
  // lunile încheiate: discul s-a presat
  Object.keys(X.pr).filter(k => k !== 'zero' && k < t.slice(0, 7) && !S.unl['d-m-' + k + '-1']).forEach(k => { S.unl['d-m-' + k + '-1'] = t; noi.push('m:' + k); });
  if (Object.keys(S.unl).length !== n0) save();
  if (!noi.length) return;
  const r = id => { const o = dGet(id, X); return (id === 'm:zero' ? 90 : id[0] === 'm' ? 80 : 0) + o.l * 10 + (o.k === 'd' ? 3 : o.k === 's' ? 5 : 0); };
  if (primaOara) noi.push(...dToate(X).filter(o => !o.now || o.key === 'zero').map(o => o.id)); // prima dată intră în plicuri cele mai bune, nu doar cele nou calculate
  noi.splice(0, noi.length, ...new Set(noi));
  const l = [...new Set([...plicuri(), ...noi])].filter(id => dGet(id, X)).sort((x, y) => r(y) - r(x)); plicSet(primaOara ? l.slice(0, 6) : l.slice(0, 12));
  if (location.hash.startsWith('#/discuri')) { if (!layer.innerHTML) renderDiscs(); return; }
  if (primaOara && S.unl['d-s-prima_editie-1']) discPop(_t('Insignele tale au devenit discuri'), _t('Intră să le vezi pe toate'), dGet('m:zero', X) || dGet(noi[0], X));
  else if (noi.length === 1) { const o = dGet(noi[0], X); discPop(o.name, o.k === 'm' ? _t('Discul s-a presat') : dName(o), o); }
  else discPop(_t('Ai {n} discuri noi', { n: noi.length }), _t('Apasă ca să le deschizi'), dGet(l[0], X));
}
function discPop(t, d, o) {
  if ($('.dask')) return; // întâi întrebarea; discurile așteaptă în plic
  dDefs(); $$('.bpop').forEach(x => x.remove());
  const el = document.createElement('div'); el.className = 'bpop dpop'; el.style.setProperty('--c', o.c);
  el.innerHTML = `${dSvg(o)}<span><small>${_t('Discurile tale')}</small><b>${esc(t)}</b><em>${esc(d)}</em></span>`;
  el.onclick = () => { location.hash = '#/discuri'; el.remove(); };
  document.body.appendChild(el);
  const r = el.getBoundingClientRect(); confetti(r.left + 40, r.top + 30, '#ffd84c');
  setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 500); }, 5200);
}
function openPlicuri() {
  const X = dCalc(), l = plicuri().map(id => dGet(id, X)).filter(o => o && o.l).slice(0, 6); if (!l.length) return;
  plicSet([]); dDefs();
  layer.innerHTML = `<div class="ovl plic"><div class="plb"><h3>${_n(l.length, 'Ai un disc nou', 'Ai {n} discuri noi', 'Ai {n} de discuri noi')}</h3><p>${_t('Apasă pe fiecare plic.')}</p><div class="plg">${l.map((o, i) => `<button class="plk" data-pk="${i}" style="--c:${o.c}" aria-label="${_t('Deschide plicul')}">${dSvg(o, { f: 1 })}<i><span>${_t('Apasă')}</span></i></button>`).join('')}</div><button class="btn pri" data-plx>${_t('Pune-le pe raft')}</button></div></div>`;
  document.body.style.overflow = 'hidden';
  const o = $('.ovl', layer);
  o.onclick = e => {
    if (e.target === o || e.target.closest('[data-plx]')) return closeLayer();
    const b = e.target.closest('.plk'); if (!b || b.classList.contains('o')) return;
    const d = l[+b.dataset.pk]; b.classList.add('o'); $('i', b).innerHTML = `<span>${esc(d.name)}<small>${esc(dName(d))}</small></span>`;
    const r = b.getBoundingClientRect(); confetti(r.left + r.width / 2, r.top, d.c);
  };
}
/* pagina: platanul, lunile, raftul, artiștii, secretele */
let DSEL = null, dRot = 0, dVel = .25, dDrag = null, dRaf = 0, dB = 0;
const dHash = id => '#/discuri/' + id.replace(':', '-');
function renderDiscs(sel) {
  dDefs(); $$('.dpop').forEach(x => x.remove());
  const X = dCalc(), get = id => dGet(id, X);
  if (sel) DSEL = sel.replace('-', ':');
  let cur = DSEL && get(DSEL); if (!cur) cur = get('m:zero') || get('d:colectia'); DSEL = cur.id;
  const noi = Math.min(6, plicuri().filter(id => (get(id) || {}).l).length), arts = L.artists.map(a => get('a:' + a.key)), on = arts.filter(o => o.l).sort((x, y) => y.l - x.l || y.f - x.f), off = arts.filter(o => !o.l);
  const it = (o, sub) => `<button class="dit ${o.id === DSEL ? 'sel' : ''}" data-d="${esc(o.id)}">${dSvg(o)}<b>${esc(o.name)}</b><small>${sub}</small></button>`;
  const subD = o => DLV[o.l] + (o.l < 5 ? ` · ${fmtN(o.cur)}/${fmtN(o.th[o.l])}` : '');
  const luni = Object.keys(X.pr).filter(k => k !== 'zero').sort().reverse().map(k => get('m:' + k)), z = get('m:zero');
  const got = dNr(dToate(X));
  app.innerHTML = `<section class="dpg">
    <div class="dtop"><div><h1 class="pt" style="margin:0">${_t('Discurile tale')}</h1><p>${_t('Fiecare disc trece din vinil în argint, aur, platină și diamant, pe măsură ce asculți.')}</p></div>${got ? `<span class="dcount"><b>${got}</b> ${_t('pe raft')}</span>` : ''}</div>
    ${noi ? `<button class="dnoi" data-dx="plic"><span><b>${_n(noi, 'Ai un disc nou', 'Ai {n} discuri noi', 'Ai {n} de discuri noi')}</b><small>${_t('Stau în plic până le deschizi.')}</small></span><i>${_t('Deschide')}</i></button>` : ''}
    <div class="dstage" id="dst"></div>
    <h2 class="sec">${_t('Discul lunii')}</h2><p class="dd">${_t('Fiecare album pe care îl asculți lasă stropi în culoarea artistului. Pe întâi ale lunii discul se presează și rămâne al tău. Nu există două la fel.')}</p>
    <div class="dsh">${luni.map(o => it(o, o.now ? _t('se presează acum') : _n(o.n, '{n} bifă', '{n} bife', '{n} de bife'))).join('')}${z ? it(z, _n(z.n, '{n} bifă', '{n} bife', '{n} de bife')) : ''}${!luni.length ? `<div class="dit gol"><span class="dsk"><svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="96" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="8 8"/><circle cx="100" cy="100" r="42" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="6 6"/></svg></span><b>${luna(today() > LD.ZERO_PANA ? today().slice(0, 7) : '2027-01')}</b><small>${today() > LD.ZERO_PANA ? _t('bifează ceva ascultat luna asta') : _t('începe pe 1 ianuarie')}</small></div>` : ''}</div>
    <h2 class="sec">${_t('Raftul')}</h2>
    <div class="dgr">${DGR.map(([g, t, p]) => `<div><h3 class="dg">${t}</h3><p class="dd">${p}</p><div class="dsh">${DISCS.filter(d => d[5] === g).map(d => { const o = get('d:' + d[0]); return it(o, subD(o)); }).join('')}</div></div>`).join('')}</div>
    <h2 class="sec">${_t('Trasee')} <small><a href="#/trasee">${_t('vezi listele')}</a></small></h2><p class="dd">${_t('Termini lista de albume, iei discul de aur.')}</p>
    <div class="dsh">${LD.TRASEE.map(t => get('t:' + t[0])).map(o => it(o, `${o.n}/${o.nt}`)).join('')}</div>
    <h2 class="sec">${_t('Peretele artiștilor')} <small>${_t('{a} din {b}', { a: on.length, b: arts.length })}</small></h2><p class="dd">${_t('Argintul se ia cu jumătate din albumele de studio, aurul cu toate, diamantul cu tot ce a scos artistul.')}</p>
    <div class="dsh dar">${on.map(o => it(o, DLV[o.l])).join('')}</div>
    ${off.length ? `<details class="doff"${on.length ? '' : ' open'}><summary>${_n(off.length, 'Încă {n} artist te așteaptă', 'Încă {n} artiști te așteaptă', 'Încă {n} de artiști te așteaptă')}</summary><div class="dsh dar">${off.map(o => it(o, _n(o.q.all, '{n} proiect', '{n} proiecte', '{n} de proiecte'))).join('')}</div></details>` : ''}
    <h2 class="sec">${_t('Discuri secrete')}</h2><p class="dd">${_t('Stau în plic. Apasă pentru un indiciu, nu pentru răspuns.')}</p>
    <div class="dsh">${DSEC.map(s => { const o = get('s:' + s[0]); return o.l ? it(o, _t('găsit')) : `<button class="dit slip" data-hint="${esc(o.hint)}"><span class="slv"><em>?</em></span><b>${_t('Plic închis')}</b><small>${_t('apasă pentru indiciu')}</small></button>`; }).join('')}</div>
  </section>`;
  dStage(cur, X);
  $('.dpg').onclick = e => {
    const h = e.target.closest('[data-hint]'); if (h) { $('small', h).textContent = h.dataset.hint; h.classList.add('sh'); return; }
    if (e.target.closest('[data-dx=plic]')) { openPlicuri(); e.target.closest('.dnoi').remove(); return; }
    const b = e.target.closest('[data-d]'); if (!b) return;
    DSEL = b.dataset.d; dB = 0; $$('.dit.sel').forEach(x => x.classList.remove('sel')); b.classList.add('sel'); history.replaceState(null, '', dHash(DSEL));
    dStage(get(DSEL), X); const s = $('#dst'); if (s.getBoundingClientRect().top < 60 || s.getBoundingClientRect().bottom > innerHeight) s.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth', block: 'center' });
  };
}
function dPlay(o) { // ce pune acul: preview din cel mai iubit proiect de pe disc
  const T = { S: 5, A: 4, B: 3, C: 2, D: 1 }, sc = p => (T[S.tiers[CK(p.id)]] || 0) * 10 + (pct(p) || 0) * 9 + (done(p.id) ? 1 : 0);
  let P = o.k === 'a' ? A[o.key].projects : o.k === 'm' ? dCalc().pr[o.key].map(x => ITEM[x[3]]).filter(x => x && x.kind === 'p') : [];
  if (o.k === 'm' && !P.length) P = dCalc().pr[o.key].map(x => ITEM[x[3]]).filter(x => x && hasPv(x));
  P = P.filter(hasPv).sort((x, y) => sc(y) - sc(x)); return P[0] || null;
}
function dStage(o, X) {
  const box = $('#dst'); if (!box) return;
  const k = o.press ? .46 : .57, f = o.press ? 1 : o.f, R = (97 - (97 - 100 * k - 2) * f) / 2, ax = 50 + R * Math.cos(-.75), ay = 50 + R * Math.sin(-.75), nx = o.k === 'd' && o.l < 5 ? o.th[o.l] : null, pl = o.k === 'a' || o.k === 'm' ? dPlay(o) : null;
  const jos = o.k === 'm' ? (o.key === 'zero' ? _t('Înainte de Lada') : 'Lada cu discografii') : o.k === 's' ? _t('Disc secret') : o.l > 1 ? DNM(o.l) : 'Lada cu discografii';
  const key = o.k === 'd' ? o.key : o.k + '-' + o.key;
  let B = '', I = '';
  if (o.k === 'd') B = o.th.map((t, i) => `<li class="${o.l > i ? '' : 'no'}"><span>${DLV[i + 1]}</span><span>${o.l > i ? (d => d && d > '2001' ? fmtDate(d) : '✓')(dUnl(o.key, i + 1)) : fmtN(t)}</span></li>`).join('');
  else if (o.k === 'a') { const q = o.q; B = [[_t('Vinil'), _t('primul proiect'), 1], [_t('Argint'), _t('albume principale: {n}', { n: Math.ceil(q.core / 2) }), 2], [_t('Aur'), _t('toate cele principale: {n}', { n: q.core }), 3], [_t('Platină'), _t('{n} proiecte', { n: Math.ceil(q.main * .75) }), 4], [_t('Diamant'), _t('toate: {n}', { n: q.all }), 5]].map(([n, t, i]) => `<li class="${o.l >= i ? '' : 'no'}"><span>${n}</span><span>${o.l >= i ? (d => d && d > '2001' ? fmtDate(d) : '✓')(dUnl(key, i)) : t}</span></li>`).join(''); }
  else if (o.k === 'm') { const n = {}; X.pr[o.key].forEach(x => { n[x[2]] = (n[x[2]] || 0) + 1; }); B = o.top.slice(0, 6).map(a => `<li><span>${esc(A[a].name)}</span><span>${n[a]}</span></li>`).join(''); }
  if (o.k === 'd') I = `<p class="dn"><b>${fmtN(o.cur)}</b> ${o.unit}</p><ol class="dsteps">${o.th.map((t, i) => { const p = i ? o.th[i - 1] : 0; return `<li class="${o.l > i ? 'on' : ''}"><i><b style="width:${o.l > i ? 100 : Math.max(0, Math.min(1, (o.cur - p) / (t - p))) * 100}%"></b></i>${DLV[i + 1]}<em>${fmtN(t)}</em></li>`; }).join('')}</ol><p class="dd">${nx ? _t('Mai ai {n} până la {l}.', { n: fmtN(Math.max(1, nx - o.cur)), l: DIN[o.l] }) : _t('Ai dus discul până la capăt.')}</p>`;
  if (o.k === 'a') { const q = o.q; I = `<p class="dn">${_t('<b>{a}</b> din {b} proiecte ascultate', { a: q.t, b: q.all })}</p><p class="dd">${o.l < 1 ? _t('Bifează un proiect și discul începe să se graveze.') : o.l < 3 ? _t('Albume principale până la aur: {n}.', { n: q.core - q.c }) : o.l < 4 ? _t('Proiecte până la platină: {n}.', { n: Math.max(1, Math.ceil(q.main * .75) - q.m) }) : o.l < 5 ? _t('Proiecte până la diamant: {n}, cu tot cu ediții extinse.', { n: Math.max(1, q.all - q.t) }) : _t('Ai ascultat tot ce a scos.')}</p>`; }
  if (o.k === 'm') I = `<p class="dn">${o.key === 'zero' ? _t('<b>{n}</b> lucruri pe care le știai deja, topite într-un singur disc.', { n: fmtN(o.n) }) : _t('<b>{n}</b> lucruri ascultate, cel mai mult {a}.', { n: fmtN(o.n), a: esc(A[o.top[0]].name) })}</p><p class="dd">${o.key === 'zero' ? _t('Tot aici intră și bifele fără dată („Nu țin minte”), oricând le adaugi.') : o.now ? _t('Se mai schimbă până la sfârșitul lunii.') : _t('Discul e presat. Rămâne al tău.')}</p>`;
  if (o.k === 's') I = `<p class="dn">${o.unit}</p>`;
  if (o.k === 't') I = `<p class="dn">${_t('<b>{a}</b> din {b} albume de pe traseu', { a: o.n, b: o.nt })}</p><p class="dd">${o.l > 2 ? _t('Ai dus discul până la capăt.') : _t('Aurul vine când le asculți pe toate.')}</p>`;
  box.innerHTML = `<div class="dflip"><div class="dfin ${dB ? 'b' : ''}"><div class="dbig" id="dbig" style="--k:${k}"><div class="drot">${LD.disc({ l: Math.max(1, o.l), art: o.art, f, press: o.press || null, k, sh: 0, ring: dRing(o.name.toUpperCase(), jos.toUpperCase()) })}</div><svg class="dlux" viewBox="0 0 200 200" ${o.press ? 'opacity=".5"' : ''} aria-hidden="true"><use href="#sh${Math.max(1, o.l)}"/></svg><svg class="darm" viewBox="0 0 100 100" aria-hidden="true"><path d="M97 1L${ax + 3} ${ay - 6}L${ax} ${ay}"/><circle cx="97" cy="1" r="4"/><circle class="ac" cx="${ax}" cy="${ay}" r="1.8"/></svg></div>
    <div class="dsv"><h3>${esc(o.name)}</h3><small>${_t('Fața B')}</small><ol>${B}</ol></div></div></div>
    <div class="dinf"><span class="dnv" style="--c:${o.k === 'd' ? 'var(--ac)' : o.c}">${dName(o)}</span><h2>${esc(o.name)}</h2>${I}
      <div class="dbt">${pl ? `<button class="btn pri" data-dp="play">${ic.play} ${_t('Pune acul')}</button>` : ''}${o.k === 'a' ? `<a class="btn" href="#/a/${o.key}">${_t('Discografia')}</a>` : o.k === 't' ? `<a class="btn" href="#/trasee/${o.key}">${_t('Vezi albumele')}</a>` : ''}${B ? `<button class="btn" data-dp="b">${dB ? _t('Fața A') : _t('Fața B')}</button>` : ''}${o.l && USER && PROF ? `<button class="btn" data-dp="st">${_t('Card de story')}</button>` : ''}</div>${pl ? `<p class="dpl">${_t('Acul cântă din {t}.', { t: `<a href="#/al/${esc(pl.id)}">${esc(pl.t)}</a>` })}</p>` : ''}</div>`;
  box.onclick = e => {
    const b = e.target.closest('[data-dp]'); if (!b) return;
    if (b.dataset.dp === 'play') { if (nowId === pl.id && !au.paused) return au.pause(); dVel = 6; return playItem(pl.id, Math.max(0, (pl.tr || []).findIndex(t => t[2]))); }
    if (b.dataset.dp === 'b') { dB = 1 - dB; $('.dfin', box).classList.toggle('b', !!dB); b.textContent = dB ? _t('Fața A') : _t('Fața B'); return; }
    if (b.dataset.dp === 'st') shareDisc(o);
  };
  const g = $('#dbig'), an = e => { const c = g.getBoundingClientRect(); return Math.atan2(e.clientY - c.top - c.height / 2, e.clientX - c.left - c.width / 2) * 57.3; };
  g.onpointerdown = e => { dDrag = an(e); dVel = 0; g.setPointerCapture(e.pointerId); };
  g.onpointermove = e => { if (dDrag == null) return; const a = an(e); let x = a - dDrag; if (x > 180) x -= 360; if (x < -180) x += 360; dRot += x; dVel = x; dDrag = a; };
  g.onpointerup = g.onpointercancel = () => { dDrag = null; };
  cancelAnimationFrame(dRaf); const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  (function tick() { const r = $('.drot'); if (!r || !location.hash.startsWith('#/discuri')) return; const tinta = document.body.classList.contains('playing') ? 2.4 : .22; if (dDrag == null && !calm) { dRot += dVel; dVel += (tinta - dVel) * .03; } r.style.transform = `rotate(${dRot}deg)`; dRaf = requestAnimationFrame(tick); })();
}
/* fereastra cu un card de story: „ia” întoarce poza (de pe server sau desenată în browser) */
async function arataCard({ t, alt, d, c, fn, link, ia }) {
  let blob = null, url = null;
  layer.innerHTML = `<div class="ovl"><div class="shr shr2"><button class="ib shx" data-sx="x" title="${_t('Închide')}">${ic.x}</button><h3>${esc(t)}</h3><div class="shc2 busy" data-f="story"><img alt="${esc(alt)}"><span class="ldg"><span></span><span></span><span></span></span></div><p class="d">${d}</p><div class="shb"><button class="btn pri" data-sx="send">${_t('Trimite')}</button><button class="btn" data-sx="dl">${_t('Descarcă')}</button><button class="btn" data-sx="copy">${_t('Copiază link-ul')}</button></div></div></div>`;
  document.body.style.overflow = 'hidden';
  const ov = $('.ovl', layer), bx = $('.shc2', ov); ov.style.setProperty('--ac', c);
  ov.onclick = async e => {
    if (e.target === ov || e.target.closest('[data-sx=x]')) { if (url) URL.revokeObjectURL(url); layer.innerHTML = ''; document.body.style.overflow = ''; return; }
    const b = e.target.closest('[data-sx]'); if (!b) return;
    if (b.dataset.sx === 'copy') { try { await navigator.clipboard.writeText(link); toast(_t('Link copiat')); } catch (err) { prompt(_t('Copiază link-ul:'), link); } return; }
    if (!blob) return toast(_t('Cardul încă se încarcă'));
    if (b.dataset.sx === 'dl') { const a = document.createElement('a'); a.href = url; a.download = fn; document.body.appendChild(a); a.click(); a.remove(); return; }
    try { const file = new File([blob], fn, { type: 'image/png' }); if (navigator.canShare && navigator.canShare({ files: [file] })) await navigator.share({ files: [file], title: t }); else { await navigator.clipboard.writeText(link); toast(_t('Link copiat (browserul nu are meniu de trimis)')); } } catch (err) {}
  };
  try { blob = await ia(); url = URL.createObjectURL(blob); $('img', bx).src = url; bx.classList.remove('busy'); }
  catch (e) { bx.classList.remove('busy'); bx.classList.add('err'); }
}
/* cardul de story al unui disc: îl desenează serverul (api/og?d=...), din același discuri.js */
function shareDisc(o) {
  arataCard({ t: o.name, alt: _t('Cardul discului {n}', { n: o.name }), d: _t('Pentru story pe Instagram sau TikTok. Pune și link-ul profilului ca sticker.'), c: o.c, fn: `lada-${PROF.username}-${o.key}.png`, link: profLink(PROF.username), ia: async () => {
    clearTimeout(pushT); await push(); // serverul citește progresul din cont, deci întâi îl trimit
    const { data } = await SB.auth.getSession(), h = data && data.session ? { 'x-lada-token': data.session.access_token } : {};
    const r = await fetch(`/api/og?u=${encodeURIComponent(PROF.username)}&f=story&d=${encodeURIComponent(o.id)}${LANG === 'en' ? '&l=en' : ''}&t=${Date.now() >> 14}`, { headers: h }); if (!r.ok) throw new Error(r.status);
    return r.blob();
  } });
}
/* vitrina de pe profil: 3 discuri în ramă, alese de om; altfel Discul zero, cel mai bun artist și cel mai bun disc */
function dVitrina(X, pins) {
  const ok = (Array.isArray(pins) ? pins : []).filter(id => typeof id === 'string' && /^[damst]:/.test(id)).map(id => dGet(id, X)).filter(o => o && o.l).slice(0, 3);
  if (ok.length) return { list: ok, auto: false };
  const best = L2 => L2.filter(o => o && o.l).sort((x, y) => y.l - x.l || y.f - x.f)[0], z = dGet('m:zero', X);
  return { list: [z && z.n >= 3 ? z : null, best(L.artists.map(a => dGet('a:' + a.key, X))), best(DISCS.map(d => dGet('d:' + d[0], X)))].filter(Boolean), auto: true };
}
const dToate = X => dIds(X).map(id => dGet(id, X)).filter(o => o && o.l).sort((x, y) => (y.k === 'm') - (x.k === 'm') || y.l - x.l || y.f - x.f);
const dNr = l => l.filter(o => !o.now || o.key === 'zero').length; // luna în curs încă nu e pe raft
const rama = (o, tag = 'div', at = '') => `<${tag} class="rama" ${at}>${dSvg(o)}<span><b>${esc(o.name)}</b><small>${dName(o)}</small></span></${tag}>`;
/* „Le știai deja?”: cine bifează multe deodată își trece de obicei trecutul în ladă, deci nu trebuie să pară ascultate azi */
let DTREC = false, dAsk = false;
const dataBifa = () => DTREC ? null : today();
function dBurst() {
  if (DTREC || dAsk || !USER) return;
  const t = today(), n = Object.entries(S.checks).filter(([id, c]) => c.done && c.date === t && c.ts > Date.now() - 20 * 6e4 && ITEM[id]), p = n.filter(([id]) => ITEM[id].kind === 'p').length;
  if (p < 3 && n.length < 10) return;
  dAsk = true; $$('.bpop').forEach(x => x.remove());
  const el = document.createElement('div'); el.className = 'dask'; el.setAttribute('role', 'dialog');
  el.innerHTML = `<b>${_t('Bifezi repede!')}</b><p>${_t('Le-ai ascultat azi sau le știai deja? Dacă le știai, intră în Discul zero, nu în discul lunii.')}</p><div><button class="btn sm pri" data-v="1">${_t('Le știam deja')}</button><button class="btn sm" data-v="0">${_t('Le-am ascultat azi')}</button></div>`;
  document.body.appendChild(el);
  el.onclick = e => { const b = e.target.closest('[data-v]'); if (!b) return; if (b.dataset.v === '1') { DTREC = true; n.forEach(([id]) => { if (S.checks[id]) S.checks[id] = { ...S.checks[id], date: null, ts: Date.now() }; }); ['maraton', 'noapte'].forEach(k => { if (S.unl['d-s-' + k + '-1'] === t && !dCalc().sec[k]) delete S.unl['d-s-' + k + '-1']; }); save(); toast(_t('Gata. Până închizi site-ul, le trec ca știute deja.')); refresh(); } else { S.meta = S.meta || {}; S.meta.azi = t; save(); } el.remove(); };
}

/* ---------- Joacă, trasee, hartă, potrivire (public/extra.js, încărcat doar când e nevoie) ---------- */
const XT = {
  get S() { return S; }, get USER() { return USER; }, get VOL() { return VOL; }, en: LANG === 'en', L, A, ITEM, app, layer, $, $$, _t, _n, esc, cover, aThumb, ic, CK, uq, done, st, pct, today, fmtDate, fmtN, fmtMin, toast, confetti, loadA, unlockAudio, LD, dSvg, dDefs, hasPv, dCore, okCol, LOC, au, accent, save, openLayer,
  stiute(ids) { ids.forEach(id => { if (ITEM[id] && !done(id)) setCheck(id, { done: true, date: null }); }); },
  puneTier(T) { for (const id in T) S.tiers[CK(id)] = T[id]; save(); },
  cont(why) { onboarding('up', why); },
  arataCard(blob, fn, t, c, link) { arataCard({ t, alt: t, d: _t('Pentru story pe Instagram sau TikTok. Pune și link-ul ca sticker.'), c, fn, link, ia: async () => blob }); }
};
let XI = null, xP = null;
function extraLoad() {
  if (xP) return xP;
  const js = f => new Promise((ok, no) => { const e = document.createElement('script'); e.src = '/' + f; e.onload = ok; e.onerror = no; document.head.appendChild(e); });
  const css = new Promise((ok, no) => { const e = document.createElement('link'); e.rel = 'stylesheet'; e.href = '/extra.css'; e.onload = ok; e.onerror = no; document.head.appendChild(e); });
  return xP = Promise.all([js('cunoscute.js').then(() => js('extra.js')), css]).then(() => { XI = window.LADA_EXTRA(XT); }).catch(e => { xP = null; throw e; });
}
function extra(fn, ...a) {
  if (XI) return XI[fn](...a);
  const h0 = location.hash; if (fn !== 'potrivire') app.innerHTML = `<div class="ldg" role="status" aria-label="${_t('Se încarcă')}"><span></span><span></span><span></span></div>`;
  extraLoad().then(() => { if (location.hash === h0) XI[fn](...a); }, () => { if (location.hash !== h0) return; if (fn === 'potrivire') return toast(_t('Nu am putut încărca datele. Ești online?')); app.innerHTML = `<div class="ldg err"><p>${_t('Nu am putut încărca datele. Ești online?')}</p><button class="btn pri" data-act="retry">${_t('Încearcă din nou')}</button></div>`; });
}
function cateDupaCont() { // „Câte din 10” făcut înainte de cont: bifele aleg acum lada
  let j = null; try { j = JSON.parse(localStorage.getItem('lada-cate') || 'null'); localStorage.removeItem('lada-cate'); } catch (e) {}
  if (!USER || !j || !Array.isArray(j.ids) || Date.now() - j.t > 14 * 864e5) return;
  const ids = j.ids.filter(id => typeof id === 'string' && ITEM[id] && !done(id)); if (!ids.length) return;
  XT.stiute(ids); toast(_n(ids.length, 'Albumul din „Câte din 10” e bifat', 'Cele {n} albume din „Câte din 10” sunt bifate', 'Cele {n} de albume din „Câte din 10” sunt bifate')); refresh();
}
const HX10 = ['kendrick-lamar', 'drake', 'travis-scott', 'eminem', 'kanye-west', 'yeat', 'playboi-carti', 'future'];
function homeX() { // rândul de sub titlu: pentru vizitatori „Câte din 10”, pentru toți piesa zilei și restul
  const nou = !Object.keys(S.checks).length, l = [['#/zi', '#ffd84c', _t('Piesa zilei'), _t('Ghicește-o din câteva secunde. Mâine e alta.')], nou ? ['#/harta', '#b09bff', _t('Harta colaborărilor'), _t('Cine a cântat cu cine.')] : ['#/duel', '#ff6a9a', _t('Duel de albume'), _t('Alegi între două. Iese tier list-ul tău.')], ['#/trasee', '#ff9a3c', _t('Trasee'), _t('Liste scurte, cu un disc de aur la capăt.')]];
  return `${nou ? `<section class="hx10"><div><h2>${_t('Câte din 10 ai ascultat?')}</h2><p>${_t('Alege un artist și atinge albumele pe care le știi. Durează 20 de secunde, fără cont.')}</p></div><div class="hxa">${HX10.filter(k => A[k]).map(k => `<a href="#/cate/${k}" style="--c:${A[k].color}">${aThumb(A[k], 160)}<b>${esc(A[k].name)}</b></a>`).join('')}<a href="#/cate" class="tot"><i>+</i><b>${_t('Toți artiștii')}</b></a></div></section>` : ''}<div class="hx3">${l.map(([h, c, t, d]) => `<a href="${h}" style="--c:${c}"><b>${t}</b><span>${d}</span></a>`).join('')}</div>`;
}

/* ---------- blind test ---------- */
const bau = new Audio(); bau.preload = 'auto'; bau.volume = typeof VOL === 'number' ? VOL : 1;
let BL = { mode: 'album', easy: true, arts: null, rounds: 10, types: 'all', era: 'all' };
const BTYPES = [['all', _t('Tot')], ['album', _t('Albume de studio')], ['mixtape', _t('Mixtape-uri')], ['ep', _t('EP-uri')], ['collab', _t('Colaborări')]];
const BERAS = [['all', _t('Toți anii'), 0, 9999], ['new', '2024–' + YEAR, 2024, 9999], ['mid', '2020–2023', 2020, 2023], ['old', '2015–2019', 2015, 2019], ['og', _t('Înainte de 2015'), 0, 2014]];
let G = null;
function blindPool() {
  const arts = BL.arts || new Set(L.artists.map(a => a.key));
  const er = BERAS.find(e => e[0] === BL.era) || BERAS[0];
  let P = uq(L.artists.filter(a => arts.has(a.key)).flatMap(a => a.projects)).filter(p => p.ty !== 'other' && (p.pn != null ? p.pn : p.tr ? p.tr.filter(t => t[2]).length : 0) >= 2)
    .filter(p => BL.types === 'all' || p.ty === BL.types || (BL.types === 'mixtape' && p.ty === 'compilation'))
    .filter(p => p.y >= er[2] && p.y <= er[3]);
  if (BL.easy) { const e = P.filter(p => done(p.id)); if (e.length >= 4) return { P: e, all: P }; }
  return { P, all: P };
}
function renderBlind() {
  bau.pause();
  if (!BL.arts) BL.arts = new Set(L.artists.map(a => a.key));
  const B = S.blind || {};
  const pool = blindPool();
  const sel = L.artists.filter(a => BL.arts.has(a.key));
  const seg = (k, opts, cur) => `<div class="seg">${opts.map(([v, l]) => `<button data-bf="${k}:${v}" class="${String(cur) === String(v) ? 'on' : ''}">${l}</button>`).join('')}</div>`;
  app.innerHTML = `<section class="blind"><h1 class="pt">${_t('Blind test')}</h1>
    <p style="color:var(--mut);margin:-6px 0 26px;max-width:640px">${_t('Îți cânt 30 de secunde dintr-o piesă și ghicești din 4 variante. Cu cât răspunzi mai repede, cu atât iei mai multe puncte. Seriile de răspunsuri corecte dau bonus.')}</p>
    <div class="blay">
      <div class="bcard">
        <div class="bstep"><span>1</span><div><h4>${_t('Ce ghicești')}</h4>${seg('mode', [['album', _t('Albumul')], ['song', _t('Piesa')]], BL.mode)}</div></div>
        <div class="bstep"><span>2</span><div><h4>${_t('Artiști')}</h4>
          <div class="bart"><button class="bpick" id="bArts"><span class="stack">${sel.slice(0, 5).map(a => `<em style="--c:${a.color}">${aThumb(a, 80)}</em>`).join('')}</span><b>${sel.length === L.artists.length ? _t('Toți artiștii') : sel.length === 1 ? esc(sel[0].name) : _n(sel.length, '{n} artist', '{n} artiști', '{n} de artiști')}</b><small>${_t('schimbă ▾')}</small></button>
          ${sel.length < L.artists.length ? `<div class="bsel">${sel.map(a => `<button class="chip on" data-bx="${a.key}" style="--c:${a.color}"><i></i>${esc(a.name)} ✕</button>`).join('')}</div>` : ''}</div></div></div>
        <div class="bstep"><span>3</span><div><h4>${_t('Din ce')}</h4>${seg('easy', [[1, _t('Ce am ascultat')], [0, _t('Toată discografia')]], BL.easy ? 1 : 0)}
          <div class="brow">${seg('types', BTYPES, BL.types)}</div>
          <div class="brow">${seg('era', BERAS.map(e => [e[0], e[1]]), BL.era)}</div></div></div>
        <div class="bstep"><span>4</span><div><h4>${_t('Runde')}</h4>${seg('rounds', [[5, '5'], [10, '10'], [20, '20']], BL.rounds)}</div></div>
      </div>
      <div class="bstart">
        <div class="bdisc idle"></div>
        <b class="bcount">${pool.P.length}</b><span>${_t('proiecte în joc')}</span>
        ${BL.easy && pool.P === pool.all && pool.P.length ? `<small>${_t('Ai prea puține ascultate cu filtrele astea, joc cu toată discografia.')}</small>` : ''}
        ${pool.P.length < 4 ? `<small>${_t('Prea puține proiecte cu preview. Lărgește filtrele.')}</small>` : ''}
        <button class="btn pri big" data-act="bstart" ${pool.P.length < 4 ? 'disabled' : ''}>${ic.play} ${_t('Start')}</button>
      </div>
    </div>
    <div class="kpis" style="margin-top:28px"><div class="kpi"><b>${(B.best || 0).toLocaleString(LOC)}</b><span>${_t('record de puncte')}</span></div><div class="kpi"><b>${B.games || 0}</b><span>${_t('jocuri')}</span></div><div class="kpi"><b>${B.correct || 0}</b><span>${_t('răspunsuri corecte')}</span></div><div class="kpi"><b>${B.streakBest || 0}</b><span>${_t('cea mai lungă serie')}</span></div></div>
  </section>`;
  $('#bArts').onclick = e => { if (e.target.closest('.apop')) return; artPop($('.bart'), { host: $('.bart'), multi: true, sel: BL.arts, onClose: s => { if (!s.size) L.artists.forEach(a => s.add(a.key)); renderBlind(); } }); };
}
function bStart() {
  const { P, all } = blindPool(); if (P.length < 4) return toast(_t('Prea puține proiecte cu preview'));
  au.pause();
  const used = new Set(), rounds = [];
  for (let r = 0; r < BL.rounds; r++) {
    let p, t, tries = 0;
    do { p = P[Math.floor(Math.random() * P.length)]; const ok = (p.tr || []).map((x, i) => i).filter(i => p.tr[i][2]); t = ok[Math.floor(Math.random() * ok.length)]; tries++; } while (used.has(p.id + ':' + t) && tries < 50);
    used.add(p.id + ':' + t);
    let opts;
    if (BL.mode === 'album') {
      const same = all.filter(x => x.a === p.a && x.id !== p.id && nk(x.t) !== nk(p.t));
      const other = all.filter(x => x.a !== p.a && nk(x.t) !== nk(p.t));
      const src = same.length >= 3 ? same : same.concat(other);
      const pick = []; const seenT = new Set([nk(p.t)]);
      for (const x of src.sort(() => Math.random() - .5)) { if (seenT.has(nk(x.t))) continue; seenT.add(nk(x.t)); pick.push(x); if (pick.length === 3) break; }
      opts = [p, ...pick].sort(() => Math.random() - .5).map(x => ({ id: x.id, ok: x.id === p.id }));
    } else {
      const cand = p.tr.map((x, i) => i).filter(i => i !== t && nk(p.tr[i][0]) !== nk(p.tr[t][0]));
      let others = cand.sort(() => Math.random() - .5).slice(0, 3).map(i => ({ name: p.tr[i][0] }));
      if (others.length < 3) { const more = all.filter(x => x.a === p.a && x.id !== p.id).flatMap(x => (x.tr || []).map(y => ({ name: y[0] }))).sort(() => Math.random() - .5); for (const m of more) { if (others.length >= 3) break; if (!others.some(o => nk(o.name) === nk(m.name)) && nk(m.name) !== nk(p.tr[t][0])) others.push(m); } }
      opts = [{ name: p.tr[t][0], ok: true }, ...others].sort(() => Math.random() - .5);
    }
    rounds.push({ p: p.id, t, opts });
  }
  G = { rounds, i: 0, score: 0, streak: 0, best: 0, res: [] };
  bRound();
}
let bTimer = null;
function bRound() {
  const R = G.rounds[G.i], p = ITEM[R.p], a = A[p.a], tr = p.tr[R.t];
  window.scrollTo({ top: 0 });
  app.innerHTML = `<section class="bgame" style="--c:${a.color}">
    <div class="bhud"><span>${_t('Runda')} <b>${G.i + 1}</b>/${G.rounds.length}</span><span class="bpts"><b id="bScore">${G.score.toLocaleString(LOC)}</b> ${_t('puncte')}</span><span>${_t('Serie')} <b>${G.streak}</b>${G.streak >= 2 ? ' 🔥' : ''}</span><button class="btn sm" data-act="bquit">${_t('Ieși')}</button></div>
    <div class="bstage"><div class="bdisc spin" id="bDisc"><span class="q">?</span></div><div class="btime"><i id="bT"></i></div><p class="bwho">${BL.mode === 'album' ? _t('Din ce album e piesa asta?') : `${_t('Ce piesă e asta?')} <small>${_t('de pe {a}', { a: esc(p.t) })} · ${esc(a.name)}</small>`}</p></div>
    <div class="bopts ${BL.mode}">${R.opts.map((o, k) => BL.mode === 'album' ? `<button class="bo" data-bo="${k}"><span class="rc">${cover(ITEM[o.id], 300)}</span><b>${esc(ITEM[o.id].t)}</b><span>${esc(A[ITEM[o.id].a].name)} · ${ITEM[o.id].y}</span></button>` : `<button class="bo txt" data-bo="${k}"><span class="k">${'ABCD'[k]}</span><b>${esc(o.name)}</b></button>`).join('')}</div>
    <div id="bAfter"></div>
  </section>`;
  bau.src = tr[2]; bau.currentTime = 0; bau.play().catch(() => toast(_t('Nu pot porni preview-ul (ești online?)')));
  const t0 = performance.now(), LIM = 25000;
  clearInterval(bTimer);
  bTimer = setInterval(() => { const el = $('#bT'); if (!el) return clearInterval(bTimer); const left = Math.max(0, 1 - (performance.now() - t0) / LIM); el.style.width = left * 100 + '%'; if (!left) { clearInterval(bTimer); bAnswer(-1); } }, 100);
  G.t0 = t0;
}
function bAnswer(k) {
  if (G.answered === G.i) return; G.answered = G.i;
  clearInterval(bTimer);
  const R = G.rounds[G.i], p = ITEM[R.p], a = A[p.a];
  const ok = k >= 0 && R.opts[k].ok;
  const el = Math.min(25000, performance.now() - G.t0);
  let pts = 0;
  if (ok) { G.streak++; pts = Math.round((100 + 900 * (1 - el / 25000)) * (1 + Math.min(G.streak - 1, 5) * .1)); G.score += pts; G.best = Math.max(G.best, G.streak); }
  else G.streak = 0;
  G.res.push({ p: R.p, t: R.t, ok, pts, el });
  $$('.bo').forEach((b, i) => { b.disabled = true; if (R.opts[i].ok) b.classList.add('good'); else if (i === k) b.classList.add('bad'); });
  const d = $('#bDisc'); d.classList.remove('spin'); d.innerHTML = `<span class="lbl">${cover(p, 300)}</span>`;
  $('#bScore').textContent = G.score.toLocaleString(LOC);
  if (ok) { const r = $('.bo.good').getBoundingClientRect(); confetti(r.left + r.width / 2, r.top + 20, a.color); }
  $('#bAfter').innerHTML = `<div class="bres ${ok ? 'ok' : 'no'}"><b>${ok ? _t('Corect! +{n}', { n: pts }) : k < 0 ? _t('Timpul a expirat') : _t('Nu chiar')}</b><span>${_t('„{s}” de pe {a}', { s: esc(p.tr[R.t][0]), a: `<a href="#" data-open="${esc(p.id)}">${esc(p.t)}</a>` })} · ${esc(a.name)}</span><button class="btn pri" data-act="bnext">${G.i + 1 < G.rounds.length ? _t('Următoarea →') : _t('Vezi rezultatul')}</button></div>`;
  if (innerWidth <= 760) $('#bAfter').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}
function bNext() { if (G.i + 1 < G.rounds.length) { G.i++; bRound(); } else bEnd(); }
function bEnd() {
  bau.pause();
  const c = G.res.filter(r => r.ok).length;
  const B = S.blind = S.blind || {};
  const rec = G.score > (B.best || 0);
  B.best = Math.max(B.best || 0, G.score); B.games = (B.games || 0) + 1; B.correct = (B.correct || 0) + c; B.fast = (B.fast || 0) + G.res.filter(r => r.ok && r.el < 3000).length; B.streakBest = Math.max(B.streakBest || 0, G.best);
  save();
  setTimeout(() => { if (!USER && SB) app.insertAdjacentHTML('afterbegin', gnote(_t('Ca să-ți păstrezi recordul și să iei discurile de blind test, ai nevoie de cont.'))); });
  app.innerHTML = `<section class="bgame"><h1 class="pt">${rec ? _t('Record nou!') : _t('Gata jocul')}</h1>
    <div class="kpis"><div class="kpi"><b>${G.score.toLocaleString(LOC)}</b><span>${_t('puncte')}${rec ? ' · ' + _t('record') : ''}</span></div><div class="kpi"><b>${c}/${G.res.length}</b><span>${_t('răspunsuri corecte')}</span></div><div class="kpi"><b>${G.best}</b><span>${_t('cea mai lungă serie')}</span></div><div class="kpi"><b>${(B.best).toLocaleString(LOC)}</b><span>${_t('recordul tău')}</span></div></div>
    <div class="rows">${G.res.map((r, i) => { const p = ITEM[r.p]; return `<div class="row" data-open="${esc(p.id)}" style="--c:${A[p.a].color};grid-template-columns:28px 48px 1fr auto"><span class="rk" style="font:20px var(--disp);color:var(--dim)">${i + 1}</span>${p.art ? `<img src="${esc(size(p.art, 120))}" alt="" data-fb="${esc(p.id)}">` : `<span class="ph">${gen(p)}</span>`}<div class="rt"><b>${esc(p.tr[r.t][0])}</b><span>${esc(p.t)} · ${esc(A[p.a].name)}</span></div><span class="yr" style="color:${r.ok ? 'var(--ok)' : 'var(--bad)'}">${r.ok ? '+' + r.pts : '✗'}</span></div>`; }).join('')}</div>
    <div style="display:flex;gap:10px;margin-top:20px"><button class="btn pri" data-act="bstart">${ic.play} ${_t('Încă o dată')}</button><button class="btn" data-act="bsetup">${_t('Schimbă setările')}</button></div></section>`;
  if (rec) confetti(innerWidth / 2, 160, '#ffd84c');
  G = null; countUp();
}

/* ---------- evenimente globale ---------- */
document.addEventListener('click', e => {
  const t = e.target;
  const tick = t.closest('[data-tick]'); if (tick) { e.stopPropagation(); e.preventDefault(); return quickTick(tick.dataset.tick, tick); }
  const pl = t.closest('[data-play]'); if (pl) { e.stopPropagation(); e.preventDefault(); const id = pl.dataset.play; if (nowId === id && !au.paused) au.pause(); else playItem(id, 0); return; }
  if (t.closest('[data-close]')) return closeLayer();
  const tab = t.closest('[data-tab]'); if (tab) { view.tab = tab.dataset.tab; history.replaceState(null, '', `#/a/${view.artist}${view.tab === 'p' ? '' : '/' + view.tab}`); $$('.tab').forEach(x => x.classList.toggle('on', x === tab)); renderList(); return; }
  const f = t.closest('[data-filt]'); if (f) { view.filt = f.dataset.filt; $$('[data-filt]').forEach(x => x.classList.toggle('on', x === f)); renderList(); return; }
  const bo = t.closest('[data-bo]'); if (bo && G) return bAnswer(+bo.dataset.bo);
  const bf = t.closest('[data-bf]'); if (bf) { const [k, v] = bf.dataset.bf.split(':'); BL[k] = k === 'easy' ? v === '1' : k === 'rounds' ? +v : v; return renderBlind(); }
  const bx = t.closest('[data-bx]'); if (bx) { BL.arts.delete(bx.dataset.bx); if (!BL.arts.size) L.artists.forEach(a => BL.arts.add(a.key)); return renderBlind(); }
  const bm = t.closest('[data-bm]'); if (bm) { BL.mode = bm.dataset.bm; return renderBlind(); }
  const be = t.closest('[data-be]'); if (be) { BL.easy = be.dataset.be === '1'; return renderBlind(); }
  const br = t.closest('[data-br]'); if (br) { BL.rounds = +br.dataset.br; return renderBlind(); }
  const ba = t.closest('[data-ba]'); if (ba) { const k = ba.dataset.ba; BL.arts.has(k) ? BL.arts.delete(k) : BL.arts.add(k); if (!BL.arts.size) BL.arts.add(k); return renderBlind(); }
  const go = t.closest('[data-go]'); if (go) { location.hash = go.dataset.go; return; }
  const rs = t.closest('[data-rs]'); if (rs) { rankSort = rs.dataset.rs; topN = 60; renderTop('rank'); return; }
  const act = t.closest('[data-act]');
  if (act) {
    const k = act.dataset.act;
    if (k === 'pick') { closeLayer(); return openPick(); }
    if (k === 'search') { closeLayer(); return openSearch(); }
    if (k === 'help') { closeLayer(); return openHelp(); }
    if (k === 'export') { closeLayer(); return exportJson(); }
    if (k === 'editprof') { closeLayer(); return openProfileEdit(!PROF); }
    if (k === 'more') { if ($('.sheet', layer)) return closeLayer(); closeLayer(); return openMore(); }
    if (k === 'artists') { if ($('.mega', layer)) return closeLayer(); closeLayer(); return openArtists(); }
    if (k === 'theme') { closeLayer(); return toggleTheme(); }
    if (['rename', 'logout', 'delprof', 'delacc'].includes(k)) return profAct(k);
    if (k === 'removed') { closeLayer(); return openRemoved(); }
    if (k === 'reshuf') { e.preventDefault(); const y = scrollY; renderHome(); scrollTo(0, y); return; }
    if (k === 'fb') { e.preventDefault(); closeLayer(); return needAcc('fb') || openFeedback(act.dataset.id); }
    if (k === 'fbartist') { e.preventDefault(); closeLayer(); return needAcc('fb') || openFeedback(null, 'artist'); }
    if (k === 'join') { e.preventDefault(); return onboarding('up', ''); }
    if (k === 'login') { e.preventDefault(); return onboarding('in', ''); }
    if (k === 'biomore') { const b = $('#abio'); const o = b.classList.toggle('open'); act.textContent = o ? _t('Mai puțin') : _t('Citește tot'); return; }
    if (k === 'hbmore') { const b = act.closest('.hbl'); const o = b.classList.toggle('open'); act.setAttribute('aria-expanded', o); act.textContent = o ? _t('Arată mai puțini') : _t('Arată toți ({n})', { n: $$('.hb', b).length }); if (!o && b.getBoundingClientRect().top < 0) b.scrollIntoView({ block: 'start' }); return; }
    if (k === 'topmore') { topN += 60; const y = scrollY; renderTop('rank'); scrollTo(0, y); return; }
    if (k === 'lang') { e.preventDefault(); closeLayer(); return setLang(LANG === 'en' ? 'ro' : 'en'); }
    if (k === 'gbx') { try { localStorage.setItem('lada-gband-x', '1'); } catch (e2) {} const b = act.closest('.gband'); if (b) b.remove(); return; }
    if (k === 'fblist') { closeLayer(); return openFeedbackList(); }
    if (k === 'recheck') { REMOVED.forEach(it => delete EN[it.id]); saveEN(); closeLayer(); toast(_t('Verific din nou…')); return location.reload(); }
    if (k === 'bstart') {
      const keys = [...(BL.arts || L.artists.map(a => a.key))].filter(k2 => !trkReady(k2));
      if (!keys.length) return bStart();
      unlockAudio(bau); act.disabled = true; act.textContent = _t('Se încarcă piesele…');
      return loadAll(keys).then(() => { if (location.hash.startsWith('#/blind')) bStart(); }, () => { toast(_t('Nu pot încărca piesele (ești online?)')); renderBlind(); });
    }
    if (k === 'retry') return route();
    if (k === 'fx') { const h = document.documentElement, off = !h.classList.contains('fx-off'); h.classList.toggle('fx-off', off); try { off ? localStorage.setItem('lada-fx-off', '1') : localStorage.removeItem('lada-fx-off'); } catch (e2) {} act.textContent = temaFxLbl(off); return; }
    if (k === 'temax') { try { localStorage.setItem(temaKey(), '1'); } catch (e2) {} const b = act.closest('.tema-b'); if (b) b.remove(); return; }
    if (k === 'bnext') return bNext();
    if (k === 'bsetup') return renderBlind();
    if (k === 'bquit') { bau.pause(); clearInterval(bTimer); G = null; return renderBlind(); }
    if (k === 'playalb') return playItem(dlgId, 0);
    if (k === 'playall') { const a = A[view.artist]; const P = filt(view.tab === 's' ? a.singles : a.features); return playQueue(P.map(it => trackOf(it.id))); }
    if (k === 'tickvis') { const a = A[view.artist]; const P = filt(view.tab === 's' ? a.singles : a.features).filter(x => !done(x.id)); if (!P.length) return toast(_t('Totul e deja bifat')); if (!confirm(view.tab === 's' ? _n(P.length, 'Bifez {n} single?', 'Bifez {n} single-uri?', 'Bifez {n} de single-uri?') : _n(P.length, 'Bifez {n} featuring?', 'Bifez {n} featuring-uri?', 'Bifez {n} de featuring-uri?'))) return; P.forEach(x => S.checks[CK(x.id)] = { done: true, date: null, ts: Date.now() }); save(); renderList(); return toast(_t('{n} bifate', { n: P.length })); }
  }
  const op = t.closest('[data-open]'); if (op) { if (layer.innerHTML && t.closest('.sres')) return goTo(op.dataset.open); if (layer.innerHTML && t.closest('.res')) { closeLayer(); } return openItem(op.dataset.open); }
  if (t.closest('.ma') && layer.innerHTML) { setTimeout(closeLayer, 0); }
});
$('#bSearch').onclick = openSearch;
$('#bPick').onclick = openPick;
$('#bMe').onclick = () => $('.menu', layer) ? closeLayer() : (closeLayer(), openMe());
$('#bTheme').onclick = toggleTheme;
document.addEventListener('keydown', e => {
  const typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName);
  if (e.key === 'Escape') { if (layer.innerHTML) return closeLayer(); if (typing) document.activeElement.blur(); return; }
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); return openSearch(); }
  if (typing || e.ctrlKey || e.metaKey || e.altKey) return;
  const k = e.key.toLowerCase();
  if (e.key === ' ' && !$('#player').hidden) { e.preventDefault(); au.paused ? au.play() : au.pause(); return; }
  if (layer.innerHTML && k !== '?') return;
  if (XT.tasta && XT.tasta(e)) return;
  if (k === 'j') { location.hash = '#/joaca'; return; }
  if (G && document.body.dataset.page === 'blind') { if (/^[1-4]$/.test(k)) return bAnswer(+k - 1); if (k === 'enter' && $('[data-act="bnext"]')) return bNext(); }
  if (document.body.dataset.page === 'al' && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { const b = $$('.alp-nav .nb')[e.key === 'ArrowLeft' ? 0 : 1] || null; const all = $$('.alp-nav .nb'); const tgt = all.find(x => x.textContent.includes(e.key === 'ArrowLeft' ? _t('Mai nou') : _t('Mai vechi'))); if (tgt) location.hash = tgt.getAttribute('href'); return; }
  if (k === '/') { e.preventDefault(); openSearch(); }
  else if (k === 'r') openPick();
  else if (k === 'h') location.hash = '#/';
  else if (k === 's') location.hash = '#/stats';
  else if (k === 't') location.hash = '#/top';
  else if (k === 'c') location.hash = '#/vs';
  else if (k === 'b') location.hash = '#/blind';
  else if (k === 'd' || k === 'i') location.hash = '#/discuri';
  else if (k === 'a') openArtists();
  else if (k === 'l') toggleTheme();
  else if (k === '?') openHelp();
  else if (k === 'n') $('#plNext').click();
  else if (k === 'p') $('#plPrev').click();
  else if (k === '+' || k === '=') { setVol(VOL + .1); toast(_t('Volum {n}%', { n: Math.round(VOL * 100) })); }
  else if (k === '-') { setVol(VOL - .1); toast(_t('Volum {n}%', { n: Math.round(VOL * 100) })); }
  else if (/^[1-9]$/.test(k) && L.artists[+k - 1]) location.hash = '#/a/' + L.artists[+k - 1].key;
});
window.addEventListener('storage', e => { if (me() && e.key === ckey() && e.newValue) { try { S = norm(JSON.parse(e.newValue)); snap(); refresh(); } catch (err) {} } });

if (LANG === 'en') { // textele fixe din index.html; cheile sunt textele românești de acolo
  $$('[data-t]').forEach(el => { el.innerHTML = _t(el.innerHTML.trim()); });
  $$('#foot a[href="/discografie"]').forEach(a => { a.href = '/discography'; });
  const fd = $('#fdate'), RM = ['ianuarie', 'februarie', 'martie', 'aprilie', 'mai', 'iunie', 'iulie', 'august', 'septembrie', 'octombrie', 'noiembrie', 'decembrie'];
  const bm = String(L.built || '').match(/(\d+)?\s*([a-zăâîșț]+)\s+(\d{4})/i), EM = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  if (fd && bm && RM.includes(bm[2].toLowerCase())) fd.textContent = _t('Date de pe Spotify și research propriu, actualizate în {d}.', { d: EM[RM.indexOf(bm[2].toLowerCase())] + ' ' + bm[3] });
  $$('#top [title], #player [title], #player [aria-label], #tabbar[aria-label]').forEach(el => { if (el.title) el.title = _t(el.title); const al = el.getAttribute('aria-label'); if (al) el.setAttribute('aria-label', _t(al)); });
}
if (document.fonts) document.fonts.ready.then(navFit);
let rzT, rzW = innerWidth; addEventListener('resize', () => { clearTimeout(rzT); rzT = setTimeout(() => { navFit(); if (innerWidth === rzW) return; rzW = innerWidth; /* pe telefon bara de adrese schimbă doar înălțimea: nu redesenăm, altfel dispare rezultatul de la „Alege-mi” */ if (document.body.dataset.page === 'home' && !layer.innerHTML && !($('#pOut') && $('#pOut').innerHTML) && !($('#pPop') && !$('#pPop').hidden)) { const y = scrollY; renderHome(); scrollTo(0, y); } }, 300); });
route();
async function setLang(l, sync = true) {
  try { localStorage.setItem('lada-lang', l); } catch (e) {}
  if (sync && SB && USER && (USER.user_metadata || {}).lang !== l) { try { await Promise.race([SB.auth.updateUser({ data: { lang: l } }), sleep(2500)]); } catch (e) {} }
  const path = l === 'en' ? '/en' : '/';
  if (location.pathname.replace(/\/$/, '') === path.replace(/\/$/, '')) location.reload(); else location.href = path + location.hash;
}
async function onUser(u, ev) {
  const was = USER && USER.id;
  USER = u || null;
  AUTHK = true;
  if (!USER) { const out = !!was; if (!out) return; PROF = null; ADMIN = false; FR = []; FEED = null; frBadge(); S = fresh(); snap(); nav(''); refresh(); if (out) { toast(_t('Ai ieșit din cont')); route(); } return; }
  if (was !== USER.id) {
    const ml = (USER.user_metadata || {}).lang; // limba aleasă în cont, pe orice dispozitiv
    if ((ml === 'en' || ml === 'ro') && ml !== LANG) return setLang(ml, false);
    loadState(); if ($('.onb', layer)) { layer.innerHTML = ''; document.body.style.overflow = ''; }
    if (ev === 'SIGNED_IN') backGo();
    await loadProfile(); route(); loadFriends(); await pull(true); cateDupaCont(); checkBadges();
    if (!PROF && loadProfile.ok) openProfileEdit(true); else if (!was && ev === 'SIGNED_IN') toast(_t('Salut, {n}!', { n: me().name }));
  }
  else nav(document.body.dataset.page === 'a' ? view.artist : '');
}
if (!SB) onboarding();
else {
  SB.auth.onAuthStateChange((ev, session) => {
    if (ev === 'PASSWORD_RECOVERY') { USER = session && session.user; return setTimeout(newPassword, 50); }
    setTimeout(() => onUser(session && session.user, ev), 0);
  });
  SB.auth.getSession().then(({ data }) => { if (!data.session) onUser(null); });
}
/* verificarea Apple oprită: datele vin acum de pe Spotify */
}
// pornire: pentru engleză încarc întâi dicționarul (scriptul din <head> l-a cerut deja cu preload)
(function () {
  if (window.LADA_LANG === 'en' && !window.LADA_EN) {
    const s = document.createElement('script'); s.src = '/i18n/en.js'; s.onload = s.onerror = ladaMain; document.head.appendChild(s);
  } else ladaMain();
})();
