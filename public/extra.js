/* Lada cu discografii: Joacă (Piesa zilei, Duel, Trasee), Harta și „Cât vă potriviți”.
   Se încarcă doar când intri pe una din paginile astea. Primește din app.js tot ce folosește, prin X; X.S e progresul curent. */
window.LADA_EXTRA = X => {
  const { L, A, ITEM, app, layer, $, $$, _t, _n, esc, cover, aThumb, ic, CK, uq, done, st, pct, today, fmtDate, fmtN, toast, confetti, loadA, unlockAudio, LD, dSvg, dDefs, hasPv, dCore, okCol, LOC, en } = X;
  const H = window.LADA_HIT || {}, DE = window.LADA_DE || {}, ls = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} return null; };
  const nk = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s*[([](feat|with|ft)\.?[^)\]]*[)\]]/g, '').replace(/[^a-z0-9*]+/g, '');
  const link = h => `${location.origin}${en ? '/en' : '/'}${h}`;
  const head = (t, p, sus) => `<a class="xback" href="${sus || '#/joaca'}">← ${sus ? _t('Înapoi') : _t('Joacă')}</a><h1 class="pt">${t}</h1><p class="xd">${p}</p>`;
  const copy = async t => { try { await navigator.clipboard.writeText(t); toast(_t('Copiat')); } catch (e) { prompt(_t('Copiază de aici:'), t); } };
  const send = async (text, url) => { if (navigator.share && matchMedia('(pointer:coarse)').matches) { try { await navigator.share({ text: text + (url ? '\n' + url : '') }); return; } catch (e) { if (e && e.name === 'AbortError') return; } } copy(text + (url ? '\n' + url : '')); };

  /* ---------- pagina Joacă ---------- */
  function joaca() {
    const z = zState(), T = LD.TRASEE.map(t => [t, t[6].filter(done).length]), gata = T.filter(x => x[1] === x[0][6].length).length;
    const c = (h, col, t, d, s) => `<a class="xc" href="${h}" style="--c:${col}"><b>${t}</b><p>${d}</p><span>${s}</span></a>`;
    app.innerHTML = `<section class="xp"><h1 class="pt">${_t('Joacă')}</h1><p class="xd">${_t('Jocuri scurte cu artiștii din ladă. Fără serii de pierdut și fără clasament public.')}</p><div class="xg">
      ${c('#/zi', '#ffd84c', _t('Piesa zilei'), _t('Șase încercări, o secundă la început. Aceeași piesă pentru toată lumea.'), z.gata ? (z.ok ? _t('Ai ghicit-o pe cea de azi') : _t('Ai jucat-o pe cea de azi')) : _t('Piesa de azi te așteaptă'))}
      ${c('#/blind', '#7ee08a', _t('Blind test'), _t('30 de secunde dintr-o piesă și 4 variante. Cu cât răspunzi mai repede, cu atât iei mai mult.'), (X.S.blind || {}).best ? _t('Recordul tău: {n}', { n: fmtN(X.S.blind.best) }) : _t('Încă n-ai jucat'))}
      ${c('#/duel', '#ff6a9a', _t('Duel de albume'), _t('Două albume intră în ring, tu alegi câștigătorul. La final ai podiumul și tier list-ul.'), _t('Doar pentru tine'))}
      ${c('#/trasee', '#ff9a3c', _t('Trasee'), _t('Liste scurte de albume, cu un disc de aur la capăt.'), _t('{a} din {b} terminate', { a: gata, b: T.length }))}
    </div></section>`;
  }

  /* ---------- piesa zilei ---------- */
  // ordinea e aceeași pentru toți: întâi cele mai știute 5 ale fiecărui artist, apoi restul
  const ZI0 = Date.UTC(2026, 11, 26), DUR = [1, 2, 4, 8, 15, 30], zNr = () => { const [y, m, d] = today().split('-').map(Number); return Math.max(1, Math.round((Date.UTC(y, m - 1, d) - ZI0) / 864e5) + 1); };
  const amesteca = (l, s) => { l = l.slice(); for (let i = l.length - 1; i > 0; i--) { s = (s * 1103515245 + 12345) & 0x7fffffff; const j = s % (i + 1); [l[i], l[j]] = [l[j], l[i]]; } return l; };
  const toate = []; for (const k in H) if (A[k]) H[k].split('|').forEach((t, i) => toate.push({ k, t, i }));
  const ORD = [...amesteca(toate.filter(x => x.i < 5), 77), ...amesteca(toate.filter(x => x.i >= 5), 2027)];
  function zState() { const n = zNr(), s = ls('lada-zi') || {}; const v = s.n === n && Array.isArray(s.v) ? s.v : []; const ok = v.some(x => x === 1); return { n, v, ok, gata: ok || v.length >= 6 || (X.S.meta || {}).ziN >= n && !s.n, art: s.n === n ? s.g || [] : [] }; }
  const zau = new Audio(); zau.preload = 'auto'; let zT = 0, zRaf = 0;
  X.stop = () => { zau.pause(); clearTimeout(zT); cancelAnimationFrame(zRaf); };
  async function zi() {
    const Z = zState(), q = ORD[(Z.n - 1) % ORD.length], a = A[q.k], h0 = location.hash;
    app.innerHTML = `<div class="ldg" role="status"><span></span><span></span><span></span></div>`;
    let hit = null;
    try {
      await loadA(q.k); if (location.hash !== h0) return;
      const R = { album: 0, mixtape: 1, collab: 2, ep: 3, compilation: 5, other: 6 }, w = nk(q.t);
      for (const p of a.projects.filter(p => p.av !== 'uk').sort((x, y) => R[x.ty] - R[y.ty] || x.y - y.y)) { const i = (p.tr || []).findIndex(t => nk(t[0]) === w && t[2]); if (i >= 0) { hit = { p, t: p.tr[i][0], u: p.tr[i][2] }; break; } }
      if (!hit) { const s = a.singles.find(s => nk(s.t) === w && s.pv); if (s) hit = { p: s, t: s.t, u: s.pv }; }
    } catch (e) {}
    if (!hit) { app.innerHTML = `<section class="xp">${head(_t('Piesa zilei'), _t('Nu am putut încărca piesa de azi. Verifică internetul și mai încearcă.'))}<button class="btn pri" data-act="retry">${_t('Încearcă din nou')}</button></section>`; return; }
    X.accent('#ffd84c'); zau.src = hit.u;
    const paint = () => {
      const s = zState(), k = Math.min(s.v.length, 5), over = s.ok || s.v.length >= 6 || s.gata, ind = [];
      if (k >= 2) ind.push([_t('Anul'), hit.p.y]); if (k >= 3) ind.push([_t('De pe'), hit.p.kind === 'p' ? _t('un proiect de {n} piese', { n: hit.p.n || hit.p.tr.length }) : _t('un single')]); if (k >= 4) ind.push([_t('Începe cu'), a.name[0].toUpperCase()]); if (k >= 5) ind.push([_t('Artistul'), esc(a.name)]);
      app.innerHTML = `<section class="xp xzi"><div class="zh">${head(`${_t('Piesa zilei')} <small>#${s.n}</small>`, over ? _t('Mâine e alta.') : _t('Ascultă, apoi scrie piesa. La fiecare încercare primești mai mult din ea și un indiciu.'))}</div>
        <div class="zd"><div class="zdisc ${over ? 'gata' : ''}">${over ? cover(hit.p, 400) : `<span>${DUR[k]}<small>s</small></span>`}<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="48"/><circle id="zc" cx="50" cy="50" r="48" pathLength="1" stroke-dasharray="0 1"/></svg></div>
          <div class="zp">${over ? `<h2>${esc(hit.t)}</h2><p><a href="#/a/${a.key}">${esc(a.name)}</a> · <a href="#/al/${esc(hit.p.id)}">${esc(hit.p.t)}</a>, ${hit.p.y}</p>` : ''}
          <button class="btn pri big" id="zpl">${ic.play} ${over ? _t('Ascultă') : _n(DUR[k], 'Ascultă {n} secundă', 'Ascultă {n} secunde', 'Ascultă {n} de secunde')}</button></div></div>
        <div class="zz"><ol class="zg">${[0, 1, 2, 3, 4, 5].map(i => { const v = s.v[i], g = s.art[i]; return `<li class="${v === undefined ? (i === s.v.length && !over ? 'cur' : '') : ['no', 'ok', 'ar', 'sk'][v]}">${v === undefined ? '' : v === 3 ? _t('Sărit') : v === 1 ? esc(hit.t) : esc(g || '')}${v === 2 ? `<small>${_t('artistul e bun')}</small>` : ''}</li>`; }).join('')}</ol>
        ${ind.length && !over ? `<p class="zi">${ind.map(([x, y]) => `<span><small>${x}</small> ${y}</span>`).join('')}</p>` : ''}
        ${over ? `<div class="dbt">${s.v.length ? `<button class="btn pri" id="zs">${_t('Trimite rezultatul')}</button>` : ''}<a class="btn" href="#/blind">${_t('Mai vreau: blind test')}</a></div>${X.USER ? '' : `<p class="xd">${_t('Cu un cont gratuit, piesele ghicite se adună la discul Ureche fină.')}</p>`}`
          : `<div class="zf"><input class="inp" id="zq" type="text" autocomplete="off" spellcheck="false" placeholder="${_t('Caută piesa sau artistul')}" aria-label="${_t('Caută piesa sau artistul')}"><div id="zl"></div><button class="btn" id="zk">${s.v.length < 5 ? _t('Sari peste (+{n} s)', { n: DUR[k + 1] - DUR[k] }) : _t('Mă dau bătut')}</button></div>`}</div></section>`;
      const lim = over ? 30 : DUR[k];
      $('#zpl').onclick = () => {
        const tog = !zau.paused; X.stop(); $('#zc').setAttribute('stroke-dasharray', '0 1'); if (tog) return; X.au.pause(); zau.currentTime = 0; zau.volume = X.VOL;
        zau.play().then(() => { const t0 = performance.now(); zT = setTimeout(X.stop, lim * 1e3); (function f() { const c = $('#zc'); if (!c) return X.stop(); const r = Math.min(1, (performance.now() - t0) / (lim * 1e3)); c.setAttribute('stroke-dasharray', r + ' 1'); if (r < 1) zRaf = requestAnimationFrame(f); })(); }, () => toast(_t('Nu pot porni preview-ul (ești online?)')));
      };
      if (over) { if (s.v.length) $('#zs').onclick = () => send(`${_t('Piesa zilei')} #${s.n} ${_t('pe Lada')}: ${s.ok ? s.v.length : 'X'}/6\n${s.v.map(v => ['🟥', '🟩', '🟨', '⬛'][v]).join('')}`, link('#/zi')); return; }
      const inp = $('#zq'), li = $('#zl');
      const put = (v, g) => {
        const S = X.S, o = zState(), V = [...o.v, v], G = [...o.art, g || '']; ls('lada-zi', { n: o.n, v: V, g: G }); X.stop();
        if (v === 1 || V.length >= 6) { S.meta = S.meta || {}; if (!((S.meta.ziN || 0) >= o.n)) { S.meta.ziN = o.n; const B = S.blind = S.blind || {}; B.zi = (B.zi || 0) + (v === 1 ? 1 : 0); if (v === 1) { B.correct = (B.correct || 0) + 1; if (V.length < 3) B.fast = (B.fast || 0) + 1; } if (X.USER) X.save(); } }
        paint(); if (v === 1) confetti(innerWidth / 2, innerHeight / 3, '#ffd84c');
      };
      inp.oninput = () => { const w = nk(inp.value); li.innerHTML = w.length < 2 ? '' : toate.filter(x => nk(x.t).includes(w) || nk(A[x.k].name).includes(w)).sort((x, y) => nk(y.t).startsWith(w) - nk(x.t).startsWith(w)).slice(0, 7).map(x => `<button data-g="${toate.indexOf(x)}"><b>${esc(x.t)}</b><span>${esc(A[x.k].name)}</span></button>`).join('') || `<p>${_t('Nu e în lista de azi. Caută alta.')}</p>`; };
      li.onclick = e => { const b = e.target.closest('[data-g]'); if (!b) return; const x = toate[+b.dataset.g]; put(x.k === q.k && nk(x.t) === nk(q.t) ? 1 : x.k === q.k ? 2 : 0, `${x.t} · ${A[x.k].name}`); };
      inp.onkeydown = e => { if (e.key === 'Enter') { const b = $('[data-g]', li); if (b) b.click(); } };
      $('#zk').onclick = () => put(3);
    };
    paint();
  }

  /* ---------- duel de albume ---------- */
  let D = null; const TI = ['S', 'A', 'B', 'C', 'D'];
  function duel() {
    if (D && D.on) return dRund();
    const mine = uq(L.artists.flatMap(a => a.projects)).filter(p => p.ty !== 'other' && done(p.id)), per = L.artists.map(a => [a, uq(a.projects.filter(p => p.ty !== 'other' && done(p.id)))]).filter(x => x[1].length >= 4).sort((x, y) => y[1].length - x[1].length);
    X.accent('#ff6a9a');
    app.innerHTML = `<section class="xp">${head(_t('Duel de albume'), _t('Două albume în ring, tu alegi câștigătorul. După câteva dueluri ai podiumul, ordinea ta și un tier list propus. Dă sunetul mai tare.'))}
      ${mine.length < 4 ? `<div class="pempty"><b>${_t('Îți trebuie măcar 4 proiecte bifate')}</b><p>${_t('Bifează ce ai ascultat și întoarce-te.')}</p><button class="btn pri" data-act="artists">${_t('Alege un artist')}</button></div>` : `<div class="xa"><a href="#" data-du="*" style="--c:#ff6a9a"><span class="xs">${mine.slice(0, 4).map(p => cover(p, 100)).join('')}</span><b>${_t('Un amestec')}</b><small>${_n(Math.min(10, mine.length), '{n} album', '{n} albume', '{n} de albume')}</small></a>${per.map(([a, l]) => `<a href="#" data-du="${a.key}" style="--c:${a.color}">${aThumb(a, 160)}<b>${esc(a.name)}</b><small>${_n(Math.min(10, l.length), '{n} album', '{n} albume', '{n} de albume')}</small></a>`).join('')}</div>`}</section>`;
    app.onclick = e => { const b = e.target.closest('[data-du]'); if (!b) return; e.preventDefault(); const k = b.dataset.du; let l = k === '*' ? mine.slice().sort((x, y) => !!X.S.tiers[CK(x.id)] - !!X.S.tiers[CK(y.id)] || Math.random() - .5).slice(0, 10) : per.find(x => x[0].key === k)[1].slice().sort(() => Math.random() - .5).slice(0, 10); D = { on: 1, k, ord: [l[0]], rest: l.slice(1), lo: 0, hi: 1, n: 0, ist: [] }; dRund(); };
  }
  /* sunetele duelului sunt făcute pe loc cu Web Audio, deci nu se descarcă nimic */
  let AC = null, OUT = null, mut = !!ls('lada-fara-sunet');
  const son = (() => {
    const ctx = () => { if (mut) return null; try { if (!AC) { AC = new (window.AudioContext || window.webkitAudioContext)(); OUT = AC.createDynamicsCompressor(); OUT.connect(AC.destination); } if (AC.state === 'suspended') AC.resume(); return AC; } catch (e) { return null; } };
    const vol = v => v * Math.min(1, .25 + (X.VOL ?? 1) * .75);
    const ton = (f0, f1, d, v, t = 0, tip = 'sine') => { const c = ctx(); if (!c) return; const o = c.createOscillator(), g = c.createGain(), a = c.currentTime + t; o.type = tip; o.frequency.setValueAtTime(f0, a); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), a + d); g.gain.setValueAtTime(.0001, a); g.gain.exponentialRampToValueAtTime(vol(v), a + .008); g.gain.exponentialRampToValueAtTime(.0001, a + d); o.connect(g).connect(OUT); o.start(a); o.stop(a + d + .02); };
    const zg = (f0, f1, d, v, t = 0, q = 1.2) => { const c = ctx(); if (!c) return; const n = Math.floor(c.sampleRate * d), b = c.createBuffer(1, n, c.sampleRate), x = b.getChannelData(0); for (let i = 0; i < n; i++) x[i] = Math.random() * 2 - 1; const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), a = c.currentTime + t; s.buffer = b; f.type = 'bandpass'; f.Q.value = q; f.frequency.setValueAtTime(f0, a); f.frequency.exponentialRampToValueAtTime(f1, a + d); g.gain.setValueAtTime(vol(v), a); g.gain.exponentialRampToValueAtTime(.0001, a + d); s.connect(f).connect(g).connect(OUT); s.start(a); };
    return {
      intra() { zg(300, 2400, .22, .16); ton(110, 42, .3, .5, .2); zg(900, 200, .12, .2, .2); },
      lovitura(p) { ton(190, 45, .22, .7); zg(2600, 500, .1, .35); const b = 392 * Math.pow(2, p); [1, 1.25, 1.5].forEach((m, i) => ton(b * m, b * m, .22, .12, .08 + i * .06, 'triangle')); },
      inapoi() { ton(300, 520, .14, .15, 0, 'triangle'); },
      tobe() { for (let i = 0; i < 26; i++) zg(1500, 700, .06, .1 + i * .008, i * .05, .8); },
      loc(i) { ton(160, 50, .25, .6); [523, 659, 784].slice(0, i).forEach((f, k) => ton(f, f, .35, .12, k * .05, 'triangle')); },
      final() { ton(140, 40, .5, .8); zg(5000, 1500, 1.1, .16, 0, .5); [523, 659, 784, 1047].forEach((f, k) => { ton(f, f, 1.1, .13, k * .07, 'triangle'); ton(f / 2, f / 2, 1.1, .06, k * .07, 'sawtooth'); }); }
    };
  })();
  const linist = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
  const sunB = () => `<button class="btn sm" data-dk="sunet" aria-pressed="${!mut}">${mut ? _t('Sunet: oprit') : _t('Sunet: pornit')}</button>`;
  const sunet = b => { mut = !mut; ls('lada-fara-sunet', mut ? 1 : 0); b.textContent = mut ? _t('Sunet: oprit') : _t('Sunet: pornit'); b.setAttribute('aria-pressed', !mut); if (!mut) son.inapoi(); };
  function dRund(back) { // inserare binară: puține dueluri și o ordine completă
    if (!D.rest.length) return dGata();
    const a = D.rest[0], m = (D.lo + D.hi) >> 1, b = D.ord[m], P = D.n % 2 ? [b, a] : [a, b], tot = D.ord.length + D.rest.length, fin = D.rest.length === 1; let gata = false;
    const lat = (p, i) => `<div class="dl ${i ? 'dr' : ''}" style="--c:${A[p.a].color}"><button class="dc" data-dv="${i}">${cover(p, 600)}<b>${esc(p.t)}</b><span>${esc(A[p.a].name)} · ${p.y}</span></button>${hasPv(p) ? `<button class="btn sm dpv" data-play="${esc(p.id)}">${ic.play} ${_t('Ascultă')}</button>` : ''}</div>`;
    app.innerHTML = `<section class="xp xdu"><div class="bhud"><span>${fin ? _t('Ultimul album') : _t('Albumul {a} din {b}', { a: D.ord.length + 1, b: tot })}</span><span>${D.ist.length ? `<button class="btn sm" data-dk="undo">${_t('Înapoi')}</button> ` : ''}${sunB()} <button class="btn sm" data-dk="quit">${_t('Ieși')}</button></span></div>
      <div class="becuri" aria-hidden="true">${Array.from({ length: tot }, (_, i) => `<i class="${i < D.ord.length ? 'on' : i === D.ord.length ? 'cur' : ''}"></i>`).join('')}</div>
      <div class="arena ${back ? 'fara' : ''}" id="dring"><u class="rf r1"></u><u class="rf r2"></u>${lat(P[0], 0)}<em class="vs"><span>VS</span></em>${lat(P[1], 1)}</div>
      <h1>${_t('Care e mai bun?')}</h1><p class="xd tst">${_t('Merge și cu săgețile stânga și dreapta.')}</p></section>`;
    const R = $('#dring'); R.style.setProperty('--l', A[P[0].a].color); R.style.setProperty('--r', A[P[1].a].color);
    P.forEach((p, i) => X.coverColor(p, c => { if (c && R.isConnected) { R.style.setProperty(i ? '--r' : '--l', c); $$('.dl', R)[i].style.setProperty('--c', c); } }));
    if (!back) son.intra(); [P[0], P[1]].concat(D.rest.slice(1, 2)).forEach(p => { if (p.art) new Image().src = X.size(p.art, 600); });
    app.onclick = e => {
      const q = e.target.closest('[data-dk]');
      if (q) { const k = q.dataset.dk; if (k === 'sunet') return sunet(q); if (gata) return; if (k === 'quit') { D = null; return duel(); } son.inapoi(); D = D.ist.pop(); return dRund(true); }
      const v = e.target.closest('[data-dv]'); if (!v || gata) return; gata = true; const i = +v.dataset.dv, w = P[i], c = getComputedStyle(v.parentNode).getPropertyValue('--c').trim();
      const ist = [...D.ist, { ...D, ord: D.ord.slice(), rest: D.rest.slice() }]; D = { ...D, ist, n: D.n + 1 };
      if (w === a) D.hi = m; else D.lo = m + 1;
      if (D.lo >= D.hi) { D.ord = D.ord.slice(); D.ord.splice(D.lo, 0, a); D.rest = D.rest.slice(1); D.lo = 0; D.hi = D.ord.length; }
      X.au.pause(); son.lovitura(D.ord.length / tot); const L2 = $$('.dl', R); L2[i].classList.add('win'); L2[1 - i].classList.add('out'); R.classList.add('gata');
      if (!linist()) { const z = v.getBoundingClientRect(); confetti(z.left + z.width / 2, z.top + z.width / 2, okCol(c) || '#ffd84c'); }
      const h0 = location.hash, n0 = D.n; setTimeout(() => { if (location.hash === h0 && D && D.on && D.n === n0) dRund(); }, linist() ? 150 : 780);
    };
  }
  X.tasta = e => { if (location.hash.startsWith('#/duel') && D && D.on && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { const b = $(`[data-dv="${e.key === 'ArrowLeft' ? 0 : 1}"]`); if (b) { b.click(); return true; } } };
  function dGata() {
    const l = D.ord, n = l.length, T = {}, prag = [.15, .4, .7, .9, 1], k0 = D.k, top = l.slice(0, 3); l.forEach((p, i) => { T[p.id] = TI[prag.findIndex(x => (i + .5) / n <= x)]; }); D.on = 0;
    const are = l.filter(p => X.S.tiers[CK(p.id)] && X.S.tiers[CK(p.id)] !== T[p.id]).length, tit = k0 === '*' ? _t('Podiumul tău') : _t('Podiumul tău: {a}', { a: esc(A[k0].name) });
    app.innerHTML = `<section class="xp xdu xpod"><div class="bhud"><a class="xback" href="#/joaca">← ${_t('Joacă')}</a><span>${sunB()}</span></div><h1>${tit}</h1>
      <div class="arena pod" id="dpod" style="--l:${A[top[0].a].color};--r:#ffd84c"><u class="rf r1"></u><u class="rf r2"></u>${[1, 0, 2].filter(i => top[i]).map(i => `<div class="pl p${i + 1}" data-pl="${i}"><i class="raze"></i>${cover(top[i], 600)}<b>${esc(top[i].t)}</b><em>${i + 1}</em></div>`).join('')}</div>
      <div class="dbt"><button class="btn pri" data-dk="put">${_t('Pune-le în tier list')}</button><button class="btn" data-dk="card">${_t('Card de story')}</button><button class="btn" data-dk="nou">${_t('Alt duel')}</button></div>
      ${are ? `<p class="xd">${_n(are, 'Un album are deja alt tier și va fi schimbat.', '{n} albume au deja alt tier și vor fi schimbate.', '{n} de albume au deja alt tier și vor fi schimbate.')}</p>` : ''}
      <h2 class="sec">${_t('Ordinea ta')}</h2><p class="xd">${_t('Apasă pe literă ca să schimbi tier-ul, apoi pune-le în tier list.')}</p>
      <ol class="xo">${l.map((p, i) => `<li style="--c:${A[p.a].color}"><em>${i + 1}</em>${cover(p, 100)}<a href="#/al/${esc(p.id)}"><b>${esc(p.t)}</b><span>${esc(A[p.a].name)} · ${p.y}</span></a><button class="xt t${T[p.id]}" data-xt="${esc(p.id)}" aria-label="${_t('Schimbă tier-ul')}">${T[p.id]}</button></li>`).join('')}</ol></section>`;
    window.scrollTo({ top: 0 });
    const h0 = location.hash, arata = i => { const e = $(`#dpod [data-pl="${i}"]`); if (e && location.hash === h0) e.classList.add('on'); return !!e; };
    if (linist()) [2, 1, 0].forEach(arata);
    else { son.tobe(); setTimeout(() => { if (arata(2)) son.loc(1); }, 500); setTimeout(() => { if (arata(1)) son.loc(2); }, 1000); setTimeout(() => { if (arata(0)) { son.final(); const z = $('#dpod .p1').getBoundingClientRect(); [0, 260, 520].forEach((t, i) => setTimeout(() => location.hash === h0 && confetti(z.left + z.width * (.2 + i * .3), z.top + 40, ['#ffd84c', okCol(A[top[0].a].color) || '#ff6a9a', '#ffffff'][i]), t)); } }, 1700); }
    app.onclick = e => {
      const t = e.target.closest('[data-xt]'); if (t) { const id = t.dataset.xt; T[id] = TI[(TI.indexOf(T[id]) + 1) % 5]; t.textContent = T[id]; t.className = 'xt t' + T[id]; return; }
      const b = e.target.closest('[data-dk]'); if (!b) return; const k = b.dataset.dk; if (k === 'sunet') return sunet(b); if (k === 'nou') { D = null; return duel(); } if (k === 'card') return cardPod(top, k0);
      X.puneTier(T); D = null; toast(_t('Tier list actualizat')); location.hash = '#/top/tier';
    };
  }
  async function cardPod(top, k0) { // podiumul ca imagine 9:16, desenată în browser
    const W = 1080, Hh = 1920, cv = document.createElement('canvas'); cv.width = W; cv.height = Hh; const c = cv.getContext('2d'), col = okCol(k0 === '*' ? '#ff6a9a' : A[k0].color) || '#ff6a9a';
    c.fillStyle = '#0b0b0d'; c.fillRect(0, 0, W, Hh);
    for (const [x, u] of [[180, .32], [900, -.32]]) { c.save(); c.translate(x, -60); c.rotate(-u); const g = c.createLinearGradient(0, 0, 0, 1700); g.addColorStop(0, col + 'aa'); g.addColorStop(1, col + '00'); c.fillStyle = g; c.beginPath(); c.moveTo(-30, 0); c.lineTo(30, 0); c.lineTo(420, 1700); c.lineTo(-420, 1700); c.fill(); c.restore(); }
    try { await Promise.all([document.fonts.load('100px Anton'), document.fonts.load('800 40px Manrope')]); } catch (e) {}
    const im = await Promise.all(top.map(p => new Promise(r => { if (!p.art) return r(null); const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => r(i); i.onerror = () => r(null); i.src = X.size(p.art, 600); })));
    const tx = (t, x, y, px, f, col2, max) => { let z = px; c.font = f.replace('#', z); c.fillStyle = col2; c.textAlign = 'center'; while (c.measureText(t).width > max && z > 22) { z -= 3; c.font = f.replace('#', z); } c.fillText(t, x, y); }, AN = '#px Anton', MA = '800 #px Manrope';
    const cop = (i, x, y, s) => { c.save(); c.shadowColor = '#000c'; c.shadowBlur = 50; c.shadowOffsetY = 18; c.fillStyle = '#26262e'; c.beginPath(); c.roundRect(x, y, s, s, 26); c.fill(); c.shadowColor = 'transparent'; c.clip(); if (im[i]) c.drawImage(im[i], x, y, s, s); c.restore(); };
    tx('LADA CU DISCOGRAFII', 540, 200, 44, AN, '#f1efe9', 900); tx(_t('Podiumul meu').toUpperCase(), 540, 345, 112, AN, '#ffd84c', 960); if (k0 !== '*') tx(A[k0].name.toUpperCase(), 540, 425, 58, AN, '#f1efe9', 900);
    cop(0, 260, 500, 560); tx('1', 540, 1168, 96, AN, '#ffd84c', 200); tx(top[0].t, 540, 1236, 50, MA, '#f1efe9', 940);
    if (top[1]) { cop(1, 110, 1300, 260); tx('2', 460, 1405, 84, AN, '#dfe6ee', 100); tx(top[1].t, 240, 1612, 34, MA, '#f1efe9', 400); }
    if (top[2]) { cop(2, 710, 1300, 260); tx('3', 630, 1405, 84, AN, '#e0a56b', 100); tx(top[2].t, 840, 1612, 34, MA, '#f1efe9', 400); }
    tx('ladacudiscografii.com', 540, 1770, 40, MA, '#f1efe9', 900);
    let blob = null; try { blob = await new Promise(r => cv.toBlob(r, 'image/png')); } catch (e) {} if (!blob) return toast(_t('Nu am putut face cardul'));
    X.arataCard(blob, `lada-podium-${k0 === '*' ? 'mix' : k0}.png`, k0 === '*' ? _t('Podiumul meu') : `${_t('Podiumul meu')}: ${A[k0].name}`, col, link('#/duel'));
  }

  /* ---------- trasee ---------- */
  function trasee(id) {
    const e1 = en ? 1 : 0, T = LD.TRASEE, one = T.find(t => t[0] === id); dDefs(); X.accent(one ? one[5] : '#ff9a3c');
    const ds = t => { const n = t[6].filter(done).length, g = n === t[6].length; return dSvg({ l: g ? 3 : 1, art: LD.own(t[1], t[5], 't-' + t[0]), f: g ? 1 : n / t[6].length }); };
    if (!one) {
      const O = T.map(t => [t, t[6].filter(done).length]).sort((a, b) => (b[1] > 0 && b[1] < b[0][6].length) - (a[1] > 0 && a[1] < a[0][6].length));
      app.innerHTML = `<section class="xp">${head(_t('Trasee'), _t('Asculți albumele din listă, în ordine sau cum vrei, și la capăt iei un disc de aur. Se pun și cele pe care le știi deja.'))}<div class="xl">${O.map(([t, n]) => { const g = n === t[6].length, m = t[6].map(i => ITEM[i]).filter(p => p && !done(p.id)).reduce((s, p) => s + (p.min || 0), 0); return `<a href="#/trasee/${t[0]}" style="--c:${t[5]}" class="${g ? 'gata' : ''}">${ds(t)}<span><b>${esc(t[1 + e1])}</b><small>${esc(t[3 + e1])}</small></span><div class="xc6">${t[6].map(i => ITEM[i]).filter(Boolean).map(p => `<i class="${done(p.id) ? 'on' : ''}">${cover(p, 100)}</i>`).join('')}</div><small class="xst">${g ? _t('Terminat') : n ? _t('{a} din {b}, mai ai {h}', { a: n, b: t[6].length, h: X.fmtMin(m) }) : _n(t[6].length, '{n} album, {h}', '{n} albume, {h}', '{n} de albume, {h}').replace('{h}', X.fmtMin(m))}</small></a>`; }).join('')}</div></section>`; return;
    }
    const P = one[6].map(i => ITEM[i]).filter(Boolean), n = P.filter(p => done(p.id)).length, urm = P.find(p => !done(p.id)), min = P.filter(p => !done(p.id)).reduce((s, p) => s + (p.min || 0), 0), alt = T[(T.indexOf(one) + 1) % T.length];
    app.innerHTML = `<section class="xp" style="--c:${one[5]}">${head(esc(one[1 + e1]), esc(one[3 + e1]), '#/trasee')}<div class="xt0">${ds(one)}<div><h2>${n}/${P.length}</h2><p class="xd">${urm ? n ? _t('Ți-au rămas {h} până la discul de aur.', { h: X.fmtMin(min) }) : _t('{h} de muzică și un disc de aur la capăt.', { h: X.fmtMin(min) }) : _t('Gata traseul. Discul de aur e pe raft.')}</p>${urm ? hasPv(urm) ? `<button class="btn pri" data-play="${esc(urm.id)}">${ic.play} ${n ? _t('Continuă cu {t}', { t: esc(urm.t) }) : _t('Începe cu {t}', { t: esc(urm.t) })}</button>` : '' : `<a class="btn pri" href="#/discuri/t-${one[0]}">${_t('Vezi discul')}</a>`}</div></div>
      <ol class="drum">${P.map((p, i) => { const g = done(p.id), u = p === urm, d = DE[p.id]; return `<li class="${g ? 'gata' : u ? 'urm' : ''}"><em>${g ? '✓' : i + 1}</em><a href="#/al/${esc(p.id)}" class="dcv">${cover(p, 300)}</a><div>${u ? `<small class="ur">${_t('Urmează')}</small>` : ''}<a href="#/al/${esc(p.id)}"><b>${esc(p.t)}</b></a><span>${esc(A[p.a].name)} · ${p.y}${p.min ? ' · ' + X.fmtMin(p.min) : ''}</span>${d ? `<p>${esc(d[e1])}</p>` : ''}</div>${hasPv(p) ? `<button class="ib" data-play="${esc(p.id)}" aria-label="${_t('Ascultă')}">${ic.play}</button>` : ''}</li>`; }).join('')}<li class="cap ${urm ? '' : 'gata'}"><em>★</em>${dSvg({ l: 3, art: LD.own(one[1], one[5], 't-' + one[0]), f: 1 })}<div><b>${_t('Discul de aur')}</b><span>${urm ? _t('Te așteaptă aici.') : _t('E al tău.')}</span></div></li></ol>
      <p class="xd">${_t('Următorul traseu: {t}', { t: `<a href="#/trasee/${alt[0]}">${esc(alt[1 + e1])}</a>` })}</p></section>`;
  }

  /* ---------- harta colaborărilor (pe bancă: merge doar pe linkul #/harta, până verificăm featuring-urile fiecărui artist) ---------- */
  let GR = null;
  function graf() {
    if (GR) return GR; const nm = Object.fromEntries(L.artists.map(a => [a.name.toLowerCase(), a.key])), E = {};
    const add = (x, y, it) => { if (x === y || !A[x] || !A[y]) return; const k = [x, y].sort().join('|'), e = E[k] || (E[k] = { a: k.split('|')[0], b: k.split('|')[1], l: [] }); if (!e.l.some(z => nk(z.t) === nk(it.t))) e.l.push(it); };
    const cks = {}; L.artists.forEach(a => { a.features.forEach(f => String(f.lead || '').toLowerCase().split(/\s*(?:,|&| x )\s*/).forEach(n => nm[n] && add(nm[n], a.key, f))); a.projects.forEach(p => { const c = CK(p.id); (cks[c] = cks[c] || []).push([a.key, p]); }); });
    Object.values(cks).forEach(l => { for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) add(l[i][0], l[j][0], l[i][1]); });
    const e = Object.values(E), g = {}; e.forEach(x => { g[x.a] = (g[x.a] || 0) + x.l.length; g[x.b] = (g[x.b] || 0) + x.l.length; });
    return GR = { e, g, n: Object.keys(g) };
  }
  function aseaza(G, W, Hh) { // forțe simple, cu poziții de start fixe: harta arată la fel de fiecare dată; la final o întind pe tot spațiul
    const f0 = Math.min(1, W / 900), N = G.n.map((k, i) => { const t = i * 2.4, r = Math.sqrt(i) * .5; return { k, x: r * Math.cos(t), y: r * Math.sin(t), r: f0 * 16 + Math.min(22, Math.sqrt(G.g[k]) * 3.6) * (.45 + f0 * .55) }; }), ix = Object.fromEntries(N.map((n, i) => [n.k, i]));
    for (let s = 0; s < 400; s++) {
      const F = N.map(n => [-n.x * .09, -n.y * .09]), T = .5 * (1 - s / 400) + .01;
      for (let i = 0; i < N.length; i++) for (let j = i + 1; j < N.length; j++) { const dx = N[i].x - N[j].x, dy = N[i].y - N[j].y, d2 = dx * dx + dy * dy + .01, f = 1 / d2; F[i][0] += dx * f; F[i][1] += dy * f; F[j][0] -= dx * f; F[j][1] -= dy * f; }
      G.e.forEach(e => { const a = ix[e.a], b = ix[e.b], dx = N[a].x - N[b].x, dy = N[a].y - N[b].y, f = Math.hypot(dx, dy) * .1 * Math.min(2.5, .7 + e.l.length * .2); F[a][0] -= dx * f; F[a][1] -= dy * f; F[b][0] += dx * f; F[b][1] += dy * f; });
      N.forEach((n, i) => { const m = Math.hypot(...F[i]) || 1, q = Math.min(m, T) / m; n.x += F[i][0] * q; n.y += F[i][1] * q; });
    }
    for (const [c, D, jos] of [['x', W, 0], ['y', Hh, 14]]) { // întind după rang amestecat cu poziția, ca să nu rămână mijlocul înghesuit
      const o = N.slice().sort((p, q) => p[c] - q[c]), a = o[0][c], b = o[o.length - 1][c], M = 34 * f0 + 14; o.forEach((n, i) => { n['_' + c] = M + (D - 2 * M - jos) * (.55 * (n[c] - a) / (b - a) + .45 * i / (o.length - 1)); });
    }
    N.forEach(n => { n.x = n._x; n.y = n._y; });
    const mg = W < 600 ? 9 : 15; for (let s = 0; s < 220; s++) for (let i = 0; i < N.length; i++) { const a = N[i]; for (let j = i + 1; j < N.length; j++) { const b = N[j], dx = a.x - b.x || .1, dy = a.y - b.y, d = Math.hypot(dx, dy) || .1, m = a.r + b.r + mg; if (d < m) { const q = (m - d) / 2.2 / d; a.x += dx * q; a.y += dy * q; b.x -= dx * q; b.y -= dy * q; } } a.x = Math.max(a.r + 14, Math.min(W - a.r - 14, a.x)); a.y = Math.max(a.r + 6, Math.min(Hh - a.r - 18, a.y)); }
    return { N, ix };
  }
  function harta(sel) {
    const G = graf(); X.accent('#b09bff');
    const tot = G.e.reduce((s, e) => s + e.l.length, 0);
    app.innerHTML = `<section class="xp xha">${head(_t('Harta colaborărilor'), _t('Piese și albume făcute împreună: {a}. Apasă pe cineva ca să vezi cu cine a cântat. Liniile galbene sunt colaborări pe care le-ai ascultat.', { a: tot }))}<div class="hm"><div class="hw" id="hw"></div><div class="hp" id="hp"></div></div></section>`;
    const w = $('#hw'), W = Math.round(w.clientWidth), Hh = Math.round(W < 600 ? W * 1.75 : Math.min(820, W * .78)); w.style.height = Hh + 'px';
    const { N, ix } = aseaza(G, W, Hh), un = e => e.l.some(i => done(i.id));
    w.innerHTML = `<svg viewBox="0 0 ${W} ${Hh}" width="${W}" height="${Hh}" aria-hidden="true">${G.e.map((e, i) => { const a = N[ix[e.a]], b = N[ix[e.b]]; return `<line data-e="${i}" class="${un(e) ? 'ok' : ''}" x1="${a.x.toFixed(1)}" y1="${a.y.toFixed(1)}" x2="${b.x.toFixed(1)}" y2="${b.y.toFixed(1)}" style="stroke-width:${Math.min(6, 1 + Math.sqrt(e.l.length)).toFixed(1)}"/>`; }).join('')}</svg>${N.map(n => `<button data-h="${n.k}"${G.g[n.k] < 9 ? ' class="mic"' : ''} style="--c:${A[n.k].color};left:${(n.x - n.r).toFixed(1)}px;top:${(n.y - n.r).toFixed(1)}px;width:${(n.r * 2).toFixed(1)}px;height:${(n.r * 2).toFixed(1)}px" title="${esc(A[n.k].name)}" aria-label="${esc(A[n.k].name)}">${aThumb(A[n.k], 100)}<b>${esc(A[n.k].name)}</b></button>`).join('')}`;
    const pick = (k, scr) => {
      const V = G.e.filter(e => e.a === k || e.b === k).sort((x, y) => y.l.length - x.l.length), al = e => e.a === k ? e.b : e.a, set = new Set([k, ...V.map(al)]);
      w.classList.toggle('sel', !!k); $$('[data-h]', w).forEach(b => { b.classList.toggle('on', set.has(b.dataset.h)); b.classList.toggle('me', b.dataset.h === k); }); $$('line', w).forEach(l => { const e = G.e[+l.dataset.e]; l.classList.toggle('on', e.a === k || e.b === k); });
      const p = $('#hp');
      if (!k) { const top = G.e.slice().sort((x, y) => y.l.length - x.l.length).slice(0, 8); p.innerHTML = `<h3>${_t('Cele mai strânse legături')}</h3>${top.map(e => `<button class="hr" data-h="${e.a}"><span>${aThumb(A[e.a], 80)}${aThumb(A[e.b], 80)}</span><b>${esc(A[e.a].name)} × ${esc(A[e.b].name)}</b><em>${e.l.length}</em></button>`).join('')}`; return; }
      p.innerHTML = `<div class="hh"><h3>${esc(A[k].name)}</h3><button class="btn sm" data-h="">${_t('Toată harta')}</button></div><p class="xd">${_n(V.length, 'A cântat cu {n} artist din ladă.', 'A cântat cu {n} artiști din ladă.', 'A cântat cu {n} de artiști din ladă.')} <a href="#/a/${k}">${_t('Vezi discografia')}</a></p>${V.map(e => `<details><summary>${aThumb(A[al(e)], 80)}<b>${esc(A[al(e)].name)}</b><em>${e.l.filter(i => done(i.id)).length}/${e.l.length}</em></summary><ul>${e.l.map(i => `<li><a href="#" data-open="${esc(i.id)}">${esc(i.t)}</a> <small>${i.y}</small>${done(i.id) ? ' <em>✓</em>' : ''}</li>`).join('')}</ul></details>`).join('')}`;
      if (scr && innerWidth < 900) p.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
    $('.hm').onclick = e => { const b = e.target.closest('[data-h]'); if (b) pick(b.dataset.h, w.contains(b)); }; pick(A[sel] ? sel : '');
  }

  /* ---------- cât vă potriviți ---------- */
  function potrivire(P) {
    const S = X.S, O = P, ok = (c, id) => c && c[id] && c[id].done !== false;
    const all = uq(L.artists.flatMap(a => a.projects)), g = (c, t, id) => { const k = CK(id); return { d: ok(c, k), t: (t || {})[k], p: c[k] && c[k].kept != null && c[k].total ? c[k].kept / c[k].total : null }; };
    const M = all.filter(p => ok(S.checks, CK(p.id))), E = all.filter(p => ok(O.checks, CK(p.id))), C = M.filter(p => ok(O.checks, CK(p.id)));
    if (M.length < 3 || E.length < 3) return X.openLayer(`<div class="dlg xpo"><button class="ib x" data-close>${ic.x}</button><h2>${_t('Cât vă potriviți')}</h2><p class="d">${M.length < 3 ? _t('Bifează măcar 3 proiecte și mai încearcă.') : _t('{n} are prea puține proiecte bifate ca să iasă ceva cinstit.', { n: esc(P.name) })}</p></div>`);
    const v = l => { const o = {}; l.forEach(p => { o[p.a] = (o[p.a] || 0) + 1; }); return o; }, a = v(M), b = v(E); let dot = 0, na = 0, nb = 0; for (const k in a) { na += a[k]; dot += Math.sqrt(a[k] * (b[k] || 0)); } for (const k in b) nb += b[k]; const cos = dot / Math.sqrt(na * nb);
    const TT = { S: 4, A: 3, B: 2, C: 1, D: 0 }, sim = []; let bat = null;
    C.forEach(p => { const x = g(S.checks, S.tiers, p.id), y = g(O.checks, O.tiers, p.id); let d = null; if (x.t in TT && y.t in TT) d = Math.abs(TT[x.t] - TT[y.t]) / 4; else if (x.p != null && y.p != null) d = Math.min(1, Math.abs(x.p - y.p) * 1.4); if (d != null) { sim.push(1 - d); if (d >= .5 && (!bat || d > bat.d)) bat = { p, d, x, y }; } });
    const ov = C.length / Math.min(M.length, E.length), gust = sim.length ? sim.reduce((s, x) => s + x, 0) / sim.length : null, sc = Math.max(1, Math.min(99, Math.round(100 * (gust == null ? .6 * cos + .4 * ov : .4 * cos + .25 * ov + .35 * gust))));
    const cei = Object.keys(a).filter(k => b[k]).sort((x, y) => Math.min(a[y], b[y]) - Math.min(a[x], b[x])).slice(0, 3), sS = C.filter(p => S.tiers[CK(p.id)] === 'S' && (O.tiers || {})[CK(p.id)] === 'S').slice(0, 4);
    const imp = E.filter(p => !ok(S.checks, CK(p.id))).map(p => ({ p, y: g(O.checks, O.tiers, p.id) })).filter(x => 'SA'.includes(x.y.t || '-') || x.y.p >= .8).sort((x, y) => (TT[y.y.t] || 0) - (TT[x.y.t] || 0) || (y.y.p || 0) - (x.y.p || 0)).slice(0, 4);
    const cum = x => x.t ? _t('tier {t}', { t: x.t }) : Math.round(x.p * 100) + '%', rnd = l => `<div class="xpc">${l.map(p => `<a href="#/al/${esc(p.id)}" title="${esc(p.t)}">${cover(p, 200)}<b>${esc(p.t)}</b></a>`).join('')}</div>`;
    X.openLayer(`<div class="dlg xpo"><button class="ib x" data-close>${ic.x}</button><h2>${_t('Tu și {n}', { n: esc(P.name) })}</h2><div class="xps"><b>${sc}%</b><i><u style="width:${sc}%"></u></i><p>${sc >= 80 ? _t('Puteți împărți aceleași căști.') : sc >= 60 ? _t('Vă înțelegeți bine la muzică.') : sc >= 40 ? _t('Aveți destule în comun, dar și de ce să vă certați.') : _t('Ascultați lucruri diferite. Tocmai de asta aveți ce să vă recomandați.')}</p></div>
      <p class="d">${_n(C.length, 'Ați ascultat amândoi {n} proiect.', 'Ați ascultat amândoi {n} proiecte.', 'Ați ascultat amândoi {n} de proiecte.')}${cei.length ? ' ' + _t('Vă întâlniți la {a}.', { a: cei.map(k => esc(A[k].name)).join(', ') }) : ''}${gust == null ? ' ' + _t('Niciun scor în comun încă, deci am ținut cont doar de ce ați bifat.') : ''}</p>
      ${sS.length ? `<h3>${_t('Tier S la amândoi')}</h3>${rnd(sS)}` : ''}${bat ? `<h3>${_t('Aici vă certați')}</h3><p class="d">${_t('{t}: la tine {x}, la {n} {y}.', { t: `<a href="#/al/${esc(bat.p.id)}">${esc(bat.p.t)}</a>`, x: cum(bat.x), y: cum(bat.y), n: esc(P.name) })}</p>` : ''}${imp.length ? `<h3>${_t('De împrumutat de la {n}', { n: esc(P.name) })}</h3>${rnd(imp.map(x => x.p))}` : ''}</div>`, okCol(P.color) || '#5fd4ff');
  }
  return { joaca, zi, duel, trasee, harta, potrivire };
};
