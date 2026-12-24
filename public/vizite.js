/* Numără vizitele cu Vercel Web Analytics (fără cookie-uri), ca să știm câți oameni intră și de unde.
   Trimite doar numele paginii: fără username-uri, fără căutări, fără ce e după „?” (acolo pot ajunge coduri de login).
   Cine nu vrea să fie numărat are un buton în /confidentialitate (cheia „lada-nenumarat” din localStorage). */
(function () {
  if (location.hostname !== 'ladacudiscografii.com') return; // nu și local sau pe preview
  var off = function () { try { return localStorage.getItem('lada-nenumarat') === '1'; } catch (e) { return false; } };
  if (off()) return;
  var PAG = { al: 'album', gen: 'generatie', stats: 'statistici', top: 'top', vs: 'comparatii', discuri: 'discuri', insigne: 'discuri', prieteni: 'prieteni', u: 'profil', blind: 'blind-test', joaca: 'joaca', zi: 'piesa-zilei', duel: 'duel', cate: 'cate-din-10', trasee: 'trasee', harta: 'harta' };
  function pagina() {
    var p = location.pathname.replace(/\/+$/, '') || '/';
    if (/^\/u(\/|$)/.test(p)) return '/app/profil';
    if (p !== '/' && p !== '/en') return p; // paginile de artist, confidențialitate
    var h = location.hash, m = /^#\/([a-z]+)(?:\/([a-z0-9-]+))?/.exec(h), en = p === '/en' ? '/en' : '';
    if (!m) return p;
    if (m[1] === 'a' && m[2]) return en + '/app/artist/' + m[2];
    return PAG[m[1]] ? en + '/app/' + PAG[m[1]] : p;
  }
  window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };
  window.va('beforeSend', function (ev) {
    if (off()) return null;
    try { var u = new URL(ev.url, location.origin); ev.url = u.origin + u.pathname.replace(/^\/u\/.*/, '/app/profil'); } catch (e) { return null; }
    return ev;
  });
  var ultima = '';
  function trimite() {
    var p = pagina();
    if (p === ultima) return;
    ultima = p;
    window.va('pageview', { path: p, route: p });
  }
  trimite();
  addEventListener('hashchange', trimite);
  var s = document.createElement('script');
  s.defer = true;
  s.src = '/_vercel/insights/script.js';
  s.setAttribute('data-disable-auto-track', '1');
  document.head.appendChild(s);
})();
