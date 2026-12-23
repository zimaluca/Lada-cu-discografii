/* Efecte pixelate de Crăciun (tema „craciun”): instalație de lumini sub antet, zăpadă pixelată, bradul și Nașterea Domnului pe Acasă.
   Comutator unic: window.LADA_SEASON.festive din config.js (false = fără lumini, zăpadă și căciuli).
   Butonul din banda temei (html.fx-off) le oprește instant, fără reload; prefers-reduced-motion oprește mișcarea. */
(function () {
  'use strict';
  var root = document.documentElement;
  var festive = !(window.LADA_SEASON && window.LADA_SEASON.festive === false);
  root.classList.toggle('season-off', !festive);
  if (!festive || root.dataset.tema !== 'craciun') return;
  var header = document.getElementById('top');
  if (!header || !window.requestAnimationFrame || !document.createElement('canvas').getContext) return;

  var reduceMq = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };

  /* ---------- instalația de lumini: canvas mic, mărit cu pixeli întregi (image-rendering: pixelated) ---------- */
  var BULB_PX = 2;      // 1 pixel logic = 2×2 px pe ecran
  var LIGHTS_H = 13;    // înălțime logică (26 px pe ecran), cât să atârne becurile sub antet
  var STEP = 10;        // distanța dintre becuri, în pixeli logici (20 px pe ecran)
  var PAL = [
    ['#ff5964', '#ffd3d7', '#a83843', '#4d1d24'], // roșu
    ['#ffd24a', '#fff1bd', '#a8862a', '#4d3c12'], // auriu
    ['#4ce08a', '#c7f8da', '#2e9159', '#143d29'], // verde
    ['#5fb8ff', '#d0ebff', '#3a7bb0', '#12324d'], // albastru
    ['#ff8a4c', '#ffe0ce', '#a8572c', '#4a2612'], // portocaliu
    ['#e58cff', '#f5d9ff', '#9954b5', '#3a1c47']  // violet
  ];

  var lc = document.createElement('canvas');
  lc.className = 'sarb-lights';
  lc.setAttribute('aria-hidden', 'true');
  header.appendChild(lc);
  var lctx = lc.getContext('2d');
  var lW = 0, bulbs = [];

  function sizeLights() {
    var w = Math.max(STEP, Math.floor(header.clientWidth / BULB_PX));
    if (w === lW) return;
    lW = w;
    lc.width = lW;
    lc.height = LIGHTS_H;
    lc.style.width = (lW * BULB_PX) + 'px';
    lc.style.height = (LIGHTS_H * BULB_PX) + 'px';
    var n = Math.max(1, Math.floor(lW / STEP));
    var start = Math.floor((lW - (n - 1) * STEP) / 2);
    bulbs = [];
    for (var i = 0; i < n; i++) bulbs.push([start + i * STEP, PAL[i % PAL.length]]);
  }

  function drawLights(frame) {
    if (!lctx || !lW) return;
    var light = root.dataset.theme === 'light';
    var wire = light ? '#b9b2a4' : '#4a4a5a';
    var cord = light ? '#8e887c' : '#6e6e80';
    var socket = light ? '#8c867a' : '#55556a';
    lctx.clearRect(0, 0, lW, LIGHTS_H);
    // firul atârnă în mici festoane între becuri (agățat chiar de marginea de jos a antetului)
    if (bulbs.length) {
      var first = bulbs[0][0], last = bulbs[bulbs.length - 1][0];
      lctx.fillStyle = wire;
      for (var x = 0; x < lW; x++) {
        var sag = 0;
        if (x >= first && x <= last) {
          var m = ((x - first) % STEP + STEP) % STEP, d = Math.min(m, STEP - m);
          if (d >= 3) sag = 1;
        }
        lctx.fillRect(x, 1 + sag, 1, 1);
      }
    }
    for (var i = 0; i < bulbs.length; i++) {
      var cx = bulbs[i][0], c = bulbs[i][1];
      lctx.fillStyle = cord;
      lctx.fillRect(cx, 2, 1, 2);                           // cordonul care atârnă de fir
      lctx.fillStyle = socket;
      lctx.fillRect(cx - 1, 4, 2, 2);                       // dulie
      var ph = frame < 0 ? 0 : (frame + i) % 6;             // val de lumină care aleargă
      var on = ph < 3, mid = ph === 3 || ph === 4;
      lctx.fillStyle = on ? c[0] : mid ? c[2] : c[3];
      lctx.fillRect(cx - 1, 6, 3, 1);                       // capac
      lctx.fillRect(cx - 2, 7, 5, 4);                       // corpul globului
      lctx.fillRect(cx - 1, 11, 3, 1);                      // baza
      if (on) {
        lctx.fillStyle = c[1];
        lctx.fillRect(cx - 2, 7, 1, 2);                     // reflex pixelat
        lctx.fillRect(cx - 1, 7, 1, 1);
        lctx.fillStyle = c[2];
        lctx.fillRect(cx - 3, 8, 1, 1);                     // scânteie
        lctx.fillRect(cx + 3, 9, 1, 1);
      } else if (mid) {
        lctx.fillStyle = c[0];
        lctx.fillRect(cx - 2, 7, 1, 2);
      }
    }
  }

  /* ---------- bradul și Nașterea Domnului (108×56 pixeli logici) ---------- */
  var SC_W = 108, SC_H = 56, T0 = Date.now();
  var MARIA = ['...bbb...', '..bbbbb..', '..bbfff..', '..bbfkf..', '..bbfff..', '.bbbwwb..', '.bbbwwbb.', 'bbbBbwffb', 'bbbBbbffb', 'bbbBbbbb.', 'bbbBbbbb.', 'bbBBbbbbb', 'bbBbbbbbb'];
  var IOSIF = ['..hhhh...', '.hhhhhh..', '.fffhhh..', '.fkfhh...', '.hhfhh...', '..hhhmm..', '.mmcmmmm.', '.mmcmmMmm', 'ffmcmmMmm', '.mmcmmMmm', '.mmcmmMmm', '.mmcmmMm.', '.mmcmmMm.', '.mmcmmMm.', 'mmmcmmMmm', 'mmmcmmMmm'];
  var IESLE = ['...fff.........', '..ffkffwwwww...', '..ffffwwwwwwww.', 'yYyyYyyyYyyyYyy', '.nnnnnnnnnnnnn.', '..nNnnnNnnnNn..', '...n.......n...', '..n.........n..'];
  var OAIE = ['..wwwwww..', '.wwwwwwwkk', 'wwwwwwwwkk', 'wwwwwwwwk.', '.wwwwwww..', '..k...k...', '..k...k...'];
  var BOU = ['y.y.........', 'ooo.........', 'okoooooooo..', 'ooooooooooo.', 'ppoooooOoooo', '..oooooOoooo', '..oOooooOooo', '..oo.....oo.'];
  function pixeli(x, r, pal, a, b) { for (var j = 0; j < r.length; j++) for (var i = 0; i < r[j].length; i++) { var c = pal[r[j].charAt(i)]; if (c) { x.fillStyle = c; x.fillRect(a + i, b + j, 1, 1); } } }
  function p1(x, c, a, b, w, h) { x.fillStyle = c; x.fillRect(Math.round(a), Math.round(b), w || 1, h || 1); }
  function steaua(x, cx, cy, r, t) {
    var a0 = x.globalAlpha, q = .75 + .25 * Math.sin(t * 2.2);
    x.globalAlpha = a0 * .16 * q; for (var j = -r - 3; j <= r + 3; j++) { var w = Math.floor(Math.sqrt((r + 3) * (r + 3) - j * j)); p1(x, '#ffe9a3', cx - w, cy + j, w * 2 + 1); }
    x.globalAlpha = a0;
    for (var k = 0; k <= r; k++) { var c = k < r * .5 ? '#fff8dc' : '#ffd84c', g = k < r * .4 ? 1 : 0; p1(x, c, cx - g, cy - k, 1 + g * 2); p1(x, c, cx - g, cy + k, 1 + g * 2); if (k <= r * .8) { p1(x, c, cx - k, cy); p1(x, c, cx + k, cy); } if (k <= r * .45) { p1(x, '#ffe27a', cx - k, cy - k); p1(x, '#ffe27a', cx + k, cy - k); p1(x, '#ffe27a', cx - k, cy + k); p1(x, '#ffe27a', cx + k, cy + k); } }
  }
  function brad(x, X, Y, t) { // X = mijlocul trunchiului, Y = pământul
    p1(x, '#6b4229', X - 2, Y - 5, 5, 5); p1(x, '#4c2e1c', X + 1, Y - 5, 2, 5);
    [[Y - 5, 16, 15], [Y - 16, 13, 13], [Y - 26, 9, 11]].forEach(function (e) {
      for (var k = 0; k < e[2]; k++) {
        var w = Math.round(e[1] * (1 - k / e[2])), y = e[0] - k; p1(x, '#1f7a45', X - w, y, w * 2 + 1); p1(x, '#2f9e5c', X - w, y, Math.max(1, Math.round(w * .7))); p1(x, '#165a33', X + Math.round(w * .55), y, Math.max(1, Math.ceil(w * .45)));
        if (k === 0) for (var i = -w; i <= w; i += 4) p1(x, '#165a33', X + i, y + 1, 2);
        if (k === 1) for (i = -w; i <= w; i += 6) p1(x, '#eef6ff', X + i, y, 3);
      }
    });
    var B = [[-11, -8, 0], [-5, -10, 1], [2, -8, 2], [9, -9, 3], [-7, -18, 4], [0, -19, 0], [7, -18, 5], [-3, -28, 2], [4, -29, 1], [-1, -13, 5], [5, -14, 4], [-9, -13, 3], [0, -24, 3], [-4, -22, 5]];
    B.forEach(function (b, i) { var on = (Math.floor(t * 2) + i) % 3 !== 0, c = PAL[b[2]]; p1(x, on ? c[0] : c[2], X + b[0], Y + b[1], 2, 2); if (on) p1(x, c[1], X + b[0], Y + b[1]); });
    steaua(x, X, Y - 38, 3, t);
    [[-14, 6, 5, '#e2283a', '#ffd84c'], [-7, 5, 4, '#3a7bd5', '#ffffff'], [6, 7, 6, '#7c4fd0', '#ffd84c']].forEach(function (c) { p1(x, c[3], X + c[0], Y - c[2], c[1], c[2]); p1(x, c[4], X + c[0] + Math.floor(c[1] / 2), Y - c[2], 1, c[2]); p1(x, c[4], X + c[0], Y - c[2] + 1, c[1], 1); });
  }
  function nasterea(x, X, Y, t) { // X = stânga staulului, Y = pământul; 60 pixeli lățime
    var i, k, a0 = x.globalAlpha, M = X + 30, cald = .85 + .15 * Math.sin(t * 5) * Math.sin(t * 3.1);
    for (k = 0; k < 25; k++) { var w = k < 3 ? 0 : 23; if (w) p1(x, '#3a2418', M - w, Y - k, w * 2 + 1); }
    for (i = -23; i <= 23; i += 6) p1(x, '#2c1a10', M + i, Y - 24, 1, 21); // scândurile din spate
    [[17, .18], [12, .22], [7, .28]].forEach(function (l) { x.globalAlpha = a0 * l[1] * cald; for (var j = -l[0]; j <= 5; j++) { var q = Math.floor(Math.sqrt(l[0] * l[0] - j * j)); p1(x, '#ffc861', M - q, Y - 7 + j, q * 2 + 1); } }); x.globalAlpha = a0;
    p1(x, '#7a4f30', M - 25, Y - 25, 3, 25); p1(x, '#5a3820', M - 23, Y - 25, 1, 25); p1(x, '#7a4f30', M + 23, Y - 25, 3, 25); p1(x, '#5a3820', M + 25, Y - 25, 1, 25);
    for (k = 0; k < 30; k++) { var y = Y - 37 + Math.floor(k * .46); [-1, 1].forEach(function (s) { p1(x, k % 5 ? '#c79345' : '#a8752f', M + s * k, y, 1, 4); p1(x, '#eef6ff', M + s * k, y - 1, 1, k % 7 === 3 ? 2 : 1); p1(x, '#6b4229', M + s * k, y + 4); }); }
    for (k = -24; k <= 24; k++) p1(x, k % 3 ? '#d9b45a' : '#b98f3c', M + k, Y - 1, 1, 2); // paie
    pixeli(x, BOU, { o: '#8a5a3a', O: '#6b4229', y: '#e8dcc0', k: '#1b1210', p: '#c99a80' }, M - 24 + 2, Y - 9);
    pixeli(x, MARIA, { b: '#3f74d6', B: '#2d57a8', f: '#f0c39c', k: '#3a2418', w: '#f6f2ea' }, M - 15, Y - 13);
    p1(x, '#a87b48', M + 7, Y - 17, 1, 17); pixeli(x, IOSIF, { h: '#5a3a26', f: '#e6b48a', k: '#2a1a12', m: '#6f9150', M: '#547038', c: '#e6cf9a' }, M + 7, Y - 16);
    x.globalAlpha = a0 * (.75 + .2 * Math.sin(t * 1.8)); [[-6, -9], [-6, -10], [-5, -11], [-4, -12], [-3, -12], [-2, -12], [-1, -11], [0, -10], [0, -9]].forEach(function (h) { p1(x, '#ffe27a', M + h[0], Y + h[1]); }); x.globalAlpha = a0;
    pixeli(x, IESLE, { f: '#f6cfac', k: '#6b4a34', w: '#ffffff', y: '#e8c55a', Y: '#c79a34', n: '#7a4f30', N: '#5a3820' }, M - 7, Y - 8);
    for (k = 0; k < 9; k++) { x.globalAlpha = a0 * .1; p1(x, '#ffe9a3', M - 1 - Math.floor(k / 3), Y - 35 + k * 3, 3 + Math.floor(k / 3) * 2, 3); } x.globalAlpha = a0;
    pixeli(x, OAIE, { w: '#f3efe6', k: '#3a3036' }, M + 27, Y - 7 + (Math.sin(t * 1.3) > .8 ? 1 : 0));
    steaua(x, M, Y - 42, 6, t);
  }
  function scena(x, X, Y, t) {
    var i, w; for (i = 0; i < 4; i++) { w = SC_W - i * 6; p1(x, i ? '#cfdff2' : '#eef6ff', X + 3 * i, Y + SC_H - 4 + i, w); }
    brad(x, X + 18, Y + SC_H - 4, t); nasterea(x, X + 40, Y + SC_H - 4, t);
  }
  // sceneta se redesenează doar de ~8 ori pe secundă, apoi se copiază ca imagine
  var scC = null, scT = -1;
  function scenaImg() {
    var n = reduceMq.matches ? 0 : Math.floor((Date.now() - T0) / 125);
    if (!scC) { scC = document.createElement('canvas'); scC.width = SC_W; scC.height = SC_H; }
    if (n !== scT) { scT = n; var x = scC.getContext('2d'); x.clearRect(0, 0, SC_W, SC_H); scena(x, 0, 0, n / 8 + 1); }
    return scC;
  }
  // locul liber din pagina Acasă; dacă nu încape (telefon, ferestre înguste), sceneta se mută în bandă
  var inBanda = null;
  function locScena() {
    if (document.body.dataset.page !== 'home') return null;
    var h = document.querySelector('.hero h1'), c = document.querySelector('.hero .ring'); if (!h || !c) return null;
    var e = h.querySelector('em') || h, d = document.createRange(); d.selectNodeContents(e);
    // p = cât ține un pixel desenat pe ecran (pe monitoare mari pagina e mărită cu zoom)
    var a = d.getBoundingClientRect().right, k = c.getBoundingClientRect(), p = sc.getBoundingClientRect().width / sW || SNOW_PX, ok = k.left - a >= SC_W * p + 8 && k.top < h.getBoundingClientRect().bottom;
    if (ok === inBanda || inBanda === null) { inBanda = !ok; root.classList.toggle('sc-banda', inBanda); scenaBanda(); }
    return ok ? { x: (a + k.left) / 2, y: (k.top + k.bottom) / 2, p: p } : null;
  }
  // altfel, sceneta stă în banda de pe Acasă
  function scenaBanda() {
    var c = document.querySelector('.tema-sc'); if (!c) return;
    if (c.width !== SC_W) { c.width = SC_W; c.height = SC_H; c.style.width = SC_W * 3 + 'px'; }
    if (!c.offsetParent) return; var x = c.getContext('2d'); x.clearRect(0, 0, SC_W, SC_H); x.drawImage(scenaImg(), 0, 0);
  }

  /* ---------- zăpada pixelată: canvas la rezoluție mică, fix în spatele conținutului ---------- */
  var SNOW_PX = 3;
  var sc = document.createElement('canvas');
  sc.className = 'sarb-snow';
  sc.setAttribute('aria-hidden', 'true');
  document.body.appendChild(sc);
  var sctx = sc.getContext('2d');
  var SNOW_COL = {
    dark: ['rgba(255,255,255,.9)', 'rgba(222,238,255,.78)', 'rgba(188,218,255,.62)'],
    light: ['rgba(104,132,164,.72)', 'rgba(126,152,182,.62)', 'rgba(148,172,198,.5)']
  };
  var sW = 0, sH = 0, flakes = [];

  function sizeSnow() {
    var w = Math.max(1, Math.floor(root.clientWidth / SNOW_PX));
    var h = Math.max(1, Math.floor((window.innerHeight || root.clientHeight) / SNOW_PX));
    if (w === sW && h === sH) return; // s-a schimbat doar lungimea paginii: fulgii rămân unde sunt
    sW = w; sH = h;
    sc.width = sW;
    sc.height = sH;
    sc.style.width = (sW * SNOW_PX) + 'px';
    sc.style.height = (sH * SNOW_PX) + 'px';
    var n = Math.min(96, Math.max(28, Math.round(sW * sH / 220)));
    // fulgii existenți își păstrează locul; se adaugă sau se scot doar cât cere noua mărime
    flakes = flakes.filter(function (f) { return f.x <= sW && f.y <= sH; }).slice(0, n);
    for (var i = flakes.length; i < n; i++) flakes.push({
      x: Math.random() * sW,
      y: Math.random() * sH,
      s: Math.random() < 0.22 ? 2 : 1,
      v: 5 + Math.random() * 11,
      d: (Math.random() - 0.5) * 3.2,
      ph: Math.random() * 6.283,
      c: i % 3
    });
  }

  function drawSnow(dt) {
    if (!sctx || !sW) return;
    var pal = SNOW_COL[root.dataset.theme === 'light' ? 'light' : 'dark'];
    sctx.clearRect(0, 0, sW, sH);
    // bradul și staulul stau în locul gol dintre titlu și cerc și merg odată cu pagina
    var l = locScena();
    if (l && l.y / l.p > -SC_H) sctx.drawImage(scenaImg(), Math.round(l.x / l.p - SC_W / 2), Math.round(l.y / l.p - SC_H / 2));
    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i];
      if (dt > 0) {
        f.y += f.v * dt;
        f.x += (f.d + Math.sin(f.y * 0.07 + f.ph) * 1.2) * dt;
        if (f.y > sH + 2) { f.y = -2; f.x = Math.random() * sW; }
        if (f.x < -2) f.x += sW + 4;
        else if (f.x > sW + 2) f.x -= sW + 4;
      }
      sctx.fillStyle = pal[f.c];
      sctx.fillRect(Math.floor(f.x), Math.floor(f.y), f.s, f.s);
    }
  }

  /* ---------- o singură buclă pentru amândouă; se oprește cu fx-off / fila ascunsă / reduced-motion ---------- */
  var raf = 0, lastL = 0, lastS = 0, frame = 0;
  function active() { return !root.classList.contains('fx-off') && !document.hidden; }

  function loop(t) {
    raf = 0;
    if (!active() || reduceMq.matches) return;
    if (t - lastL >= 120) { lastL = t; frame++; drawLights(frame); scenaBanda(); }
    var dt = lastS ? Math.min(0.05, (t - lastS) / 1000) : 0;
    lastS = t;
    drawSnow(dt);
    raf = requestAnimationFrame(loop);
  }

  function sync() {
    if (!active()) {
      if (raf) { cancelAnimationFrame(raf); raf = 0; }
      return;
    }
    if (reduceMq.matches) {
      if (raf) { cancelAnimationFrame(raf); raf = 0; }
      drawLights(-1); // lumini aprinse, nemișcate; zăpada e ascunsă din CSS
      return;
    }
    if (!raf) { lastL = 0; lastS = 0; raf = requestAnimationFrame(loop); }
  }

  var lastTheme = root.dataset.theme;
  if (window.MutationObserver) {
    new MutationObserver(function () {
      if (root.dataset.theme !== lastTheme) {
        lastTheme = root.dataset.theme;
        drawLights(reduceMq.matches ? -1 : frame);
        if (!reduceMq.matches) drawSnow(0);
      }
      sync();
    }).observe(root, { attributes: true, attributeFilter: ['class', 'data-theme'] });
  }
  document.addEventListener('visibilitychange', sync);
  if (reduceMq.addEventListener) reduceMq.addEventListener('change', sync);
  else if (reduceMq.addListener) reduceMq.addListener(sync);

  var rT = 0;
  function resize() {
    clearTimeout(rT);
    rT = setTimeout(function () {
      sizeLights();
      sizeSnow();
      if (!active()) return;
      drawLights(reduceMq.matches ? -1 : frame);
      if (!reduceMq.matches) drawSnow(0);
    }, 120);
  }
  window.addEventListener('resize', resize);
  if (window.ResizeObserver) new ResizeObserver(resize).observe(root);

  function scenaNoua() { locScena(); scenaBanda(); }
  if (window.MutationObserver) new MutationObserver(scenaNoua).observe(document.getElementById('app'), { childList: true });
  sizeLights();
  sizeSnow();
  scenaNoua();
  drawLights(-1);
  if (!reduceMq.matches) drawSnow(0);
  sync();
})();
