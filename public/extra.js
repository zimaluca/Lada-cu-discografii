/* Lada cu discografii: Duel de albume. Se încarcă doar când intri pe #/duel.
   Primește din app.js tot ce folosește, prin X; X.S e progresul curent. Stilurile sunt în extra.css (orice regulă începe cu .xp). */
window.LADA_EXTRA = X => {
  const { L, A, ITEM, app, $, $$, _t, _n, esc, cover, aThumb, ic, CK, uq, done, toast, confetti, hasPv, okCol, en } = X;
  const ls = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} return null; };
  const link = h => `${location.origin}${en ? '/en' : '/'}${h}`;

  /* ---------- duel de albume ---------- */
  let D = null; const TI = ['S', 'A', 'B', 'C', 'D'], ET = [[6, _t('Scurt')], [10, _t('Normal')], [99, _t('Toate')]], CUN = ['kendrick-lamar', 'drake', 'travis-scott', 'eminem', 'kanye-west', 'yeat', 'playboi-carti', 'future', 'j-cole', 'jay-z', 'tyler-the-creator', 'lil-uzi-vert'];
  const est = n => { let s = 0; for (let i = 2; i <= n; i++) s += Math.log2(i); return Math.max(1, Math.round(s)); }, amesteca = l => l.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  function duel() { // ecranul de alegere: un amestec sau un artist
    if (D && D.on) return dRund();
    const bun = p => p.ty !== 'other' && p.art, toate = uq(L.artists.flatMap(a => a.projects)).filter(bun), mine = toate.filter(p => done(p.id)), demo = mine.length < 4, ele = a => uq(a.projects.filter(p => bun(p) && (demo ? ['album', 'collab'].includes(p.ty) : done(p.id))));
    const per = demo ? CUN.filter(k => A[k]).map(k => [A[k], ele(A[k])]).filter(x => x[1].length >= 4) : L.artists.map(a => [a, ele(a)]).filter(x => x[1].length >= 4).sort((x, y) => y[1].length - x[1].length), apr = demo ? [] : L.artists.map(a => [a, ele(a).length]).filter(x => x[1] === 2 || x[1] === 3).sort((x, y) => y[1] - x[1]).slice(0, 10);
    const mix = demo ? per.flatMap(x => x[1].slice(0, 3)) : mine, camp = ls('lada-campioni') || {}; let lim = ls('lada-duel-n') || 10; if (!ET.some(x => x[0] === lim)) lim = 10;
    const T = X.S.tiers, top = l => l.slice().sort((x, y) => (T[CK(y.id)] === 'S') - (T[CK(x.id)] === 'S') || (T[CK(y.id)] === 'A') - (T[CK(x.id)] === 'A') || y.y - x.y), cate = n => { const m = Math.min(n, lim); return `${_n(m, '{n} album', '{n} albume', '{n} de albume')}, ${_n(est(m), 'cam {n} duel', 'cam {n} dueluri', 'cam {n} de dueluri')}`; }, F = amesteca(mix).slice(0, 6);
    X.accent('#ff6a9a');
    app.innerHTML = `<section class="xp xal"><h1 class="pt">${_t('Duel de albume')}</h1><p class="xd">${demo ? _t('N-ai încă destule albume bifate, așa că încearcă fără ele: alege un artist pe care îl știi și pune-i albumele în ring.') : _t('Două albume în ring, tu alegi câștigătorul. După câteva dueluri ai podiumul, ordinea ta și un tier list propus. Dă sunetul mai tare.')}</p>
      <div class="lung"><span>${_t('Cât de lung')}</span><div class="seg">${ET.map(([n, t]) => `<button data-dn="${n}" class="${n === lim ? 'on' : ''}">${t}</button>`).join('')}</div></div>
      <button class="arena dmix" data-du="*"><u class="rf r1"></u><u class="rf r2"></u><span class="ev">${F.slice(0, 3).map(p => cover(p, 300)).join('')}</span><span class="dmt"><em class="vs"><span>VS</span></em><b>${_t('Un amestec')}</b><small>${demo ? _t('Albume cunoscute, trase la sorți.') : _t('Albume de la toți artiștii tăi, trase la sorți.')}</small><small data-dc="${mix.length}">${cate(mix.length)}</small></span><span class="ev er">${F.slice(3).map(p => cover(p, 300)).join('')}</span></button>
      <h2 class="sec">${_t('Sau alege un artist')}</h2>
      <div class="afise">${per.map(([a, l], i) => { const c = ITEM[camp[a.key]], w = top(l).slice(0, 2); return `<button class="afis" data-du="${a.key}" style="--c:${a.color};--i:${Math.min(i, 14)}">${aThumb(a, 320)}<span class="af2">${w.map(p => cover(p, 200)).join('')}</span><span class="aft"><b>${esc(a.name)}</b><small data-dc="${l.length}">${cate(l.length)}</small>${c ? `<i>${cover(c, 100)}<span>${_t('Campion: {t}', { t: esc(c.t) })}</span></i>` : ''}</span></button>`; }).join('')}</div>
      ${apr.length ? `<h2 class="sec">${_t('Aproape gata de ring')}</h2><p class="xd">${_t('Un artist intră în ring de la 4 albume bifate.')}</p><div class="apr">${apr.map(([a, n]) => `<a href="#/a/${a.key}" style="--c:${a.color}">${aThumb(a, 80)}<b>${esc(a.name)}</b><small>${_n(4 - n, 'încă {n}', 'încă {n}', 'încă {n}')}</small></a>`).join('')}</div>` : ''}</section>`;
    app.onclick = e => {
      const s = e.target.closest('[data-dn]'); if (s) { lim = +s.dataset.dn; ls('lada-duel-n', lim); $$('[data-dn]').forEach(b => b.classList.toggle('on', b === s)); $$('[data-dc]').forEach(x => { x.textContent = cate(+x.dataset.dc); }); return; }
      const b = e.target.closest('[data-du]'); if (!b || b.classList.contains('ales')) return; const k = b.dataset.du, src = k === '*' ? mix : per.find(x => x[0].key === k)[1];
      const l = amesteca(src).sort((x, y) => k === '*' ? !!T[CK(x.id)] - !!T[CK(y.id)] : 0).slice(0, lim), h0 = location.hash;
      const go = () => { if (location.hash !== h0) return; window.scrollTo({ top: 0, behavior: 'instant' }); D = { on: 1, k, demo, ord: [l[0]], rest: l.slice(1), lo: 0, hi: 1, n: 0, ist: [] }; dRund(); window.scrollTo({ top: 0, behavior: 'instant' }); };
      if (linist()) return go(); son.gong(); b.classList.add('ales'); $('.xal').classList.add('pleaca'); setTimeout(go, 520);
    };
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
      gong() { [196, 294, 392, 523].forEach((f, k) => ton(f, f * .995, 1.1, [.4, .22, .16, .08][k], 0, 'triangle')); zg(4200, 1800, .25, .12); },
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
    const l = D.ord, n = l.length, T = {}, prag = [.15, .4, .7, .9, 1], k0 = D.k, demo = D.demo, top = l.slice(0, 3); l.forEach((p, i) => { T[p.id] = TI[prag.findIndex(x => (i + .5) / n <= x)]; }); D.on = 0;
    ls('lada-campioni', { ...(ls('lada-campioni') || {}), [k0]: l[0].id });
    const are = demo ? 0 : l.filter(p => X.S.tiers[CK(p.id)] && X.S.tiers[CK(p.id)] !== T[p.id]).length, tit = k0 === '*' ? _t('Podiumul tău') : _t('Podiumul tău: {a}', { a: esc(A[k0].name) });
    app.innerHTML = `<section class="xp xdu xpod"><div class="bhud"><button class="btn sm" data-dk="nou">← ${_t('Alt duel')}</button><span>${sunB()}</span></div><h1>${tit}</h1>
      <div class="arena pod" id="dpod" style="--l:${A[top[0].a].color};--r:#ffd84c"><u class="rf r1"></u><u class="rf r2"></u>${[1, 0, 2].filter(i => top[i]).map(i => `<div class="pl p${i + 1}" data-pl="${i}"><i class="raze"></i>${cover(top[i], 600)}<b>${esc(top[i].t)}</b><em>${i + 1}</em></div>`).join('')}</div>
      <div class="dbt">${demo ? X.USER ? '' : `<button class="btn pri" data-act="join">${_t('Fă-mi cont')}</button>` : `<button class="btn pri" data-dk="put">${_t('Pune-le în tier list')}</button>`}<button class="btn" data-dk="card">${_t('Card de story')}</button><button class="btn" data-dk="nou">${_t('Alt duel')}</button></div>
      ${are ? `<p class="xd">${_n(are, 'Un album are deja alt tier și va fi schimbat.', '{n} albume au deja alt tier și vor fi schimbate.', '{n} de albume au deja alt tier și vor fi schimbate.')}</p>` : ''}
      <h2 class="sec">${_t('Ordinea ta')}</h2><p class="xd">${demo ? _t('Cu un cont, bifezi ce ai ascultat și ordinea asta ajunge în tier list-ul tău.') : _t('Apasă pe literă ca să schimbi tier-ul, apoi pune-le în tier list.')}</p>
      <ol class="xo">${l.map((p, i) => `<li style="--c:${A[p.a].color}"><em>${i + 1}</em>${cover(p, 100)}<a href="#/al/${esc(p.id)}"><b>${esc(p.t)}</b><span>${esc(A[p.a].name)} · ${p.y}</span></a><button class="xt t${T[p.id]}" data-xt="${esc(p.id)}" aria-label="${_t('Schimbă tier-ul')}">${T[p.id]}</button></li>`).join('')}</ol></section>`;
    window.scrollTo({ top: 0, behavior: 'instant' });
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
  return { duel };
};
