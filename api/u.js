// /u/username: pagină mică cu previzualizare (WhatsApp, Instagram, Discord), apoi trimite omul în aplicație
import { getProfile, summary, esc, cleanUser, SITE } from './_card.js';

export async function GET(request) {
  const q = new URL(request.url).searchParams, u = cleanUser(q.get('name')), en = q.get('l') === 'en'; // ?l=en: link trimis de cineva care folosește site-ul în engleză
  const app = en ? '/en#/u/' : '/#/u/';
  let p = null;
  try { p = await getProfile(u); } catch (e) { p = null; }
  const title = p ? `${p.name} (@${p.username}) ${en ? 'on' : 'pe'} Lada cu discografii` : 'Lada cu discografii';
  const st = p ? summary(p, en ? 'en' : 'ro').map(([n, l]) => `${n} ${l}`).join(' · ') : '';
  const desc = p ? `${p.bio ? p.bio + ' · ' : ''}${st ? st + '. ' : ''}${en ? `See what ${p.name} has been playing from their favorite rappers' discographies.` : `Vezi ce a ascultat ${p.name} din discografiile rapperilor preferați.`}` : en ? 'Complete rap discographies, checked off album by album.' : 'Discografii rap complete, bifate album cu album.';
  const img = `${SITE}/api/og?u=${encodeURIComponent(u)}${p && p.avatar ? '&v=' + encodeURIComponent((p.avatar.split('v=')[1] || '').slice(0, 16)) : ''}${en ? '&l=en' : ''}`;
  const html = `<!DOCTYPE html><html lang="${en ? 'en' : 'ro'}"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="robots" content="noindex">
<meta property="og:type" content="profile">
<meta property="og:site_name" content="Lada cu discografii">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${SITE}/u/${esc(u)}${en ? '?l=en' : ''}">
<meta property="og:image" content="${esc(img)}">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(desc)}">
<meta name="twitter:image" content="${esc(img)}">
<meta name="theme-color" content="#0b0b0d">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<meta http-equiv="refresh" content="0;url=${app}${esc(u)}">
</head><body style="background:#0b0b0d;color:#f1efe9;font-family:sans-serif"><p><a href="${app}${esc(u)}" style="color:#5fd4ff">${esc(title)}</a></p></body></html>`;
  return new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'public, max-age=0, s-maxage=300' } });
}
