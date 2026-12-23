/* Efecte pixelate de Crăciun (tema „craciun”): instalație de lumini sub antet + zăpadă pixelată.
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
    if (t - lastL >= 120) { lastL = t; frame++; drawLights(frame); }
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

  sizeLights();
  sizeSnow();
  drawLights(-1);
  if (!reduceMq.matches) drawSnow(0);
  sync();
})();
