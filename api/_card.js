// Datele și desenul cardului de profil (folosit de /api/og și /api/u)
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

export const SB_URL = 'https://bjonpwvdsbbpetfzuilc.supabase.co';
export const SB_KEY = 'sb_publishable_oFJ1VJIZ08hxabXVRYEHSA_2DK-vHBv'; // cheie publică (aceeași ca în config.js)
export const SITE = 'https://ladacudiscografii.com';

// public/data.js (indexul site-ului) e scris compact și se desface singur, deci îl rulăm în loc să-l citim ca JSON
let LADA = null;
export function lada() {
  if (!LADA) { const w = {}; new Function('window', readFileSync(join(process.cwd(), 'public', 'data.js'), 'utf8'))(w); LADA = w.LADA; }
  return LADA;
}

export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const cleanUser = u => String(u || '').toLowerCase().replace(/[^a-z0-9_.]/g, '').slice(0, 20);

export async function getProfile(uname, token) { // token = sesiunea proprietarului (vede și ce e privat)
  if (!uname) return null;
  const r = await fetch(`${SB_URL}/rest/v1/rpc/profile_view`, {
    method: 'POST', headers: { apikey: SB_KEY, Authorization: `Bearer ${token || SB_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ uname })
  });
  if (!r.ok) return null;
  const p = await r.json();
  return p && p.username ? p : null;
}

export function discCount(unl) { // câte discuri diferite are omul; cine n-a mai intrat de la insigne încă le are în forma veche
  const k = Object.keys(unl || {}), d = new Set(k.filter(x => x.startsWith('d-')).map(x => x.replace(/-\d$/, '')));
  return d.size || k.length;
}
export function summary(p, lang) {
  const out = [], en = lang === 'en';
  if (p.checks) {
    const n = Object.entries(p.checks).filter(([k, v]) => k.includes('-p-') && v && v.done !== false).length;
    out.push([n, en ? (n === 1 ? 'project listened to' : 'projects listened to') : n === 1 ? 'proiect ascultat' : 'proiecte ascultate']);
    const b = discCount(p.unl); if (b) out.push([b, en ? (b === 1 ? 'disc' : 'discs') : b === 1 ? 'disc' : 'discuri']);
  }
  if (p.friends != null) out.push([p.friends, en ? (p.friends === 1 ? 'friend' : 'friends') : p.friends === 1 ? 'prieten' : 'prieteni']);
  return out;
}

let FONTS = null;
export function fonts() {
  if (FONTS) return FONTS;
  const f = n => readFileSync(join(process.cwd(), 'public', 'fonts', n));
  FONTS = [
    { name: 'Anton', data: f('Anton-Regular.ttf'), weight: 400, style: 'normal' },
    { name: 'Manrope', data: f('manrope-500.ttf'), weight: 500, style: 'normal' }, // latin + latin-ext într-un singur fișier (ă, ș, ț)
    { name: 'Manrope', data: f('manrope-800.ttf'), weight: 800, style: 'normal' }
  ];
  return FONTS;
}

const AV_BASE = SB_URL + '/storage/v1/object/public/avatars/';
export async function avatarData(url) { // satori nu citește webp, deci îl trimitem doar dacă e jpg/png
  if (!url || !String(url).startsWith(AV_BASE)) return null; // doar poze din bucket-ul nostru
  try {
    const r = await fetch(url, { signal: AbortSignal.timeout(3000), redirect: 'error' }); if (!r.ok) return null;
    const t = (r.headers.get('content-type') || '').split(';')[0];
    if (!/image\/(png|jpe?g)/.test(t)) return null;
    return `data:${t};base64,${Buffer.from(await r.arrayBuffer()).toString('base64')}`;
  } catch (e) { return null; }
}

// @vercel/og 1.x desenează ca în CSS: marginile stau în afara lățimii și fundalurile „absolute” acoperă textul. Cardurile sunt gândite invers, deci spunem explicit.
const BAZA = { boxSizing: 'border-box', position: 'relative' };
export const h = (type, style, ...children) => ({ type, props: { style: { ...BAZA, ...style }, children: children.flat().filter(c => c !== null && c !== undefined && c !== false) } });
export const img = (src, style) => ({ type: 'img', props: { src, style: { ...BAZA, ...style } } });
const AC = '#5fd4ff';
// Iconițele tag-urilor sunt desenate (SVG 24×24), nu caractere: fontul de pe carduri nu are ✦ ★ ⚑ și ieșeau pătrățele
export const TAG = { founder: ['FOUNDER', 'M12 1.500c1 6.300 4.200 9.500 10.500 10.500-6.300 1-9.500 4.200-10.500 10.500-1-6.300-4.200-9.500-10.500-10.500 6.300-1 9.500-4.200 10.500-10.500z', 'linear-gradient(135deg,#ffe58a,#f5b83d)', '#1a1200'], og: ['OG', 'M12 2l3 6.600 7.200.8-5.400 4.800 1.500 7.100L12 17.700l-6.300 3.600 1.500-7.100L1.800 9.400 9 8.600z', '#2a2a33', '#f1efe9'], mod: ['MODERATOR', 'M5 2h2v1.500h12l-3 4.500 3 4.500H7V22H5z', '#2a2a33', '#f1efe9'] };
export const CHECK = 'data:image/svg+xml;base64,' + Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="#3ea6ff" d="M12 2l2.4 1.8 3-.2 1 2.8 2.6 1.6-.7 2.9L21.5 12l-1.2 2.7.7 2.9-2.6 1.6-1 2.8-3-.2L12 22l-2.4-1.8-3 .2-1-2.8L3 16l.7-2.9L2.5 12l1.2-2.7L3 6.4l2.6-1.6 1-2.8 3 .2z"/><path d="m8 12.2 2.7 2.7L16.2 9.4" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>').toString('base64');
export const LOGO = 'data:image/svg+xml;base64,' + Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><circle cx="32" cy="32" r="30" fill="#111"/><circle cx="32" cy="32" r="25" fill="none" stroke="#2a2a2a" stroke-width="1.5"/><circle cx="32" cy="32" r="20" fill="none" stroke="#2a2a2a" stroke-width="1.5"/><circle cx="32" cy="32" r="10" fill="#5fd4ff"/><circle cx="32" cy="32" r="2.5" fill="#111"/></svg>').toString('base64');

// „cur-<artist>” (ex. cur-yeat): curator de artist, în culoarea lui (numele și culoarea vin din public/data.js)
let _art = null;
const artist = k => {
  if (!_art) { try { _art = new Map(lada().artists.map(a => [a.key, { name: a.name, color: a.color }])); } catch { _art = new Map(); } }
  return _art.get(k);
};
const DISC = c => 'data:image/svg+xml;base64,' + Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><circle cx="16" cy="16" r="16" fill="#2c2c35"/><circle cx="16" cy="16" r="12.500" fill="#121217"/><circle cx="16" cy="16" r="9.500" fill="#25252d"/><circle cx="16" cy="16" r="6.500" fill="${c}"/><circle cx="16" cy="16" r="1.600" fill="#0b0b0d"/></svg>`).toString('base64');
export function tagPill(t, lang, icon, pad) {
  const a = String(t).startsWith('cur-') ? artist(String(t).slice(4)) : null;
  const st = { display: 'flex', alignItems: 'center', gap: 10, padding: pad, borderRadius: 99, fontSize: 20, fontWeight: 800, letterSpacing: 2 };
  if (a) return h('div', { ...st, background: '#0b0b0d', color: a.color, border: `2px solid ${a.color}` }, img(DISC(a.color), { width: 26, height: 26 }), (lang === 'en' ? `${a.name} curator` : `Curator ${a.name}`).toUpperCase());
  const [l, i, bg, fg] = (Object.hasOwn(TAG, t) && TAG[t]) || [String(t).toUpperCase(), '', '#2a2a33', '#f1efe9'];
  return h('div', { ...st, gap: 8, background: bg, color: fg }, icon && i ? img(`data:image/svg+xml;base64,${Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="${fg}" d="${i}"/></svg>`).toString('base64')}`, { width: 20, height: 20 }) : null, l);
}

// Desenul (1200×630) – același stil ca site-ul
export async function cardTree(p, lang) {
  const av = p ? await avatarData(p.avatar) : null;
  const name = p ? p.name : 'Lada cu discografii';
  const big = name.length > 14 ? (name.length > 20 ? 64 : 80) : 104;
  const stats = p ? summary(p, lang) : [];
  return h('div', { width: 1200, height: 630, display: 'flex', flexDirection: 'column', background: '#0b0b0d', color: '#f1efe9', fontFamily: 'Manrope', position: 'relative', padding: '46px 56px' },
    h('div', { position: 'absolute', top: -260, right: -200, width: 760, height: 760, borderRadius: 760, background: 'radial-gradient(circle, rgba(95,212,255,.30), rgba(95,212,255,0) 68%)', display: 'flex' }),
    h('div', { position: 'absolute', bottom: -300, left: -180, width: 640, height: 640, borderRadius: 640, background: 'radial-gradient(circle, rgba(255,90,140,.16), rgba(255,90,140,0) 70%)', display: 'flex' }),
    // colț stânga sus: logo + nume platformă
    h('div', { display: 'flex', alignItems: 'center', gap: 14 },
      img(LOGO, { width: 46, height: 46 }),
      h('div', { display: 'flex', fontFamily: 'Anton', fontSize: 30, letterSpacing: 1 }, h('span', { color: '#f1efe9' }, 'LADA'), h('span', { color: '#9a98a3', marginLeft: 10 }, 'CU DISCOGRAFII'))),
    // mijloc: avatar + nume
    h('div', { display: 'flex', alignItems: 'center', gap: 48, flex: 1 },
      av ? img(av, { width: 250, height: 250, borderRadius: 250, objectFit: 'cover', border: `7px solid ${AC}` })
         : h('div', { width: 250, height: 250, borderRadius: 250, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg,#5fd4ff,#c08cff)', color: '#000', fontFamily: 'Anton', fontSize: 130, border: `7px solid ${AC}` }, (name.trim()[0] || '?').toUpperCase()),
      h('div', { display: 'flex', flexDirection: 'column', flex: 1, minWidth: 0 },
        h('div', { display: 'flex', alignItems: 'center' },
          h('div', { fontFamily: 'Anton', fontSize: big, lineHeight: 1, textTransform: 'uppercase', display: 'flex' }, name),
          p && p.verified ? img(CHECK, { width: big * .55, height: big * .55, marginLeft: 14 }) : null),
        p ? h('div', { fontSize: 34, fontWeight: 800, color: AC, marginTop: 10, display: 'flex' }, '@' + p.username) : h('div', { fontSize: 30, color: '#9a98a3', marginTop: 10, display: 'flex' }, lang === 'en' ? 'Complete rap discographies, checked off album by album' : 'Discografii rap complete, bifate album cu album'),
        p && (p.tags || []).length ? h('div', { display: 'flex', gap: 10, marginTop: 16 }, (p.tags || []).map(t => tagPill(t, lang, false, '7px 16px'))) : null,
        stats.length ? h('div', { display: 'flex', gap: 34, marginTop: 26 }, stats.map(([n, l]) => h('div', { display: 'flex', flexDirection: 'column' }, h('div', { fontFamily: 'Anton', fontSize: 50, lineHeight: 1, display: 'flex' }, String(n)), h('div', { fontSize: 19, color: '#9a98a3', fontWeight: 500, display: 'flex' }, l)))) : null)),
    // colțurile de jos: link + logo
    h('div', { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
      h('div', { fontSize: 22, fontWeight: 800, color: AC, display: 'flex' }, p ? `ladacudiscografii.com/u/${p.username}` : 'ladacudiscografii.com'),
      h('div', { display: 'flex', alignItems: 'center', gap: 10, color: '#9a98a3', fontSize: 18, fontWeight: 800, letterSpacing: 2 }, 'LADA', img(LOGO, { width: 30, height: 30 }))));
}
