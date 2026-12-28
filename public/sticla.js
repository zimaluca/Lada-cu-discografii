/* Mișcările interfeței din sticlă. Nu știe nimic despre date: se uită doar la ce apare pe pagină (app.js desenează, sticla.js mișcă).
   Aici sunt: pastila care alunecă sub butonul ales, ferestrele care se deschid din locul apăsat, header-ul care prinde sticlă la scroll,
   coperta care zboară în pagina albumului, câte coperți încap pe un rând și treapta de efect potrivită telefonului. */
(function () {
  'use strict';
  var root = document.documentElement, body = document.body, layer = document.getElementById('layer'), top = document.getElementById('top'), tab = document.getElementById('tabbar'), app = document.getElementById('app');
  if (!layer || !top || !app || !window.MutationObserver) return;
  var lin = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function arc() { return window.CSS && CSS.supports && CSS.supports('transition-timing-function', 'linear(0,1)') ? getComputedStyle(root).getPropertyValue('--arc').trim() : 'cubic-bezier(.2,.9,.3,1.05)'; }
  function anima(e, c, o) { try { return e.animate(c, o); } catch (x) { return null; } }

  /* ---------- treapta de efect: complet, ușor (telefoane slabe, browserele din aplicații), oprit (alegerea omului) ---------- */
  var FXK = 'lada-sticla';
  function ales() { try { return localStorage.getItem(FXK) || ''; } catch (e) { return ''; } }
  function treapta() {
    var a = ales(); if (a === 'oprit') return 'oprit';
    if (/Instagram|FBAN|FBAV|FB_IAB|BytedanceWebview|musical_ly/i.test(navigator.userAgent)) return 'usor';
    if ((navigator.deviceMemory && navigator.deviceMemory <= 3) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2)) return 'usor';
    try { if (sessionStorage.getItem(FXK) === 'usor') return 'usor'; } catch (e) {}
    return 'complet';
  }
  root.dataset.fx = treapta();
  // la primul scroll măsor două secunde: dacă telefonul sare multe cadre, trec pe „ușor” până la următoarea vizită
  var masurat = false;
  function masoara() {
    if (masurat || root.dataset.fx !== 'complet') return; masurat = true;
    var t0 = 0, u = 0, n = 0, l = 0;
    requestAnimationFrame(function f(t) { if (!t0) t0 = t; else if (t - u < 400) { n++; if (t - u > 34) l++; } u = t; if (t - t0 < 2000) requestAnimationFrame(f); else if (!document.hidden && n > 15 && l / n > .35) { root.dataset.fx = 'usor'; try { sessionStorage.setItem(FXK, 'usor'); } catch (e) {} } });
  }

  /* ---------- lățimea reală a ferestrei, pentru fundalurile care ajung până la margini ---------- */
  var latV = 0;
  function lat() { ghirlanda(); var w = body.clientWidth; if (w && w !== latV) { latV = w; root.style.setProperty('--lat', w + 'px'); return true; } return false; }
  // cât ocupă header-ul și ghirlanda temei de sub el, ca bara cu taburi și titlurile să stea mai jos
  var ghV = '';
  function ghirlanda() { var z = +getComputedStyle(root).zoom || 1, r = top.getBoundingClientRect(), g = top.querySelector('.px-sus,.sarb-lights'), b = g && g.offsetParent !== null ? g.getBoundingClientRect().bottom - r.bottom : 0, h = Math.round(top.offsetHeight), v = Math.max(0, Math.round(b / z)); if (h + '/' + v === ghV) return; ghV = h + '/' + v; root.style.setProperty('--hd', h + 'px'); root.style.setProperty('--ghir', v + 'px'); }
  new MutationObserver(ghirlanda).observe(top, { childList: true }); new MutationObserver(ghirlanda).observe(root, { attributes: true, attributeFilter: ['class', 'data-tema'] });

  /* ---------- câte coperți încap pe un rând (pe telefon rămâne glisatul cu degetul) ---------- */
  function randuri() {
    var mic = innerWidth <= 760;
    $$('.strip', app).forEach(function (s) {
      var c = s.children, n = mic ? c.length : Math.max(3, Math.floor((s.clientWidth + 22) / (178 + 22))); n = Math.min(n, 8);
      if (mic) { for (var i = 0; i < c.length; i++) c[i].hidden = false; return; }
      if (c.length < n) n = Math.max(c.length, 6); s.style.setProperty('--n', n);
      for (i = 0; i < c.length; i++) c[i].hidden = i >= n;
    });
  }

  /* ---------- pastila care alunecă ---------- */
  var tine = {}; // unde era pastila înainte ca app.js să redeseneze bara
  function pastila(host, sel, cheie) {
    var on = host.querySelector(sel), p = host.querySelector(':scope>.pic');
    if (!on || !on.offsetWidth) { if (p) p.remove(); if (cheie) delete tine[cheie]; return; }
    var x = on.offsetLeft, y = on.offsetTop, w = on.offsetWidth, h = on.offsetHeight, v = cheie && tine[cheie], nou = !p;
    if (nou) { p = document.createElement('i'); p.className = 'pic fara'; p.setAttribute('aria-hidden', 'true'); host.insertBefore(p, host.firstChild); if (v) { p.style.cssText = v; void p.offsetWidth; } }
    var css = 'width:' + w + 'px;height:' + h + 'px;transform:translate(' + x + 'px,' + y + 'px)'; if (on.style.getPropertyValue('--c')) css += ';--c:' + on.style.getPropertyValue('--c');
    if (p.style.cssText.replace(/\s/g, '') === css.replace(/\s/g, '')) { if (nou) p.classList.remove('fara'); return; }
    if (nou && v) { p.classList.remove('fara'); }
    p.style.cssText = css; if (cheie) tine[cheie] = css; if (nou && !v) { void p.offsetWidth; p.classList.remove('fara'); }
  }
  function vezi(t) { var on = t.querySelector('.tab.on'); if (on && t.scrollWidth > t.clientWidth + 4) { var x = on.offsetLeft - (t.clientWidth - on.offsetWidth) / 2; if (Math.abs(t.scrollLeft - Math.max(0, x)) > 8) t.scrollTo({ left: x, behavior: lin.matches ? 'auto' : 'smooth' }); } }
  function pastile() {
    pastila(document.getElementById('nav'), ':scope>.on', 'nav'); if (tab) pastila(tab, ':scope>.on', 'tab');
    $$('.tabr').forEach(function (t) { pastila(t, ':scope>.tab.on', 'tabs' + location.hash.split('/')[2]); vezi(t); });
    $$('.seg').forEach(function (s) { pastila(s, ':scope>.on', 'seg' + s.textContent); });
  }
  function faraMiscare(f) { $$('.pic').forEach(function (p) { p.classList.add('fara'); }); f(); void body.offsetWidth; $$('.pic').forEach(function (p) { p.classList.remove('fara'); }); }

  /* ---------- când app.js schimbă ceva pe pagină ---------- */
  // se face pe loc (nu la cadrul următor), ca tranziția dintre pagini să prindă pastila deja așezată
  function dupa() { lat(); randuri(); pastile(); }
  var RAD = [document.getElementById('nav'), tab, app, layer], CAUT = '.seg,.tabs,.strip';
  function conteaza(m) {
    var t = m.target; if (m.type === 'attributes') return /(^|\s)(tab|seg|nl)(\s|$)/.test(t.className) || (t.parentNode && t.parentNode.matches && t.parentNode.matches('#nav,#tabbar,.seg,.tabr') && !t.classList.contains('pic'));
    for (var i = 0; i < m.addedNodes.length; i++) { var n = m.addedNodes[i]; if (n.nodeType !== 1 || /(^|\s)(pic|stropi)(\s|$)/.test(n.className)) continue; if (RAD.indexOf(t) >= 0 || n.matches(CAUT) || n.querySelector(CAUT)) return true; }
    return false;
  }
  var obs = new MutationObserver(function (l) { if (l.some(conteaza)) dupa(); });
  [document.getElementById('nav'), tab, app, layer].forEach(function (e) { if (e) obs.observe(e, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] }); });
  if (window.ResizeObserver) new ResizeObserver(function () { if (lat()) faraMiscare(function () { randuri(); pastile(); }); }).observe(body); else addEventListener('resize', dupa);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { faraMiscare(pastile); });

  /* ---------- ferestrele se deschid din locul apăsat și se închid scurt ---------- */
  var ap = null, apT = 0, tr = 0;
  addEventListener('pointerdown', function (e) { var b = e.target.closest && e.target.closest('button,a,.row,.card,[data-open]'); var r = (b || e.target).getBoundingClientRect(); ap = { x: Math.min(r.right, Math.max(r.left, e.clientX)), y: r.top + r.height / 2 }; apT = Date.now(); }, true);
  addEventListener('hashchange', function () { tr = Date.now(); }, true);
  function deschide(o) {
    if (lin.matches) return; var w = o.querySelector('.dlg,.menu,.mega,.shr,.pedit,.sht'); if (!w || w.closest('.onb')) return;
    var b = w.getBoundingClientRect(), prins = ap && Date.now() - apT < 900, e = arc();
    if (w.classList.contains('sht')) { anima(w, [{ transform: 'translateY(100%)' }, { transform: 'none' }], { duration: 420, easing: e }); }
    else if (w.matches('.menu,.mega')) { w.style.transformOrigin = (prins ? Math.max(0, Math.min(b.width, ap.x - b.left)) : b.width / 2) + 'px 0px'; anima(w, [{ transform: getComputedStyle(w).transform === 'none' ? 'scale(.78)' : 'translateX(-50%) scale(.94)', opacity: 0 }, { opacity: 1, offset: .35 }, { transform: getComputedStyle(w).transform === 'none' ? 'none' : 'translateX(-50%)', opacity: 1 }], { duration: 360, easing: e }); return; }
    else { var x = prins ? (ap.x - (b.left + b.width / 2)) * .5 : 0, y = prins ? (ap.y - (b.top + b.height / 2)) * .5 : 24; anima(w, [{ transform: 'translate(' + x + 'px,' + y + 'px) scale(' + (prins ? .6 : .95) + ')', opacity: 0 }, { opacity: 1, offset: .3 }, { transform: 'none', opacity: 1 }], { duration: 440, easing: e }); }
    anima(o, [{ backgroundColor: 'rgb(4 4 8/0)' }, {}], { duration: 260 });
  }
  function umbra(o) { // app.js scoate fereastra pe loc; las o copie care se stinge
    if (lin.matches || Date.now() - tr < 250 || o.classList.contains('onb') || layer.firstElementChild) return;
    var w = o.querySelector('.dlg,.menu,.mega,.shr,.sht'); if (!w || w.querySelector('input:focus,video')) return;
    var g = o.cloneNode(true); g.setAttribute('aria-hidden', 'true'); g.inert = true; g.style.cssText += ';position:fixed;inset:0;z-index:59;pointer-events:none;animation:none'; $$('[id]', g).forEach(function (x) { x.removeAttribute('id'); }); body.appendChild(g);
    w = g.querySelector('.dlg,.menu,.mega,.shr,.sht'); w.style.animation = 'none'; var tx = getComputedStyle(w).transform; tx = tx === 'none' ? '' : tx + ' ';
    anima(g, [{}, { backgroundColor: 'rgb(4 4 8/0)' }], { duration: 170, fill: 'forwards' });
    var a = anima(w, [{}, w.classList.contains('sht') ? { transform: 'translateY(100%)' } : { transform: tx + 'scale(.95)', opacity: 0 }], { duration: 170, easing: 'cubic-bezier(.4,0,1,1)', fill: 'forwards' });
    if (a) a.onfinish = function () { g.remove(); }; setTimeout(function () { g.remove(); }, 400);
  }
  new MutationObserver(function (l) { var add = null, rem = null; l.forEach(function (m) { m.addedNodes.forEach(function (n) { if (n.classList && n.classList.contains('ovl')) add = n; }); m.removedNodes.forEach(function (n) { if (n.classList && n.classList.contains('ovl')) rem = n; }); }); if (add && add.isConnected && !rem) deschide(add); else if (rem && !layer.firstElementChild) umbra(rem); }).observe(layer, { childList: true });

  /* ---------- coperta zboară în pagina albumului (route() pornește deja o tranziție) ---------- */
  document.addEventListener('click', function (e) {
    var c = e.target.closest && e.target.closest('.card[data-open]'); if (!c || e.target.closest('[data-tick],[data-play]') || !document.startViewTransition || lin.matches) return;
    $$('.cov').forEach(function (x) { x.style.viewTransitionName = ''; }); var v = c.querySelector('.cov'); if (v) { v.style.viewTransitionName = 'coperta'; setTimeout(function () { v.style.viewTransitionName = ''; }, 1500); }
  }, true);

  /* ---------- inima și bifa ---------- */
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.hk,.ck'); if (!b || lin.matches) return;
    var k = b.dataset.like || b.dataset.tick, s = b.dataset.like ? '[data-like]' : b.dataset.tick ? '.ck[data-tick]' : null;
    setTimeout(function () { // după ce app.js a schimbat starea (uneori redesenează rândul)
      var n = b.isConnected ? b : s && $$(s).find(function (x) { return (x.dataset.like || x.dataset.tick) === k; }); if (!n) return;
      if (!(n.classList.contains('hk') ? n.classList.contains('on') : n.closest('.done'))) return;
      var v = n.querySelector('svg'); if (v) anima(v, [{ transform: 'scale(.4)' }, { transform: 'none' }], { duration: 480, easing: window.CSS && CSS.supports('transition-timing-function', 'linear(0,1)') ? getComputedStyle(root).getPropertyValue('--arc2').trim() : 'cubic-bezier(.2,1.4,.4,1)' });
      if (n.classList.contains('hk')) { var o = document.createElement('span'); o.className = 'stropi'; for (var i = 0; i < 7; i++) { var d = document.createElement('i'); d.style.setProperty('--u', i * 51 + 'deg'); o.appendChild(d); } n.appendChild(o); setTimeout(function () { o.remove(); }, 700); }
    }, 0);
  });

  /* ---------- scroll: header-ul prinde sticlă când trece ceva pe sub el, bara de jos se strânge la coborâre ---------- */
  var ult = 0, sc = 0;
  function derul() { sc = 0; var y = window.scrollY; top.classList.toggle('jos', y > 14); if (tab && Math.abs(y - ult) > 6) { tab.classList.toggle('mic', y > ult && y > 120); ult = y; } }
  addEventListener('scroll', function () { if (!sc) sc = requestAnimationFrame(derul); masoara(); }, { passive: true });

  /* ---------- „Mai puțină transparență” din meniul contului ---------- */
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-act="sticla"]'); if (!b) return; e.preventDefault();
    try { if (ales() === 'oprit') localStorage.removeItem(FXK); else localStorage.setItem(FXK, 'oprit'); } catch (x) {} root.dataset.fx = treapta();
  }, true);
  dupa(); derul();
})();
