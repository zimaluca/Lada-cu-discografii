/* Efecte pixelate pentru temele pe zile (lista și datele sunt în calendarul din index.html).
   Crăciunul are scriptul lui (sarbatori.js). Aici: ghirlanda de sub antet + un fundal în spatele textului.
   Se încarcă doar în zilele temei (calendarul e în index.html). Butonul din bandă (html.fx-off) le oprește pe loc;
   cu „mișcare redusă” rămâne un singur cadru nemișcat; window.LADA_SEASON.festive = false (config.js) le scoate de tot. */
(function () {
  'use strict';
  var root = document.documentElement, id = root.dataset.tema;

  /* ---------- unelte ---------- */
  var R = Math.random, F = Math.floor;
  function deschis() { return root.dataset.theme === 'light'; }
  function intre(a, b) { return a + R() * (b - a); }
  function din(l) { return l[F(R() * l.length)]; }
  var CACHE = {};
  // desen din text: fiecare literă = o culoare din paletă, punctul = gol
  function desen(randuri, pal) {
    var k = randuri.join('/') + JSON.stringify(pal);
    if (CACHE[k]) return CACHE[k];
    var c = document.createElement('canvas'), x = c.getContext('2d');
    c.width = randuri[0].length; c.height = randuri.length;
    randuri.forEach(function (r, j) {
      for (var i = 0; i < r.length; i++) if (pal[r[i]]) { x.fillStyle = pal[r[i]]; x.fillRect(i, j, 1, 1); }
    });
    return (CACHE[k] = c);
  }
  function pune(x, s, a, b, inv) {
    a = F(a); b = F(b);
    if (!inv) { x.drawImage(s, a, b); return; }
    x.save(); x.translate(a + s.width, b); x.scale(-1, 1); x.drawImage(s, 0, 0); x.restore();
  }
  // același desen, mărit de z ori
  function puneM(x, s, a, b, z, inv) { x.save(); x.imageSmoothingEnabled = false; x.translate(F(a) + (inv ? s.width * z : 0), F(b)); x.scale(inv ? -z : z, z); x.drawImage(s, 0, 0); x.restore(); }
  function px(x, c, a, b, w, h) { x.fillStyle = c; x.fillRect(F(a), F(b), w || 1, h || w || 1); }
  // sfoara care atârnă puțin între două prinderi
  function sfoara(x, W, pas, start, culoare) {
    x.fillStyle = culoare;
    for (var i = 0; i < W; i++) { var m = (((i - start) % pas) + pas) % pas, d = Math.min(m, pas - m); x.fillRect(i, 1 + (d > pas / 4 ? 1 : 0), 1, 1); }
  }
  function prinderi(W, pas) { var n = Math.max(1, F(W / pas)), s = F((W - (n - 1) * pas) / 2), l = []; for (var i = 0; i < n; i++) l.push(s + i * pas); return l; }

  /* ---------- desene ---------- */
  var STEA = ['...y...', '..yYy..', 'yyYYyyy', '.yyyyy.', '.yy.yy.', '.y...y.'];
  var PLANETA = ['...aaaaa...', '..aAAaaaa..', '..aAaaaaarr', '..aaaaarrr.', '.rrrrrraab.', 'rr.aaaabb..', '...bbbbb...'];
  var LUNA = ['..mmm.', '.mmm..', 'mmm...', 'mmn...', 'mmn...', '.mmn..', '..nnn.'];
  var BALON = ['..ccccc..', '.cwwcccd.', 'cwwccccdd', 'cwcccccdd', 'cccccccdd', 'cccccccdd', '.cccccdd.', '..cccdd..', '...cdd...', '....d....', '...ddd...'];
  var AVION = ['ww..........', '.wwwww......', '..wwwwwwww..', '...wwwwwwwww', '..ddddddd...', '..ddd.......'];
  var DOVLEAC = ['.....gg....', '....gg.....', '..oOoooOo..', '.oOoooooOo.', 'oOoyoooyoOo', 'oOyyyoyyyOo', 'oOoooyoooOo', 'oOyoyyyoyOo', '.oOyyoyyOo.', '..oOoooOo..'];
  var FANTOMA = ['..www..', '.wwwww.', 'wwkwkwv', 'wwkwkwv', 'wwwwwwv', 'wwwkwwv', 'wwwwwwv', 'wwwwwwv', 'w.ww.wv'];
  var LILIAC = [
    ['v...........v', 'vv..v...v..vv', 'vvv.vvvvv.vvv', 'vvvvvevevvvvv', '.v.vvvvvvv.v.', '....vvvvv....', '......v......'],
    ['....v...v....', '....vvvvv....', '..vvvevevvv..', '.vvvvvvvvvvv.', 'vvv.vvvvv.vvv', 'vv...vvv...vv', 'v.....v.....v']];
  // motiv de cusătură: romb cu cruce în mijloc
  var ROMB = ['.....c.....', '....c.c....', '...c.c.c...', '..c.ccc.c..', '.c.ccCcc.c.', '..c.ccc.c..', '...c.c.c...', '....c.c....', '.....c.....'];
  var CRUCE = ['.k.', 'kkk', '.k.'];

  /* ---------- desenele celorlalte teme ---------- */
  var COMETA = ['....BB..............', '....bBB.............', '..wwwbbbb...........', 'fwwwwwwwwwwwwww.....', 'ffwwbbbbbwwgggwwww..', 'fwwwwwwwwwwggwwwwwww', '..wwwwwwwwwwwwww....', '...wbbbbb...........', '....BBB.............'];
  var NOVA = ['..RR...........rr...', '..rrrr.......rrr....', 'f..sssssssssrrr.....', 'ffsssssssgggsss.....', 'ffrrrrrsssgggsssrr..', 'ffsssssssssssss.....', 'f..sssssssssrrr.....', '..rrrr.......rrr....', '..RR...........rr...'];
  var NAVETA = ['....w....', '...www...', '...wcw...', '...www...', '.c.wcw.c.', '.ccwwwcc.', '..c.f.c..', '....f....'];
  var BAGHETA = ['nn.......', 'nnn......', '.nyy.....', '..yN.....', '....N....', '.....N...', '......N..', '.......N.'];
  var TRIFOI = ['.gg.gg.', 'gGgggGg', '.ggggg.', 'gGgggGg', '.gg.gg.', '...d...', '..d....'];
  var CIUCURE = ['..k..', '.ccc.', '.ccc.', '.yyy.', 'cdcdc', 'cdcdc', 'cdcdc', 'c.c.c'];
  var CASETA = ['kkkkkkkkkkkkk', 'kwwwwwwwwwwwk', 'kwcccccccccwk', 'kwwwwwwwwwwwk', 'kwwoowwwoowwk', 'kwwoowwwoowwk', 'kccccccccccck', 'kkkdddddddkkk'];
  var BOX = ['...kkkkkkkkk...', '..k.........k..', 'sssssssssssssss', 'sskkksyyyskkkss', 'skkokkswskkokks', 'skoookswskoooks', 'skkokkswskkokks', 'sskkksssssskkss', 'sssssssssssssss'];
  var MICROFON = ['.ggggg.', 'gGgggdg', 'ggGgggd', 'gggggdd', '.ggggd.', '..yyy..', '..kkk..', '..kkk..', '..kkk..', '...k...'];
  var GHEATA = ['ww.......', 'wwcw.....', 'wwwcww...', 'wwccwwwww', 'wwwwwwwww', 'rrrrrrrrr'];
  var NOTA = ['...n..', '...nn.', '...n.n', '...n.n', '...n..', '.nnn..', 'nnnn..', '.nn...'];
  var NOTE = ['..nnnnnnn', '..nnnnnnn', '..n.....n', '..n.....n', '..n.....n', '.nn....nn', 'nnn...nnn', 'nnn...nnn', '.n.....n.'];
  var CHEIE = ['...cc..', '..c..c.', '..c..c.', '..c.c..', '..cc...', '.cc....', 'cc.c...', 'c..ccc.', 'c.c.c.c', 'c.c.c.c', '.c..c.c', '..cccc.', '....c..', '.cc.c..', '.cc.c..', '..cc...'];
  var INIMA = ['.rr...rr.', 'rwrr.rrrr', 'rwrrrrrrd', 'rrrrrrrrd', '.rrrrrrd.', '..rrrrd..', '...rrd...', '....d....'];
  var INIMIOARA = ['r.r', 'rrr', '.r.'];
  var SAGEATA = ['f.f..........r...', '.fff.........rr..', '..fbbbbbbbbbbrrrr', '.fff.........rr..', 'f.f..........r...'];
  var GHIOCEL = ['...g...', '..ggg..', '..www..', '.wwwww.', '.wwwwv.', 'wwwwwvv', 'wwgwgvv', 'w..w..v'];
  var CUSATURA = ['k.........k', '..rr...rr..', '.rrrr.rrrr.', '.rrrrrrrrr.', '.rrrrkrrrr.', '..rrrrrrr..', '...rrrrr...', '....rrr....', 'k....r....k'];
  var PASARE = [
    ['..bb......', '..bbb.....', 'b..bbbbbb.', 'bbbbbbbeby', '.bbbbbbbb.', '...ccccc..', '..........'],
    ['..........', '......bbb.', 'b..bbbbbb.', 'bbbbbbbeby', '.bbbbbbbb.', '..bbbccc..', '..bb......']];
  var FLOARE = ['..p.p..', '.pPpPp.', 'pppyppp', '.pyyyp.', 'pppyppp', '.pPpPp.', '..p.p..'];
  var LALEA = ['...g...', '..ggg..', '.pPpPp.', '.pPpPp.', '.pPpPp.', '.ppppp.', '.p.p.p.'];
  var FLUTURE = [
    ['pp.....pp', 'ppp.k.ppp', 'pPppkppPp', '.pppkppp.', '..ppkpp..', '.qpqkqpq.', '.qq...qq.'],
    ['..p...p..', '..pp.pp..', '..pPkPp..', '..ppkpp..', '...pkp...', '..qqkqq..', '..q...q..']];
  var FRUNZA = ['....ggg', '..ggGgg', '.ggGggg', '.gGgggd', 'gGggdd.', 'gggdd..', 's......'];
  var BUBURUZA = ['..kkk..', '.rrkrr.', 'rkrkrkr', 'rrrkrrr', 'rkrkrkr', '.rrkrr.'];
  var COPIL = ['....ccc....', '...cececc..', '....ccc....', 'ccccccccccc', '...ccccc...', '...ccccc...', '..ccccccc..', '...cc.cc...', '...cc.cc...'];
  var NOR = ['......wwww........', '...wwwwwwwww......', '..wwwwwwwwwwwww...', '.wwwwwwwwwwwwwwww.', 'wwwwwwwwwwwwwwwwww', '.vvvvvvvvvvvvvvvv.'];
  var POTIUNE = ['...kk...', '..bbbb..', '...gg...', '...gg...', '..gggg..', '.gccccg.', 'gcCccccg', 'gcccCccg', 'gccccccg', '.gggggg.'];
  var CHEITA = ['.yyy.', 'yy.yy', 'y...y', 'yy.yy', '.yyy.', '..y..', '..y..', '..yy.', '..y..', '..yy.'];
  var CARTE = [
    ['ww.........ww', 'wwww.....wwww', 'wwvwww.wwwvww', 'cwwwwwwwwwwwc', 'ccwwwwwwwwwcc', '..cccwwwccc..', '....ccccc....'],
    ['.............', '..wwww.wwww..', 'wwvvwwwwwvvww', 'wwwwwwwwwwwww', 'cwwwwwwwwwwwc', 'ccccccwcccccc', '.............']];
  var FULGER = ['...yyyy', '..yyyo.', '.yyyo..', 'yyyyyyy', '..oyyy.', '..yyo..', '.yyo...', '.yo....', 'yo.....'];
  var BULA = ['.wwwwwwwww.', 'wwwwwwwwwww', 'wwkkwkkwkkw', 'wwwwwwwwwww', '.wwwwwwwww.', '..www......', '..w........'];
  var LITERE = { P: ['###', '#.#', '###', '#..', '#..'], O: ['###', '#.#', '#.#', '#.#', '###'], W: ['#...#', '#...#', '#.#.#', '#.#.#', '.#.#.'], B: ['##.', '#.#', '##.', '#.#', '##.'], A: ['.#.', '#.#', '###', '#.#', '#.#'], M: ['#...#', '##.##', '#.#.#', '#...#', '#...#'], Z: ['###', '..#', '.#.', '#..', '###'], '!': ['#', '#', '#', '.', '#'] };
  var ROZ = [['#ff4d7a', '#c92f58'], ['#ff8fb4', '#e0628c'], ['#e2283a', '#a81a2a']];
  var FLORI = [['#ff7fb0', '#ffc2dc'], ['#ffd24a', '#fff0b0'], ['#ff5f5f', '#ffa8a0'], ['#b98cff', '#e0ccff']];
  function din3(i) { return ['#ff5964', '#4fb8ff', '#ffc83a'][i % 3]; }
  function ghete(i) { return desen(GHEATA, { w: '#f4f2ec', c: din3(F(i / 4)), r: din3(F(i / 4)) }); }
  function bataie(t, f) { var u = ((t * 1.55 + f) % 1); return Math.exp(-u * 5); } // ~93 BPM, cât un beat de boom bap
  // desenul mare stă pe Acasă, în locul gol de lângă titlu, și merge odată cu pagina; pe celelalte pagini nu apare
  function ancora(S) { return S.anc || { x: -999, y: -999 }; }
  function locLiber(S, b) {
    S.anc = null; S.gol = 0; if (document.body.dataset.page !== 'home') return;
    var h = document.querySelector('.hero h1'), c = document.querySelector('.hero .ring'); if (!h || !c) return;
    var d = document.createRange(); d.selectNodeContents(h.querySelector('em') || h);
    var p = b.getBoundingClientRect().width / S.W || 3, a = d.getBoundingClientRect(), t = h.getBoundingClientRect(), k = c.getBoundingClientRect(), y; // p = cât ține un pixel desenat (pe monitoare mari pagina are zoom)
    if (k.top < t.bottom && k.left - a.right > 62 * p) { S.mare = true; S.gol = (k.left - a.right) / p; y = (k.top + k.bottom) / 2; if (y > -60 * p) S.anc = { x: F((a.right + k.left) / 2 / p), y: F(y / p) }; }
    else { S.mare = false; var dr = b.getBoundingClientRect().right; y = (t.top + t.bottom) / 2; if (dr - a.right > 30 * p && y > -40 * p) S.anc = { x: F((a.right + dr) / 2 / p) - 1, y: F(y / p) }; }
  }
  function cad(S, nume, n, a, b) { S.adu(nume, n, function () { return { x: R() * S.W, y: R() * (S.H + 12), v: intre(a, b), f: R() * 6.28, c: F(R() * 12) }; }); }
  function jos(S, nume, dt, h) { S[nume].forEach(function (o) { o.y += o.v * dt; if (o.y > S.H + h) { o.y = -h; o.x = R() * S.W; } }); }
  function sus2(S, nume, dt, h) { S[nume].forEach(function (o) { o.y -= o.v * dt; if (o.y < -h) { o.y = S.H + h; o.x = R() * S.W; } }); }
  function disc(x, cx, cy, r, c) { x.fillStyle = c; for (var j = -r; j <= r; j++) { var w = F(Math.sqrt(r * r + r * .6 - j * j)); x.fillRect(F(cx) - w, F(cy) + j, w * 2 + 1, 1); } }
  function arc(x, cx, cy, r, s, c) { for (var a = -.8; a <= .8; a += .8 / r) px(x, c, cx + Math.cos(a) * r * s * .5, cy + Math.sin(a) * r); }
  function vinil(x, cx, cy, r, c, u) {
    disc(x, cx, cy, r, '#2b2b35'); disc(x, cx, cy, r - 1, '#15151a'); if (r > 9) { inelul(x, cx, cy, r * .82, '#25252e'); inelul(x, cx, cy, r * .66, '#25252e'); inelul(x, cx, cy, r * .5, '#25252e'); }
    [0, 3.14].forEach(function (o) { for (var k = r * .42; k < r - 1; k++) for (var w = -.16; w <= .16; w += 1.2 / r) px(x, '#5a5a6e', cx + Math.cos(u + o + w) * k, cy + Math.sin(u + o + w) * k); });
    disc(x, cx, cy, Math.max(2, F(r * .34)), c); if (r > 9) px(x, '#ffffff', cx + Math.cos(u) * r * .22, cy + Math.sin(u) * r * .22, 2); px(x, '#111114', cx, cy);
  }
  function inelul(x, cx, cy, r, c) { for (var a = 0; a < 6.283; a += .8 / r) px(x, c, cx + Math.cos(a) * r, cy + Math.sin(a) * r); }
  function casetofon(x, X, Y, w, h, b, t) { if (X < -99) return;
    px(x, '#3a3a48', X + F(w * .18), Y - 5, F(w * .64), 2); px(x, '#3a3a48', X + F(w * .18), Y - 5, 2, 6); px(x, '#3a3a48', X + F(w * .82) - 2, Y - 5, 2, 6);
    px(x, '#16161b', X - 1, Y - 1, w + 2, h + 2); px(x, '#c3c8d6', X, Y, w, h); px(x, '#e9ecf3', X, Y, w, 1); px(x, '#8f96a8', X, Y + h - 2, w, 2);
    var r = F(h * .34), y = Y + h - r - 3; [X + r + 3, X + w - r - 4].forEach(function (cx) { disc(x, cx, y, r, '#22222a'); disc(x, cx, y, r - 1 - (b > .6 ? 0 : 1), '#3f3f4e'); disc(x, cx, y, F(r * .5) + (b > .6 ? 1 : 0), '#ffc83a'); disc(x, cx, y, F(r * .25), '#22222a'); });
    var mx = X + r * 2 + 6, mw = w - r * 4 - 13; px(x, '#22222a', mx, y - 4, mw, 8); px(x, '#ff5964', mx + 2, y - 1, 2, 2); px(x, '#ff5964', mx + mw - 4, y - 1, 2, 2); px(x, '#6b6b82', mx + 4, y - 3, Math.max(1, mw - 8), 1);
    var n = F((w - 8) / 3); for (var i = 0; i < n; i++) { var e = F(Math.abs(Math.sin(t * 4 + i * 1.3) * (.5 + b)) * 4); px(x, '#22222a', X + 4 + i * 3, Y + 2, 2, 5); px(x, e > 3 ? '#ff5964' : '#4ce08a', X + 4 + i * 3, Y + 7 - Math.min(5, e + 1), 2, Math.min(5, e + 1)); }
  }
  function inima(x, cx, cy, s) { if (cx < -99) return;
    for (var j = -s * 1.1; j <= s * 1.2; j++) for (var i = -s * 1.2; i <= s * 1.2; i++) { var u = i / s * 1.12, v = -j / s * 1.12 + .12, a = u * u + v * v - 1; if (a * a * a - u * u * v * v * v > 0) continue; px(x, i + j > s * .55 ? '#c92f58' : (u + .5) * (u + .5) + (v - .55) * (v - .55) < .045 ? '#ffd6e2' : '#ff4d7a', cx + i, cy + j); }
  }
  // viță verde, cu frunzulițe între prinderi
  function vita(x, W, t, pas, s) { for (var i = 0; i < W; i++) { var y = 2 + Math.round(Math.sin((i - s) / pas * 3.14)); px(x, '#3fae62', i, y); px(x, '#2a8048', i, y + 1); if ((i - s + pas * 50) % pas === F(pas / 2)) { px(x, '#7fdc92', i, y - 1, 2, 1); px(x, '#4cbf70', i - 1, y + 2, 3, 1); px(x, '#4cbf70', i, y + 3); } } }
  function buchet(x, cx, cy, m, t) { if (cx < -99) return;
    var l = [[-13, -7, 0], [-5, -15, 1], [5, -14, 2], [13, -6, 3], [0, -5, 0]];
    l.forEach(function (f) { var ex = f[0] * m + Math.sin(t * 1.2 + f[2]) * 1.2, ey = f[1] * m, n = 24; for (var k = 0; k <= n; k++) px(x, k % 5 ? '#3fae62' : '#2a8048', cx + ex * (1 - k / n) , cy + ey + (18 * m - ey) * k / n, 2); });
    [[-9, 6, 1], [8, 5, -1], [-6, 12, 1], [7, 11, -1]].forEach(function (f) { for (var k = 0; k < 7 * m; k++) px(x, k % 2 ? '#4cbf70' : '#6fdc8c', cx + (f[0] - k * f[2] * .9) * m * .8, cy + (f[1] - k * .6) * m, 2); });
    l.forEach(function (f) { var ex = cx + f[0] * m + Math.sin(t * 1.2 + f[2]) * 1.2, ey = cy + f[1] * m, c = FLORI[f[2]], r = Math.max(2, Math.round(3 * m)); for (var k = 0; k < 6; k++) disc(x, ex + Math.cos(k * 1.047) * r * 1.25, ey + Math.sin(k * 1.047) * r * 1.25, Math.max(1, r - 1), k % 2 ? c[0] : c[1]); disc(x, ex, ey, Math.max(1, r - 1), f[2] === 1 ? '#d9731a' : '#ffd24a'); });
    for (var j = 0; j < 5 * m; j++) px(x, j < 2 ? '#ffb8d6' : '#ff7fb0', cx - 5 * m + (j % 2), cy + 12 * m + j, 10 * m, 1); [-1, 1].forEach(function (s) { for (var k = 0; k < 7 * m; k++) px(x, '#ff7fb0', cx + s * (2 + k * .7), cy + 14 * m + k, 2); });
  }
  var HARTA = ['..#########..######.......#...######', '.##########..#####..##..############', '..#########...##...###.#############', '....########.......##.#############.', '.....######........#..##.#########.#', '......###.#.......#######.#.####....', '.......##........########.##.##.....', '..........####...#########.#..#.#...', '..........######.....######....#.##.', '..........######.....#####.#.....###', '...........####.......####.#....####', '...........###........###.......####', '...........##....................#..', '...........#........................', '....................................', '####################################'];
  function pamant(x, cx, cy, r, rot) { if (cx < -99) return;
    for (var j = -r; j <= r; j++) { var w = Math.sqrt(r * r + r * .5 - j * j); for (var i = -F(w); i <= w; i++) {
      var lat = F((Math.asin(Math.max(-1, Math.min(1, j / r))) / 3.14159 + .5) * 16), lon = F((Math.asin(Math.max(-1, Math.min(1, i / w))) / 6.283 * 36 + rot * .35) % 36 + 36) % 36;
      var u = HARTA[Math.max(0, Math.min(15, lat))].charAt(lon) === '#', gh = lat < 1 || lat > 14, um = i + j > r * .75;
      px(x, gh ? (um ? '#b9cbe0' : '#f2f8ff') : u ? (um ? '#2f8f50' : i + j < -r * .6 ? '#8fe08a' : '#56c46a') : (um ? '#1d5aa8' : i + j < -r * .8 ? '#7cc4ff' : '#3a8ee6'), cx + i, cy + j);
    } }
  }
  function zmeu(x, cx, cy, r, c, t) {
    var a = VESEL[c], b = VESELD[(c + 2) % 6], j, i; cx = F(cx); cy = F(cy);
    for (j = -r; j <= F(r * 1.5); j++) { var w = j < 0 ? r * .8 * (1 + j / r) : r * .8 * (1 - j / (r * 1.5)); for (i = -F(w); i <= w; i++) px(x, (i < 0) === (j < 0) ? a : VESEL[(c + 2) % 6], cx + i, cy + j); }
    px(x, '#ffffff', cx, cy - r, 1, F(r * 2.5));
    for (i = 0; i < 22; i++) { var X = cx + Math.sin(i * .45 + t * 3) * (1 + i * .14) + i * .35, Y = cy + r * 1.5 + i; px(x, deschis() ? '#8e887c' : '#9a9ab0', X, Y); if (i % 6 === 4) { px(x, i % 4 ? a : b, X - 2, Y - 1, 2); px(x, i % 4 ? a : b, X + 1, Y - 1, 2); } }
  }
  // mărțișor mare: șnur împletit, fundă și doi ciucuri care se leagănă
  function martisorMare(x, cx, cy, m, t) {
    if (cx < -99) return; var R1 = '#e2283a', R2 = '#ad1c2b', A1 = '#fbf8f2', A2 = '#c3cadb', k, s;
    [[-1, R1, R2, A1], [1, A1, A2, R1]].forEach(function (z) {
      s = z[0]; var u = Math.sin(t * 1.3 + s * .5) * .1 + s * .3, l = 17 * m, y0 = cy - 7 * m;
      for (k = 0; k < l; k++) { var X = cx + Math.sin(u) * k, Y = y0 + Math.cos(u) * k; px(x, F(k / 2) % 2 ? z[1] : z[3], X, Y, Math.ceil(2 * m), 1); }
      var ex = cx + Math.sin(u) * l, ey = y0 + Math.cos(u) * l; disc(x, ex, ey, Math.round(4 * m), z[1]); disc(x, ex + m, ey + m, Math.round(2 * m), z[2]); disc(x, ex - m, ey - m, Math.round(1.6 * m), z[1]);
      for (k = 0; k < 14 * m; k++) { var w = (3.4 + k * .16 / m) * m; for (var i = -w; i <= w; i++) px(x, k < 2 * m ? '#ffd24a' : (F(i + 50) % 2 ? z[1] : z[2]), ex + i + Math.sin(u) * k * .8, ey + 4 * m + k); }
    });
    for (k = 0; k < 2; k++) { s = k ? 1 : -1; for (var a = 0; a < 6.283; a += .09) { var q = 9 * m, X2 = cx + s * (q + Math.cos(a) * q * .95), Y2 = cy - 10 * m + Math.sin(a) * q * .55 - s * 0; px(x, F(a * 5) % 2 ? R1 : A1, X2, Y2, Math.ceil(2.4 * m), Math.ceil(2.4 * m)); } }
    disc(x, cx, cy - 9 * m, Math.round(3.4 * m), R1); disc(x, cx + m, cy - 8 * m, Math.round(1.8 * m), R2); px(x, '#ffb3b8', cx - 2 * m, cy - 11 * m, Math.ceil(1.5 * m));
  }
  // nor de culoare, din puncte tot mai rare spre margine
  function nebula(x, S, cx, cy, r, c, t, L, q) { x.fillStyle = c; r = F(r / 4) * 4; for (var j = -F(r * .175) * 4; j < r * .7; j += 4) for (var i = -r; i < r; i += 4) { var X = cx + i, Y = cy + j; if (X < -2 || X > S.W || Y < -2 || Y > S.H) continue; var e = 1 - Math.hypot(i / r, j / (r * .7)); if (e <= 0) continue; var d = e + (Math.sin(i * .07 + t * .12) + Math.cos(j * .09 - t * .1)) * .16 * Math.min(1, e * 3); if (d <= .06) continue; x.globalAlpha = Math.min(.3, Math.ceil(d * 9) / 9 * .32) * (L ? .7 : 1) * (q ? q * .88 : 1); x.fillRect(F(cx) + i, F(cy) + j, 4, 4); } }
  // nori de culoare în spatele temei: [x, y, rază] în părți de ecran, culoarea pe închis, pe deschis, tăria
  var PETE = {
    valentine: [[0, .16, .4, '#e2283a', '#ff6f86', 1], [1, .5, .38, '#ffffff', '#ffffff', .5], [.12, .98, .36, '#ffd9e2', '#ffd0dc', .5], [.8, 1.02, .4, '#d3203c', '#ff5f7c', .9]],
    martisor: [[0, .2, .38, '#d3202f', '#ff6a74', .95], [1, .12, .34, '#ffffff', '#ffffff', .5], [.05, .95, .34, '#ffffff', '#ffffff', .45], [1, .85, .4, '#d3202f', '#ff6a74', .95]],
    femei: [[0, .15, .34, '#ff6fa8', '#ff8fbc', .85], [1, .08, .32, '#ffc93a', '#ffd564', .7], [0, .92, .34, '#a878ff', '#c3a2ff', .9], [1, .85, .36, '#ff5f5f', '#ff9a92', .8], [.5, 1.05, .28, '#3fae62', '#8fdca4', .6]],
    pamant: [[0, .18, .4, '#1f78d8', '#5fb0ff', .95], [1, .3, .36, '#2f9f55', '#74d48c', .9], [.08, .98, .36, '#3c8f3a', '#8fd47a', .85], [.9, 1, .36, '#8a5a2e', '#d6a878', .8], [.55, .02, .26, '#1fa6a0', '#7fe0da', .5]],
    magie: [[0, .16, .4, '#6a3fd8', '#a98cff', 1], [1, .2, .36, '#0f9f86', '#6fdcc8', .85], [.04, .98, .36, '#d08a1a', '#ffcf73', .75], [.94, .95, .4, '#c23a9a', '#ff9add', .85]],
    copii: [[0, .1, .34, '#ff5964', '#ff8f97', .85], [.5, 0, .26, '#ffd84c', '#ffe07a', .6], [1, .14, .34, '#4fb8ff', '#86ceff', .9], [0, .92, .34, '#4ce08a', '#8ff0b4', .75], [1, .92, .36, '#b98cff', '#cfb0ff', .9], [.52, 1.06, .28, '#ffb347', '#ffc97a', .75]],
    vara: [[.5, -.05, .42, '#ffc93a', '#ffdc6e', .85], [0, .3, .32, '#ff8a3a', '#ffb27a', .85], [1, .3, .32, '#ff5964', '#ff9aa0', .75], [0, 1, .34, '#4ce08a', '#94efb8', .65], [1, 1, .36, '#4fb8ff', '#8fd0ff', .85]],
    halloween: [[0, .2, .4, '#7a3fd0', '#b394f0', 1], [1, .14, .34, '#ff8a2a', '#ffb475', .85], [.05, .98, .36, '#ff7a1a', '#ffb475', .85], [.95, .9, .4, '#6a35b8', '#b394f0', 1], [.52, 1.02, .24, '#ffd23d', '#ffe07a', .55], [.55, .0, .2, '#ffffff', '#ffffff', .3]],
    romania: [[0, .4, .42, '#2458d8', '#6f97ff', 1], [.5, .1, .3, '#ffc82a', '#ffd95e', .6], [.5, 1, .32, '#ffc82a', '#ffd95e', .7], [1, .4, .42, '#d8222f', '#ff7a82', 1]]
  };
  function pete(S, l) { // se redesenează doar când se schimbă mărimea sau tema închisă/deschisă
    var L = deschis(), k = [S.W, S.H, L].join(), c = S.pt || (S.pt = document.createElement('canvas'));
    if (S.pk !== k) { S.pk = k; c.width = S.W; c.height = S.H; var x = c.getContext('2d'), m = Math.max(S.W, S.H * 1.1); l.forEach(function (p, i) { x.save(); nebula(x, S, p[0] * S.W, p[1] * S.H, p[2] * m, L ? p[4] : p[3], i * 7, L, p[5]); x.restore(); }); }
    return c;
  }
  // castelul muzicii (desen propriu): fereastra mare din mijloc e un disc care se învârte, totul stă pe o insulă plutitoare, într-un cerc de vrajă
  function castel(x, cx, cy, mare, t) {
    var m = mare ? 1 : .55, a0 = x.globalAlpha, L = deschis(), k, j, y0 = cy + 17 * m + Math.sin(t * .8) * 1.5;
    function b(c, a, y, w, h) { px(x, c, cx + a * m, y0 + y * m, Math.max(1, Math.round(w * m)), Math.max(1, Math.round(h * m))); }
    // cercul de vrajă
    var ry = y0 - 17 * m, R1 = 37 * m;
    if (mare) {
    x.globalAlpha = a0 * (L ? .5 : .42); inelul(x, cx, ry, R1, '#b98cff'); inelul(x, cx, ry, R1 - 5 * m, '#7ad9c4');
    for (k = 0; k < 12; k++) { var u = k * .5236 + t * .16, X = cx + Math.cos(u) * (R1 - 2.5 * m), Y = ry + Math.sin(u) * (R1 - 2.5 * m), c1 = k % 3 ? '#ffd76a' : '#ff9ad8'; px(x, c1, X, Y); px(x, c1, X - 1, Y); px(x, c1, X + (k % 2 ? 1 : -1), Y - 1); px(x, c1, X, Y + 1); }
    }
    x.globalAlpha = a0 * .13; disc(x, cx, ry - 6 * m, Math.round(27 * m), L ? '#8a5fd0' : '#ffe9b0'); x.globalAlpha = a0;
    // insula: iarbă, stâncă, cristale și cascadă
    for (k = 0; k < 15; k++) { var w = 30 - k * k * .13 - (k % 3) * 1.6; if (w > 1) { b(k < 2 ? '#4cbf70' : k < 3 ? '#2f8f50' : k % 4 === 0 ? '#6a5a72' : '#594a62', -w, k, w * 2, 1.7); if (k > 2) b('#43364c', w * .4, k, w * .55, 1.7); } }
    [[-9, 11, 7, '#7ad9c4'], [3, 14, 6, '#b98cff'], [12, 9, 6, '#ff9ad8']].forEach(function (z) { for (var q = 0; q < z[2]; q++) b(q === 1 ? '#ffffff' : z[3], z[0] + q * .3, z[1] + q, 3 - q * .42, 1.7); });
    for (k = 0; k < 14; k++) { x.globalAlpha = a0 * (.85 - k * .05); b((k + F(t * 9)) % 4 ? '#7fd0ff' : '#ffffff', -24, 1 + k, 3, 1.7); } x.globalAlpha = a0;
    var P = ['#b0a6c8', '#988eb4', '#776c94'], AC = [['#8a4fd0', '#6a35a8', '#c79bff'], ['#1f9a86', '#15705f', '#83e6d2'], ['#c2497f', '#8f2f5c', '#ff9ac4']];
    function lumina(X, Y, f) { var on = Math.sin(t * 1.3 + f * 2.1) > -.7; b(on ? '#ffd76a' : '#5a4d3a', X, Y, 2, 3.4); b(on ? '#fff3c4' : '#5a4d3a', X, Y - 1, 1, 1.4); }
    function turn(X, l, h, hr, c, f) {
      var q; for (q = 0; q < h; q++) { b(q % 6 === 3 ? P[1] : P[0], X - l / 2, -q - 1, l, 1.7); b(P[2], X + l / 2 - l * .32, -q - 1, l * .32, 1.7); }
      for (q = 0; q < 2; q++) { b(P[1], X - l / 2 - 1, -h - q, l + 2, 1.7); }
      for (q = 0; q < hr; q++) { var g = (l / 2 + 2) * Math.pow(1 - q / hr, 1.15); b(q % 4 === 3 ? c[1] : c[0], X - g, -h - 2 - q, g * 2, 1.7); b(c[1], X + g * .25, -h - 2 - q, g * .75, 1.7); if (q > 1 && q < hr * .6) b(c[2], X - g * .55, -h - 2 - q, 1, 1.7); }
      b('#ffd24a', X - .4, -h - hr - 5, 1, 4); b(c[2], X + .6, -h - hr - 5 + (F(t * 3 + f) % 2) * .8, 4.5, 2.2);
      for (q = 0; q < F(h / 9); q++) lumina(X - 1.4, -h + 4 + q * 8, f + q * 1.7);
    }
    turn(4, 7, 36, 13, AC[1], 1); turn(-10, 7, 28, 12, AC[2], 2);           // turnurile din spate
    turn(-23, 8, 14, 10, AC[1], 3); turn(23, 8, 18, 11, AC[2], 4);          // turnurile de pe margini
    for (k = 0; k < 21; k++) { b(k % 6 === 3 ? P[1] : P[0], -15, -k - 1, 30, 1.7); b(P[2], 10, -k - 1, 5, 1.7); } // sala mare, cu acoperiș ascuțit
    for (k = 0; k < 13; k++) { var g = 17 * (1 - k / 13); b(k % 4 === 3 ? AC[0][1] : AC[0][0], -g, -22 - k, g * 2, 1.7); b(AC[0][1], g * .3, -22 - k, g * .7, 1.7); }
    turn(15, 9, 25, 14, AC[0], 5);
    // rozeta: un vinil în lumină caldă
    var vy = y0 - 14 * m, vr = Math.round(6.4 * m); x.globalAlpha = a0 * .35; disc(x, cx - 2 * m, vy, vr + 3, '#ffd76a'); x.globalAlpha = a0; disc(x, cx - 2 * m, vy, vr + 1, '#ffd76a'); vinil(x, cx - 2 * m, vy, vr, '#ff9ad8', t * 1.5);
    b('#3a2822', -5, -6, 6, 6); b('#7a5236', -4, -6, 4, 6); b('#ffd24a', -1.4, -3, 1, 1); b(P[1], -7, 0, 10, 1.4); // poarta
    lumina(-12, -6, 7); lumina(6, -6, 8);
    // note care ies din castel
    for (k = 0; k < 3; k++) { var q2 = (t * .16 + k / 3) % 1; x.globalAlpha = a0 * Math.sin(q2 * 3.14) * .95; pune(x, desen(NOTA, { n: ['#ffd76a', '#83e6d2', '#ff9ad8'][k] }), cx - 4 + Math.sin(q2 * 7 + k * 2) * 15 * m, y0 - (30 + q2 * 34) * m); } x.globalAlpha = a0;
  }
  // hora: oameni în port popular, ținuți de mâini, care se învârt într-un cerc văzut puțin de sus
  var DAMA = ['..kkk..', '.kfffk.', '.kfffk.', '..fff..', '.wrwrw.', 'wwwrwww', '.wwwww.', '.rrrrr.', '.wnrnw.', '.wnrnw.', 'wwnrnww', 'wwnrnww', '..k.k..'];
  var BARBAT = ['..nnn..', '.nnnnn.', '..fff..', '..fff..', '.wwwww.', 'wwbwbww', '.wbwbw.', '.rrrrr.', '.wwwww.', '.ww.ww.', '.ww.ww.', '.kk.kk.', '.kk.kk.'];
  function hora(x, cx, cy, mare, t, gol) { if (cx < -99) return;
    var z = gol > 88 ? 2 : 1, n = z > 1 ? 6 : mare ? 8 : 5, rx = z > 1 ? Math.min(40, gol / 2 - 12) : mare ? 25 : 12, ry = z > 1 ? 16 : mare ? 9 : 5, i, l = [], a0 = x.globalAlpha, L = deschis();
    x.globalAlpha = a0 * .3; for (var j = -ry - 2; j <= ry + 2; j++) { var w = (rx + 6 * z) * Math.sqrt(1 - j * j / ((ry + 2) * (ry + 2) + 1)); px(x, L ? '#5f9a4a' : '#3f8f50', cx - w, cy + 12 + j, w * 2, 1); } x.globalAlpha = a0;
    for (i = 0; i < n; i++) { var u = i / n * 6.283 + t * .42, pas = Math.abs(Math.sin(t * 3.2 + (i % 2) * .5)); l.push({ x: cx + Math.cos(u) * rx, y: cy + 12 + Math.sin(u) * ry - (pas > .72 ? z : 0), i: i, s: Math.sin(u) }); }
    // mâinile: de la un om la următorul, puțin lăsate la mijloc
    function maini(a, b) { var d = Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y), 1); for (var k = 0; k <= d; k++) { var q = k / d; px(x, '#cfc8ba', a.x + (b.x - a.x) * q, a.y - 7 * z + 1 + (b.y - a.y) * q + Math.sin(q * 3.14) * 1.5 * z, z); px(x, '#f4efe4', a.x + (b.x - a.x) * q, a.y - 7 * z + (b.y - a.y) * q + Math.sin(q * 3.14) * 1.5 * z, z, 1); } }
    function om(o) { var sp = o.s > .25; puneM(x, desen(o.i % 2 ? BARBAT : DAMA, o.i % 2 ? { n: '#23232b', f: sp ? '#6b4428' : '#f0c39a', w: '#fbf8f0', b: '#3f7bf0', r: ['#e2283a', '#ffc83a'][F(o.i / 2) % 2], k: '#3a2a20' } : { k: ['#e2283a', '#ffc83a', '#3f7bf0', '#e2283a'][F(o.i / 2) % 4], f: sp ? ['#e2283a', '#ffc83a', '#3f7bf0', '#e2283a'][F(o.i / 2) % 4] : '#f3c9a2', w: '#fbf8f0', r: '#e2283a', n: '#23232b' }), o.x - 3 * z - (z - 1), o.y - 13 * z, z); }
    for (i = 0; i < n; i++) { var a = l[i], b = l[(i + 1) % n]; if (a.s + b.s < 0) maini(a, b); }
    l.slice().sort(function (a, b) { return a.y - b.y; }).forEach(om);
    for (i = 0; i < n; i++) { var a2 = l[i], b2 = l[(i + 1) % n]; if (a2.s + b2.s >= 0) maini(a2, b2); }
  }
  // carusel: căluți care urcă și coboară în jurul stâlpului
  var CAL = ['.......mm.', '......mccc', '.....mcckc', 'm..yyccccc', 'mccyyccc..', '.cccccccc.', '.cccccccc.', '.c.c..c.c.', 'c..c..c..c'];
  function carusel(x, cx, cy, mare, t) { if (cx < -99) return;
    var r = mare ? 25 : 14, h = mare ? 24 : 16, i, j, n = mare ? 6 : 4, a0 = x.globalAlpha; cy = F(cy + (mare ? 6 : 4));
    var sus = cy - h, jos1 = cy + (mare ? 12 : 8), l = [];
    for (j = 0; j < (mare ? 5 : 3); j++) { var w = r + 3 - j * .8; px(x, j ? (j % 2 ? '#c23a45' : '#ff5964') : '#ffd84c', cx - w, jos1 + j, w * 2 + 1, 1); }
    x.globalAlpha = a0 * .3; px(x, '#ffd84c', cx - r + 1, sus, r * 2 - 1, jos1 - sus); x.globalAlpha = a0;
    for (i = 0; i < n; i++) { var u = i / n * 6.283 + t * .55; l.push({ x: cx + Math.cos(u) * (r - 5), s: Math.sin(u), y: Math.sin(t * 2.2 + i * 2.1) * (mare ? 2.6 : 1.6), i: i, inv: Math.sin(u) > 0 }); }
    function cal(o) { var y = cy + o.s * (mare ? 3 : 2) + o.y - 2; px(x, '#ffd84c', o.x, sus + 1, 1, jos1 - sus - 1); x.globalAlpha = a0 * (o.s < 0 ? .75 : 1); pune(x, desen(CAL, { c: ['#ffffff', '#ffe2b8', '#d9c9ff', '#c9ecff', '#ffd0dc', '#d2f7dc'][o.i % 6], m: VESEL[(o.i * 2) % 6], y: VESEL[(o.i + 3) % 6], k: '#22222a' }), o.x - 5, y - 4, o.inv); x.globalAlpha = a0; }
    l.sort(function (a, b) { return a.s - b.s; }); l.forEach(function (o) { if (o.s < 0) cal(o); });
    var pw = mare ? 3 : 2; px(x, '#f1efe9', cx - pw, sus, pw * 2 + 1, jos1 - sus); for (j = 0; j < jos1 - sus; j++) px(x, '#ff5964', cx - pw + ((j + F(t * 6)) % (pw * 2 + 1)), sus + j, 2, 1);
    l.forEach(function (o) { if (o.s >= 0) cal(o); });
    // acoperișul în dungi
    var hr = mare ? 13 : 8; for (j = 0; j < hr; j++) { var g = (r + 4) * (j + 1) / hr; for (i = -F(g); i <= g; i++) px(x, F((i / g + 1) * 4.5 + .001) % 2 ? '#ffffff' : '#ff5964', cx + i, sus - hr + j); }
    var nf = F((r + 4) * 2 / 5); for (i = 0; i <= nf; i++) { var X = cx - r - 4 + i * 5; px(x, i % 2 ? '#ffd84c' : '#4fb8ff', X, sus, 5, 2); px(x, i % 2 ? '#ffd84c' : '#4fb8ff', X + 1, sus + 2, 3, 1); px(x, (F(t * 4) + i) % 2 ? '#fff6cf' : '#ffb347', X + 2, sus - 1); }
    px(x, '#ffd84c', cx, sus - hr - 5, 1, 5); px(x, '#4ce08a', cx + 1, sus - hr - 5 + F(t * 3) % 2, 5, 3);
  }
  // doi copii pe un deal, fiecare cu zmeul lui
  var COPILZ = [['..hhh..', '.hfffh.', '..fff..', 'f.ccc.f', '.ccccc.', '..ccc..', '..ccc..', '..p.p..', '..p.p..', '..k.k..'], ['h.hhh.h', '.hfffh.', '..fff..', 'f.ccc.f', '.ccccc.', '..ccc..', '.ccccc.', '.ccccc.', '..f.f..', '..k.k..']];
  function copiiZmei(x, cx, cy, mare, t, gol) { if (cx < -99) return;
    var z = gol > 80 ? 2 : 1, r = z > 1 ? 36 : mare ? 29 : 15, j, a0 = x.globalAlpha, y0 = F(cy + (z > 1 ? 27 : mare ? 22 : 15)), L = deschis();
    for (j = 0; j < (mare ? 9 : 6); j++) { var w = r * Math.sqrt(1 - Math.pow(1 - (j + 1) / (mare ? 9 : 6), 2)) + .5; px(x, j < 1 ? '#8fe08a' : j < 3 ? '#4cbf70' : '#2f8f50', cx - w, y0 + j, w * 2, 1); }
    [[-1, 0, 0, 5], [1, 1, 1, 0]].forEach(function (c) {
      var s = c[0], kx = cx + s * (z > 1 ? 15 : mare ? 11 : 6), ky = y0 - 10 * z + 3, hx = kx + s * 3 * z, hy = ky + (c[1] ? 0 : 3 * z), v = t + c[2] * 2;
      var zx = cx + s * (z > 1 ? 24 : mare ? 18 : 8) + Math.sin(v * .9) * (mare ? 5 : 2), zy = cy - (mare ? (z > 1 ? 32 : 23) - c[1] * 7 : 13 - c[1] * 5) + Math.sin(v * 1.4) * 2, d = 26, k;
      for (k = 0; k <= d; k++) { var q = k / d; px(x, L ? '#8e887c' : '#b9b9cc', hx + (zx - hx) * q, hy + (zy - hy) * q + Math.sin(q * 3.14) * 3); }
      zmeu(x, zx, zy, z > 1 ? 9 : mare ? 8 : 4, c[3], v);
      puneM(x, desen(COPILZ[c[1]], { h: c[1] ? '#8a4a24' : '#3a2a20', f: '#f3c9a2', c: c[1] ? '#ff7fb0' : '#4fb8ff', p: '#33335a', k: '#22222a' }), kx - 3 * z, ky - 1 + (Math.sin(t * 3 + c[1] * 2) > .6 ? -1 : 0), z, s < 0);
    });
    px(x, '#ffd84c', cx - 2, y0 - 1, 2); px(x, '#ff7fb0', cx + 3, y0 - 1, 2); px(x, '#ffffff', cx - r * .7, y0 + 3, 2);
  }
  // graffiti mare pe fundal: LADA, litere rotunde, umbră și vopsea care curge
  function graffiti(S) {
    var L = deschis(), k = ['gr', S.W, S.H, L].join(); if (S.gk === k) return S.gc; S.gk = k;
    var c = S.gc = document.createElement('canvas'), W = c.width = S.W, H = c.height = S.H, x = c.getContext('2d'), z = S.lat ? Math.min(W * .74 / 4.5, H * .5) : W * .92 / 4.5, i, j;
    // zidul de cărămidă, abia vizibil
    x.fillStyle = L ? '#00000012' : '#ffffff0b'; for (j = 0; j * 8 < H; j++) { x.fillRect(0, j * 8, W, 1); for (i = 0; i * 18 < W + 18; i++) x.fillRect(i * 18 + (j % 2 ? 9 : 0), j * 8, 1, 8); }
    var q = document.createElement('canvas'); q.width = W; q.height = H; var g = q.getContext('2d'), X0 = (W - z * 4.35) / 2 + z * .1, Y0 = S.lat ? H * .62 : H * .6;
    var A = [[.08, .95, .42, .05], [.42, .05, .8, .95], [.24, .66, .64, .62]], D = [[.14, .08, .14, .94], [.14, .94, .5, .88], [.5, .88, .8, .5], [.8, .5, .48, .1], [.48, .1, .14, .08]], LL = [[.2, .02, .14, .9], [.14, .9, .74, .84]];
    function litera(l, n, dx, dy) { var u = (n % 2 ? .07 : -.08), ox = X0 + n * z * 1.06, oy = Y0 - z * .55 + (n % 2 ? z * .09 : -z * .02); g.beginPath(); l.forEach(function (s) { [[s[0], s[1]], [s[2], s[3]]].forEach(function (p, i) { var a = ox + (p[0] - p[1] * .1) * z + dx, b = oy + p[1] * z * 1.05 + (p[0] - .5) * u * z * 2 + dy; i ? g.lineTo(a, b) : g.moveTo(a, b); }); }); g.stroke(); }
    var T4 = [LL, A, D, A]; g.lineCap = g.lineJoin = 'round';
    function strat(w, cul, dx, dy) { T4.forEach(function (l, n) { g.strokeStyle = typeof cul === 'string' ? cul : cul[n]; g.lineWidth = w * z; litera(l, n, dx, dy); }); }
    strat(.4, L ? '#ffffff' : '#101018', z * .06, z * .07); strat(.4, L ? '#ffffff' : '#f4f2ec', 0, 0); strat(.33, '#16161b', 0, 0); strat(.25, ['#ff5964', '#ffc83a', '#4fb8ff', '#4ce08a'], 0, 0); strat(.05, '#ffffff', -z * .06, -z * .06);
    // margini de pixeli, nu șterse
    var d = g.getImageData(0, 0, W, H); for (i = 3; i < d.data.length; i += 4) d.data[i] = d.data[i] > 110 ? 255 : 0; g.putImageData(d, 0, 0);
    [[0, .3, .5], [1, .72, .34], [2, .5, .6], [3, .14, .42], [3, .7, .26]].forEach(function (p) { var a = X0 + (p[0] * 1.06 + p[1] - .1) * z, b = Y0 + z * .52, w = Math.max(1, F(z * .035)); g.fillStyle = ['#ff5964', '#ffc83a', '#4fb8ff', '#4ce08a'][p[0]]; g.fillRect(F(a), F(b), w, F(p[2] * z)); g.fillRect(F(a) - 1, F(b + p[2] * z), w + 2, w + 1); });
    x.globalAlpha = S.lat ? .25 : .2; x.drawImage(q, 0, 0); return c;
  }
  // două păsări pe o creangă înflorită
  function creanga(x, an, m, t) { if (an.x < -99) return;
    var i, c = Math.sin(t * 1.4) > .2 ? 1 : 0;
    for (i = -17; i <= 17; i++) { var y = Math.round(Math.sin(i * .17) * 1.6); px(x, '#8a5a3a', an.x + i * m, an.y + (9 + y) * m, Math.ceil(m), Math.ceil(m)); px(x, '#5f3b26', an.x + i * m, an.y + (10 + y) * m, Math.ceil(m), Math.ceil(m * .6)); }
    [[-16, 7, 0], [-12, 12, 1], [0, 12, 0], [6, 12, 1], [15, 11, 0], [17, 7, 1]].forEach(function (f) { var X = an.x + f[0] * m, Y = an.y + f[1] * m, q = Math.max(1, F(m)); disc(x, X, Y, q + 1, f[2] ? '#ffc2d4' : '#ff8fb0'); disc(x, X, Y, q - 1, '#ffe27a'); });
    x.imageSmoothingEnabled = false;
    [[1, { b: '#4f8fe6', c: '#ffcf9a', e: '#1b1b22', y: '#ffb02e' }, 0], [-1, { b: '#e8607c', c: '#ffe0ea', e: '#1b1b22', y: '#ffb02e' }, 1]].forEach(function (p) {
      var d = desen(PASARE[1], p[1]), w = Math.round(10 * m), h = Math.round(7 * m); x.save(); x.translate(F(an.x - p[0] * (6 - c * .5) * m), F(an.y + 2 * m + (p[2] ? 0 : c * -1))); x.scale(p[0], 1); x.drawImage(d, -F(w / 2), 0, w, h); x.restore();
    });
    var b = Math.round(bataie(t * .7, 0) * 2); inima(x, an.x, an.y - 6 * m, 3.4 * m + b * .5);
  }
  // steluță zimțată cu text, ca în benzile desenate
  function explozie(rx, ry, c, text, k) {
    var cheie = 'ex' + [rx, ry, c, text].join(); if (CACHE[cheie]) return CACHE[cheie];
    var q = document.createElement('canvas'), w = q.width = rx * 2 + 1, h = q.height = ry * 2 + 1, x = q.getContext('2d'), n = rx < 10 ? 8 : 11;
    function in_(i, j, m) { var a = Math.atan2((j - ry) / ry, (i - rx) / rx), d = Math.hypot((i - rx) / rx, (j - ry) / ry), u = ((a / 6.283 + 1) * n) % 1; return d <= (.72 + .28 * Math.abs(u * 2 - 1)) * m; }
    for (var j = 0; j < h; j++) for (var i = 0; i < w; i++) { if (in_(i, j, 1)) px(x, k, i, j); if (in_(i, j, rx < 10 ? .78 : .88)) px(x, rx < 10 ? c : '#ffffff', i, j); if (rx >= 10 && in_(i, j, .76)) px(x, c, i, j); }
    if (text) { var z = rx > 17 ? 2 : 1, L = 0; text.split('').forEach(function (l) { L += (LITERE[l][0].length + 1) * z; }); L -= z; if (L > w * .74) { z = 1; L = 0; text.split('').forEach(function (l) { L += LITERE[l][0].length + 1; }); L--; }
      var X = Math.round(rx + .5 - L / 2), Y = Math.round(ry + .5 - 2.5 * z); text.split('').forEach(function (l) { LITERE[l].forEach(function (r, j) { for (var i = 0; i < r.length; i++) if (r[i] === '#') px(x, k, X + i * z, Y + j * z, z); }); X += (LITERE[l][0].length + 1) * z; }); }
    return (CACHE[cheie] = q);
  }

  /* ---------- temele ---------- */
  var TRI = ['#3f7bf0', '#ffd24a', '#f0404f'];
  var VESEL = ['#ff5964', '#ffb347', '#ffd84c', '#4ce08a', '#4fb8ff', '#b98cff'];
  var VESELD = ['#c23a45', '#cf8424', '#d6ac22', '#2ea864', '#2f86c9', '#8a5fd0'];

  var TEME = {
    /* 3–5 mai: două flote (Cometa, albastră, și Nova, roșie), nebuloase, o planetă cu inel; desene proprii */
    spatiu: {
      hs: 14, pas: 17,
      sus: function (x, W, H, t) {
        var L = deschis(), l = prinderi(W, this.pas); sfoara(x, W, this.pas, l[0], L ? '#a9a6bd' : '#4a4a66');
        l.forEach(function (cx, i) {
          px(x, L ? '#8e8aa6' : '#6e6e90', cx, 2, 1, 3); var k = i % 4, on = (F(t * 2.5) + i * 2) % 6 > 1;
          if (k === 1) pune(x, desen(PLANETA, { a: '#5f7fd0', A: '#a9c0ff', b: '#3a4f94', r: '#ffcf6b' }), cx - 5, 5);
          else if (k === 3) pune(x, desen(NAVETA, i % 8 === 3 ? { w: L ? '#8a93a8' : '#e6ebf5', c: '#2f7df0', f: on ? '#9fe0ff' : '#4fb8ff' } : { w: L ? '#8a93a8' : '#e6ebf5', c: '#f0403f', f: on ? '#ffe27a' : '#ff9a3f' }), cx - 4, 5);
          else pune(x, desen(STEA, on ? { y: L ? '#e0a400' : '#ffd84c', Y: L ? '#ffcf3d' : '#fff6cf' } : { y: L ? '#cbb06a' : '#8a7431', Y: L ? '#d9c17d' : '#a8903f' }), cx - 3, 5);
        });
      },
      init: function (S) {
        S.adu('stele', Math.min(190, Math.max(60, F(S.W * S.H / 150))), function () { return { x: R() * S.W, y: R() * S.H, z: din([1, 1, 1, 2, 3]), f: R() * 6.28, v: intre(.8, 2.4) }; });
        S.adu('ast', S.lat ? 7 : 4, function () { return { x: R() * S.W, y: intre(S.H * .08, S.H * .92), v: intre(2, 6), r: din([2, 3, 3, 4, 6]), f: R() * 6.28 }; });
        S.caz = S.caz || []; S.tc = S.tc || 2; S.val = null; S.tv = S.tv == null ? 1.2 : S.tv; S.lupta = S.lupta || 0; S.foc = S.foc || []; S.sc = S.sc || [];
      },
      fund: function (x, S, dt, t) {
        var L = deschis(), an = ancora(S), i, s;
        // nebuloasele se mișcă foarte încet, deci le redesenez doar de două ori pe secundă
        var nc = S.neb || (S.neb = document.createElement('canvas')), ck = [S.W, S.H, L, F(t * 2)].join();
        if (S.nk !== ck) { S.nk = ck; nc.width = S.W; nc.height = S.H; var nx = nc.getContext('2d'); nebula(nx, S, 0, S.H * .3, S.W * .42, L ? '#4f8fe6' : '#2f6fd8', t, L); nebula(nx, S, S.W, S.H * .72, S.W * .42, L ? '#e6605f' : '#c9302f', t + 9, L); }
        x.globalAlpha = 1; x.drawImage(nc, 0, 0);
        // saltul: înainte de fiecare luptă stelele se întind din centru spre margini
        var sl = !S.val && S.tv < .9 ? 1 - Math.abs(S.tv - .45) / .45 : 0;
        if (sl > 0) { var hx = S.W / 2, hy = S.H * .46; S.stele.forEach(function (q, k) { var a = Math.atan2(q.y - hy, q.x - hx), d = Math.hypot(q.x - hx, q.y - hy), l = sl * sl * (12 + d * .5), n = Math.ceil(l / 2); for (var z = 0; z < n; z++) { x.globalAlpha = sl * (.12 + .6 * z / n) * (L ? .7 : 1); px(x, L ? (k % 2 ? '#4f7fd0' : '#d0605f') : k % 5 === 0 ? '#ffb0a8' : k % 3 ? '#a9d0ff' : '#ffffff', hx + Math.cos(a) * (d + z * 2), hy + Math.sin(a) * (d + z * 2)); } }); }
        S.ast.forEach(function (o) { o.x -= o.v * dt; if (o.x < -10) { o.x = S.W + 10; o.y = intre(S.H * .08, S.H * .92); } x.globalAlpha = L ? .55 : .75; disc(x, o.x, o.y, o.r, L ? '#a59a92' : '#6b625e'); disc(x, o.x - 1, o.y - 1, o.r - 1, L ? '#c4bab0' : '#8f847c'); px(x, L ? '#8f847c' : '#544c49', o.x + Math.cos(o.f) * o.r * .4, o.y + Math.sin(o.f) * o.r * .4, o.r > 3 ? 2 : 1); });
        for (i = 0; i < S.stele.length; i++) {
          s = S.stele[i]; s.x -= s.z * .55 * dt; if (s.x < -1) s.x += S.W + 1; var a = .35 + .65 * Math.abs(Math.sin(t * s.v * .7 + s.f)), c = L ? (i % 4 ? '#6f7fae' : '#c0605f') : (i % 7 === 0 ? '#ffd9a8' : i % 5 === 0 ? '#a9c8ff' : '#ffffff');
          x.globalAlpha = a * (L ? .6 : .9); px(x, c, s.x, s.y); if (s.z === 3 && a > .75) { px(x, c, s.x - 1, s.y); px(x, c, s.x + 1, s.y); px(x, c, s.x, s.y - 1); px(x, c, s.x, s.y + 1); }
        }
        x.globalAlpha = L ? .6 : .9; planeta(x, an.x, an.y + Math.sin(t * .5) * 1.5, S.mare ? 19 : 10, ['#a9c0ff', '#7f9bea', '#5673c4', '#33478c']);
        S.tc -= dt; if (S.tc < 0) { S.tc = intre(4, 8); S.caz.push({ x: intre(S.W * .3, S.W * 1.1), y: intre(0, S.H * .4), v: 1 }); }
        S.caz = S.caz.filter(function (m) { m.x -= 95 * dt; m.y += 48 * dt; m.v -= dt * .95; for (var k = 0; k < 13; k++) { x.globalAlpha = Math.max(0, m.v) * (1 - k / 13); px(x, L ? '#5b6fb5' : '#ffffff', m.x + k, m.y - F(k / 2), k < 2 ? 2 : 1); } return m.v > 0; });
        // un val: o flotă fuge, cealaltă o urmărește și trage; la următorul val se schimbă rolurile
        if (!S.val) { S.tv -= dt; if (S.tv < 0) { var n = S.lat ? 3 : 2, d = S.lupta++ % 2 ? -1 : 1, y0 = intre(S.H * .22, S.H * .74), f = S.lupta % 2; S.val = { d: d, nave: [], tg: 1 }; for (i = 0; i < n * 2; i++) S.val.nave.push({ x: (i < n ? 0 : -44) - (i % n) * 17, y: y0 + ((i % n) - (n - 1) / 2) * 15 * (i % 2 ? 1 : .8), e: i < n ? f : 1 - f, f: R() * 6 }); } }
        else {
          var v = S.val, gata = true; v.nave.forEach(function (q) { q.x += 34 * dt; q.X = v.d > 0 ? q.x : S.W - q.x; q.Y = q.y + Math.sin(t * 1.5 + q.f) * 5; if (q.x < S.W + 26) gata = false;
            var fl = F(t * 14 + q.f) % 2, e = q.e; x.globalAlpha = L ? .85 : 1;
            pune(x, desen(e ? NOVA : COMETA, e ? { r: '#f0403f', R: '#b52a2e', s: L ? '#9aa3b5' : '#d5dbe6', g: '#ffd98a', f: fl ? '#ffe27a' : '#ff8a2a' } : { b: '#2f7df0', B: '#1f57b8', w: L ? '#a8b2c6' : '#eef2fa', g: '#8fe6ff', f: fl ? '#c9f3ff' : '#4fb8ff' }), q.X - 10, q.Y - 4, v.d < 0);
          });
          v.tg -= dt; if (v.tg < 0) { v.tg = intre(.25, .6); var q = v.nave[F(v.nave.length / 2 + R() * v.nave.length / 2)]; if (q.x > 4 && q.x < S.W - 10) S.foc.push({ x: q.X + 11 * v.d, y: q.Y, d: v.d, e: q.e, v: 0 }); }
          if (gata) { S.val = null; S.tv = intre(4, 8); }
        }
        S.foc = S.foc.filter(function (o) { o.x += 105 * o.d * dt; o.v += dt; var c = o.e ? '#ff7a5a' : '#6fd0ff'; x.globalAlpha = .3; disc(x, o.x, o.y, 2, c); x.globalAlpha = 1; px(x, c, o.x - 1, o.y - 1, 3); px(x, '#ffffff', o.x, o.y); if (o.v > .55 && R() < dt * 2.2) { for (var k = 0; k < 9; k++) S.sc.push({ x: o.x, y: o.y, a: intre(-26, 26), b: intre(-26, 26), v: 0, c: k % 3 ? c : '#fff0a8' }); return false; } return o.x > -5 && o.x < S.W + 5; });
        S.sc = S.sc.filter(function (o) { o.v += dt; o.x += o.a * dt; o.y += o.b * dt; x.globalAlpha = Math.max(0, 1 - o.v / .6); px(x, o.c, o.x, o.y, o.v < .2 ? 2 : 1); return o.v < .6; });
        x.globalAlpha = 1;
      }
    },

    /* 1 iunie: fanioane colorate, baloane care urcă, avioane de hârtie */
    copii: {
      hs: 12, pas: 11,
      sus: function (x, W, H, t) {
        var L = deschis(), l = prinderi(W, 11);
        for (var i = 0; i < W; i++) px(x, L ? '#a59f92' : '#6a6a7c', i, 1);
        l.forEach(function (cx, i) {
          var k = i % 6, v = Math.sin(t * 2.2 + i * .7);
          for (var j = 0; j < 9; j++) {
            var w = 4 - F(j / 2), d = F(v * j / 7 + .5);
            px(x, VESEL[k], cx - w + d, 2 + j, w * 2 + 1, 1);
            px(x, VESELD[k], cx + d + Math.max(0, w - 1), 2 + j, Math.min(2, w + 1), 1);
          }
          if (i % 2) { px(x, '#ffffff', cx - 1, 4, 1, 1); px(x, '#ffffff', cx + 1, 5, 1, 1); }
        });
      },
      init: function (S) {
        S.adu('bal', S.lat ? 13 : 5, function () { return { x: R() * S.W, y: R() * (S.H + 30), v: intre(3.2, 7), c: F(R() * 6), f: R() * 6.28 }; }); // pe telefon mai puține și mai șterse, ca textul să rămână ușor de citit
        S.adu('conf', S.lat ? 46 : 24, function () { return { x: R() * S.W, y: R() * S.H, v: intre(3, 8), c: F(R() * 6), f: R() * 6.28 }; });
        S.av = null; S.ta = S.ta || 3;
      },
      fund: function (x, S, dt, t) {
        var L = deschis();
        S.conf.forEach(function (c) {
          c.y += c.v * dt; if (c.y > S.H + 2) { c.y = -2; c.x = R() * S.W; }
          x.globalAlpha = L ? .75 : .6; var lat = Math.sin(t * 3 + c.f) > 0;
          px(x, VESEL[c.c], c.x + Math.sin(t + c.f) * 2, c.y, lat ? 2 : 1, lat ? 1 : 2);
        });
        S.bal.forEach(function (b) {
          b.y -= b.v * dt; if (b.y < -24) { b.y = S.H + intre(2, 26); b.x = R() * S.W; b.c = F(R() * 6); }
          var bx = b.x + Math.sin(t * .8 + b.f) * 3; x.globalAlpha = S.lat ? .6 : L ? .28 : .24;
          pune(x, desen(BALON, { c: VESEL[b.c], d: VESELD[b.c], w: '#ffffff' }), bx - 4, b.y);
          for (var k = 0; k < 10; k++) px(x, L ? '#8e887c' : '#8a8a9c', F(bx) + Math.round(Math.sin(k * .8 + t * 2 + b.f)), b.y + 11 + k);
        });
        x.globalAlpha = L ? .95 : 1; carusel(x, ancora(S).x, ancora(S).y, S.mare, t);
        if (!S.av) { S.ta -= dt; if (S.ta < 0) S.av = { x: -14, y: intre(S.H * .3, S.H * .7) }; }
        else {
          S.av.x += 20 * dt; x.globalAlpha = .95; var ay = S.av.y + Math.sin(S.av.x * .05) * 9;
          pune(x, desen(AVION, { w: L ? '#8fa9cf' : '#ffffff', d: L ? '#6685b3' : '#b9c3d6' }), S.av.x, ay);
          for (var k = 1; k < 9; k++) { x.globalAlpha = .5 - k * .05; px(x, L ? '#6685b3' : '#ffffff', S.av.x - k * 4, S.av.y + Math.sin((S.av.x - k * 4) * .05) * 9 + 3, 2, 1); }
          if (S.av.x > S.W + 40) { S.av = null; S.ta = intre(8, 16); }
        }
        x.globalAlpha = 1;
      }
    },

    /* Halloween: dovleci care pâlpâie, fantome, lună plină și lilieci */
    halloween: {
      hs: 16, pas: 19,
      sus: function (x, W, H, t) {
        var L = deschis(), l = prinderi(W, 19); sfoara(x, W, 19, l[0], L ? '#a08fb0' : '#4c4060');
        l.forEach(function (cx, i) {
          px(x, L ? '#8a789c' : '#6a5a80', cx, 2, 1, 2);
          if (i % 3 === 2) pune(x, desen(FANTOMA, { w: L ? '#ffffff' : '#f1eefc', v: L ? '#b3a8cc' : '#b9afd6', k: '#2a2040' }), cx - 3, 4 + (F(t * 2 + i) % 2));
          else { var f = Math.sin(t * 7 + i * 3) + Math.sin(t * 11 + i); pune(x, desen(DOVLEAC, { o: '#ff8a2a', O: '#d9641a', g: '#4ea05a', y: f > .3 ? '#fff0a0' : f > -1 ? '#ffd23d' : '#8a3a10' }), cx - 5, 4); }
        });
      },
      init: function (S) {
        S.adu('lil', S.lat ? 11 : 6, function () { return { x: R() * S.W, y: intre(S.H * .05, S.H * .8), v: intre(8, 17) * (R() < .5 ? -1 : 1), f: R() * 6.28, h: intre(2, 6) }; });
      },
      fund: function (x, S, dt, t) {
        var L = deschis(), an = ancora(S), r = S.mare ? 24 : 13;
        x.globalAlpha = L ? .55 : .8; luna(x, an.x, an.y, r, L);
        S.lil.forEach(function (b) {
          b.x += b.v * dt; if (b.x < -16) b.x = S.W + 2; if (b.x > S.W + 3) b.x = -14;
          x.globalAlpha = L ? .5 : .8;
          pune(x, desen(LILIAC[F(t * 7 + b.f * 3) % 2], { v: L ? '#5a3f86' : '#6a4aa6', e: '#ffb03a' }), b.x, b.y + Math.sin(t * 1.6 + b.f) * b.h);
        });
        x.globalAlpha = 1;
      }
    },

    /* 1 decembrie: cusătură ca pe ie, în culorile steagului, și artificii tricolore */
    romania: {
      hs: 13, pas: 18,
      sus: function (x, W, H, t) {
        var L = deschis(), a = F(W / 3), b = F(2 * W / 3), k = L ? '#2b2a33' : '#d9d3c7';
        px(x, TRI[0], 0, 0, a, 1); px(x, TRI[1], a, 0, b - a, 1); px(x, TRI[2], b, 0, W - b, 1);
        var l = prinderi(W, 18), val = (t * 26) % (W + 60) - 30;
        l.forEach(function (cx, i) {
          var c = i % 3, aprins = Math.abs(cx - val) < 12;
          pune(x, desen(ROMB, { c: aprins ? ['#8fb4ff', '#fff0b0', '#ff9aa2'][c] : (L && c === 1 ? '#e0a800' : TRI[c]), C: k }), cx - 5, 3);
          if (i < l.length - 1) pune(x, desen(CRUCE, { k: k }), cx + 8, 6);
        });
      },
      init: function (S) {
        S.adu('conf', S.lat ? 60 : 30, function () { return { x: R() * S.W, y: R() * S.H, v: intre(3, 8), c: F(R() * 3), f: R() * 6.28 }; });
        S.foc = S.foc || []; S.tf = S.tf == null ? .4 : S.tf; S.nf = S.nf || 0;
      },
      fund: function (x, S, dt, t) {
        var L = deschis(), C = L ? ['#2f62d0', '#dba000', '#d92f3f'] : TRI;
        x.globalAlpha = L ? .95 : 1; hora(x, ancora(S).x, ancora(S).y, S.mare, t, S.gol);
        S.conf.forEach(function (c) {
          c.y += c.v * dt; if (c.y > S.H + 2) { c.y = -2; c.x = R() * S.W; }
          x.globalAlpha = L ? .55 : .5; var lat = Math.sin(t * 3 + c.f) > 0;
          px(x, C[c.c], c.x + Math.sin(t + c.f) * 2, c.y, lat ? 2 : 1, lat ? 1 : 2);
        });
        S.tf -= dt;
        if (S.tf < 0) {
          S.tf = intre(.7, 1.6); var cul = S.nf++ % 3, n = S.lat ? 40 : 30, v = intre(22, 36), p = [];
          for (var i = 0; i < n; i++) { var u = i / n * 6.283, w = v * (i % 2 ? 1 : .6); p.push({ a: Math.cos(u) * w, b: Math.sin(u) * w }); }
          S.foc.push({ x: intre(S.W * .08, S.W * .92), y: intre(S.H * .14, S.H * .6), p: p, c: cul, v: 0 });
        }
        S.foc = S.foc.filter(function (f) {
          f.v += dt; var q = f.v / 1.9, d = (1 - Math.exp(-2.6 * f.v)) / 1.5;
          f.p.forEach(function (o, i) {
            for (var s = 0; s < 3; s++) { var e = d - s * .055; if (e < 0) continue; x.globalAlpha = Math.max(0, 1 - q) * (1 - s * .33) * .95; px(x, s === 0 && q < .35 ? (L ? C[f.c] : '#ffffff') : C[f.c], f.x + o.a * e, f.y + o.b * e + f.v * f.v * 4, s || q > .6 ? 1 : i % 2 ? 2 : 1); }
          });
          return q < 1;
        });
        x.globalAlpha = 1;
      }
    },

    /* 11 august, ziua hip-hop-ului: adidași pe sârmă, casete, microfoane; un casetofon mare care bate în ritm */
    hiphop: {
      hs: 19, pas: 21,
      sus: function (x, W, H, t) {
        var L = deschis(), l = prinderi(W, 21); sfoara(x, W, 21, l[0], L ? '#a39c8e' : '#55556a');
        l.forEach(function (cx, i) {
          var k = i % 4, b = bataie(t, i * .13) > .6 ? 1 : 0;
          px(x, L ? '#8e887c' : '#7a7a90', cx, 2, 1, 3);
          if (k === 0) { var g = ghete(i); px(x, L ? '#8e887c' : '#7a7a90', cx - 3, 3, 1, 5); pune(x, g, cx - 9, 8); pune(x, g, cx - 1, 10 + b, true); }
          else if (k === 1) pune(x, desen(CASETA, { k: L ? '#4a4a58' : '#6b6b82', w: '#f1efe9', c: din3(i), o: '#26262e', d: '#9a9ab0' }), cx - 6, 5 + b);
          else if (k === 2) pune(x, desen(BOX, { s: '#c9ced9', k: '#33333f', o: '#ffc83a', w: '#7ff0b0', y: '#ff5964' }), cx - 7, 5 + b);
          else pune(x, desen(MICROFON, { g: '#aab0bf', G: '#eef1f7', d: '#757c8f', y: '#ffc83a', k: L ? '#33333f' : '#5a5a70' }), cx - 3, 5 + b);
        });
      },
      init: function (S) { cad(S, 'cas', S.lat ? 9 : 5, 4, 8); cad(S, 'conf', S.lat ? 40 : 22, 4, 9); },
      fund: function (x, S, dt, t) {
        var L = deschis(), an = ancora(S), b = bataie(t, 0), w = S.mare ? 58 : 34, h = S.mare ? 30 : 19;
        x.globalAlpha = 1; x.drawImage(graffiti(S), 0, 0);
        jos(S, 'conf', dt, 3); S.conf.forEach(function (c) { x.globalAlpha = L ? .6 : .55; px(x, ['#ffc83a', '#ff5964', '#4fb8ff'][c.c % 3], c.x, c.y, Math.sin(t * 3 + c.f) > 0 ? 2 : 1, 1); });
        jos(S, 'cas', dt, 12); S.cas.forEach(function (c, i) {
          x.globalAlpha = L ? .55 : .6;
          if (i % 2) vinil(x, c.x, c.y, 6, din3(c.c), t * 2 + c.f); else pune(x, desen(CASETA, { k: '#5a5a6e', w: '#e6e3da', c: din3(c.c), o: '#26262e', d: '#9a9ab0' }), c.x - 6, c.y - 4);
        });
        x.globalAlpha = L ? .75 : .9; casetofon(x, an.x - F(w / 2), an.y - F(h / 2) + (b > .7 ? -1 : 0), w, h, b, t);
        // unde de sunet
        for (var k = 0; k < 3; k++) { var q = (t * 1.2 + k / 3) % 1; x.globalAlpha = (1 - q) * .5; [-1, 1].forEach(function (s) { arc(x, an.x + s * (w / 2 + 2 + q * 12), an.y, 5 + q * 7, s, '#ffc83a'); }); }
        x.globalAlpha = 1;
      }
    },

    /* 21 iunie, Ziua Mondială a Muzicii: becuri de festival, soare, note care urcă și un egalizator jos */
    vara: {
      hs: 13, pas: 15,
      sus: function (x, W, H, t) {
        var L = deschis(), l = prinderi(W, 15); sfoara(x, W, 15, l[0], L ? '#a39c8e' : '#55556a');
        l.forEach(function (cx, i) {
          var c = VESEL[i % 6], on = (F(t * 3) + i) % 3 !== 0;
          px(x, L ? '#8e887c' : '#7a7a90', cx - 1, 2, 3, 2); x.globalAlpha = on ? 1 : .55; disc(x, cx, 7, 3, c); px(x, '#ffffff', cx - 1, 5, 1, 2);
          if (on) { x.globalAlpha = .22; disc(x, cx, 7, 5, c); } x.globalAlpha = 1;
        });
      },
      init: function (S) { cad(S, 'nt', S.lat ? 15 : 8, 4, 8); S.eq = S.eq || []; },
      fund: function (x, S, dt, t) {
        var L = deschis(), an = ancora(S), r = S.mare ? 15 : 9, i;
        x.globalAlpha = L ? .7 : .85;
        for (i = 0; i < 12; i++) { var a = i / 12 * 6.283 + t * .25, lung = i % 2 ? 5 : 8, z; for (z = 3; z < 3 + lung + Math.sin(t * 2 + i) * 1.5; z++) px(x, i % 2 ? '#ffb347' : '#ffd84c', an.x + Math.cos(a) * (r + z), an.y + Math.sin(a) * (r + z), 2); }
        disc(x, an.x, an.y, r, '#ffb347'); disc(x, an.x - 1, an.y - 1, r - 2, '#ffd84c'); disc(x, an.x - F(r * .3), an.y - F(r * .35), F(r * .3), '#fff0a8');
        px(x, '#5a3a10', an.x - F(r * .6), an.y - 3, F(r * .5), 3); px(x, '#5a3a10', an.x + 1, an.y - 3, F(r * .5), 3); px(x, '#5a3a10', an.x - 1, an.y - 3, 3, 1); // ochelari de soare
        for (i = -3; i <= 3; i++) px(x, '#c9661a', an.x + i, an.y + F(r * .5) - F(i * i / 5), 1);
        sus2(S, 'nt', dt, 14); S.nt.forEach(function (n) { x.globalAlpha = L ? .65 : .7; pune(x, desen(n.c % 2 ? NOTA : NOTE, { n: VESEL[n.c % 6] }), n.x + Math.sin(t * 1.2 + n.f) * 4, n.y); });
        var n = Math.ceil(S.W / 5); for (i = 0; i < n; i++) { var h = 3 + Math.abs(Math.sin(t * 2.3 + i * .7) + Math.sin(t * 3.7 + i * 1.9)) * (S.lat ? 9 : 6); x.globalAlpha = L ? .3 : .32; for (var y = 0; y < h; y += 2) px(x, VESEL[Math.min(5, F(y / 4))], i * 5, S.H - y - 1, 4, 1); }
        x.globalAlpha = 1;
      }
    },

    /* 1 octombrie, Ziua Internațională a Muzicii: un portativ care curge sub meniu și un disc mare */
    note: {
      hs: 21, pas: 20,
      sus: function (x, W, H, t) {
        var L = deschis(), c = L ? '#7d7a88' : '#6b6b80', n = L ? '#25242c' : '#f1efe9', i;
        for (i = 0; i < 5; i++) px(x, c, 0, 4 + i * 3, W, 1);
        var IN = [2, 4, 1, 5, 3, 6, 2, 0, 4, 3], pas = 17, tot = Math.ceil(W / pas) + 2, off = (t * 9) % (pas * 10);
        for (i = 0; i < tot + 10; i++) {
          var X = F(i * pas - off + 16); if (X < 13 || X > W) continue;
          var k = i % 10, y = 15 - IN[k] * 2, col = X < 40 ? '#5fd4ff' : k % 5 === 2 ? '#ff7fb0' : k % 5 === 4 ? '#ffd24a' : n;
          px(x, col, X, y, 4, 3); px(x, col, X - 1, y + 1, 1, 2); px(x, col, X + 3, y - 7, 1, 8); if (k % 3 === 1) { px(x, col, X + 4, y - 7, 2, 1); px(x, col, X + 5, y - 6, 1, 3); }
          if (k % 4 === 3) px(x, c, X + 10, 4, 1, 13);
        }
        x.clearRect(0, 0, 12, H); for (i = 0; i < 5; i++) px(x, c, 0, 4 + i * 3, 12, 1); pune(x, desen(CHEIE, { c: L ? '#1f7fb5' : '#5fd4ff' }), 3, 2);
      },
      init: function (S) { cad(S, 'nt', S.lat ? 16 : 9, 3, 7); },
      fund: function (x, S, dt, t) {
        var L = deschis(), an = ancora(S), r = S.mare ? 24 : 14;
        sus2(S, 'nt', dt, 14); S.nt.forEach(function (n) { x.globalAlpha = L ? .4 : .5; pune(x, desen(n.c % 2 ? NOTA : NOTE, { n: ['#5fd4ff', '#ff7fb0', '#ffd24a', '#b98cff'][n.c % 4] }), n.x + Math.sin(t + n.f) * 4, n.y); });
        x.globalAlpha = L ? .8 : .95; vinil(x, an.x, an.y, r, '#5fd4ff', t * 1.6);
        // brațul pick-upului
        var bx = an.x + r + 5, by = an.y - r; disc(x, bx, by, 3, '#aab0bf'); for (var k = 0; k < r * 1.25; k++) px(x, '#cfd4e2', bx - k * .42, by + k, 1); px(x, '#ff5964', bx - r * .54 - 1, by + r * 1.22, 3, 4);
        x.globalAlpha = 1;
      }
    },

    /* 14 februarie: inimioare pe sfoară, o inimă care bate și săgeata lui Cupidon */
    valentine: {
      hs: 13, pas: 14,
      sus: function (x, W, H, t) {
        var L = deschis(), l = prinderi(W, 14); sfoara(x, W, 14, l[0], L ? '#c9a3b2' : '#6b4656');
        l.forEach(function (cx, i) { var c = ROZ[i % 3], b = bataie(t, i * .08) > .75 ? 1 : 0; px(x, L ? '#b58c9c' : '#8a5a6e', cx, 2, 1, 2); pune(x, desen(INIMA, { r: c[0], d: c[1], w: '#ffe3ec' }), cx - 4, 4 + b); });
      },
      init: function (S) { cad(S, 'ini', S.lat ? 17 : 9, 3, 7); S.sg = null; S.ts = S.ts || 2.5; },
      fund: function (x, S, dt, t) {
        var L = deschis(), an = ancora(S), b = bataie(t * .75, 0);
        sus2(S, 'ini', dt, 12); S.ini.forEach(function (n) { var c = ROZ[n.c % 3]; x.globalAlpha = L ? .5 : .5; var X = n.x + Math.sin(t + n.f) * 4; if (n.c % 2) pune(x, desen(INIMA, { r: c[0], d: c[1], w: '#ffe3ec' }), X, n.y); else pune(x, desen(INIMIOARA, { r: c[0] }), X, n.y); });
        x.globalAlpha = L ? .75 : .9; inima(x, an.x, an.y, (S.mare ? 19 : 12) * (1 + b * .09));
        if (!S.sg) { S.ts -= dt; if (S.ts < 0) S.sg = { x: -20, y: intre(S.H * .25, S.H * .8) }; }
        else { S.sg.x += 60 * dt; x.globalAlpha = .9; pune(x, desen(SAGEATA, { f: '#ff9dbd', b: L ? '#9a6b3f' : '#d9a066', r: '#ff3f6e' }), S.sg.x, S.sg.y - Math.sin(S.sg.x / S.W * 3.14) * 12); if (S.sg.x > S.W + 5) { S.sg = null; S.ts = intre(6, 12); } }
        x.globalAlpha = 1;
      }
    },

    /* 24 februarie, Dragobete: cusătură cu inimi și ghiocei, o pereche de păsări */
    dragobete: {
      hs: 14, pas: 17,
      sus: function (x, W, H, t) {
        var L = deschis(), l = prinderi(W, 17), k = L ? '#3a2a30' : '#e8dfd2';
        for (var i = 0; i < W; i++) { if (i % 4 < 2) px(x, '#d9303f', i, 1); if (i % 4 === 2) px(x, k, i, 0); }
        l.forEach(function (cx, i) {
          if (i % 2) { px(x, '#3fae62', cx, 2, 1, 2); pune(x, desen(GHIOCEL, { g: '#4cbf70', w: L ? '#ffffff' : '#f6f8ff', v: L ? '#aeb9d6' : '#c9d3ec' }), cx - 3 + (Math.sin(t * 1.8 + i) > .5 ? 1 : 0), 4); }
          else pune(x, desen(CUSATURA, { r: '#e2283a', k: k }), cx - 5, 3);
        });
      },
      init: function (S) { cad(S, 'pet', S.lat ? 42 : 22, 4, 9); cad(S, 'ini', S.lat ? 7 : 4, 3, 5); S.ps = S.ps || { x: -30, d: 1, y: .3 }; },
      fund: function (x, S, dt, t) {
        var L = deschis(), C = L ? ['#ff8fb0', '#e2526a', '#8fae7a'] : ['#ffc2d4', '#ff7f96', '#ffffff'];
        jos(S, 'pet', dt, 3); S.pet.forEach(function (p) { p.x += Math.sin(t + p.f) * 5 * dt + 2 * dt; x.globalAlpha = L ? .75 : .65; var o = Math.sin(t * 2 + p.f) > 0; px(x, C[p.c % 3], p.x, p.y, 2, 1); px(x, C[p.c % 3], p.x + (o ? 1 : 0), p.y + 1, 1, 1); });
        x.globalAlpha = L ? .8 : .95; creanga(x, ancora(S), S.mare ? 2 : 1, t);
        sus2(S, 'ini', dt, 8); S.ini.forEach(function (n) { x.globalAlpha = .45; pune(x, desen(INIMIOARA, { r: '#ff5f7e' }), n.x, n.y); });
        var p = S.ps; p.x += 17 * p.d * dt; if (p.x > S.W + 30 || p.x < -46) { p.d = -p.d; p.y = intre(.2, .75); p.x = p.d > 0 ? -30 : S.W + 16; }
        var y = S.H * p.y + Math.sin(t * 1.3) * 7, inv = p.d < 0; x.globalAlpha = .95;
        pune(x, desen(PASARE[F(t * 6) % 2], { b: '#4f8fe6', c: '#ffcf9a', e: '#1b1b22', y: '#ffb02e' }), p.x, y, inv);
        pune(x, desen(PASARE[F(t * 6 + 1) % 2], { b: '#e8607c', c: '#ffe0ea', e: '#1b1b22', y: '#ffb02e' }), p.x - 15 * p.d, y + 5 + Math.sin(t * 2) * 2, inv);
        if (F(t * 1.5) % 3 === 0) pune(x, desen(INIMIOARA, { r: '#ff5f7e' }), p.x - 4 * p.d, y - 6);
        x.globalAlpha = 1;
      }
    },

    /* 1 martie, Mărțișor: șnur alb-roșu împletit, cu ciucuri, trifoi și ghiocei; un mărțișor mare și zăpada care se topește în petale */
    martisor: {
      hs: 15, pas: 15,
      sus: function (x, W, H, t) {
        var L = deschis(), alb = L ? '#ffffff' : '#f6f4ee', u = L ? '#c9cfdc' : '#b9bfcf', l = prinderi(W, 15), i;
        for (i = 0; i < W; i++) { var y = 1 + ((((i - l[0]) % 15 + 15) % 15 > 3 && ((i - l[0]) % 15 + 15) % 15 < 12) ? 1 : 0), q = F(i / 2) % 2; px(x, q ? '#e2283a' : alb, i, y); px(x, q ? alb : '#e2283a', i, y + 1); if (L) px(x, u, i, y + 2); }
        l.forEach(function (cx, i) {
          var k = i % 6, d = Math.sin(t * 1.7 + i * .9) > .5 ? 1 : 0;
          if (k === 0 || k === 3) { pune(x, desen(CIUCURE, { k: '#e2283a', c: '#e2283a', d: '#ad1c2b', y: '#ffd24a' }), cx - 4 + d, 4); pune(x, desen(CIUCURE, { k: alb, c: alb, d: u, y: '#ffd24a' }), cx + 1 + d, 6); }
          else if (k === 1) pune(x, desen(TRIFOI, { g: '#4cbf70', G: '#a6efb8', d: '#2f8f50' }), cx - 3, 5 + d);
          else if (k === 4) pune(x, desen(INIMA, { r: '#e2283a', d: '#ad1c2b', w: '#ffc9ce' }), cx - 4, 5 + d);
          else { px(x, '#3fae62', cx, 3, 1, 2); pune(x, desen(GHIOCEL, { g: '#4cbf70', w: alb, v: u }), cx - 3 + d, 5); }
        });
      },
      init: function (S) { cad(S, 'ful', S.lat ? 55 : 28, 4, 9); },
      fund: function (x, S, dt, t) {
        var L = deschis(), an = ancora(S);
        jos(S, 'ful', dt, 3); S.ful.forEach(function (p) { p.x += Math.sin(t + p.f) * 4 * dt; var top = p.y > S.H * .5, r = p.c % 2; x.globalAlpha = L ? .7 : .65; if (!top) px(x, L ? '#8fa6c9' : '#ffffff', p.x, p.y, r ? 2 : 1); else { px(x, r ? '#ff8f9c' : (L ? '#e6b8c0' : '#ffffff'), p.x, p.y, 2, 1); px(x, r ? '#e2526a' : '#ffc2cc', p.x + (Math.sin(t * 2 + p.f) > 0 ? 1 : 0), p.y + 1); } });
        x.globalAlpha = L ? .85 : .95; martisorMare(x, an.x, an.y, S.mare ? 1 : .62, t); x.globalAlpha = 1;
      }
    },

    /* 8 martie: ghirlandă de flori, petale și fluturi */
    femei: {
      hs: 13, pas: 13,
      sus: function (x, W, H, t) { var L = deschis(), l = prinderi(W, 13); vita(x, W, t, 13, l[0]); l.forEach(function (cx, i) { var c = FLORI[i % 4]; pune(x, desen(i % 2 ? FLOARE : LALEA, { p: c[0], P: c[1], y: '#ffd24a', g: '#3fae62' }), cx - 3, 4 + (Math.sin(t * 1.5 + i * .8) > .3 ? 1 : 0)); }); },
      init: function (S) { cad(S, 'pet', S.lat ? 44 : 24, 4, 9); S.adu('flu', S.lat ? 7 : 4, function () { return { x: R() * S.W, y: intre(S.H * .1, S.H * .85), v: intre(5, 10) * (R() < .5 ? -1 : 1), f: R() * 6.28, c: F(R() * 4) }; }); },
      fund: function (x, S, dt, t) {
        var L = deschis(), an = ancora(S), i;
        x.globalAlpha = L ? .75 : .9; buchet(x, an.x, an.y, S.mare ? 1.25 : .8, t);
        jos(S, 'pet', dt, 3); S.pet.forEach(function (p) { p.x += (2 + Math.sin(t + p.f) * 5) * dt; if (p.x > S.W + 2) p.x = -2; x.globalAlpha = L ? .7 : .6; var c = FLORI[p.c % 4]; px(x, c[0], p.x, p.y, 2, 1); px(x, c[1], p.x + (Math.sin(t * 2 + p.f) > 0 ? 1 : 0), p.y + 1, 1, 1); });
        S.flu.forEach(function (f) { f.x += f.v * dt; if (f.x > S.W + 2) f.x = -10; if (f.x < -11) f.x = S.W + 1; var c = FLORI[f.c]; x.globalAlpha = L ? .75 : .85; pune(x, desen(FLUTURE[F(t * 7 + f.f) % 2], { p: c[0], P: '#ffffff', q: c[1], k: L ? '#4a3a44' : '#2a222c' }), f.x, f.y + Math.sin(t * 2 + f.f) * 6 + Math.sin(t * 5 + f.f) * 2); });
        x.globalAlpha = 1;
      }
    },

    /* 22 aprilie, Ziua Pământului: viță cu frunze și buburuze, globul care se învârte */
    pamant: {
      hs: 13, pas: 12,
      sus: function (x, W, H, t) {
        var l = prinderi(W, 12); vita(x, W, t, 12, l[0]);
        l.forEach(function (cx, i) { if (i % 5 === 3) pune(x, desen(BUBURUZA, { r: '#ff4d4d', k: '#22222a' }), cx - 3, 4 + (F(t * 2 + i) % 2)); else { var v = i % 3; pune(x, desen(FRUNZA, { g: ['#4cbf70', '#7fcf4a', '#2ea58a'][v], G: ['#a6efb8', '#cdf59a', '#8fe6cf'][v], d: ['#2f8f50', '#569a2a', '#1f7a66'][v], s: '#6b8f3a' }), cx - 4, 4 + (Math.sin(t * 1.6 + i) > .4 ? 1 : 0), i % 2 === 1); } });
      },
      init: function (S) { cad(S, 'fr', S.lat ? 17 : 9, 3, 7); S.adu('flu', S.lat ? 4 : 2, function () { return { x: R() * S.W, y: intre(S.H * .1, S.H * .85), v: intre(5, 10), f: R() * 6.28 }; }); S.adu('stele', S.lat ? 50 : 26, function () { return { x: R() * S.W, y: R() * S.H, f: R() * 6.28 }; }); },
      fund: function (x, S, dt, t) {
        var L = deschis(), an = ancora(S), r = S.mare ? 22 : 14;
        if (!L) S.stele.forEach(function (s) { x.globalAlpha = .2 + .3 * Math.abs(Math.sin(t * .8 + s.f)); px(x, '#cfe6ff', s.x, s.y); });
        x.globalAlpha = L ? .8 : .95; pamant(x, an.x, an.y, r, t * 9);
        jos(S, 'fr', dt, 8); S.fr.forEach(function (f) { f.x += Math.sin(t * .9 + f.f) * 7 * dt; x.globalAlpha = L ? .7 : .65; var v = f.c % 3; pune(x, desen(FRUNZA, { g: ['#4cbf70', '#7fcf4a', '#2ea58a'][v], G: '#bff2c4', d: ['#2f8f50', '#569a2a', '#1f7a66'][v], s: '#6b8f3a' }), f.x, f.y, Math.sin(t * .9 + f.f) > 0); });
        S.flu.forEach(function (f, i) { f.x += f.v * dt; if (f.x > S.W + 2) f.x = -10; x.globalAlpha = .85; pune(x, desen(FLUTURE[F(t * 7 + f.f) % 2], { p: i % 2 ? '#5fb8ff' : '#ffb347', P: '#ffffff', q: i % 2 ? '#2f86c9' : '#d9731a', k: '#2a222c' }), f.x, f.y + Math.sin(t * 2 + f.f) * 7); });
        x.globalAlpha = 1;
      }
    },

    /* 20 noiembrie, Ziua Internațională a Copilului: copii de hârtie care se țin de mână, zmeie și nori */
    zmeie: {
      hs: 12, pas: 11,
      sus: function (x, W, H, t) { prinderi(W + 22, 11).forEach(function (cx, i) { var s = F(t * 2 + i * .5) % 2; pune(x, desen(COPIL, { c: VESEL[i % 6], e: '#22222a' }), cx - 16, 1 + s); }); },
      init: function (S) {
        S.adu('zm', S.lat ? 6 : 3, function () { return { x: intre(.06, .94) * S.W, y: intre(.12, .8), f: R() * 6.28, c: F(R() * 6), m: R() < .4 ? 1 : 0 }; });
        S.adu('nor', S.lat ? 6 : 4, function () { return { x: R() * S.W, y: intre(S.H * .08, S.H * .9), v: intre(1.2, 3.2), m: R() < .5 ? 1 : 0 }; });
        S.av = null; S.ta = S.ta || 2;
      },
      fund: function (x, S, dt, t) {
        var L = deschis();
        S.nor.forEach(function (n) { n.x += n.v * dt; if (n.x > S.W + 2) n.x = -20; x.globalAlpha = L ? .65 : .16; pune(x, desen(NOR, { w: L ? '#ffffff' : '#a9c8ee', v: L ? '#cfdcee' : '#7f9fc9' }), n.x, n.y, !!n.m); });
        S.zm.forEach(function (z) { x.globalAlpha = S.lat ? .7 : .3; zmeu(x, z.x + Math.sin(t * .7 + z.f) * 9, z.y * S.H + Math.sin(t * 1.1 + z.f) * 6, S.lat ? 8 : 6, z.c, t + z.f); });
        x.globalAlpha = L ? .95 : 1; copiiZmei(x, ancora(S).x, ancora(S).y, S.mare, t, S.gol);
        if (!S.av) { S.ta -= dt; if (S.ta < 0) S.av = { x: -14, y: intre(S.H * .3, S.H * .7) }; }
        else { S.av.x += 22 * dt; x.globalAlpha = .95; pune(x, desen(AVION, { w: L ? '#8fa9cf' : '#ffffff', d: L ? '#6685b3' : '#b9c3d6' }), S.av.x, S.av.y + Math.sin(S.av.x * .05) * 9); if (S.av.x > S.W + 5) { S.av = null; S.ta = intre(6, 12); } }
        x.globalAlpha = 1;
      }
    },

    /* 2 mai și 1 septembrie, ziua magiei (desene proprii): poțiuni, baghete, chei, cărți care zboară și castelul muzicii pe o insulă plutitoare */
    magie: {
      hs: 16, pas: 16,
      sus: function (x, W, H, t) {
        var L = deschis(), l = prinderi(W, 16); sfoara(x, W, 16, l[0], L ? '#a08fb0' : '#4c4468');
        l.forEach(function (cx, i) {
          px(x, L ? '#8a789c' : '#6a6088', cx, 2, 1, 2); var k = i % 4, c = [['#7ff0b0', '#d6ffe6'], ['#ff7fd0', '#ffd6f0'], ['#6fc3ff', '#d6eeff']][F(i / 4) % 3];
          if (k === 0 || k === 2) { pune(x, desen(POTIUNE, { k: '#b07a4a', b: '#8a5a36', g: L ? '#8aa0b8' : '#cfe0f0', c: c[0], C: c[1] }), cx - 4, 4); if (F(t * 3 + i) % 3 === 0) px(x, c[1], cx + (F(t * 3) % 2), 9); }
          else if (k === 1 && F(i / 4) % 2) pune(x, desen(CHEITA, { y: L ? '#d6a41f' : '#ffd24a' }), cx - 2, 4);
          else if (k === 1) { pune(x, desen(BAGHETA, { n: '#8a5a36', N: '#b98a5a', y: '#ffd24a' }), cx - 4, 4); if (F(t * 3 + i) % 2) { px(x, '#ffffff', cx + 4, 13); px(x, c[0], cx + 5, 12); px(x, c[0], cx + 3, 14); } }
          else pune(x, desen(STEA, F(t * 2.5 + i) % 3 ? { y: '#ffd84c', Y: '#fff6cf' } : { y: '#b8932f', Y: '#d9b85a' }), cx - 3, 5);
        });
      },
      init: function (S) {
        S.adu('sc', S.lat ? 60 : 30, function () { return { x: R() * S.W, y: R() * S.H, f: R() * 6.28, v: intre(.8, 2), c: F(R() * 3) }; });
        S.adu('car', S.lat ? 5 : 3, function () { return { x: R() * S.W, y: intre(S.H * .15, S.H * .85), v: intre(6, 11) * (R() < .5 ? -1 : 1), f: R() * 6.28, c: F(R() * 3) }; });
        S.adu('bag', S.lat ? 3 : 1, function () { return { x: R() * S.W, y: intre(S.H * .2, S.H * .85), v: intre(4, 7), f: R() * 6.28 }; });
        S.vr = S.vr || []; S.tv = S.tv || 1;
      },
      fund: function (x, S, dt, t) {
        var L = deschis(), an = ancora(S), C = L ? ['#b98a12', '#8a5fd0', '#2f86c9'] : ['#ffe27a', '#d6b6ff', '#a6dcff'];
        S.sc.forEach(function (s) { var a = Math.sin(t * s.v + s.f); if (a < 0) return; x.globalAlpha = a * .75; px(x, C[s.c], s.x, s.y); if (a > .7) { px(x, C[s.c], s.x - 1, s.y); px(x, C[s.c], s.x + 1, s.y); px(x, C[s.c], s.x, s.y - 1); px(x, C[s.c], s.x, s.y + 1); } });
        x.globalAlpha = L ? .85 : 1; if (S.anc) castel(x, an.x, an.y, S.mare, t);
        S.car.forEach(function (c) { c.x += c.v * dt; if (c.x > S.W + 2) c.x = -14; if (c.x < -15) c.x = S.W + 1; x.globalAlpha = L ? .75 : .85; pune(x, desen(CARTE[F(t * 5 + c.f) % 2], { w: '#f6eeda', v: '#d6c8a4', c: ['#a8385a', '#3f6fc0', '#3f8f62'][c.c] }), c.x, c.y + Math.sin(t * 1.8 + c.f) * 6); });
        // baghete care plutesc și scot scântei
        S.bag.forEach(function (b) {
          b.x += b.v * dt; if (b.x > S.W + 16) b.x = -16; var u = Math.sin(t * .9 + b.f) * .5 - .5, y = b.y + Math.sin(t * 1.2 + b.f) * 7; x.globalAlpha = L ? .85 : .95;
          for (var k = -8; k <= 8; k++) px(x, k < -4 ? '#5f3b26' : k === -4 ? '#ffd24a' : k % 5 ? '#a8774a' : '#c99a68', b.x + Math.cos(u) * k, y + Math.sin(u) * k, k < -3 ? 2 : 1, 2);
          var X = b.x + Math.cos(u) * 10, Y = y + Math.sin(u) * 10, q = F(t * 6 + b.f) % 3; px(x, '#ffffff', X, Y, 2); for (k = 0; k < 4; k++) px(x, C[(k + q) % 3], X + Math.cos(k * 1.57 + t * 3) * (2 + q), Y + Math.sin(k * 1.57 + t * 3) * (2 + q));
        });
        // vraja: o dâră de scântei
        S.tv -= dt; if (S.tv < 0) { S.tv = intre(3, 6); S.vr.push({ x: -5, y: intre(S.H * .3, S.H * .8), c: F(R() * 3), f: R() * 6 }); }
        S.vr = S.vr.filter(function (v) { v.x += 62 * dt; for (var k = 0; k < 26; k++) { var X = v.x - k * 2; x.globalAlpha = Math.max(0, 1 - k / 26) * .9; px(x, C[(v.c + (k % 5 ? 0 : 1)) % 3], X, v.y + Math.sin(X * .06 + v.f) * 14 + (k ? Math.sin(k * 7 + F(t * 20)) * k * .12 : 0), k < 2 ? 3 : k < 9 ? 2 : 1); } return v.x < S.W + 60; });
        x.globalAlpha = 1;
      }
    },

    /* 31 august, benzi desenate (desene proprii): baloane de text, fulgere, POW! și puncte de tipar */
    benzi: {
      hs: 15, pas: 18,
      sus: function (x, W, H, t) {
        var L = deschis(), l = prinderi(W, 18); sfoara(x, W, 18, l[0], L ? '#8e887c' : '#55556a');
        l.forEach(function (cx, i) {
          px(x, L ? '#8e887c' : '#7a7a90', cx, 2, 1, 2); var k = i % 3, s = F(t * 3 + i) % 2;
          if (k === 0) pune(x, explozie(8, 5, ['#ffd23d', '#ff5a4d', '#4fb8ff'][F(i / 3) % 3], '', '#16161b'), cx - 8, 3);
          else if (k === 1) pune(x, desen(FULGER, { y: s ? '#fff0a0' : '#ffd23d', o: '#e08a1a' }), cx - 3, 4);
          else pune(x, desen(BULA, { w: '#ffffff', k: '#22222a' }), cx - 5, 4 + s);
        });
      },
      init: function (S) { S.ex = S.ex || []; S.te = S.te == null ? .2 : S.te; S.ne = S.ne || 0; },
      fund: function (x, S, dt, t) {
        var L = deschis(), i, j, g = 7;
        // puncte de tipar, mai mari spre colțuri
        for (j = 0; j * g < S.H; j++) for (i = 0; i * g < S.W; i++) {
          var X = i * g + (j % 2 ? 3 : 0), Y = j * g, a = 1 - Math.hypot(S.W - X, S.H - Y) / (S.W * .62), b = 1 - Math.hypot(X, Y - S.H * .12) / (S.W * .42), m = Math.max(a, b) + Math.sin(t * .8 + i * .4 + j * .3) * .06;
          if (m <= .08) continue; x.globalAlpha = L ? .2 : .15; px(x, a > b ? '#ff5a4d' : '#4fb8ff', X, Y, m > .6 ? 4 : m > .4 ? 3 : m > .22 ? 2 : 1);
        }
        S.te -= dt; if (S.te < 0) { S.te = intre(1.1, 2); var n = S.ne++; var loc = S.lat ? [[.525, .6], [.955, .3], [.5, .44], [.95, .78], [.56, .76], [.04, .5]] : [[.84, .58], [.82, .3], [.8, .72], [.2, .76]]; loc = loc[n % loc.length]; S.ex.push({ x: loc[0] + intre(-.015, .015), y: loc[1] + intre(-.03, .03), w: ['POW!', 'BAM!', 'ZAP!', 'WOW!', 'BOOM!'][n % 5], c: ['#ffd23d', '#ff5a4d', '#4fb8ff', '#7ee08a', '#ff8fc0'][n % 5], v: 0, r: intre(-.15, .15) }); }
        S.ex = S.ex.filter(function (e) {
          e.v += dt; var q = e.v < .18 ? e.v / .18 : 1, r = Math.max(2, F((S.lat ? 21 : 15) * (q < 1 ? q * 1.15 : 1 + Math.max(0, .1 - (e.v - .18)))));
          x.globalAlpha = Math.min(1, Math.max(0, (3 - e.v) / .5)) * (S.lat ? .85 : .5); var s = explozie(r, F(r * .68), e.c, q < 1 ? '' : e.w, '#16161b'); pune(x, s, e.x * S.W - s.width / 2, e.y * S.H - s.height / 2); return e.v < 3;
        });
        x.globalAlpha = 1;
      }
    }
  };

  function planeta(x, cx, cy, r, c) { if (cx < -99) return;
    var i, j; cy = F(cy);
    function inel(fata) {
      for (i = -r * 2; i <= r * 2; i++) for (var s = 0; s < 3; s++) {
        var ry = (r * .42 - s) , rx = r * 1.95 - s * 2, u = 1 - (i * i) / (rx * rx); if (u < 0) continue;
        var y = Math.sqrt(u) * ry * (fata ? 1 : -1), yy = cy + y - i * .22;
        if (!fata && i * i + (yy - cy) * (yy - cy) < r * r) continue;
        px(x, s === 1 ? '#fff0c4' : '#ffcf6b', cx + i, yy);
      }
    }
    inel(false);
    for (j = -r; j <= r; j++) for (i = -r; i <= r; i++) if (i * i + j * j <= r * r) {
      var b = F((j + i * .22 + r) / 4) % 3, k = (i + j) > r * .7 ? 3 : b === 0 ? 0 : b === 1 ? 1 : 2; px(x, c[k], cx + i, cy + j);
    }
    inel(true);
  }
  function luna(x, cx, cy, r, L) { if (cx < -99) return;
    var g = [[-.35, -.3, .26], [.3, -.05, .2], [-.1, .42, .3], [.42, .5, .13], [.2, -.6, .14], [-.65, .2, .12]];
    var a = x.globalAlpha; x.globalAlpha = a * .13;
    for (var j = -r - 5; j <= r + 5; j++) { var w = F(Math.sqrt(Math.max(0, (r + 5) * (r + 5) - j * j))); px(x, L ? '#e8a13a' : '#ffd98a', cx - w, cy + j, w * 2 + 1, 1); }
    x.globalAlpha = a;
    for (j = -r; j <= r; j++) for (var i = -r; i <= r; i++) if (i * i + j * j <= r * r) {
      var c = i + j > r * .85 ? (L ? '#d99a4a' : '#d9b56a') : (L ? '#f2bd6e' : '#ffe2a0');
      for (var k = 0; k < g.length; k++) { var u = i / r - g[k][0], v = j / r - g[k][1]; if (u * u + v * v < g[k][2] * g[k][2]) { c = L ? '#dba050' : '#e6bf74'; break; } }
      px(x, c, cx + i, cy + j);
    }
  }

  /* ---------- motorul: două canvas-uri mici, mărite cu pixeli întregi, și o singură buclă la ~20 de cadre pe secundă ---------- */
  function porneste(header, T) {
    var SUS = 2, FUND = 3;
    function canvas(cls, unde) { var c = document.createElement('canvas'); c.className = cls; c.setAttribute('aria-hidden', 'true'); unde.appendChild(c); return c; }
    var a = canvas('px-sus', header), b = canvas('px-fund', document.body), xa = a.getContext('2d'), xb = b.getContext('2d');
    if (!xa || !xb) return;
    var mq = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
    var S = { W: 0, H: 0, adu: function (nume, n, f) { // păstrează ce era deja pe ecran, adaugă sau scoate doar diferența
      var l = (S[nume] || []).filter(function (o) { return o.x <= S.W; }).slice(0, n); while (l.length < n) l.push(f()); S[nume] = l; } };
    var W = 0, t = 0, ult = 0, raf = 0;
    function marime() {
      var w = Math.max(20, F(header.clientWidth / SUS));
      if (w !== W) { W = w; a.width = w; a.height = T.hs; a.style.width = w * SUS + 'px'; a.style.height = T.hs * SUS + 'px'; }
      var bw = Math.max(1, Math.ceil(root.clientWidth / FUND)), bh = Math.max(1, Math.ceil((window.innerHeight || root.clientHeight) / FUND));
      if (bw !== S.W || bh !== S.H) { S.W = bw; S.H = bh; S.lat = bw * FUND > 760; b.width = bw; b.height = bh; b.style.width = bw * FUND + 'px'; b.style.height = bh * FUND + 'px'; T.init(S); }
    }
    function cadru(dt) { t += dt; xa.clearRect(0, 0, W, T.hs); T.sus(xa, W, T.hs, t); xb.clearRect(0, 0, S.W, S.H); locLiber(S, b); if (PETE[id]) xb.drawImage(pete(S, PETE[id]), 0, 0); T.fund(xb, S, dt, t); }
    function activ() { return !root.classList.contains('fx-off') && !document.hidden; }
    function bucla(n) {
      raf = 0; if (!activ() || mq.matches) return;
      if (n - ult >= 48) { cadru(ult ? Math.min(.12, (n - ult) / 1000) : .05); ult = n; }
      raf = requestAnimationFrame(bucla);
    }
    function sinc() {
      if (raf && (!activ() || mq.matches)) { cancelAnimationFrame(raf); raf = 0; }
      if (!activ()) return;
      if (mq.matches) { cadru(0); return; }
      if (!raf) { ult = 0; raf = requestAnimationFrame(bucla); }
    }
    marime(); cadru(0); sinc();
    if (window.MutationObserver) new MutationObserver(function () { if (activ()) cadru(0); sinc(); }).observe(root, { attributes: true, attributeFilter: ['class', 'data-theme'] });
    document.addEventListener('visibilitychange', sinc);
    if (mq.addEventListener) mq.addEventListener('change', sinc);
    var rT = 0;
    window.addEventListener('resize', function () { clearTimeout(rT); rT = setTimeout(function () { marime(); if (activ()) cadru(0); }, 120); });
    if (window.ResizeObserver) new ResizeObserver(function () { clearTimeout(rT); rT = setTimeout(function () { marime(); if (activ()) cadru(0); }, 120); }).observe(header);
  }

  function gata() {
    var header = document.getElementById('top');
    if (header && TEME[id] && !(window.LADA_SEASON && window.LADA_SEASON.festive === false)) porneste(header, TEME[id]);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', gata); else gata();
})();
