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
// în română, „EP-uri” sau „preview-urile” nu se rup la cratimă pe două rânduri (caracterul invizibil U+2060 ține cuvântul legat)
const LEG = s => s.replace(/-(?=(?:uri|urile|urilor|ul|ului|hop)(?![a-zăâîșț]))/g, '-\u2060');
const _t = (s, v) => { let r = DICT[s] ?? (LANG === 'ro' ? LEG(s) : s); if (v) r = r.replace(/\{(\w+)\}/g, (m, k) => (k in v ? v[k] : m)); return r; };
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
// dubluri scoase din date: cine le bifase găsește bifa pe intrarea rămasă
Object.assign(ALIAS, { '2-chainz-s-4-am-2017': 'travis-scott-f-4-am-2017-2-chainz', '2-chainz-s-big-amount-2016': 'drake-f-big-amount-2016-2-chainz', '2-chainz-s-birthday-song-2012': 'kanye-west-f-birthday-song-2012-2-chainz', '2-chainz-s-girl-s-best-friend-feat-ty-dolla-ign-2018': 'ty-dolla-sign-f-girl-s-best-friend-feat-ty-dolla-ign-2018-2-chainz', '2-chainz-s-i-wanna-win-from-the-short-film-red-clay-2025': 'youngboy-f-i-wanna-win-from-the-short-film-red-clay-2025-2-chainz', '2-chainz-s-it-s-a-vibe-2017': 'ty-dolla-sign-f-it-s-a-vibe-2017-2-chainz', '2-chainz-s-long-story-short-2023': 'lil-wayne-f-long-story-short-2023-2-chainz', '2-chainz-s-no-lie-2012': 'drake-f-no-lie-2012-2-chainz', '2-chainz-s-presha-2023': 'lil-wayne-f-presha-2023-2-chainz', '2-chainz-s-reign-2026': 'cash-cobain-f-reign-2026-2-chainz', '2-chainz-s-situation-feat-big-sean-erykah-badu-aasher-saintt-2026': 'big-sean-f-situation-2026-2-chainz', '2-chainz-s-we-own-it-fast-furious-2013': 'wiz-khalifa-f-we-own-it-fast-furious-2013-2-chainz', '21-savage-s-atlanta-tears-2025': 'lil-baby-f-atlanta-tears-2025-21-savage', '21-savage-s-dangerous-2024': 'metro-boomin-f-dangerous-2024-21-savage', '21-savage-s-gang-over-everything-2025': 'metro-boomin-f-gang-over-everything-2025-21-savage', '21-savage-s-just-like-me-2024': 'metro-boomin-f-just-like-me-2024-21-savage', '21-savage-s-nee-nah-2024': 'travis-scott-f-nee-nah-2024-21-savage', '21-savage-s-pop-ur-shit-2024': 'young-thug-f-pop-ur-shit-2024-21-savage', '2pac-p-album-until-the-end-of-time-2001': '2pac-p-other-until-the-end-of-time-2001', 'a-boogie-s-24-hours-feat-lil-durk-2021': 'lil-durk-f-24-hours-feat-lil-durk-2021-a-boogie-wit', 'a-boogie-s-b-r-o-better-ride-out-feat-roddy-ricch-2022': 'roddy-ricch-f-b-r-o-better-ride-out-feat-roddy-ricch-2022-a-boogie-wit', 'a-boogie-s-body-feat-cash-cobain-2024': 'cash-cobain-f-body-feat-cash-cobain-2024-a-boogie-wit', 'a-boogie-s-drowning-feat-kodak-black-2017': 'kodak-black-f-drowning-2017-a-boogie-wit', 'a-boogie-s-faded-2026': 'a-boogie-f-faded-2026-hugel', 'a-boogie-s-red-light-feat-trippie-redd-2026': 'trippie-redd-f-red-light-feat-trippie-redd-2026-a-boogie-wit', 'a-boogie-s-somebody-feat-future-2024': 'future-f-somebody-2024-a-boogie-wit', 'a-boogie-s-startender-feat-offset-and-tyga-2018': 'offset-f-startender-2018-a-boogie-wit', 'a-boogie-s-water-drowning-pt-2-feat-kodak-black-2022': 'kodak-black-f-water-drowning-pt-2-2022-a-boogie-wit', 'asap-rocky-f-ftw-f-k-the-world-with-a-ap-rocky-tom-morello-from-bright-the-album-2017-': 'asap-rocky-s-ftw-f-k-the-world-with-a-ap-rocky-tom-morello-from-bright-the-album-2017', 'asap-rocky-s-fish-n-steak-what-it-is-feat-tyler-the-creator-jozzy-2026': 'tyler-the-creator-f-fish-n-steak-what-it-is-feat-tyler-the-creator-jozzy-2026-a-ap-rocky', 'baby-keem-s-durag-activity-with-travis-scott-2021': 'travis-scott-f-durag-activity-with-travis-scott-2021-baby-keem', 'baby-keem-s-family-ties-with-kendrick-lamar-2021': 'kendrick-lamar-f-family-ties-with-kendrick-lamar-2021-baby-keem', 'baby-keem-s-midnight-drill-2026': 'baby-keem-f-midnight-drill-2026-the-martinez', 'big-sean-s-living-single-2016': 'chance-the-rapper-f-living-single-2016-big-sean', 'bigxthaplug-p-other-better-over-time-2026': 'bigxthaplug-p-album-better-over-time-2026', 'bigxthaplug-s-6ixer-party-feat-snoop-dogg-2026': 'snoop-dogg-f-6ixer-party-feat-snoop-dogg-2026-bigxthaplug', 'bigxthaplug-s-faf-feat-glorilla-2026': 'glorilla-f-faf-feat-glorilla-2026-bigxthaplug', 'cardi-b-s-bartier-cardi-feat-21-savage-2017': '21-savage-f-bartier-cardi-feat-21-savage-2017-cardi-b', 'cardi-b-s-bodak-yellow-2017': 'kodak-black-f-bodak-yellow-feat-kodak-black-2017-cardi-b', 'cardi-b-s-drip-feat-migos-2018': 'migos-f-drip-feat-migos-2018-cardi-b', 'cardi-b-s-errtime-2025': 'jeezy-f-errtime-feat-jeezy-latto-2025-cardi-b', 'central-cee-s-band4band-feat-lil-baby-2024': 'lil-baby-f-band4band-feat-lil-baby-2024-central-cee', 'central-cee-s-gbp-feat-21-savage-2025': '21-savage-f-gbp-feat-21-savage-2025-central-cee', 'chance-the-rapper-s-tree-2025': 'lil-wayne-f-tree-2025-chance-the-r', 'chief-keef-s-video-shoot-2026': 'ian-s-video-shoot-2026', 'ddg-s-ah-ha-2026': 'cardi-b-s-ah-ha-2026', 'ddg-s-different-2026': 'cash-cobain-f-different-2026-ddg', 'ddg-s-mah-boi-2026': 'ian-f-mah-boi-2026-ddg', 'ddg-s-no-smoke-2025': 'gunna-f-no-smoke-2025-ddg', 'ddg-s-noah-s-ark-2026': 'trippie-redd-f-noah-s-ark-2026-ddg', 'ddg-s-pop-it-2026': 'gunna-s-pop-it-2026', 'ddg-s-rule-1-feat-lil-yachty-2021': 'lil-yachty-f-rule-1-feat-lil-yachty-2021-ddg', 'denzel-curry-s-g-z-up-2024': '2-chainz-f-g-z-up-2024-denzel-curry', 'denzel-curry-s-hit-the-floor-2024': 'ski-mask-the-slump-god-f-hit-the-floor-2024-denzel-curry', 'denzel-curry-s-hoodlumz-with-playthatboizay-a-ap-rocky-2024': 'asap-rocky-f-hoodlumz-with-playthatboizay-a-ap-rocky-2024-denzel-curry', 'don-toliver-f-cafeteria-2020-chase-b-don-': 'don-toliver-s-cafeteria-2020', 'don-toliver-f-field-trip-2024-playboi-cart': 'playboi-carti-f-field-trip-2024-ye-ty', 'don-toliver-s-attitude-2024': 'cash-cobain-f-attitude-feat-charlie-wilson-cash-cobain-2024-don-toliver', 'don-toliver-s-brother-stone-2024': 'kodak-black-f-brother-stone-feat-kodak-black-2024-don-toliver', 'don-toliver-s-diva-2017': 'don-toliver-f-diva-2017-kevin-gates', 'don-toliver-s-flocky-flocky-2021': 'travis-scott-f-flocky-flocky-feat-travis-scott-2021-don-toliver', 'don-toliver-s-leave-the-club-2023': 'glorilla-f-leave-the-club-2023-don-toliver', 'don-toliver-s-lemonade-2020': 'don-toliver-f-lemonade-2020-internet-mon', 'don-toliver-s-lose-my-mind-2025-x': 'don-toliver-s-lose-my-mind-2025', 'don-toliver-s-private-landing-2023': 'future-f-private-landing-2023-don-toliver', 'don-toliver-s-rendezvous-2026': 'yeat-f-rendezvous-2026-don-toliver', 'don-toliver-s-rosary-2026': 'travis-scott-f-rosary-feat-travis-scott-2026-don-toliver', 'drake-p-ep-so-far-gone-2009': 'drake-p-mixtape-so-far-gone-2009', 'drake-s-100-gigs-2024': 'drake-p-ep-100-gigs-2024', 'drake-s-9am-in-dallas-promo-2010': 'drake-s-9am-in-dallas-2010', 'drake-s-all-me-2013': '2-chainz-f-all-me-2013-drake', 'drake-s-cold-shoulder-2026': 'don-toliver-f-cold-shoulder-2026-drake-feat-y', 'drake-s-diplomatic-immunity-promo-2018': 'drake-s-diplomatic-immunity-2018', 'drake-s-evil-ways-2023': 'j-cole-f-evil-ways-2023-drake', 'drake-s-fancy-2010': 'ti-f-fancy-2010-drake', 'drake-s-first-person-shooter-2023': 'j-cole-f-first-person-shooter-2023-drake', 'drake-s-girls-want-girls-2021': 'lil-baby-f-girls-want-girls-2021-drake', 'drake-s-glow-2017': 'kanye-west-f-glow-2017-drake', 'drake-s-jimmy-cooks-2022': '21-savage-f-jimmy-cooks-2022-drake', 'drake-s-knife-talk-2021': '21-savage-f-knife-talk-2021-drake', 'drake-s-miss-me-2010': 'lil-wayne-f-miss-me-2010-drake', 'drake-s-portland-2017': 'travis-scott-f-portland-2017-drake', 'drake-s-pound-cake-paris-morton-music-2-2013': 'jay-z-f-pound-cake-paris-morton-music-2-2013-drake', 'drake-s-successful-2009': 'lil-wayne-f-successful-2009-drake', 'drake-s-way-2-sexy-2021': 'future-f-way-2-sexy-2021-drake', 'drake-s-which-one-2025': 'central-cee-f-which-one-2025-drake', 'eminem-s-from-the-d-2-the-lbc-with-snoop-dogg-2022': 'snoop-dogg-f-from-the-d-2-the-lbc-with-snoop-dogg-2022-eminem', 'eminem-s-tobey-feat-big-sean-and-babytron-2024': 'big-sean-f-tobey-feat-big-sean-and-babytron-2024-eminem', 'flo-rida-s-jump-feat-nelly-furtado-2009': 'flo-rida-s-jump-feat-nelly-furtado-2009-2', 'future-f-blow-2012-ludacris': 'ludacris-s-blow-feat-juicy-j-future-2012', 'future-f-chanel-vintage-2014-metro-boomin': 'metro-boomin-s-chanel-vintage-feat-future-young-thug-2014', 'future-f-gucci-bucket-hat-2020-pap-chanel-f': 'future-s-gucci-bucket-hat-2020', 'future-f-hard-to-handle-2023-young-scoote': 'future-s-hard-to-handle-2023', 'future-f-we-in-this-2012-dj-drama': 'future-f-we-in-this-bitch-2012-dj-drama', 'future-p-other-ds2-deluxe-2015': 'future-p-album-ds2-2015', 'future-s-first-off-2019': 'travis-scott-f-first-off-2019-future', 'future-s-hard-for-the-next-2021': 'future-f-hard-for-the-next-2021-moneybagg-yo', 'future-s-i-won-2014': 'kanye-west-f-i-won-2014-future', 'future-s-keep-it-burnin-2022': 'kanye-west-f-keep-it-burnin-2022-future', 'future-s-last-name-2019': 'lil-durk-f-last-name-feat-lil-durk-2019-future', 'future-s-life-is-good-remix-feat-drake-dababy-lil-baby-2020': 'drake-f-life-is-good-remix-2020-future', 'future-s-like-that-2024': 'kendrick-lamar-f-like-that-2024-future', 'future-s-move-that-dope-2014': 'pusha-t-f-move-that-dope-2014-future', 'future-s-over-your-head-2020': 'lil-uzi-vert-f-over-your-head-2020-future', 'future-s-patek-2020': 'lil-uzi-vert-f-patek-2020-future', 'future-s-patek-water-2017': 'offset-f-patek-water-2017-future', 'future-s-same-damn-time-remix-feat-diddy-ludacris-2012': 'ludacris-f-same-damn-time-remix-2012-future', 'future-s-south-of-france-remix-2024': 'travis-scott-f-south-of-france-remix-2024-future', 'future-s-trillionaire-2020': 'youngboy-f-trillionaire-2020-future', 'future-s-type-shit-2024': 'travis-scott-f-type-shit-2024-future-metro', 'future-s-used-to-this-2016': 'drake-f-used-to-this-2016-future', 'future-s-wait-for-u-2022': 'drake-f-wait-for-u-2022-future', 'future-s-where-ya-at-2015': 'drake-f-where-ya-at-2015-future', 'future-s-you-da-baddest-2017': 'nicki-minaj-f-you-da-baddest-2017-future', 'g-eazy-s-grain-of-salt-2026': 'ty-dolla-sign-s-grain-of-salt-2026', 'gucci-mane-s-bipolar-feat-quavo-2018': 'quavo-f-bipolar-2018-gucci-mane', 'gucci-mane-s-cold-feat-b-g-mike-will-made-it-2023': 'ian-s-cold-2023', 'gucci-mane-s-enormous-feat-ty-dolla-ign-2017': 'ty-dolla-sign-f-enormous-feat-ty-dolla-ign-2017-gucci-mane', 'gucci-mane-s-king-snipe-2023': 'kodak-black-f-king-snipe-2023-gucci-mane', 'gucci-mane-s-last-time-feat-travis-scott-2016': 'travis-scott-f-last-time-2016-gucci-mane', 'gucci-mane-s-like-34-8-feat-pooh-shiesty-2021': 'pooh-shiesty-f-like-34-8-feat-pooh-shiesty-2021-gucci-mane', 'gucci-mane-s-make-love-2017': 'nicki-minaj-f-make-love-2017-gucci-mane', 'gucci-mane-s-pissy-feat-roddy-ricch-nardo-wick-2023': 'nardo-wick-f-pissy-feat-roddy-ricch-nardo-wick-2023-gucci-mane', 'gucci-mane-s-richer-than-errybody-feat-youngboy-never-broke-again-dababy-2019': 'youngboy-f-richer-than-errybody-2019-gucci-mane', 'gucci-mane-s-rumors-feat-lil-durk-2022': 'lil-durk-f-rumors-feat-lil-durk-2022-gucci-mane', 'gucci-mane-s-solitaire-feat-migos-lil-yachty-2018': 'migos-f-solitaire-feat-migos-lil-yachty-2018-gucci-mane', 'gucci-mane-s-still-remember-feat-pooh-shiesty-2020': 'pooh-shiesty-f-still-remember-feat-pooh-shiesty-2020-gucci-mane', 'gucci-mane-s-there-i-go-feat-j-cole-mike-will-made-it-2023': 'j-cole-f-there-i-go-feat-j-cole-mike-will-made-it-2023-gucci-mane', 'gucci-mane-s-wake-up-in-the-sky-2018': 'kodak-black-f-wake-up-in-the-sky-2018-gucci-mane', 'gunna-s-at-my-purest-feat-offset-2025': 'offset-f-at-my-purest-feat-offset-2025-gunna', 'gunna-s-prada-dem-feat-offset-2024': 'offset-f-prada-dem-feat-offset-2024-gunna', 'gunna-s-too-easy-2021': 'future-s-too-easy-2021', 'ian-p-mixtape-valedictorian-2024': 'ian-p-other-valedictorian-deluxe-2024', 'ian-s-hate-me-2024': 'lil-yachty-s-hate-me-2024', 'j-cole-s-hell-nah-2026': 'j-cole-f-hell-nah-2026-mez', 'jeezy-s-ballin-2011': 'lil-wayne-f-ballin-2011-jeezy', 'jeezy-s-r-i-p-2013': '2-chainz-f-rip-2013-jeezy', 'jid-s-community-with-clipse-pusha-t-malice-2025': 'pusha-t-f-community-with-clipse-pusha-t-malice-2025-jid', 'juice-wrld-s-agats2-insecure-with-nicki-minaj-alternate-versions-2-2024': 'nicki-minaj-f-agats2-insecure-with-nicki-minaj-alternate-versions-2-2024-juice-wrld', 'juice-wrld-s-bandit-with-youngboy-never-broke-again-2019': 'youngboy-f-bandit-with-youngboy-never-broke-again-2019-juice-wrld', 'juice-wrld-s-celebrate-with-offset-2024': 'offset-f-celebrate-with-offset-2024-juice-wrld', 'juice-wrld-s-lace-it-with-eminem-benny-blanco-2023': 'eminem-f-lace-it-with-eminem-benny-blanco-2023-juice-wrld', 'juice-wrld-s-lightyears-with-young-thug-2024': 'young-thug-f-lightyears-with-young-thug-2024-juice-wrld', 'juice-wrld-s-the-way-with-xxxtentacion-2025': 'xxxtentacion-s-the-way-with-juice-wrld-2025', 'kanye-west-s-carnival-feat-rich-the-kid-playboi-carti-2024': 'playboi-carti-f-carnival-2024-kanye-west-t', 'kid-cudi-s-willing-to-trust-2022': 'ty-dolla-sign-s-willing-to-trust-with-kid-cudi-2022', 'kodak-black-s-before-i-go-feat-rod-wave-2021': 'rod-wave-f-before-i-go-feat-rod-wave-2021-kodak-black', 'kodak-black-s-still-get-chanel-feat-chance-the-rapper-2025': 'chance-the-rapper-f-still-get-chanel-feat-chance-the-rapper-2025-kodak-black', 'kodak-black-s-who-you-seeing-tonight-feat-don-toliver-2025': 'don-toliver-f-who-you-seeing-tonight-2025-kodak-black-', 'lil-baby-s-all-my-partnas-feat-future-young-thug-rylo-rodriguez-2026': 'future-f-all-my-partnas-2026-lil-baby', 'lil-baby-s-dum-dumb-and-dumber-with-young-thug-future-2025': 'future-s-dum-dumb-and-dumber-2025', 'lil-baby-s-outfit-with-21-savage-2025': '21-savage-f-outfit-with-21-savage-2025-lil-baby', 'lil-baby-s-redbone-with-glorilla-2025': 'glorilla-f-redbone-with-glorilla-2025-lil-baby', 'lil-durk-s-3-headed-goat-feat-lil-baby-polo-g-2020': 'lil-baby-f-3-headed-goat-2020-lil-durk', 'lil-durk-s-all-my-life-feat-j-cole-2023': 'j-cole-f-all-my-life-feat-j-cole-2023-lil-durk', 'lil-durk-s-downfall-feat-young-dolph-lil-baby-2018': 'lil-baby-f-downfall-2018-lil-durk', 'lil-durk-s-gucci-gucci-feat-gunna-2020': 'gunna-f-gucci-gucci-2020-lil-durk', 'lil-durk-s-hated-on-me-2016': 'future-f-hated-on-me-2016-lil-durk', 'lil-durk-s-she-just-wanna-2016': 'ty-dolla-sign-f-she-just-wanna-2016-lil-durk', 'lil-durk-s-should-ve-ducked-feat-pooh-shiesty-2021': 'pooh-shiesty-f-should-ve-ducked-feat-pooh-shiesty-2021-lil-durk', 'lil-jon-f-bojangles-remix-2012-pitbull': 'lil-jon-f-bojangles-remix-2006-pitbull', 'lil-uzi-vert-s-endless-fashion-feat-nicki-minaj-2023': 'nicki-minaj-f-endless-fashion-feat-nicki-minaj-2023-lil-uzi-vert', 'lil-uzi-vert-s-patience-feat-don-toliver-2023': 'don-toliver-f-patience-feat-don-toliver-2023-lil-uzi-vert', 'lil-wayne-s-kant-nobody-2023': 'dmx-f-kant-nobody-2023-lil-wayne', 'lil-wayne-s-love-me-2013': 'drake-f-love-me-2013-lil-wayne', 'lil-wayne-s-she-will-2011': 'drake-f-she-will-2011-lil-wayne', 'lil-yachty-s-peek-a-boo-2017': 'migos-f-peek-a-boo-2017-lil-yachty', 'lil-yachty-s-the-secret-recipe-2023': 'j-cole-f-the-secret-recipe-2023-lil-yachty', 'lil-yachty-s-who-want-the-smoke-2018': 'cardi-b-f-who-want-the-smoke-feat-cardi-b-offset-2018-lil-yachty', 'lucki-s-i-don-t-care-2025': 'lil-yachty-s-i-don-t-care-2025', 'lucki-s-zapski-2026': 'lucki-f-zapski-2026-lil-crix', 'metro-boomin-s-calling-spider-man-across-the-spider-verse-metro-boomin-swae-lee-nav-feat-a-boogie-wit-da-hoodie-2023': 'swae-lee-s-calling-spider-man-across-the-spider-verse-metro-boomin-swae-lee-nav-feat-a-boogie-wit-da-hoodie-2023', 'metro-boomin-s-creepin-2022': '21-savage-f-creepin-2022-metro-boomin', 'metro-boomin-s-mr-right-now-feat-drake-2020': 'drake-f-mr-right-now-2020-21-savage-an', 'metro-boomin-s-superhero-heroes-villains-with-future-chris-brown-2023': 'future-s-superhero-heroes-villains-2023', 'metro-boomin-s-x-feat-future-2016': 'future-f-x-2016-21-savage-me', 'migos-s-picasso-2021': 'future-f-picasso-2021-migos-future', 'migos-s-type-shit-2021': 'cardi-b-f-type-shit-2021-migos', 'migos-s-versace-2013': 'drake-f-versace-2013-migos', 'nardo-wick-p-other-who-is-nardo-wick-deluxe-2022-2': 'nardo-wick-p-other-who-is-nardo-wick-deluxe-2022', 'nardo-wick-s-back-to-back-feat-future-southside-2024': 'future-f-back-to-back-2024-nardo-wick', 'nardo-wick-s-g-nikes-feat-polo-g-2022': 'polo-g-f-g-nikes-feat-polo-g-2022-nardo-wick', 'nardo-wick-s-me-or-sum-feat-future-lil-baby-2021': 'future-f-me-or-sum-2021-nardo-wick', 'nardo-wick-s-who-want-smoke-feat-g-herbo-lil-durk-21-savage-2021': '21-savage-f-who-want-smoke-feat-g-herbo-lil-durk-21-savage-2021-nardo-wick', 'nas-s-martin-4sese-2026': 'nas-f-martin-4sese-2026-westside-gun', 'nas-s-one-mic-one-gun-2022': '21-savage-f-one-mic-one-gun-2022-nas', 'nicki-minaj-s-bussin-2022': 'lil-baby-f-bussin-2022-nicki-minaj', 'nicki-minaj-s-do-we-have-a-problem-2022': 'lil-baby-f-do-we-have-a-problem-2022-nicki-minaj', 'nicki-minaj-s-seeing-green-2021': 'drake-f-seeing-green-2021-nicki-minaj-', 'nicki-minaj-s-truffle-butter-2015': 'drake-f-truffle-butter-2015-nicki-minaj', 'nle-choppa-s-ain-t-gonna-answer-2023': 'lil-wayne-f-ain-t-gonna-answer-2023-nle-choppa', 'nle-choppa-s-narrow-road-feat-lil-baby-2020': 'lil-baby-f-narrow-road-2020-nle-choppa', 'nle-choppa-s-walk-em-down-feat-roddy-ricch-2020': 'roddy-ricch-f-walk-em-down-feat-roddy-ricch-2020-nle-choppa', 'offset-s-bodies-2025': 'jid-f-bodies-2025-offset', 'offset-s-every-night-feat-don-toliver-2026': 'don-toliver-f-every-night-2026-offset', 'offset-s-jealousy-feat-cardi-b-2023': 'cardi-b-f-jealousy-feat-cardi-b-2023-offset', 'offset-s-spit-propane-feat-gunna-2026': 'gunna-s-spit-propane-2026', 'offset-s-why-not-feat-quavo-loe-shimmy-2026': 'quavo-s-why-not-2026', 'offset-s-worth-it-feat-don-toliver-2023': 'don-toliver-s-worth-it-2023', 'osamason-s-fmj-feat-che-2025': 'che-f-fmj-feat-che-2025-osamason', 'osamason-s-misfits-2026': 'osamason-f-misfits-feat-apollored1-osamason-2026-offset', 'playboi-carti-s-lookin-2017': 'lil-uzi-vert-f-lookin-2017-playboi-cart', 'playboi-carti-s-wokeuplikethis-2017': 'lil-uzi-vert-f-wokeuplikethis-2017-playboi-cart', 'polo-g-s-gang-gang-with-lil-wayne-2021': 'lil-wayne-f-gang-gang-with-lil-wayne-2021-polo-g', 'polo-g-s-go-stupid-feat-nle-choppa-mike-will-made-it-2020': 'nle-choppa-f-go-stupid-2020-polo-g', 'polo-g-s-we-uh-shoot-feat-lil-durk-2024': 'lil-durk-s-we-uh-shoot-with-polo-g-2024', 'pooh-shiesty-s-back-in-blood-feat-lil-durk-2020': 'lil-durk-f-back-in-blood-feat-lil-durk-2020-pooh-shiesty', 'pooh-shiesty-s-mane-2026': 'glorilla-s-mane-2026', 'pusha-t-s-neck-wrist-2022': 'jay-z-f-neck-wrist-2022-pusha-t', 'pusha-t-s-pain-2012': 'future-f-pain-2012-pusha-t', 'pusha-t-s-stained-ceilings-part-2-2026': 'pusha-t-f-stained-ceilings-part-2-2026-stove-god-co', 'quavo-s-away-feat-offset-2026': 'offset-f-away-feat-offset-2026-quavo', 'quavo-s-backwards-feat-t-i-2026': 'ti-f-backwards-feat-t-i-2026-quavo', 'quavo-s-ball-my-love-feat-lil-baby-2026': 'lil-baby-f-ball-my-love-feat-lil-baby-2026-quavo', 'quavo-s-big-stunna-feat-birdman-2022': 'takeoff-f-big-stunna-feat-birdman-2022-quavo', 'quavo-s-hotel-lobby-unc-phew-2022': 'takeoff-f-hotel-lobby-unc-phew-2022-quavo', 'quavo-s-hotel-lobby-unc-phew-a-colors-show-2022': 'takeoff-f-hotel-lobby-unc-phew-a-colors-show-2022-quavo', 'quavo-s-nothing-changed-2022': 'takeoff-f-nothing-changed-2022-quavo', 'quavo-s-see-bout-it-2022': 'takeoff-f-see-bout-it-2022-quavo', 'quavo-s-turn-yo-clic-up-feat-future-2023': 'future-s-turn-yo-clic-up-2023', 'quavo-s-us-vs-them-feat-gucci-mane-2022': 'gucci-mane-f-us-vs-them-feat-gucci-mane-2022-quavo', 'rae-sremmurd-s-black-beatles-2016': 'gucci-mane-f-black-beatles-2016-rae-sremmurd', 'rae-sremmurd-s-chanel-feat-swae-lee-pharrell-2018': 'swae-lee-f-chanel-feat-swae-lee-pharrell-2018-rae-sremmurd', 'rae-sremmurd-s-set-the-roof-2016': 'lil-jon-f-set-the-roof-2016-rae-sremmurd', 'rick-ross-s-big-fish-2026': 'gucci-mane-f-big-fish-2026-rick-ross', 'rick-ross-s-carpe-diem-2026': 'rick-ross-f-carpe-diem-2026-seyi-vibez', 'rick-ross-s-in-luv-with-the-money-2023': 'future-f-in-luv-with-the-money-2023-rick-ross', 'rick-ross-s-mahogany-caskets-2026': 'ti-f-mahogany-caskets-2026-rick-ross', 'rick-ross-s-outlawz-feat-jazmine-sullivan-21-savage-2021': '21-savage-f-outlawz-feat-jazmine-sullivan-21-savage-2021-rick-ross', 'rod-wave-s-richer-feat-polo-g-2021': 'polo-g-f-richer-2021-rod-wave', 'roddy-ricch-s-start-wit-me-feat-gunna-2019': 'gunna-f-start-wit-me-2019-roddy-ricch', 'roddy-ricch-s-tip-toe-feat-a-boogie-wit-da-hoodie-2019': 'a-boogie-f-tip-toe-2019-roddy-ricch', 'roddy-ricch-s-twin-feat-lil-durk-2022': 'lil-durk-f-twin-feat-lil-durk-2022-roddy-ricch', 'ski-mask-the-slump-god-s-broly-2025': 'xxxtentacion-s-broly-2025', 'ski-mask-the-slump-god-s-fatality-2025': 'xxxtentacion-s-fatality-2025', 'ski-mask-the-slump-god-s-iwatchedhimdrown-2025': 'xxxtentacion-s-iwatchedhimdrown-2025', 'ski-mask-the-slump-god-s-wake-up-2024': 'juice-wrld-f-wake-up-2024-ski-mask-the', 'snoop-dogg-s-another-part-of-me-feat-sting-2024': 'dr-dre-f-another-part-of-me-feat-sting-2024-snoop-dogg', 'snoop-dogg-s-ceo-2021': 'soulja-boy-s-ceo-2021', 'snoop-dogg-s-gorgeous-feat-jhene-aiko-2024': 'dr-dre-f-gorgeous-feat-jhene-aiko-2024-snoop-dogg', 'snoop-dogg-s-gunz-n-smoke-feat-50-cent-eminem-2024': 'eminem-f-gunz-n-smoke-feat-50-cent-eminem-2024-snoop-dogg', 'snoop-dogg-s-outta-da-blue-feat-dr-dre-alus-2024': 'dr-dre-f-outta-da-blue-feat-dr-dre-alus-2024-snoop-dogg', 'snoop-dogg-s-young-wild-free-feat-bruno-mars-2011': 'wiz-khalifa-f-young-wild-free-feat-bruno-mars-2011-snoop-dogg', 'soulja-boy-s-slide-2020': 'nardo-wick-s-slide-2020', 'soulja-boy-s-zaza-2021': 'bigxthaplug-s-zaza-2021', 'ti-s-dope-boys-academy-feat-t-pain-jeezy-2-chainz-2026': 'jeezy-f-dope-boys-academy-feat-t-pain-jeezy-2-chainz-2026-t-i', 'ti-s-walk-2026': 'ti-f-walk-2026-2-chainz', 'travis-scott-s-3500-2015': 'future-f-3500-2015-travis-scott', 'travis-scott-s-champain-vacay-2025': 'don-toliver-f-champain-vacay-2025-travis-scott', 'travis-scott-s-don-t-play-feat-the-1975-big-sean-2014': 'big-sean-f-don-t-play-2014-travis-scott', 'travis-scott-s-meltdown-feat-drake-2023': 'drake-f-meltdown-2023-travis-scott', 'travis-scott-s-shyne-2025': 'glorilla-f-shyne-2025-travis-scott', 'trippie-redd-s-dark-knight-dummo-feat-travis-scott-2017': 'travis-scott-f-dark-knight-dummo-feat-travis-scott-2017-trippie-redd', 'trippie-redd-s-fine-shit-feat-lil-wayne-2026': 'lil-wayne-f-fine-shit-feat-lil-wayne-2026-trippie-redd', 'trippie-redd-s-holy-smokes-feat-lil-uzi-vert-2021': 'lil-uzi-vert-f-holy-smokes-feat-lil-uzi-vert-2021-trippie-redd', 'trippie-redd-s-i-m-sorry-baby-feat-kodak-black-2026': 'kodak-black-f-i-m-sorry-baby-feat-kodak-black-2026-trippie-redd', 'trippie-redd-s-krzy-train-2023': 'travis-scott-f-krzy-train-2023-trippie-redd', 'trippie-redd-s-miss-the-rage-2021': 'playboi-carti-f-miss-the-rage-2021-trippie-redd', 'trippie-redd-s-paperbag-boy-2026': 'young-thug-f-paperbag-boy-2026-trippie-redd', 'trippie-redd-s-x-2019': 'destroy-lonely-s--2019', 'trippie-redd-s-yell-oh-feat-young-thug-2020': 'young-thug-f-yell-oh-feat-young-thug-2020-trippie-redd', 'ty-dolla-sign-s-3-wayz-feat-travis-scott-2016': 'travis-scott-f-3-wayz-2016-ty-dolla-sig', 'ty-dolla-sign-s-blase-feat-future-rae-sremmurd-2015': 'rae-sremmurd-f-blase-feat-future-rae-sremmurd-2015-ty-dolla-ign', 'ty-dolla-sign-s-don-t-judge-me-feat-future-swae-lee-2017': 'swae-lee-f-don-t-judge-me-feat-future-swae-lee-2017-ty-dolla-ign', 'ty-dolla-sign-s-ego-death-feat-kanye-west-fka-twigs-skrillex-2020': 'kanye-west-f-ego-death-2020-ty-dolla-ign', 'ty-dolla-sign-s-smile-body-pretty-face-feat-kodak-black-yg-2025': 'kodak-black-f-smile-body-pretty-face-feat-kodak-black-yg-2025-ty-dolla-ign', 'ty-dolla-sign-s-vultures-2023': 'kanye-west-s-vultures-2023', 'veeze-s-how-ima-quit-2026': 'veeze-f-how-ima-quit-2026-yung-wolf', 'veeze-s-nigel-sylvester-2026': 'veeze-f-nigel-sylvester-2026-babyface-ray', 'wiz-khalifa-s-5-star-feat-gunna-2025': 'gunna-f-5-star-feat-gunna-2025-wiz-khalifa', 'wiz-khalifa-s-gin-and-drugs-2018': 'gucci-mane-f-gin-and-drugs-2018-wiz-khalifa', 'wiz-khalifa-s-hide-it-feat-don-toliver-2024': 'don-toliver-f-hide-it-2024-wiz-khalifa', 'wiz-khalifa-s-hopeless-romantic-feat-swae-lee-2018': 'gucci-mane-f-hopeless-romantic-2018-wiz-khalifa', 'wiz-khalifa-s-know-u-don-t-2026': 'wiz-khalifa-f-know-u-don-t-2026-diplo', 'wiz-khalifa-s-real-rich-feat-gucci-mane-2018': 'gucci-mane-f-real-rich-feat-gucci-mane-2018-wiz-khalifa', 'wiz-khalifa-s-something-new-feat-ty-dolla-ign-2017': 'ty-dolla-sign-f-something-new-feat-ty-dolla-ign-2017-wiz-khalifa', 'wiz-khalifa-s-you-and-your-friends-feat-snoop-dogg-ty-dolla-ign-2014': 'ty-dolla-sign-f-you-and-your-friends-feat-snoop-dogg-ty-dolla-ign-2014-wiz-khalifa', 'xxxtentacion-s-bad-vibes-forever-2019': 'trippie-redd-f-bad-vibes-forever-2019-xxxtentacion', 'xxxtentacion-s-true-love-2022': 'kanye-west-s-true-love-2022', 'xxxtentacion-s-what-in-xxxtarnation-2017': 'ski-mask-the-slump-god-f-what-in-xxxtarnation-2017-xxxtentacion', 'yeat-f-go-again-2024-bnyx-yeat': 'yeat-s-go-again-2024', 'yeat-f-goonie-zaza-2021-cvsh-cartier': 'yeat-f-zaza-2020-goonie', 'yeat-s-dog-house-2025': 'yeat-f-dog-house-2025-drake-julia-', 'yeat-s-griddle-2026': 'don-toliver-f-griddle-2026-yeat-don-tol', 'young-thug-s-money-on-money-feat-future-2025': 'future-f-money-on-money-2025-young-thug', 'young-thug-s-pardon-my-back-feat-lil-baby-2025': 'lil-baby-f-pardon-my-back-feat-lil-baby-2025-young-thug', 'young-thug-s-pick-up-the-phone-feat-quavo-2016': 'travis-scott-f-pick-up-the-phone-feat-quavo-2016-young-thug', 'young-thug-s-pipe-down-feat-travis-scott-2025': 'travis-scott-f-pipe-down-feat-travis-scott-2025-young-thug', 'young-thug-s-rip-big-mack-feat-t-i-2025': 'ti-f-rip-big-mack-feat-t-i-2025-young-thug', 'young-thug-s-spider-or-jeffery-feat-quavo-2025': 'quavo-f-spider-or-jeffery-feat-quavo-2025-young-thug', 'young-thug-s-the-london-feat-j-cole-travis-scott-2019': 'travis-scott-f-the-london-feat-j-cole-travis-scott-2019-young-thug', 'young-thug-s-walk-down-feat-21-savage-2025': '21-savage-f-walk-down-feat-21-savage-2025-young-thug', 'young-thug-s-yuck-feat-ken-carson-2025': 'ken-carson-f-yuck-feat-ken-carson-2025-young-thug', 'youngboy-s-don-t-rate-me-feat-quavo-2022': 'quavo-f-don-t-rate-me-feat-quavo-2022-youngboy-nev', 'youngboy-s-home-ain-t-home-feat-rod-wave-2022': 'rod-wave-f-home-ain-t-home-feat-rod-wave-2022-youngboy-nev', 'youngboy-s-right-or-wrong-feat-future-2018': 'future-f-right-or-wrong-feat-future-2018-youngboy-nev', 'youngboy-s-wtf-feat-nicki-minaj-2023': 'nicki-minaj-f-wtf-feat-nicki-minaj-2023-youngboy-nev', 'zukenee-f-keep-up-w-me-2026-karrahbooo-z': 'zukenee-s-keep-up-w-me-2026' });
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
// ce aduce linkul din emailuri (confirmare, parolă nouă) sau întoarcerea de la Google; îl citesc și îl scot din adresă înainte să pornească Supabase, ca să nu rămână în istoric
const LINK = (() => {
  const u = new URL(location.href), q = u.searchParams, h = /^#(error|error_code|error_description|access_token)=/.test(u.hash) ? new URLSearchParams(u.hash.slice(1)) : null, g = k => q.get(k) || (h && h.get(k));
  const th = q.get('token_hash'), tip = q.get('type'), er = g('error_code') || g('error');
  const r = th && /^(email|signup|recovery|email_change)$/.test(tip) ? { th, tip } : er ? { er } : h && h.get('access_token') ? { alt: 1 } : q.get('code') ? { cod: 1 } : null;
  if (r && !r.cod) { ['token_hash', 'type', 'error', 'error_code', 'error_description'].forEach(k => q.delete(k)); if (h) u.hash = ''; try { history.replaceState(history.state, '', u.pathname + u.search + u.hash); } catch (e) {} }
  return r;
})();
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
// albume cărora le-am schimbat ordinea pieselor (ca pe Spotify): locul vechi → locul nou, ca inimile să rămână pe piesele lor; hv = deja mutat
const MUT = { '2pac-p-album-until-the-end-of-time-2001': { 0: 0, 1: 1, 2: 2, 3: 3, 4: 4, 5: 5, 6: 6, 7: 7, 8: 8, 9: 9, 10: 10, 11: 11, 12: 12, 13: 13, 14: 14, 15: 16, 16: 17, 17: 18, 18: 19, 19: 20, 20: 21, 21: 22, 22: 23, 23: 24, 24: 25, 25: 26, 26: 27, 27: 28 }, 'future-p-mixtape-monster-2014': { 1: 0, 2: 3, 3: 4, 4: 5, 5: 6, 6: 7, 7: 10, 8: 11 }, 'future-p-collab-56-nights-2015': { 1: 0, 2: 1, 3: 2, 4: 3, 5: 4, 6: 6, 9: 5 }, 'future-p-collab-beast-mode-2015': { 0: 0, 1: 1, 2: 2, 3: 3, 4: 4, 5: 5, 6: 6, 8: 7 }, 'ian-p-other-valedictorian-deluxe-2024': { 0: 0, 1: 2, 2: 3, 3: 4, 4: 5, 5: 6, 6: 7, 7: 8, 8: 9, 9: 10, 10: 11, 11: 1 }, 'ian-p-mixtape-valedictorian-2024': { 0: 0, 1: 2, 2: 3, 3: 4, 4: 5, 5: 6, 6: 7, 7: 8, 8: 9, 9: 10 }, 'don-toliver-p-album-hardstone-psycho-2024': { 0: 0, 1: 1, 2: 2, 3: 3, 4: 4, 5: 5, 6: 6, 7: 7, 8: 8, 9: 9, 10: 10, 11: 11, 12: 12, 13: 13, 14: 14, 15: 15, 16: 16, 17: 17, 18: 18, 19: 19, 20: 3, 21: 4, 22: 11 }, 'don-toliver-p-album-life-of-a-don-2021': { 0: 0, 1: 1, 2: 2, 3: 3, 4: 4, 5: 5, 6: 6, 7: 7, 8: 8, 9: 9, 10: 10, 11: 11, 12: 12, 13: 13, 14: 14, 15: 15, 16: 4, 17: 7 }, 'gucci-mane-p-collab-ferrari-boyz-2011': { 3: 4, 4: 5, 5: 6, 8: 9, 9: 10, 0: 0, 1: 1, 2: 2, 6: 7, 10: 11, 11: 12 }, 'nardo-wick-p-other-who-is-nardo-wick-deluxe-2022-2': { 0: 1, 1: 2, 2: 3, 3: 4, 4: 5, 5: 6, 6: 7, 7: 8, 8: 9, 9: 10, 10: 11, 11: 12, 12: 13, 13: 14, 14: 15, 15: 16, 16: 17, 17: 18, 18: 19, 19: 20, 20: 21, 21: 22, 22: 23, 23: 24, 24: 25, 25: 26, 26: 27, 27: 28, 28: 29, 29: 30 }, 'biggie-p-soundtrack-notorious-music-from-and-inspired-by-the-original-motion-picture-2009': { 7: 7, 8: 8, 14: 14, 15: 15 }, 'metro-boomin-p-mixtape-19-boomin-2013': { 3: 1, 5: 3, 7: 5, 8: 6, 9: 7, 12: 10, 13: 11, 14: 12, 15: 13, 16: 14, 17: 15, 0: 0 }, 'lil-durk-p-mixtape-they-forgot-2016': { 8: 7, 12: 11, 0: 0, 1: 1, 2: 2, 3: 3, 5: 4, 6: 5, 7: 6, 9: 8, 10: 9, 13: 12, 11: 10 }, 'xxxtentacion-p-mixtape-revenge-2017': { 0: 0, 1: 1, 2: 2, 4: 3, 5: 4, 6: 5, 7: 6 }, 'cardi-b-p-mixtape-gangsta-bitch-music-vol-2-2017': { 1: 0, 2: 1, 3: 2, 4: 3, 5: 4, 7: 6, 8: 7, 9: 8, 11: 9, 6: 5 }, 'ty-dolla-sign-p-other-free-tc-deluxe-edition-2016': { 0: 0, 1: 1, 2: 2, 3: 3, 4: 4, 5: 5, 6: 6, 7: 7, 8: 8, 9: 9, 10: 10, 11: 11, 12: 12, 13: 13, 15: 14, 16: 15, 17: 16, 18: 17, 19: 18 }, 'ty-dolla-sign-p-album-free-tc-2015': { 0: 0, 1: 1, 2: 2, 3: 3, 4: 4, 5: 5, 6: 6, 7: 7, 8: 8, 9: 9, 11: 11, 12: 12, 13: 13, 15: 14, 10: 10 }, '2-chainz-p-ep-hibachi-for-lunch-2016': { 0: 0, 1: 1, 3: 2, 4: 3, 5: 4, 6: 5 }, '2-chainz-p-mixtape-daniel-son-necklace-don-2016': { 0: 0, 2: 2, 3: 3, 4: 4, 5: 5, 8: 7, 9: 8, 1: 1 }, '2-chainz-p-mixtape-trap-a-velli-tre-2015': { 5: 3, 6: 4, 10: 8, 13: 11, 14: 12, 15: 13, 1: 0, 2: 1, 3: 2, 7: 5, 9: 7, 11: 9, 12: 10 }, '2-chainz-p-mixtape-t-r-u-realigion-2011': { 1: 0, 2: 1, 3: 2, 5: 5, 6: 6, 7: 7, 9: 8, 10: 9, 11: 10, 12: 11, 13: 12, 14: 13, 16: 14, 17: 15, 18: 16 }, '2-chainz-p-mixtape-codeine-cowboy-a-2-chainz-collective-2011': { 1: 0, 2: 1, 3: 2, 4: 3, 5: 4, 7: 14, 8: 5, 9: 6, 10: 7, 11: 8, 12: 9, 13: 10, 14: 11, 15: 12, 16: 13 }, '2-chainz-p-mixtape-me-against-the-world-2007': { 0: 0, 2: 2, 5: 5, 6: 6, 7: 7, 8: 8, 9: 9, 10: 10, 11: 11, 12: 12, 13: 13, 14: 14, 15: 15, 16: 16, 17: 17, 1: 1, 3: 3, 4: 4, 18: 18 }, '2-chainz-p-ep-felt-like-cappin-2016': { 0: 0 }, 'lil-yachty-p-mixtape-lil-boat-2016': { 1: 1, 2: 2, 3: 3, 4: 4, 5: 5, 6: 6, 8: 7, 9: 8, 10: 9, 11: 10, 12: 11, 13: 12, 0: 0 } };
function norm(x) {
  const o = Object.assign(fresh(), x || {}); ['checks', 'tiers', 'tt', 'del', 'blind', 'meta', 'unl'].forEach(k => { if (!o[k] || typeof o[k] !== 'object') o[k] = {}; });
  curata(o);
  for (const id in MUT) { const c = o.checks[id]; if (c && !c.hv) { if (Array.isArray(c.hearts)) c.hearts = [...new Set(c.hearts.map(h => MUT[id][h]).filter(h => h != null))]; c.hv = 1; } }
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
/* fără cont: progresul stă doar în browserul ăsta (GK) și intră în cont la prima logare (adopta) */
const GK = 'lada-oaspete';
const SES0 = (() => { try { return Object.keys(localStorage).some(k => /^sb-.+-auth-token$/.test(k)); } catch (e) { return false; } })(); // are deja o sesiune: contul apare imediat, deci nu-i arăt pagina de oaspete
let grabit = false; // a bifat înainte să apară contul, deci e sigur al lui
const nrDone = o => Object.values(o.checks).filter(c => c.done).length;
const oaspete = () => !USER && !!SB && (AUTHK || !SES0);
function loadState() { S = fresh(); try { const x = JSON.parse(localStorage.getItem(USER ? ckey() : GK)); if (x) S = norm(x); } catch (e) {} snap(); }
function saveOasp() {
  if (!SB) return; if (SES0 && !AUTHK) grabit = true;
  try {
    const x = JSON.parse(localStorage.getItem(GK)), n0 = x ? nrDone(norm(x)) : 0; if (x) { S = merge(S, x); snap(); } // poate a bifat și în alt tab
    localStorage.setItem(GK, JSON.stringify(S));
    if (!n0 && nrDone(S) && oaspete() && !location.hash.startsWith('#/start')) setTimeout(() => { if (!USER) toast(_t('Salvat în browserul ăsta. Cu un cont gratuit, îl ai peste tot.'), 4200); }, 900);
  } catch (e) { toast(_t('Nu pot salva în browser')); }
}
function progresOasp() { try { const x = norm(JSON.parse(localStorage.getItem(GK))); return nrDone(x) || Object.keys(x.tiers).length ? x : null; } catch (e) { return null; } }
// pune ce lipsește din cont, fără să schimbe ce e deja acolo; proba = doar numără
function uneste(O, proba) {
  const acum = Date.now(); let n = 0;
  for (const id in O.checks) {
    const c = O.checks[id], m = S.checks[id]; if (!c.done || !ITEM[id]) continue;
    if (!m || !m.done) { n++; if (!proba) { S.checks[id] = { ...(m || {}), ...c, ts: m || S.del[id] || (c.ts || 0) <= (S.resetAt || 0) ? acum : c.ts }; delete S.del[id]; } continue; }
    const gol = ['kept', 'total', 'date', 'note', 'hearts'].filter(k => c[k] != null && c[k] !== '' && !(Array.isArray(c[k]) && !c[k].length) && (m[k] == null || m[k] === '' || (Array.isArray(m[k]) && !m[k].length)) && (k !== 'kept' || c.total === (m.total ?? c.total)));
    if (gol.length) { n++; if (!proba) S.checks[id] = { ...m, ...Object.fromEntries(gol.map(k => [k, c[k]])), ts: acum }; }
  }
  for (const id in O.tiers) if (ITEM[id] && !S.tiers[id]) { if (!O.checks[id] || !O.checks[id].done) n++; if (!proba) S.tiers[id] = O.tiers[id]; }
  return n;
}
// lista scurtă care merge cu un cont nou făcut cu email: linkul de confirmare se deschide des în alt browser (Instagram, apoi Safari)
function bagaj() {
  const o = progresOasp(); if (!o) return null; const l = []; let L0 = 0;
  for (const id of Object.keys(o.checks).filter(k => o.checks[k].done && ITEM[k]).sort((x, y) => (ITEM[y].kind === 'p') - (ITEM[x].kind === 'p'))) { const s = id + (o.tiers[id] ? '|' + o.tiers[id] : ''); if ((L0 += s.length + 3) > 2400) break; l.push(s); }
  return l.length ? l : null;
}
// după logare, când știu ce e în cont: aduc ce a bifat fără cont
async function adopta(alMeu) {
  adopta.n = 0; if (!USER || syncSt !== 'ok') return; // fără net rămâne pentru data viitoare
  const u0 = USER.id, l = (USER.user_metadata || {}).lada, avea = nrDone(S); let n = 0;
  if (Array.isArray(l)) {
    const O = fresh(), ts = Date.now() - 40 * 864e5; l.slice(0, 200).forEach((s, i) => { const [id, t] = String(s).split('|'), k = CK(id); if (!ITEM[k]) return; O.checks[k] = { done: true, date: null, ts: ts + i }; if (/^[SABCD]$/.test(t || '')) O.tiers[k] = t; });
    n += uneste(O); if (n) save(); SB.auth.updateUser({ data: { lada: null } }).catch(() => {}); alMeu = true;
  }
  const O = progresOasp(), m = O ? uneste(O, true) : 0;
  if (m) {
    if (avea && !alMeu && !grabit) { if (layer.innerHTML) return; const da = await intreabaOasp(m); if (!USER || USER.id !== u0) return; if (da) n += uneste(O); } else n += uneste(O);
    if (n) save();
  }
  try { localStorage.removeItem(GK); } catch (e) {} grabit = false; adopta.n = n;
  if (n) { refresh(); toast(_n(n, 'Am pus în contul tău titlul bifat', 'Am pus în contul tău cele {n} titluri bifate', 'Am pus în contul tău cele {n} de titluri bifate'), 4200); }
}
function intreabaOasp(n) {
  return new Promise(gata => {
    layer.innerHTML = `<div class="ovl" data-keep><div class="dlg oasp" role="dialog" aria-modal="true" aria-labelledby="oaT"><h2 id="oaT">${_t('Le punem în contul tău?')}</h2>
      <p>${_n(n, 'Înainte să intri în cont, ai bifat aici un titlu.', 'Înainte să intri în cont, ai bifat aici {n} titluri.', 'Înainte să intri în cont, ai bifat aici {n} de titluri.')} ${_t('Ce ai deja în cont rămâne neschimbat.')}</p>
      <div class="oab"><button class="btn pri" data-oa="1">${_t('Da, adaugă-le')}</button><button class="btn ghost" data-oa="">${_t('Nu, renunță la ele')}</button></div></div></div>`;
    document.body.style.overflow = 'hidden'; $('[data-oa="1"]', layer).focus();
    $('.oasp', layer).onclick = e => { const b = e.target.closest('[data-oa]'); if (!b) return; layer.innerHTML = ''; document.body.style.overflow = ''; gata(!!b.dataset.oa); };
  });
}
let pushT = null, syncSt = 'ok', lastPull = 0;
function setSync(s) { syncSt = s; const d = $('#bMe .sy'); if (d) d.className = 'sy ' + s; }
function save() {
  stamp();
  if (!USER) return saveOasp();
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
if (SB && !SES0) loadState();
applyEnrich();
const st = id => S.checks[CK(id)] || {};
const done = id => !!st(id).done;
function setCheck(id, patch) {
  const cur = { ...st(id), ...patch, ts: Date.now() }; if (MUT[id]) cur.hv = 1;
  if (!cur.done && cur.kept == null && !cur.note && !(cur.hearts || []).length) delete S.checks[CK(id)];
  else S.checks[CK(id)] = cur;
  save();
}
const pct = it => { const c = st(it.id); const tot = c.total || it.n; return c.done && c.kept != null && tot ? Math.min(1, c.kept / tot) : null; };

/* ---------- utilitare ---------- */
const ymd = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; // data locală; toISOString dă data UTC, adică ziua (sau luna) de dinainte în România
const today = () => ymd(new Date());
const YEAR = new Date().getFullYear(); // anul curent, pentru insigna „La zi” și filtrul de la blind test
const fmtMin = m => m == null ? '' : m >= 60 ? `${Math.floor(m / 60)}\u00a0h${m % 60 ? ' ' + (m % 60) + '\u00a0min' : ''}` : `${m}\u00a0min`; // numărul nu se desparte de unitate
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
function toast(m, ms = 2200) { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), ms); }
function confetti(x, y, c) {
  const cols = [c, '#fff', '#ffd84c', c], z = +getComputedStyle(document.documentElement).zoom || 1; x /= z; y /= z; // pe ecrane mari pagina e mărită
  for (let i = 0; i < 26; i++) {
    const p = document.createElement('i'); p.className = 'confetti'; p.style.background = cols[i % 4];
    p.style.left = x + 'px'; p.style.top = y + 'px'; document.body.appendChild(p);
    const ang = Math.random() * Math.PI * 2, v = 80 + Math.random() * 140;
    p.animate([{ transform: 'translate(0,0) rotate(0)', opacity: 1 }, { transform: `translate(${Math.cos(ang) * v}px,${Math.sin(ang) * v + 120}px) rotate(${Math.random() * 720}deg)`, opacity: 0 }], { duration: 900 + Math.random() * 500, easing: 'cubic-bezier(.2,.7,.3,1)' }).onfinish = () => p.remove();
  }
}
/* insignele sunt ascunse până revin ca discuri. Ce deblochează lumea se salvează mai departe (S.unl), doar că nu se vede nicăieri. */
const INSIGNE = false;
/* blind testul e scos: regulile Spotify și Apple nu lasă preview-urile în jocuri. Rezultatele vechi rămân în conturi (S.blind). */
const BLIND = false;
function badges(it) {
  let b = '';
  if (it.av === 'sc') b += `<span class="badge sc">${_t('Doar SoundCloud')}</span>`;
  else if (it.av === 'st' || (it.nosp && !it.dub)) b += `<span class="badge na">${_t('Nu e pe Spotify RO')}</span>`;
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
  plic: '<svg viewBox="0 0 24 24"><rect x="3" y="5.5" width="18" height="13.5" rx="3"/><path d="m4 7.5 6.7 5.3a2.1 2.1 0 0 0 2.6 0L20 7.5"/></svg>',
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
function nav(cur) {
  const ca = A[cur];
  $('#nav').innerHTML = `<a href="#/" class="${cur === 'home' ? 'on' : ''}">${_t('Acasă')}</a>
    <button class="nl ${ca ? 'on' : ''}" data-act="artists" style="--c:${ca ? ca.color : 'var(--tx)'}">${ca ? `<span class="dot"></span><span class="nn">${esc(ca.name)}</span>` : _t('Artiști')}<svg viewBox="0 0 24 24" class="cv"><path d="m6 9 6 6 6-6"/></svg></button>
    <a href="#/stats" class="${cur === 'stats' ? 'on' : ''}">${_t('Statistici')}</a>
    <a href="#/top" class="${cur === 'top' ? 'on' : ''}">${_t('Clasament')}</a>
    <a href="#/vs" class="${cur === 'vs' ? 'on' : ''}">${_t('Comparații')}</a>
    ${BLIND ? `<a href="#/blind" class="${cur === 'blind' ? 'on' : ''}">${_t('Blind test')}</a>` : ''}
    <a href="#/duel" class="${cur === 'duel' ? 'on' : ''}">${_t('Duel')}</a>
    ${INSIGNE ? `<a href="#/insigne" class="${cur === 'insigne' ? 'on' : ''}">${_t('Insigne')}</a>` : ''}
    <a href="#/prieteni" class="${cur === 'prieteni' ? 'on' : ''}">${_t('Prieteni')}<i class="frn"></i></a>`;
  const more = ['stats', 'vs', 'blind', 'duel', 'insigne', 'prieteni', 'profile'].includes(cur);
  const tb = $('#tabbar');
  if (tb) tb.innerHTML = `<a href="#/" class="${cur === 'home' ? 'on' : ''}"><svg viewBox="0 0 24 24"><path d="M3 11 12 4l9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg><span>${_t('Acasă')}</span></a>
    <button data-act="artists" class="${ca ? 'on' : ''}" style="--c:${ca ? ca.color : 'var(--ac)'}"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/></svg><span>${ca ? esc(ca.name.length > 10 ? ca.name.split(' ')[0] : ca.name) : _t('Artiști')}</span></button>
    <button data-act="pick" class="mid"><i><svg viewBox="0 0 24 24"><path d="M7 4v16l13-8z" fill="currentColor" stroke="none"/></svg></i><span>${_t('Alege-mi')}</span></button>
    <a href="#/top" class="${cur === 'top' ? 'on' : ''}"><svg viewBox="0 0 24 24"><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM7 6H4v1a3 3 0 0 0 3 3M17 6h3v1a3 3 0 0 1-3 3"/></svg><span>${_t('Clasament')}</span></a>
    <button data-act="more" class="${more ? 'on' : ''}"><svg viewBox="0 0 24 24"><circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/></svg><i class="frn"></i><span>${more ? ({ stats: _t('Statistici'), vs: _t('Comparații'), blind: _t('Blind test'), duel: _t('Duel'), insigne: _t('Insigne'), prieteni: _t('Prieteni'), profile: _t('Profil') })[cur] : _t('Mai mult')}</span></button>`;
  setTimeout(frBadge, 0);
  requestAnimationFrame(navFit);
  const m = me();
  $('#bMe').classList.toggle('guest', !m);
  $('#bMe').title = m ? _t('Contul tău') : _t('Intră în cont sau fă-ți unul');
  $('#bMe').innerHTML = m
    ? `${avHtml(m.name, m.avatar, '', `<i class="sy ${syncSt}"></i>`, m.user)}<span class="nm">${esc(m.name)}</span>`
    : `<span class="avh${echCls(ECH_ON ? echMine() : null)}"><span class="av guest">${ic.user}</span><i class="hat" aria-hidden="true"></i></span><span class="nm">${_t('Intră în cont')}</span>`;
}
const sticlaTxt = () => document.documentElement.dataset.fx === 'oprit' ? _t('Transparență normală') : _t('Mai puțină transparență');
function openMore() {
  const cur = document.body.dataset.page;
  const L2 = [['#/prieteni', 'prieteni', _t('Prieteni'), _t('Cereri, prieteni, caută oameni'), '<circle cx="9" cy="8" r="3.5"/><path d="M2 20a7 7 0 0 1 14 0M16 4a3.5 3.5 0 0 1 0 7M18 14a6 6 0 0 1 4 6"/>'],
    ['#/stats', 'stats', _t('Statistici'), _t('Progres, ore, scoruri'), '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'],
    ['#/vs', 'vs', _t('Comparații'), _t('Doi artiști față în față'), '<path d="M7 7h11l-3-3M17 17H6l3 3"/>'],
    ['#/blind', 'blind', _t('Blind test'), _t('Ghicește piesa după 30s'), '<path d="M3 14v-2a9 9 0 0 1 18 0v2"/><rect x="2" y="14" width="5" height="7" rx="2"/><rect x="17" y="14" width="5" height="7" rx="2"/>'],
    ['#/duel', 'duel', _t('Duel de albume'), _t('Tu alegi câștigătorul'), '<path d="m4 4 7 7M4 4h4M4 4v4M20 4l-7 7M20 4h-4M20 4v4M11 13l-7 7M4 16v4h4M13 13l7 7M20 16v4h-4"/>'],
    ['#/insigne', 'insigne', _t('Insigne'), _t('Ce ai deblocat până acum'), '<circle cx="12" cy="9" r="6"/><path d="m8.5 14-1.5 8 5-3 5 3-1.5-8"/>']].filter(x => (INSIGNE || x[1] !== 'insigne') && (BLIND || x[1] !== 'blind'));
  layer.innerHTML = `<div class="ovl sheet"><div class="sht"><i class="grab"></i>
    <div class="shg">${L2.map(x => `<a href="${x[0]}" class="${cur === x[1] ? 'on' : ''}"><svg viewBox="0 0 24 24">${x[4]}</svg>${x[1] === 'prieteni' ? '<i class="frn"></i>' : ''}<b>${x[2]}</b><span>${x[3]}</span></a>`).join('')}${me() && me().user ? `<a href="#/u/${esc(me().user)}" class="${cur === 'profile' ? 'on' : ''}"><svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg><b>${_t('Profilul meu')}</b><span>@${esc(me().user)}</span></a>` : ''}</div>
    <div class="shl"><button data-act="search"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>${_t('Caută')}</button><a href="${LANG === 'en' ? '/discography' : '/discografie'}"><svg viewBox="0 0 24 24"><path d="M4 5h16M4 12h16M4 19h10"/></svg>${_t('Toate discografiile')}</a><button data-act="theme"><svg viewBox="0 0 24 24"><path d="M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10z"/></svg>${_t('Schimbă tema')}</button><button data-act="sticla"><svg viewBox="0 0 24 24"><rect x="3" y="7" width="12" height="12" rx="3"/><path d="M9 7V6a3 3 0 0 1 3-3h6a3 3 0 0 1 3 3v6a3 3 0 0 1-3 3h-3"/></svg>${sticlaTxt()}</button><button data-act="fb"><svg viewBox="0 0 24 24"><path d="M5 21V4h11l-1 4 1 4H5"/></svg>${_t('Feedback')}</button></div></div></div>`;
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
/* unde începe pagina: una nouă începe mereu de sus, iar la „înapoi” te întorci unde erai. Derularea e instantanee: una lină se oprea la jumătate când se schimba conținutul (mai ales pe telefon) */
try { history.scrollRestoration = 'manual'; } catch (e) { }
const POZ = {}, pagNoua = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
let pagId = (history.state && history.state.p) || null;
if (!pagId) { pagId = pagNoua(); history.replaceState({ p: pagId }, ''); }
function pagina() { // ce poziție are pagina care urmează
  const st0 = history.state && history.state.p; if (st0 === pagId) return 0;
  POZ[pagId] = scrollY; if (st0) { pagId = st0; return POZ[st0] || 0; }
  pagId = pagNoua(); history.replaceState({ p: pagId }, ''); return 0;
}
function pozitie(y) { // conținutul poate veni puțin mai târziu, iar pe iPhone pagina mai alunecă după deget: mai încerc de câteva ori, până atingi ecranul
  const eu = pagId; let k = 0, gata = false; const stop = () => { gata = true; };
  addEventListener('touchstart', stop, { once: true, passive: true }); addEventListener('wheel', stop, { once: true, passive: true });
  const f = () => { if (gata || pagId !== eu) return; if (Math.abs(scrollY - y) > 1) window.scrollTo({ top: y, behavior: 'instant' }); if (k++ < (y ? 24 : 4)) setTimeout(f, 40); }; f();
}
function route() {
  const y0 = pagina();
  { const h = location.hash.split('/'), y = +h[2]; // între generații se schimbă doar ce diferă, nu toată pagina
    if (h[1] === 'gen' && document.body.dataset.page === 'gen' && $('.ghead') && !layer.innerHTML && !LIN.matches && GENS.some(x => x[0] === y)) { genGo(y); setTitle(['gen', h[2]]); return; }
    if (h[1] === 'vs' && document.body.dataset.page === 'vs' && $('.vs[data-vs]') && !layer.innerHTML && !LIN.matches && A[h[2]] && A[h[3]] && h[2] !== h[3]) { vsGo(h[2], h[3]); return; } }
  const go = () => {
    if (!BLIND && location.hash.startsWith('#/blind')) { try { history.replaceState(history.state, '', location.pathname + location.search); } catch (e) {} toast(_t('Blind testul nu mai e pe site')); } // linkuri vechi
    const h = location.hash.replace(/^#\/?/, '').split('/');
    if (XI.start) XI.start.stop();
    if (!location.hash.startsWith('#/blind')) { bau.pause(); clearInterval(bTimer); G = null; }
    if (layer.innerHTML && route.gata && !$('[data-keep], .onb.pedit-o', layer)) { layer.innerHTML = ''; document.body.style.overflow = ''; dlgId = null; }
    route.gata = 1; // la prima pagină nu închid nimic: poate e deja deschisă fereastra pentru linkul din email
    if ($('#scp.on')) document.body.style.overflow = '';
    { const b = $('#scp'); if (b) b.remove(); }
    window.scrollTo({ top: 0, behavior: 'instant' });
    app.onclick = null; // profilul și prietenii își pun handler-ul pe #app; altfel rămânea activ pe alte pagini și bloca bifele din „Alege-mi”
    document.body.dataset.page = h[0] || 'home';
    if (h[0] === 'a' && A[h[1]]) { if (view.artist !== h[1]) view = { artist: h[1], tab: h[2] || 'p', filt: 'all', q: '' }; else view.tab = h[2] || 'p'; renderArtist(); }
    else if (h[0] === 'al' && ITEM[decodeURIComponent(h[1] || '')]) { const id = decodeURIComponent(h[1]); nav(ITEM[id].a); accent(A[ITEM[id].a].color); whenReady([ITEM[id].a], () => renderAlbum(id)); }
    else if (h[0] === 'gen') { view = {}; nav('home'); renderGen(+h[1]); }
    else if (h[0] === 'stats') { view = {}; nav('stats'); accent(HOMEC); renderStats(); }
    else if (h[0] === 'top') { view = {}; topN = 60; nav('top'); accent('#ffd84c'); renderTop(h[1] || 'rank'); }
    else if (h[0] === 'vs') { view = {}; nav('vs'); accent('#ff6a9a'); renderVs(h[1], h[2]); S.meta = S.meta || {}; if (!S.meta.vs) { S.meta.vs = 1; save(); } }
    else if (h[0] === 'insigne' && INSIGNE) { view = {}; nav('insigne'); accent('#ffd84c'); renderBadges(); }
    else if (h[0] === 'prieteni') { view = {}; nav('prieteni'); accent(HOMEC); renderFriends(); }
    else if (h[0] === 'u' && h[1]) { view = {}; nav('profile'); accent(HOMEC); renderProfile(decodeURIComponent(h[1]).toLowerCase()); }
    else if (h[0] === 'blind' && BLIND) { view = {}; nav('blind'); accent('#7ee08a'); G ? bRound() : renderBlind(); }
    else if (h[0] === 'duel') { view = {}; nav('duel'); accent('#ff6a9a'); extra('extra', 'duel'); }
    else if (h[0] === 'start') { view = {}; nav('start'); accent(HOMEC); extra('start', 'start'); }
    else { nav('home'); accent(HOMEC); view = {}; renderHome(); }
    guestDecor(h[0]);
    setTitle(h);
    countUp();
    pozitie(y0);
  };
  if (route.gata && document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) { const vt = document.startViewTransition(go); // prima pagină intră direct peste textul din HTML, fără să clipească
    vt.ready.catch(() => {}); vt.finished.catch(() => {}); } else go(); // tranziția sărită la navigare rapidă nu e o eroare
}
window.addEventListener('hashchange', route);
document.addEventListener('visibilitychange', () => { if (!document.hidden && USER && PROF && Date.now() - frT > 60000) loadFriends(); });
function setTitle(h) {
  const T = 'Lada cu discografii', P = { stats: _t('Statistici'), top: 'Top', vs: _t('Comparații'), insigne: _t('Insigne'), blind: _t('Blind test'), duel: _t('Duel de albume'), start: _t('Umple-ți lada'), prieteni: _t('Prieteni') };
  let t = T + _t(': discografii rap complete, bifate album cu album');
  if (h[0] === 'a' && A[h[1]]) t = `${_t('{a}: discografie completă', { a: A[h[1]].name })} | ${T}`;
  else if (h[0] === 'al') { const it = ITEM[decodeURIComponent(h[1] || '')]; if (it) t = `${it.t} – ${A[it.a].name} | ${T}`; }
  else if (h[0] === 'gen') { const g = GENS.find(x => x[0] === +h[1]); if (g) t = `${_t('Artiști rap din {g}', { g: g[1].toLowerCase() })} | ${T}`; }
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
/* inima de la single-uri și featuring-uri: ascultat + mi-a plăcut. Stă în același câmp ca la albume (hearts: [0]), deci nu apare la prieteni și nu intră în statistici */
const liked = id => (st(id).hearts || []).length > 0;
const likeBtn = (it, cls = 'hk') => it.kind === 'p' ? '' : `<button class="${cls} ${liked(it.id) ? 'on' : ''}" data-like="${esc(it.id)}" aria-pressed="${liked(it.id)}" title="${_t('Mi-a plăcut')}">${ic.heart}</button>`;
function row(it) {
  const a = A[it.a], c = st(it.id);
  const sub = it.kind === 'f' ? `${esc(it.lead)} feat. ${esc(a.name)}${it.alb ? ' · ' + esc(it.alb) : ''}` : `${it.w ? _t('cu {w}', { w: esc(it.w) }) : esc(a.name)}${it.alb ? ' · ' + esc(it.alb) : ''}`;
  return `<div class="row ${c.done ? 'done' : ''}" data-open="${esc(it.id)}" style="--c:${a.color}">
    <button class="ck" data-tick="${esc(it.id)}" title="${_t('Bifează')}">${ic.check}</button>
    ${it.art ? `<img src="${esc(size(it.art, 120))}" alt="" loading="lazy" data-fb="${esc(it.id)}">` : `<span class="ph">${gen(it)}</span>`}
    <div class="rt"><b>${esc(it.t)}</b><span>${sub}</span> ${badges(it)}</div>
    <span class="yr">${it.d ? fmtDate(it.d) : it.y}</span>
    <span class="ext"><a href="${esc(spLink(it))}" target="_blank" rel="noopener" title="${_t('Deschide în Spotify')}" class="spl">Spotify</a></span>
    ${likeBtn(it)}
    ${hasPv(it) ? `<button class="pb ${nowId === it.id ? 'on' : ''}" data-play="${esc(it.id)}" title="Preview">${ic.play}</button>` : '<span></span>'}
  </div>`;
}

/* ---------- home ---------- */
function ringSvg(v, c, bg = 'var(--w08)') {
  const r = 54, C = 2 * Math.PI * r;
  return `<svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="${r}" stroke="${bg}"/><circle cx="60" cy="60" r="${r}" stroke="${c}" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - v)}" style="transition:stroke-dashoffset 1.2s cubic-bezier(.2,.8,.2,1)"/></svg>`;
}
/* tema zilei (calendarul e în index.html): bandă pe Acasă, stă acolo cât ține tema */
const TEMA = window.LADA_TEMA || null;
/* butonul de efecte din bandă, pe teme: [când sunt pornite, când sunt oprite] */
const TEMA_FX = { craciun: () => [_t('❄ Oprește zăpada'), _t('❄ Pornește zăpada')], revelion: () => [_t('✨ Oprește artificiile'), _t('✨ Pornește artificiile')],
  spatiu: () => [_t('🛸 Oprește spațiul'), _t('🛸 Pornește spațiul')], copii: () => [_t('🎈 Oprește baloanele'), _t('🎈 Pornește baloanele')], halloween: () => [_t('🦇 Oprește liliecii'), _t('🦇 Pornește liliecii')], romania: () => [_t('✨ Oprește artificiile'), _t('✨ Pornește artificiile')] };
const TEMA_FX0 = () => [_t('✨ Oprește efectele'), _t('✨ Pornește efectele')]; // celelalte teme pixelate
const temaFx = () => TEMA_FX[TEMA.id] || (TEMA.px ? TEMA_FX0 : null);
const temaFxLbl = off => temaFx()()[off ? 1 : 0];
function temaBand() {
  if (!TEMA || !TEMA.msg) return '';
  const [t, sub] = TEMA.msg.split('|'), off = document.documentElement.classList.contains('fx-off');
  const d = new Date(), v = { y: d.getMonth() === 11 ? d.getFullYear() + 1 : d.getFullYear(), n: d.getFullYear() - 1973 };
  return `<div class="tema-b"><div class="tx"><b>${esc(_t(t, v))}</b>${sub ? `<span>${esc(_t(sub, v))}</span>` : ''}</div>${temaFx() && !(window.LADA_SEASON && window.LADA_SEASON.festive === false) ? `<button class="fxb" data-act="fx">${temaFxLbl(off)}</button>` : ''}${ECH_ON ? `<button class="fxb" data-act="echipa">${echMine() ? _t('Schimbă echipa') : _t('Alege-ți echipa')}</button>` : ''}${TEMA.id === 'craciun' && !(window.LADA_SEASON && window.LADA_SEASON.festive === false) ? `<canvas class="tema-sc" role="img" aria-label="${_t('Bradul de Crăciun și Nașterea Domnului')}"></canvas>` : ''}</div>`;
}
/* echipele de pe tema „spatiu” (3–5 mai): alegerea stă în profiles.echipa (sql/supabase-echipe.sql); fără cont, doar în browser */
const ECH_ON = !!TEMA && TEMA.id === 'spatiu' && !(window.LADA_SEASON && window.LADA_SEASON.festive === false);
const ECHN = { cometa: () => _t('Echipa Cometa'), nova: () => _t('Echipa Nova') };
let ECH = {}; // username -> echipă
const echMine = () => { const p = typeof PROF !== 'undefined' && PROF; if (p && ECHN[p.echipa]) return p.echipa; try { const e = localStorage.getItem('lada-echipa'); return ECHN[e] ? e : null; } catch (e) { return null; } };
const echOf = u => !ECH_ON ? null : (typeof PROF !== 'undefined' && PROF && u && u === PROF.username) ? echMine() : ECHN[ECH[u]] ? ECH[u] : null;
const echCls = e => e ? ' eq-' + e : '';
const echPill = u => { const e = echOf(u); return e ? `<span class="eqp eq-${e}"><i></i>${ECHN[e]()}</span>` : ''; };
async function echLoad() {
  if (!ECH_ON || !SB) return;
  try { const { data, error } = await SB.from('profiles').select('username,echipa').not('echipa', 'is', null).limit(1000); if (!error) { ECH = Object.fromEntries((data || []).map(x => [x.username, x.echipa])); } } catch (e) {}
}
async function echSave(e) {
  if (!(SB && USER && PROF)) { try { localStorage.setItem('lada-echipa', e); } catch (x) {} } // fără cont, doar în browser
  else {
    const { error } = await SB.from('profiles').update({ echipa: e }).eq('id', USER.id);
    if (error) { console.warn('echipa', error); return toast(_t('Nu am putut salva echipa. Încearcă din nou.')); }
    PROF.echipa = e; ECH[PROF.username] = e;
  }
  closeLayer(); route();
  toast(_t('Bun venit în {e}!', { e: ECHN[e]() }));
}
function echDlg() {
  const k = echMine(), b = (e, t) => `<button class="eqb eq-${e} ${k === e ? 'on' : ''}" data-ech="${e}"><span class="eqh"></span><b>${ECHN[e]()}</b><small>${t}</small></button>`;
  const o = openLayer(`<div class="dlg eqd" style="width:min(640px,100%)"><button class="ib x" data-close>${ic.x}</button><h2>${_t('Alege-ți echipa')}</h2><p>${_t('Trei zile, două flote. Casca echipei tale apare pe profil și la prieteni.')}</p>
    <div class="eqs">${b('cometa', _t('Rece, rapidă, mereu în față.'))}${b('nova', _t('Caldă, zgomotoasă, imposibil de ignorat.'))}</div>
    ${USER ? '' : `<small class="eqn">${_t('O vezi doar tu până îți faci cont.')}</small>`}<button class="btn sm ghost" data-close>${_t('Mai târziu')}</button></div>`);
  (o || layer).querySelectorAll('[data-ech]').forEach(x => { x.onclick = () => echSave(x.dataset.ech); });
}
// o singură întrebare pe an, doar pe Acasă și doar dacă nu e altă fereastră deschisă
function echAsk() {
  if (!ECH_ON || echMine()) return; const k = 'lada-echipa-x:' + new Date().getFullYear();
  try { if (localStorage.getItem(k)) return; } catch (e) {}
  setTimeout(() => { if (layer.innerHTML || document.body.dataset.page !== 'home' || echMine()) return; try { localStorage.setItem(k, '1'); } catch (e) {} echDlg(); }, 1400);
}
function renderHome() {
  const g = gStats();
  const share = g.p ? g.pd / g.p : 0;
  const dk = p => p.d || (p.y + '-01-01');
  const newest = uq(L.artists.flatMap(a => a.projects)).filter(p => p.y && !p.nosp).sort((x, y) => dk(y).localeCompare(dk(x))).slice(0, 16);
  const recent = Object.entries(S.checks).filter(([id, c]) => c.done && ITEM[id] && ITEM[id].kind === 'p').sort((x, y) => (y[1].ts || 0) - (x[1].ts || 0) || (y[1].date || '').localeCompare(x[1].date || '')).slice(0, 14).map(([id]) => ITEM[id]);
  const nou = !nrDone(S) && (USER ? !!PROF && lastPull > 0 : oaspete()); // n-a bifat încă nimic: îi spun ce e Lada, fără cifre pe zero
  const cap = nou ? `${heroNou(g)}${temaBand()}
  ${pickSection()}` : `${temaBand()}${guestBand()}${startBand()}
  <section class="hero">
    <div><h1>Lada cu<br><em>discografii</em></h1>
      <p>${_t('Tot ce au scos cei {n} artiști din ladă: albume, EP-uri, single-uri și featuring-uri, cu coperți, preview-uri și scorurile tale.', { n: L.artists.length })}</p>
      <div class="cta"><button class="btn pri" data-act="pick">${ic.play} ${_t('Alege-mi un album')}</button><a class="btn" href="#/stats">${_t('Statistici')}</a><a class="btn" href="#/top">${_t('Clasament și tier list')}</a><a class="btn" href="#/duel">${_t('Duel de albume')}</a></div></div>
    <div class="ring">${ringSvg(share, 'var(--ac)')}<div class="rc"><b>${Math.round(share * 100)}%</b><span>${_t('din proiecte ascultate')}<br>${_t('{a} din {b}', { a: g.pd, b: g.p })}</span></div></div>
  </section>
  <div class="kpis">
    <div class="kpi"><b>${g.pd}<small style="font-size:18px;color:var(--mut)">/${g.p}</small></b><span>${_t('albume, EP-uri, mixtape-uri')}</span></div>
    <div class="kpi"><b>${g.tot ? Math.round(g.kept / g.tot * 100) + '%' : '—'}</b><span>${_t('piese păstrate în medie')}</span></div>
    <div class="kpi"><b>${Math.round(g.min / 60)} h</b><span>${_t('de muzică ascultată (proiecte)')}</span></div>
    <div class="kpi"><b>${Math.round(g.leftMin / 60)} h</b><span>${_t('îți mai rămân de ascultat')}</span></div>
  </div>
  ${pickSection()}`;
  app.innerHTML = cap + `
  <div id="homefr"></div>
  <div id="hometop"></div>
  <h2 class="sec">${_t('Cele mai noi lansări')} <small class="sb">${_t('din toți cei {n} artiști', { n: L.artists.length })}</small></h2><div class="strip">${newest.map(it => card(it, { who: 1, meta: it.d ? fmtDate(it.d) : String(it.y) })).join('')}</div>
  ${recent.length ? `<h2 class="sec">${_t('Ultimele ascultate')}</h2><div class="strip">${recent.map(it => card(it, { who: 1 })).join('')}</div>` : ''}
  <h2 class="sec">${_t('Artiștii pe generații')} <small class="sb">${_t('după anul primului album de studio')}</small></h2>
  <div class="gens">${GENS.map(genBox).join('')}</div>
  <div class="gask"><button class="btn sm ghost" data-act="fbartist">${_t('+ Lipsește un artist? Spune-mi pe cine vrei pe Lada')}</button></div>`;
  bindPick(app); homeFriends(); homeTop(); favDecor();
  if (pickPending) { const go = pickPending === 'go'; pickPending = false; setTimeout(() => { const el = $('#alege'); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); if (go) setTimeout(() => { const b = $('#pGo'); if (b) b.click(); }, 900); }, 260); }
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
  const g = GENS.find(x => x[0] === y) || GENS[0], G2 = genDin(g[0]);
  accent(g[3]);
  app.innerHTML = `<section class="ghead" style="--c:${g[3]}">
    ${genCap(g, G2)}
    <div class="seg gseg">${GENS.filter(x => genArts(x[0]).length).map(x => `<a href="#/gen/${x[0]}" class="${x[0] === g[0] ? 'on' : ''}">${x[1]}</a>`).join('')}</div></section>
    <div class="crates">${genLazi(G2)}</div>`;
  favDecor();
}
const genDin = y => genArts(y).slice().sort((x, z) => (x.first || 0) - (z.first || 0) || x.name.localeCompare(z.name));
const genCap = (g, G2) => `<div class="kick">${_t('Generație')} · ${_n(G2.length, '{n} artist', '{n} artiști', '{n} de artiști')}</div><h1>${g[1]}</h1><p>${g[2]}. ${_t('Fiecare artist e pus după anul primului lui album de studio.')}</p>`;
const genLazi = G2 => G2.map(crateH).join('') + `<button class="crate ask" data-act="fbartist"><span>+</span><b>${_t('Lipsește un artist?')}</b><small>${_t('Spune-mi pe cine vrei pe Lada')}</small></button>`;
/* de la o generație la alta: cifrele din titlu se rotesc, lumina din spate își schimbă culoarea, iar lăzile se întorc pe rând, ca discurile răsfoite */
function genGo(y) {
  const g = GENS.find(x => x[0] === y), cap = $('.ghead'), lad = $('.crates');
  if (genGo.gata) genGo.gata();
  const ix = k => GENS.findIndex(x => x[0] === k), v0 = +(($('.gseg .on') || { getAttribute: () => '' }).getAttribute('href') || '').split('/')[2], sens = ix(y) > ix(v0) ? 1 : -1, G2 = genDin(y);
  const bg = $('#bg'), b2 = bg.cloneNode(true); b2.style.setProperty('--ac', getComputedStyle(document.documentElement).getPropertyValue('--ac')); bg.after(b2); const f = b2.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 750, easing: 'ease', fill: 'forwards' }); f.onfinish = () => b2.remove();
  accent(g[3]); cap.style.setProperty('--c', g[3]);
  $$('.gseg a', cap).forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#/gen/' + y));
  const t = document.createElement('div'); t.innerHTML = genCap(g, G2);
  [['.kick', 0], ['p', 60]].forEach(([q, d]) => { const e = $(q, cap); e.innerHTML = $(q, t).innerHTML; e.animate([{ opacity: 0, transform: `translateX(${sens * 18}px)` }, { opacity: 1, transform: 'none' }], { duration: 420, delay: d, easing: ARCJ, fill: 'backwards' }); });
  cifre($('h1', cap), g[1], sens);
  t.innerHTML = genLazi(G2);
  const noi = [...t.children], loc = [...lad.children], r0 = loc[0].getBoundingClientRect(), cs = getComputedStyle(lad), col = cs.gridTemplateColumns.split(' ').length, pasR = r0.height + (parseFloat(cs.rowGap) || 0), T0 = lad.getBoundingClientRect().top;
  const vizibil = i => { const y0 = T0 + Math.floor(i / col) * pasR; return y0 < innerHeight && y0 + pasR > 0; }, ceas = []; let capat = 0;
  for (let i = 0; i < Math.max(noi.length, loc.length); i++) {
    const n = noi[i], v = loc[i];
    if (!vizibil(i)) { if (n) v ? v.replaceWith(n) : lad.append(n); continue; }
    const d = Math.floor(i / col) * 60 + (sens > 0 ? i % col : col - 1 - i % col) * 48, D = v ? 210 : 60; capat = Math.max(capat, d + D + 520);
    if (v) v.animate([{ transform: 'perspective(1100px)' }, { transform: `perspective(1100px) rotateY(${-sens * 90}deg) scale(.94)` }], { duration: 210, delay: d, easing: 'cubic-bezier(.5,0,.9,.5)', fill: 'forwards' });
    if (n) {
      $$('img', n).forEach(m => { m.loading = 'eager'; if (!m.complete) { m.style.opacity = 0; m.addEventListener('load', () => { m.style.opacity = ''; m.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 320 }); }, { once: true }); m.addEventListener('error', () => { m.style.opacity = ''; }, { once: true }); } }); if (!v) { n.style.opacity = 0; lad.append(n); }
      ceas.push(setTimeout(() => { n.style.opacity = ''; if (v) v.replaceWith(n); n.animate([{ transform: `perspective(1100px) rotateY(${sens * 90}deg) scale(.94)` }, { transform: `perspective(1100px) rotateY(${-sens * 7}deg)`, offset: .62 }, { transform: 'perspective(1100px)' }], { duration: 520, easing: 'cubic-bezier(.2,.7,.3,1)' }); }, d + D));
    }
  }
  const fin = genGo.gata = () => { genGo.gata = null; ceas.forEach(clearTimeout); if (!lad.isConnected) return; noi.forEach(n => { n.style.opacity = ''; }); if (noi.length !== lad.children.length || noi.some((n, i) => lad.children[i] !== n)) lad.replaceChildren(...noi); favDecor(); };
  ceas.push(setTimeout(fin, capat + 40));
}
// coperțile primelor lăzi se iau din timp, când ajungi cu mouse-ul (sau cu degetul) pe un an
const genAdus = new Set();
document.addEventListener('pointerover', e => {
  const a = e.target.closest && e.target.closest('.gseg a:not(.on)'); if (!a) return; const y = +a.getAttribute('href').split('/')[2]; if (genAdus.has(y)) return; genAdus.add(y);
  genDin(y).slice(0, innerWidth > 760 ? 12 : 6).forEach(x => x.projects.filter(p => p.art).slice(0, innerWidth > 760 ? 6 : 4).forEach(p => { new Image().src = size(p.art, 300); }));
}, { passive: true });
// schimbă un titlu semn cu semn: se mișcă doar literele și cifrele care diferă
function cifre(h, nou, sens) {
  const v = [...(h.dataset.t || h.textContent)], n = [...nou]; h.dataset.t = nou; let k = 0; h.setAttribute('aria-label', nou);
  h.innerHTML = Array.from({ length: Math.max(v.length, n.length) }, (_, i) => n[i] === v[i] ? `<span class="cf">${n[i]}</span>` : `<span class="cf sch" style="--i:${k++};--s:${sens}"><i>${n[i] || ''}</i><em>${v[i] || ''}</em></span>`).join('');
  setTimeout(() => { if (h.dataset.t === nou) { h.textContent = nou; h.removeAttribute('aria-label'); } }, 700 + k * 70);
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
const favAvs = L2 => `<span class="favs">${L2.slice(0, 3).map(f => avHtml(f.name || f.username, f.avatar, 'xs', '', f.username)).join('')}</span>`;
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
    <div class="tabr">${tabs.map(t => `<button class="tab ${view.tab === t[0] ? 'on' : ''}" data-tab="${t[0]}">${t[1]}${t[2] != null ? `<i>${t[2]}</i>` : ''}</button>`).join('')}</div>
    <span class="sp"></span>
    <div class="tabf"><label class="fbox"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg><input id="fq" placeholder="${_t('Filtrează…')}" value="${esc(view.q)}"></label>
    <div class="seg">${[['all', _t('Toate')], ['todo', _t('De ascultat')], ['done', _t('Ascultate')]].map(f => `<button data-filt="${f[0]}" class="${view.filt === f[0] ? 'on' : ''}">${f[1]}</button>`).join('')}</div></div>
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
    if (P.length) h = `<div class="lact"><button class="btn sm" data-act="playall">${ic.play} <span class="lat">${_t('Ascultă preview-urile la rând')}</span><span class="ing">${_t('Ascultă pe rând')}</span></button><button class="btn sm" data-act="tickvis"><span class="lat">${_t('Bifează tot ce vezi')}</span><span class="ing">${_t('Bifează tot')}</span></button></div>` + h;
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
  else if (h.startsWith('#/al/')) { const y = scrollY; renderAlbum(decodeURIComponent(h.slice(5)), true); window.scrollTo({ top: y, behavior: 'instant' }); }
  else if (h.startsWith('#/top')) renderTop(topMode);
  else if (h.startsWith('#/stats')) renderStats();
  else if (h.startsWith('#/vs')) { const p = h.split('/'); renderVs(p[2], p[3], true); }
  else if (h.startsWith('#/insigne') && INSIGNE) renderBadges();
  else if (h.startsWith('#/blind') && BLIND) { if (!G) renderBlind(); }
  else if ($('.hero')) { const y = scrollY; renderHome(); window.scrollTo({ top: y, behavior: 'instant' }); }
  guestDecor(h.split('/')[1]);
}
function openItem(id) {
  const it = ITEM[id]; if (!it) return;
  if (it.kind === 'p') { const h = '#/al/' + encodeURIComponent(id); if (location.hash === h) route(); else location.hash = h; return; }
  dlgId = id; openSmall(it);
}
function openSmall(it) {
  const a = A[it.a], c = st(it.id);
  if (!trkReady(it.a)) loadA(it.a).then(() => { const l = $('.dlg .spb', layer); if (l) l.href = spLink(it); }).catch(() => {});
  const o = openLayer(`<div class="dlg" style="width:min(640px,100%)"><button class="ib x" data-close>${ic.x}</button><a class="ib rap" href="#" data-act="fb" data-id="${esc(it.id)}" title="${_t('Raportează o problemă la piesa asta')}" aria-label="${_t('Raportează o problemă la piesa asta')}"><svg viewBox="0 0 24 24"><path d="M5 21V4h13l-3 4.5 3 4.5H5"/></svg></a>
    <div class="alb smd">
      <div class="bigc">${cover(it, 600)}</div>
      <div><div class="kick">${it.kind === 's' ? _t('Single') : _t('Featuring')} · ${esc(a.name)}</div>
        <h2>${esc(it.t)}</h2>
        <div class="meta"><span>${it.d ? fmtDate(it.d) : it.y}</span>${it.kind === 'f' ? `<span>${_t('al lui {a}', { a: esc(it.lead) })}</span>` : it.w ? `<span>${_t('cu {w}', { w: esc(it.w) })}</span>` : ''}${it.alb ? `<span>${_t('de pe {a}', { a: esc(it.alb) })}</span>` : ''}${it.sec ? `<span>${fmtSec(it.sec)}</span>` : ''} ${badges(it)}</div>
        <div class="links">${hasPv(it) ? `<button class="btn sm pri" data-play="${esc(it.id)}">${ic.play} ${_t('Preview 30s')}</button>` : ''}<a class="btn sm spb" href="${esc(spLink(it))}" target="_blank" rel="noopener">${ic.sp} ${_t('Deschide în Spotify')}</a></div>
        <div class="panel sasc">${ascH(c.done, 'sDone')}${likeBtn(it, 'hk mare')}</div>
      </div></div></div>`, a.color);
  $('#sDone', o).onclick = e => { const v = !done(it.id); setCheck(it.id, { done: v, ...(v ? {} : { hearts: undefined }) }); ascPune(e.currentTarget, v, e); if (!v) $$('[data-like]').forEach(b => { if (b.dataset.like === it.id) { b.classList.remove('on'); b.setAttribute('aria-pressed', 'false'); } }); if (v) { const r = e.currentTarget.getBoundingClientRect(); confetti(r.left + 20, r.top, a.color); } };
}

/* ---------- bifare rapidă ---------- */
function quickTick(id, el) {
  const it = ITEM[id];
  if (it.kind === 'p' && !done(id)) return openItem(id);  // proiectele cer scor
  const v = !done(id);
  setCheck(id, v ? { done: true, date: st(id).date || today() } : { done: false, date: null, ...(it.kind === 'p' ? {} : { hearts: undefined }) }); // debifat = dispare și inima
  if (v && el) { const r = el.getBoundingClientRect(); confetti(r.left + r.width / 2, r.top + r.height / 2, A[it.a].color); }
  const host = el && el.closest('.card,.row');
  if (!v) $$('[data-like]').forEach(b => { if (b.dataset.like === id) { b.classList.remove('on'); b.setAttribute('aria-pressed', 'false'); } });
  if (host) { host.classList.toggle('done', v); host.classList.add('pop'); setTimeout(() => host.classList.remove('pop'), 600); }
  if (it.kind === 'p' && !v) { delete S.tiers[CK(id)]; save(); toast(_t('Debifat')); refresh(); }
}

function quickLike(id, el) {
  const v = !liked(id), was = done(id);
  setCheck(id, { hearts: v ? [0] : undefined, ...(v && !was ? { done: true, date: today() } : {}) }); // dacă ți-a plăcut, ai și ascultat-o
  $$('[data-like]').forEach(b => { if (b.dataset.like === id) { b.classList.toggle('on', v); b.setAttribute('aria-pressed', v); } });
  if (v && !was) { $$('.row').forEach(r => { if (r.dataset.open === id) r.classList.add('done'); }); const d = $('#sDone'); if (d && dlgId === id) ascPune(d, true); }
  if (el && el.animate) el.animate([{ transform: 'scale(1.5)' }, { transform: 'scale(1)' }], { duration: 300 });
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
      ${glisH('pSl', 10, 150, pickSet.mins, _t('minute'), [20, 40, 60, 90, 120])}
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
  const openPop = v => { ab.setAttribute('aria-expanded', v); if (v) { const q = $('#pAQ', sec); q.value = ''; $$('.pk-it', sec).forEach(x => x.hidden = false); } pliere(pop, v); if (v && matchMedia('(pointer:fine)').matches) $('#pAQ', sec).focus({ preventScroll: true }); };
  ab.onclick = () => openPop(pop.hidden || !!pop._inchide);
  $('#pDone', sec).onclick = () => openPop(false);
  $('#pAQ', sec).oninput = e => { const v = e.target.value.trim().toLowerCase(); mareste(pop, () => $$('.pk-it', sec).forEach(x => x.hidden = !!v && !x.dataset.n.includes(v))); };
  $('#pAQ', sec).onkeydown = e => { if (e.key === 'Escape') { e.stopPropagation(); openPop(false); } if (e.key === 'Enter') { const f = $$('.pk-it', sec).find(x => !x.hidden); if (f) { const k = $('input', f).dataset.pk; pickSet.arts.has(k) ? pickSet.arts.delete(k) : pickSet.arts.add(k); upd(); } } };
  if (!bindPick.doc) { bindPick.doc = 1; document.addEventListener('click', e => { const p = $('#pPop'); if (p && !p.hidden && !e.target.closest('.pk-asel')) { pliere(p, false); $('#pAB') && $('#pAB').setAttribute('aria-expanded', false); } }); }
  const R = $('#pR', sec), pM = $('#pM', sec);
  const spune = m => { R.setAttribute('aria-valuetext', m + ' ' + _t('minute')); $$('[data-pm]', sec).forEach(b => b.classList.toggle('on', +b.dataset.pm === m)); };
  const G = glisor($('#pSl', sec), { min: 10, max: 150, pas: 5, sar: 20, v: pickSet.mins, nr: n => { pM.textContent = n; }, da: m => { pickSet.mins = m; spune(m); } });
  R.setAttribute('aria-valuetext', pickSet.mins + ' ' + _t('minute'));
  $$('[data-pm]', sec).forEach(b => b.onclick = () => G.pune(+b.dataset.pm, true));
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
  const d = $('#pD', o), out = $('#pOut', o); o.classList.add('playing'); out.classList.add('pleaca'); // ce era propus înainte se stinge, dar își păstrează locul
  d.className = 'disc spin'; $('#pGo', o).disabled = true;
  const res = choose(), cul = {};
  // coperțile și culorile lor se pregătesc cât se învârte discul
  res.forEach(p => { if (p.art) new Image().src = size(p.art, 400); paleta(p, c => { cul[p.id] = c; const e = $$('.res', out).find(x => x.dataset.r === p.id); if (e) c.forEach((v, i) => e.style.setProperty('--k' + (i + 1), v)); }); });
  setTimeout(() => {
    if (!out.isConnected) return;
    d.className = 'disc slow'; $('#pGo', o).disabled = false; $('#pGo', o).innerHTML = `${ic.play} ${_t('Altceva')}`;
    const lb = $('.lbl', d); if (lb) lb.style.backgroundImage = res[0] && res[0].art ? `url("${size(res[0].art, 300)}")` : '';
    let h;
    if (!res.length) { const sh = choose.shortest; h = `<p class="sum" style="--i:0">${sh ? _t('Nimic nebifat nu încape în {m} min. Cel mai scurt e <b>{t}</b> ({d}), deci mărește timpul sau alege alți artiști.', { m: pickSet.mins, t: esc(sh.t), d: fmtMin(sh.min) }) : _t('N-am găsit nimic nebifat pentru timpul ăsta. Încearcă alt interval sau alți artiști.')}</p>`; }
    else {
      res.forEach(p => pickSet.seen.add(p.id));
      const tot = res.reduce((s, p) => s + p.min, 0);
      h = `<div class="results">${res.map((p, i) => `<div class="res" data-r="${esc(p.id)}" style="--c:${A[p.a].color};--i:${i}${(cul[p.id] || []).map((v, j) => `;--k${j + 1}:${v}`).join('')}"><span class="inel" aria-hidden="true"><i></i></span><div class="rc" data-open="${esc(p.id)}">${cover(p, 400)}</div><b>${esc(p.t)}</b><span class="rm"><span class="ra">${esc(A[p.a].name)}</span> · ${TYPE1[p.ty] || ''} · ${p.n ? _n(p.n, '{n} piesă', '{n} piese', '{n} de piese') + ' · ' : ''}${fmtMin(p.min)}</span>
      <div class="rb"><a class="btn sm spb" href="${esc(spLink(p))}" target="_blank" rel="noopener">${ic.sp} Spotify</a>${hasPv(p) ? `<button class="btn sm" data-play="${esc(p.id)}" title="Preview">${ic.play}</button>` : ''}</div></div>`).join('')}</div>
      <p class="sum" style="--i:${res.length}">${res.length > 1 ? _t('{n} proiecte, ', { n: res.length }) : ''}${_t('în total <b>{t}</b> din cele {m} pe care le ai.', { t: fmtMin(tot), m: pickSet.mins })}</p>`;
    }
    const h0 = out.offsetHeight; opresteA(out); out.classList.remove('pleaca'); out.innerHTML = `<div class="pk-oi">${h}</div>`;
    // pagina coboară odată cu chenarul, cât să se vadă tot rezultatul
    const q = out.getBoundingClientRect(), jos = innerHeight - ($('#tabbar') && $('#tabbar').offsetHeight ? 110 : 28), dy = Math.min(q.bottom - jos, q.top - 130);
    if (dy > 4) window.scrollBy({ top: dy, behavior: LIN.matches ? 'auto' : 'smooth' });
    if (!LIN.matches) { const gap = h0 ? '0px' : '-' + (parseFloat(getComputedStyle(o).rowGap) || 0) + 'px'; inaltime(out, { height: h0 + 'px', marginTop: gap }, { height: out.offsetHeight + 'px', marginTop: '0px' }, 620); }
  }, 1300);
}

/* ---------- căutare ---------- */
const TEL = matchMedia('(pointer:coarse)').matches; // ecran atins cu degetul: fără Esc, săgeți sau mouse în texte
function openSearch() {
  const o = openLayer(`<div class="dlg sdlg"><div class="sin"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg><input id="sQ" placeholder="${TEL ? _t('Album, piesă, artist…') : _t('Caută un album, o piesă, un artist…')}" autocomplete="off" enterkeyhint="search"><kbd>Esc</kbd><button class="ib sinx" data-close aria-label="${_t('Închide')}"><svg viewBox="0 0 24 24"><path d="m6 6 12 12M18 6 6 18"/></svg></button></div><div class="sres" id="sR"></div></div>`, HOMEC);
  const q = $('#sQ', o), R = $('#sR', o); let sel = 0, res = [];
  const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const draw = () => {
    const v = norm(q.value.trim());
    if (!v) { R.innerHTML = `<p style="color:var(--mut);padding:10px 12px;margin:0">${TEL ? _t('Scrie ceva: <i>„iceman”</i>, <i>„magic johnson”</i>, <i>„metro”</i>…') : _t('Scrie ceva: <i>„iceman”</i>, <i>„magic johnson”</i>, <i>„metro”</i>… Săgeți + Enter ca să deschizi.')}</p>`; res = []; return; }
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
  if (location.hash !== `#/a/${it.a}`) { history.replaceState(history.state, '', `#/a/${it.a}`); }
  renderArtist(); setTimeout(() => openItem(id), 60);
}

/* ---------- statistici ---------- */
// lista întreagă de artiști: partea care se vede pe ecran crește lin, cu rândurile și barele lor intrând pe rând, iar restul (de sub ecran) apare direct. La strâns, lista se adună spre buton și rămâne sub ochi
function listaToata(b, o) {
  const R = $('.hbr', b), btn = $('.hbm', b), h = R.offsetHeight, y = btn.getBoundingClientRect().top; opresteA(R);
  if (o) {
    const noi = $$('.hb', b).filter(e => !e.offsetHeight); b.classList.add('open'); if (LIN.matches) return;
    const H = R.offsetHeight, v = Math.min(H - h, Math.max(160, innerHeight - y + 40));
    inaltime(R, { height: h + 'px' }, { height: h + v + 'px' }, Math.min(900, 380 + v * .8));
    noi.forEach((e, i) => { if (i > 22) return; const d = 40 + i * 42; e.animate([{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: 460, delay: d, easing: ARCJ, fill: 'backwards' }); $('i', e).animate([{ transform: 'scaleX(0)' }, { transform: 'none' }], { duration: 760, delay: d + 60, easing: ARCJ, fill: 'backwards' }); });
    return;
  }
  b.classList.remove('open'); const H = R.offsetHeight, v = Math.min(h - H, Math.max(90, y - H - 230)), sar = () => { const d = btn.getBoundingClientRect().top - y; if (Math.abs(d) > 1) window.scrollBy({ top: d, behavior: 'instant' }); };
  if (LIN.matches || !v) { sar(); return; }
  b.classList.add('open'); R.style.height = H + v + 'px'; R.style.overflow = 'hidden'; sar(); R.style.height = R.style.overflow = '';
  $$('.hb', b).forEach(e => { if (e.matches('.hx') || (e.matches('.hxm') && innerWidth <= 760)) e.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 380, fill: 'none' }); });
  inaltime(R, { height: H + v + 'px' }, { height: H + 'px' }, 460, () => b.classList.remove('open'));
  const sus = b.getBoundingClientRect().top; if (sus < 70) window.scrollBy({ top: sus - 90, behavior: 'smooth' }); // titlul listei rămâne pe ecran
}
function bars(rows, c) {
  return rows.map(r => `<div class="hb${r.x ? ' ' + r.x : ''}"><span style="color:${r.c || c}">${esc(r.l)}</span><div class="bar" style="--c:${r.c || c}"><i style="width:${Math.max(0, Math.min(100, r.v * 100))}%"></i></div><span>${esc(r.t)}</span></div>`).join('');
}
// listă de artiști scurtă: primii 8 (5 pe telefon), restul sub „Arată toți”
function barsMore(rows) {
  const out = rows.map((r, i) => Object.assign({}, r, { x: i >= 8 ? 'hx' : i >= 5 ? 'hxm' : '' }));
  return `<div class="hbr">${bars(out)}</div>` + (rows.length > 5 ? `<div class="hbm${rows.length > 8 ? '' : ' mob'}"><button class="btn" data-act="hbmore" aria-expanded="false">${_t('Arată toți ({n})', { n: rows.length })}</button></div>` : '');
}
function renderStats() {
  const g = gStats();
  const projDone = uq(L.artists.flatMap(a => a.projects.filter(p => done(p.id))));
  // lună de lună (ultimele 12 luni)
  const now = new Date(); const months = [];
  for (let i = 11; i >= 0; i--) { const d = new Date(now.getFullYear(), now.getMonth() - i, 1); months.push({ k: ymd(d).slice(0, 7), l: MONTHS[d.getMonth()], y: d.getFullYear() }); }
  const byM = {}; projDone.forEach(p => { const d = st(p.id).date; if (d) { const k = d.slice(0, 7); (byM[k] = byM[k] || []).push(p); } });
  const maxM = Math.max(1, ...months.map(m => (byM[m.k] || []).reduce((s, p) => s + (p.min || 0), 0)));
  const mic = innerWidth <= 760, W = mic ? 372 : 720, H = 210, bw = W / 12, pad = mic ? 4 : 10; // pe telefon desenul e mai îngust, ca textul să rămână citibil
  const monthSvg = `<svg viewBox="0 0 ${W} ${H + 30}">${months.map((m, i) => {
    const ps = byM[m.k] || []; let y = H; const parts = [];
    ps.forEach(p => { const h = (p.min || 0) / maxM * (H - 20); y -= h; parts.push(`<rect x="${i * bw + pad}" y="${y}" width="${bw - pad * 2}" height="${Math.max(0, h - 1.5)}" rx="4" fill="${A[p.a].color}"><title>${esc(p.t)} · ${fmtMin(p.min)}</title></rect>`); });
    const tot = ps.reduce((s, p) => s + (p.min || 0), 0);
    return parts.join('') + (tot ? `<text x="${i * bw + bw / 2}" y="${y - 6}" text-anchor="middle">${mic ? Math.round(tot / 60) || '&lt;1' : Math.round(tot / 60 * 10) / 10}h</text>` : '') + `<text x="${i * bw + bw / 2}" y="${H + 18}" text-anchor="middle">${m.l}</text>`;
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
  app.innerHTML = `<section style="padding:40px 0 10px"><h1 style="font:clamp(52px,8vw,96px)/.9 var(--disp);text-transform:uppercase;margin:0">${_t('Statistici')}</h1><p style="color:var(--mut);margin:10px 0 24px">${_t('Calculate din bifele și scorurile tale. Minutele vin din duratele oficiale ale pieselor.')}</p></section>${projDone.length ? '' : startBand(true)}
  <div class="kpis">
    <div class="kpi"><b>${g.pd}/${g.p}</b><span>${_t('proiecte ascultate ({p}%)', { p: Math.round(g.pd / g.p * 100) })}</span></div>
    <div class="kpi"><b>${g.tot ? Math.round(g.kept / g.tot * 100) + '%' : '—'}</b><span>${_t('piese păstrate: {a} din {b}', { a: g.kept, b: g.tot })}</span></div>
    <div class="kpi"><b>${(g.min / 60).toFixed(1)} h</b><span>${_t('{n} minute din proiecte', { n: fmtN(g.min) })}</span></div>
    <div class="kpi"><b>${g.sd + g.fd}</b><span>${_t('single-uri și featuring-uri bifate')}</span></div>
  </div>
  <div class="sgrid">
    <div class="box hbl"><h3>${_t('Progres pe artist')}</h3><p class="d">${_t('Proiecte ascultate din discografie. Sus sunt artiștii la care ai ajuns cel mai departe.')}</p>${barsMore(byProg)}</div>
    <div class="box hbl"><h3>${_t('Scor mediu pe artist')}</h3><p class="d">${_t('Media „păstrate/total” la proiectele cu scor. Sus sunt cei cu cel mai mare scor.')}</p>${barsMore(byAvg)}</div>
    <div class="box e"><h3>${_t('Lună de lună')}</h3><p class="d">${(TEL ? _t('Ore ascultate pe lună, pe ultimele 12 luni (doar proiectele cu dată). Fiecare bucată e un album; atinge-o.') : _t('Ore ascultate pe lună, pe ultimele 12 luni (doar proiectele cu dată). Fiecare bucată e un album; ține mouse-ul pe ea.'))}</p><div class="chart">${monthSvg}</div><p class="d cht" aria-live="polite"></p></div>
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
function rankH(projDone) {
    const sorters = { pct: (x, y) => (pct(y) ?? -1) - (pct(x) ?? -1) || (st(y.id).total || y.n || 0) - (st(x.id).total || x.n || 0), kept: (x, y) => (st(y.id).kept || 0) - (st(x.id).kept || 0), date: (x, y) => (st(y.id).date || '').localeCompare(st(x.id).date || '') };
    const L2 = projDone.slice().sort(sorters[rankSort]), more = L2.length - topN;
    return `<div class="rows toplist rankl">${L2.slice(0, topN).map((p, i) => { const c = st(p.id), v = pct(p); return `<div class="row" data-open="${esc(p.id)}" style="--c:${A[p.a].color};grid-template-columns:40px 56px 1fr auto auto"><span class="rk" style="font-size:${i < 3 ? 34 : 24}px;color:${i < 3 ? A[p.a].color : 'var(--dim)'}">${i + 1}</span>${p.art ? `<img src="${esc(size(p.art, 160))}" style="width:56px;height:56px" alt="" data-fb="${esc(p.id)}">` : `<span class="ph" style="width:56px;height:56px">${gen(p)}</span>`}<div class="rt"><b>${esc(p.t)}</b><span><span style="color:${A[p.a].color}">${esc(A[p.a].name)}</span> · ${p.y}${c.date ? `<span class="lat"> · ${_t('ascultat {d}', { d: fmtDate(c.date) })}</span>` : ''}</span></div><span class="yr">${S.tiers[CK(p.id)] ? `<span class="badge" style="background:${TIERS.find(t => t[0] === S.tiers[CK(p.id)])[1]};color:#000">${S.tiers[CK(p.id)]}</span>` : ''}</span><span class="yr" style="min-width:90px;text-align:right">${c.kept != null ? `${c.kept}/${c.total || p.n} · <b style="color:var(--tx)">${v != null ? Math.round(v * 100) + '%' : ''}</b>` : _t('fără scor')}</span><span class="rsc"><b>${v != null ? Math.round(v * 100) + '%' : '–'}</b>${c.date ? `<small>${fmtDate(c.date)}</small>` : ''}</span></div>`; }).join('')}</div>${more > 0 ? `<div class="tmore"><button class="btn" data-act="topmore">${_t('Arată încă {n}', { n: Math.min(60, more) })} <small>${_t('(mai sunt {n})', { n: more })}</small></button></div>` : ''}`;
}
// altă ordine: rândurile alunecă la locul lor nou
function rankGo(v) {
  const B = $('#rkB'); if (v === rankSort && B) return; rankSort = v; topN = 60; if (!B) return renderTop('rank');
  $$('[data-rs]').forEach(b => b.classList.toggle('on', b.dataset.rs === v));
  const H = innerHeight, vechi = {}; $$('.row', B).forEach(e => { vechi[e.dataset.open] = [e.getBoundingClientRect().top, $('img', e)]; });
  B.innerHTML = rankH(uq(L.artists.flatMap(a => a.projects.filter(p => done(p.id))))); if (LIN.matches) return;
  const R = $$('.row', B).map(e => [e, e.getBoundingClientRect().top]); let k = 0;
  R.forEach(([e, y]) => {
    const o = vechi[e.dataset.open], im = $('img', e); if (o && o[1] && im) im.replaceWith(o[1]); // aceeași poză, ca să nu clipească
    if (y > H || y < -80) return; const dy = o ? Math.max(-H * .8, Math.min(H * .8, o[0] - y)) : 60, afara = !o || o[0] > H || o[0] < -80;
    e.animate([{ transform: `translateY(${dy}px)`, opacity: afara ? 0 : 1 }, { transform: 'none', opacity: 1 }], { duration: 620, delay: Math.min(k++, 12) * 16, easing: ARCJ, fill: 'backwards' });
  });
}
function renderTop(mode) {
  topMode = mode;
  const projDone = uq(L.artists.flatMap(a => a.projects.filter(p => done(p.id))));
  const head = `<section style="padding:40px 0 10px"><h1 style="font:clamp(52px,8vw,96px)/.9 var(--disp);text-transform:uppercase;margin:0">${mode === 'tier' ? 'Tier list' : _t('Clasament')}</h1>
    <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin:16px 0 22px"><div class="seg"><button class="${mode === 'rank' ? 'on' : ''}" data-go="#/top/rank">${_t('Clasament')}</button><button class="${mode === 'tier' ? 'on' : ''}" data-go="#/top/tier">Tier list</button></div>
    ${mode === 'rank' ? `<div class="seg">${[['pct', _t('După scor')], ['kept', _t('După piese păstrate')], ['date', _t('După dată')]].map(s => `<button data-rs="${s[0]}" class="${rankSort === s[0] ? 'on' : ''}">${s[1]}</button>`).join('')}</div>` : `<span style="color:var(--mut);font-size:13.5px">${_t('Trage albumele în rânduri. Pe telefon: apasă pe album, apoi pe rând.')}</span><a class="btn sm" href="#/duel">${_t('Fă-l prin dueluri')}</a>`}</div></section>`;
  if (mode === 'rank') {
    app.innerHTML = head + (projDone.length ? `<div id="rkB">${rankH(projDone)}</div>` : startBand(true) || `<div id="rkB">${rankH(projDone)}</div>`);
    return;
  }
  const tok = p => `<div class="tk ${selTok === p.id ? 'sel' : ''}" draggable="true" data-tk="${esc(p.id)}" title="${esc(p.t)} · ${esc(A[p.a].name)}">${p.art ? `<img src="${esc(size(p.art, 160))}" alt="" draggable="false" data-fb="${esc(p.id)}">` : gen(p)}<span class="k">${esc(p.t)}</span></div>`;
  app.innerHTML = head + (projDone.length ? '' : startBand(true)) + `<div class="tiers">${TIERS.map(([t, c]) => `<div class="tier" style="--tc:${c}"><div class="lb">${t}</div><div class="dz" data-dz="${t}">${projDone.filter(p => S.tiers[CK(p.id)] === t).map(tok).join('')}</div></div>`).join('')}</div>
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
function setTier(id, t) { if (!ITEM[id]) return; if (t) S.tiers[CK(id)] = t; else delete S.tiers[CK(id)]; save(); renderTop('tier'); guestDecor('top'); }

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
    ${[[_t('/ sau Ctrl+K'), 'Caută orice'], ['R', 'Alege-mi un album'], ['H', 'Acasă'], ['1 – 9', 'Sari la un artist'], ['S', 'Statistici'], ['T', 'Clasament / tier list'], ['C', 'Comparații'], ['B', 'Blind test'], ['D', 'Duel de albume'], ['I', 'Insigne'], ['1 – 4', 'Răspuns în blind test'], ['A', 'Lista de artiști'], ['L', 'Temă luminoasă / întunecată'], ['← →', 'Album mai nou / mai vechi (pe pagina de album)'], ['Space', 'Play / pauză la preview'], ['N / P', 'Piesa următoare / anterioară'], ['Esc', 'Închide fereastra'], ['?', 'Fereastra asta']].filter(r => (INSIGNE || r[0] !== 'I') && (BLIND || !/blind/i.test(r[1]))).map(r => `<tr><td><kbd>${r[0]}</kbd></td><td>${_t(r[1])}</td></tr>`).join('')}
  </table></div></div>`, HOMEC);
}

/* ---------- pagina de album ---------- */
let saveT = null;
function renderAlbum(id, keep) {
  const it = ITEM[id], a = A[it.a]; dlgId = id; view = {};
  nav(a.key); accent(a.color);
  const c = st(id), tr = it.tr || [], hearts = new Set(c.hearts || []);
  const playing = nowId === id && !au.paused;
  app.innerHTML = `
  <section class="alp ${keep ? 'keep' : ''}" id="alp" style="--c:${a.color}">
    <div class="alp-bg">${it.art ? `<img src="${esc(size(it.art, 300))}" alt="">` : ''}</div>
    <div class="alp-nav"><a class="btn sm" href="#/a/${a.key}${it.ty === 'ep' ? '/ep' : ''}">← ${esc(a.name)}</a><span class="sp"></span><a class="ib rap" href="#" data-act="fb" data-id="${esc(it.id)}" title="${_t('Raportează o problemă la albumul ăsta')}" aria-label="${_t('Raportează o problemă la albumul ăsta')}">${ic.flag || '<svg viewBox="0 0 24 24"><path d="M6 21V4h11l-2 4 2 4H6"/></svg>'}</a></div>
    <div class="alp-top">
      <div class="alp-art"><div class="vinyl ${playing ? 'spin' : ''}" id="vin"><div class="vd"><span class="lbl">${cover(it, 200)}</span></div></div><div class="cov" id="acov">${cover(it, 600)}<span class="glint"></span></div></div>
      <div class="alp-info">
        <div class="kick">${esc(a.name)} · ${TYPE1[it.ty] || ''}</div>
        <h1>${esc(it.t)}</h1>
        <div class="meta"><span>${it.d ? fmtDate(it.d) : it.y}</span>${it.n ? `<span>${_n(it.n, '{n} piesă', '{n} piese', '{n} de piese')}</span>` : ''}${it.min ? `<span>${fmtMin(it.min)}</span>` : ''}${it.w ? `<span>${_t('cu {w}', { w: esc(it.w) })}</span>` : ''} ${badges(it)}</div>
        ${tx(it, 'note') ? `<div class="note">${esc(tx(it, 'note'))}</div>` : ''}
        <div class="links">${tr.some(t => t[2]) ? `<button class="btn pri" data-act="playalb">${ic.play} <span class="lat">${_t('Ascultă preview-urile')}</span><span class="ing">${_t('Ascultă preview')}</span></button>` : ''}
          <a class="btn spb" href="${esc(spLink(it))}" target="_blank" rel="noopener">${ic.sp} ${it.sp ? _t('Deschide în Spotify') : _t('Caută în Spotify')}</a>
          ${it.av === 'sc' ? `<a class="btn" href="${esc(scLink(it))}" target="_blank" rel="noopener">${ic.ext} SoundCloud</a>` : ''}</div>
        <div class="asct">${ascH(c.done, 'dAsc')}</div>
        <div class="bigscore" id="bs"></div>
        <div class="alfr" id="alfr"></div>
      </div>
    </div>
    <div class="alp-body">
      ${tr.length ? `<div class="panel trkp"><h4>${_t('Piese')} · ${tr.length}</h4><p class="hint">${_t('Inimă = păstrez piesa. Scorul se calculează singur. Apasă pe piesă = 30 de secunde preview.')}</p>
        <div class="trk">${tr.map((t, i) => `<div class="t" data-ti="${i}" style="--i:${Math.min(i, 30)}"><span class="n">${i + 1}</span><span class="nm">${esc(t[0])}</span><span class="du">${fmtSec(t[1])}</span><button class="hk ${hearts.has(i) ? 'on' : ''}" data-h="${i}" title="${_t('Păstrez piesa')}">${ic.heart}</button></div>`).join('')}</div></div>`
      : `<div class="panel trkp"><h4>${_t('Piese')}</h4><p class="hint">${_t('N-am lista de piese pentru proiectul ăsta. Poți pune scorul de mână la „Scorul tău”.')}</p></div>`}
      <aside class="panel score"><h4>${_t('Scorul tău')} <span class="sv" id="sv"></span></h4>
        ${ascH(c.done, 'dDone')}
        <div class="sc-g"><div class="sc-h"><label class="sc-l" for="dK">${_t('Piese păstrate')}</label><span class="sc-n"><input type="number" inputmode="numeric" id="dK" min="0" placeholder="–" value="${c.kept ?? ''}"><i>/</i><input type="number" inputmode="numeric" id="dT" min="1" placeholder="–" value="${c.total || it.n || ''}" aria-label="${_t('Total')}" title="${_t('Total')}"></span></div>
          <div class="sc-s"><button class="ib" data-kp="-1" aria-label="${_t('O piesă mai puțin')}"><svg viewBox="0 0 24 24"><path d="M6 12h12"/></svg></button>${glisH('dSl', 0, c.total || it.n || 0, c.kept || 0, _t('Piese păstrate'), Array.from({ length: Math.min(c.total || it.n || 0, 99) + 1 }, (_, i) => i))}<button class="ib" data-kp="1" aria-label="${_t('O piesă în plus')}"><svg viewBox="0 0 24 24"><path d="M6 12h12M12 6v12"/></svg></button></div></div>
        <div class="sc-g"><span class="sc-l">${_t('Data')}</span>
          <div class="sc-dw"><button class="sc-d" id="dD" aria-haspopup="dialog" aria-expanded="false"><svg viewBox="0 0 24 24"><rect x="4" y="5.5" width="16" height="14.5" rx="3.5"/><path d="M4 10.5h16M8.5 3.5v4M15.5 3.5v4"/></svg><span></span><svg class="sg" viewBox="0 0 24 24"><path d="m7 10 5 5 5-5"/></svg></button><div class="cal" id="dCal" role="dialog" aria-label="${_t('Alege ziua')}" hidden></div></div>
          <div class="seg sc-z"><button data-dz="0">${_t('Azi')}</button><button data-dz="1">${_t('Ieri')}</button><button data-dz="x">${_t('Nu țin minte')}</button></div></div>
        <div class="sc-g"><span class="sc-l">Tier</span><div class="tiers-mini">${TIERS.map(([t, tc]) => `<button data-tier="${t}" style="--tc:${tc}" class="${S.tiers[CK(id)] === t ? 'on' : ''}">${t}</button>`).join('')}</div></div>
        <div class="sc-g"><label class="sc-l" for="dN">${_t('Notă')}</label><textarea id="dN" rows="2" placeholder="${_t('Ce ți-a plăcut, ce n-a mers…')}">${esc(c.note || '')}</textarea></div>
        <button class="ib scx" id="scX" aria-label="${_t('Închide')}"><svg viewBox="0 0 24 24"><path d="m9.5 6 6 6-6 6"/></svg></button>
        <p class="hint">${USER ? _t('Se salvează singur în contul tău.') : _t('Se salvează în browserul ăsta. <a href="#" data-act="join">Fă-ți cont</a> ca să-l ai peste tot.')}</p>
      </aside>
    </div>
  </section>`;
  const K = $('#dK'), T = $('#dT'), DN = $('#dDone'), D = { value: c.date || '' }, NO = { checked: !!c.done && !c.date }; // D = ziua, NO = „Nu țin minte”
  let isDone = !!c.done, evA = null;
  if (MIC.matches) scorBula($('.panel.score', app), it, a.color); else { const b = $('#scp'); if (b) { b.remove(); document.body.style.overflow = ''; } scorBula.cheama = () => { }; }
  const ieri = () => { const d = ziua(today()); d.setDate(d.getDate() - 1); return ymd(d); };
  // butonul, data și filtrul Azi / Ieri / Nu țin minte arată mereu ce e în D, NO și isDone
  const arata = e => {
    ascPune(DN, isDone, e); ascPune($('#dAsc'), isDone, evA); const tx = NO.checked ? _t('Fără dată') : D.value ? fmtDate(D.value) : _t('Alege ziua'), sp = $('#dD span'), z = NO.checked ? 'x' : D.value === today() ? '0' : D.value === ieri() ? '1' : '';
    if (sp.textContent !== tx) { if (sp.textContent && !LIN.matches) sp.animate([{ opacity: 0, transform: 'translateY(7px)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: ARCJ }); sp.textContent = tx; }
    $('#dD').classList.toggle('gol', !D.value); $$('[data-dz]').forEach(b => b.classList.toggle('on', b.dataset.dz === z));
  };
  const bifat = () => { if (isDone) return; isDone = true; if (!D.value && !NO.checked) D.value = today(); }; // orice pui la album înseamnă că l-ai ascultat
  const big = () => {
    const k = K.value === '' ? null : +K.value, t = +T.value;
    const tier = S.tiers[CK(id)];
    $('#bs').innerHTML = isDone ? `<div class="bsn">${k != null && t ? Math.round(k / t * 100) + '<small>%</small>' : '✓'}</div><div class="bsl">${k != null && t ? _t('{k} din {t} piese păstrate', { k, t }) : _t('ascultat, fără scor')}${c.date || D.value ? ' · ' + fmtDate(D.value) : ''}</div>${tier ? `<span class="tierb" style="background:${TIERS.find(x => x[0] === tier)[1]}">${tier}</span>` : ''}`
      : `<div class="bsn off">—</div><div class="bsl">${_t('încă nu l-ai ascultat')}</div>`;
    const v = $('#scV'), tx = !isDone ? '' : k != null && t ? Math.round(k / t * 100) + '%' : '✓'; if (v && v.textContent !== tx) { v.textContent = tx; $('#scp').classList.toggle('cu', !!tx); if (tx && !LIN.matches) v.animate([{ transform: 'scale(1.6)' }, { transform: 'none' }], { duration: 420, easing: ARCJ }); }
  };
  const persist = (silent) => {
    setCheck(id, { done: isDone, kept: K.value === '' ? null : Math.max(0, T.value === '' ? +K.value : Math.min(+K.value, +T.value)), total: T.value === '' ? null : +T.value, date: isDone ? (NO.checked ? null : D.value || null) : null, note: $('#dN').value.trim() || undefined, hearts: [...hearts] });
    if (!isDone && S.tiers[CK(id)]) { delete S.tiers[CK(id)]; save(); $$('[data-tier]').forEach(x => x.classList.remove('on')); }
    big(); if (!silent) { const sv = $('#sv'); sv.textContent = _t('salvat ✓'); sv.classList.add('on'); clearTimeout(saveT); saveT = setTimeout(() => sv.classList.remove('on'), 1400); }
  };
  big(); arata();
  // piesele păstrate: slider-ul, minus și plus, sau scrise de mână
  const sl = $('#dSl'); let slT;
  const G = glisor(sl, { min: 0, max: +T.value || 0, pas: 1, sar: 5, v: +K.value || 0, da: k => { if (!+T.value) return; K.value = k; bifat(); arata(); slArata(); big(); clearTimeout(slT); slT = setTimeout(persist, 220); } });
  const slArata = () => { const t = +T.value || 0; sl.classList.toggle('gol', K.value === ''); sl.classList.toggle('des', t > 26); $('.sc-s').classList.toggle('off', !t); $('[data-kp="-1"]').disabled = !+K.value; $('[data-kp="1"]').disabled = !t || (K.value !== '' && +K.value >= t); };
  const slMuta = () => { // după ce se schimbă numerele din altă parte (inimi, scris de mână, alt total)
    const t = +T.value || 0; if (+$('input', sl).max !== t) { $('.tr', sl).querySelectorAll('s').forEach(e => e.remove()); $('.tr', sl).insertAdjacentHTML('beforeend', Array.from({ length: Math.min(t, 99) + 1 }, (_, i) => `<s data-m="${i}" style="--x:${t ? i / t : 0}"></s>`).join('')); G.max(t); }
    G.pune(Math.min(+K.value || 0, t)); slArata();
  };
  slArata();
  $$('[data-kp]').forEach(b => b.onclick = () => { const k = K.value === '' ? (+b.dataset.kp > 0 ? 1 : 0) : +K.value + +b.dataset.kp; G.pune(k, true); });
  const fixKT = () => {
    if (T.value !== '') { const t = Math.max(1, Math.round(+T.value) || 1); if (+T.value !== t) T.value = t; K.max = t; }
    if (K.value !== '') { let k = Math.max(0, Math.round(+K.value) || 0); if (T.value !== '' && k > +T.value) { k = +T.value; toast(_t('Maxim {k}: nu poți păstra mai multe piese decât are albumul', { k })); } if (+K.value !== k) K.value = k; }
  };
  if (T.value !== '') K.max = T.value;
  K.oninput = () => { fixKT(); if (K.value !== '') bifat(); arata(); slMuta(); persist(); };
  T.onchange = () => { fixKT(); slMuta(); persist(); };
  T.oninput = () => persist(); // păstratele se corectează abia când ai terminat de scris totalul
  const lans = it.d && it.d.length === 10 && it.d <= today() ? it.d : '';
  calendar($('#dD'), $('#dCal'), { val: () => D.value, lans, alege: v => { D.value = v; NO.checked = false; bifat(); arata(); persist(); } });
  $$('[data-dz]').forEach(b => b.onclick = () => { const z = b.dataset.dz; NO.checked = z === 'x'; D.value = z === 'x' ? '' : z === '1' ? ieri() : today(); bifat(); arata(); persist(); });
  const N = $('#dN'), creste = () => { N.style.height = 'auto'; N.style.height = Math.min(260, N.scrollHeight + 2) + 'px'; }; creste();
  let nT; N.oninput = () => { creste(); clearTimeout(nT); nT = setTimeout(persist, 500); };
  DN.onclick = e => {
    isDone = !isDone;
    if (isDone) D.value = D.value || today(); else { D.value = ''; NO.checked = false; }
    arata(e);
    persist();
    if (isDone) { const r = (evA ? $('#dAsc') : DN).getBoundingClientRect(); confetti(r.left + 24, r.top + 10, getComputedStyle($('#alp')).getPropertyValue('--c')); }
  };
  $('#dAsc').onclick = e => { evA = e; DN.click(); evA = null; if (isDone) scorBula.cheama(); }; // același buton, la îndemână sub copertă pe telefon
  $$('.hk').forEach(b => b.onclick = e => {
    e.stopPropagation(); const i = +b.dataset.h;
    hearts.has(i) ? hearts.delete(i) : hearts.add(i); b.classList.toggle('on'); b.animate([{ transform: 'scale(1.5)' }, { transform: 'scale(1)' }], { duration: 300 });
    K.value = hearts.size; if (!T.value) T.value = tr.length;
    bifat(); arata(); slMuta();
    persist();
  });
  $$('.trk .t').forEach(r => r.onclick = () => playItem(id, +r.dataset.ti));
  $$('[data-tier]').forEach(b => b.onclick = () => {
    const t = b.dataset.tier; if (S.tiers[CK(id)] === t) delete S.tiers[CK(id)]; else { S.tiers[CK(id)] = t; if (!isDone) { bifat(); arata(); persist(true); } }
    save(); $$('[data-tier]').forEach(x => x.classList.toggle('on', S.tiers[CK(id)] === x.dataset.tier)); big();
  });
  markPlaying();
  { const b = $('#acov'); if (b) b.classList.add('alive'); } // coperta respiră încet
  albumFriends(id);
  coverColor(it, col => { if (!col || dlgId !== id) return; const el = $('#alp'); if (el) { el.style.setProperty('--c', col); accent(col); } const b = $('#scp'); if (b) b.style.setProperty('--c', col); });
}

// depozit local din browser (răspunsurile Spotify la verificare)
const IDB = (() => { let p; return () => p || (p = new Promise((res, rej) => { const r = indexedDB.open('lada', 2); r.onupgradeneeded = () => { const db = r.result; ['anim', 'sp'].forEach(n => { if (!db.objectStoreNames.contains(n)) db.createObjectStore(n); }); }; r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); })); })();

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

/* 4 culori din copertă, pentru conturul care se mișcă la „Alege-mi”. Alb-negru rămâne alb-negru; fără copertă, nuanțe din culoarea artistului */
const PAL = {};
function paleta(it, cb) {
  const c = A[it.a].color, rez = [c, `color-mix(in oklab,${c} 45%,#fff)`, c, `color-mix(in oklab,${c} 45%,#000)`];
  if (!it.art) return cb(rez);
  if (PAL[it.id]) return cb(PAL[it.id]);
  const img = new Image(); img.crossOrigin = 'anonymous';
  img.onerror = () => cb(rez);
  img.onload = () => {
    try {
      const n = 40, cv = document.createElement('canvas'); cv.width = cv.height = n;
      const x = cv.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0, n, n);
      const d = x.getImageData(0, 0, n, n).data, B = {}; let gri = 0;
      for (let i = 0; i < d.length; i += 4) {
        const r = d[i] / 255, g = d[i + 1] / 255, b = d[i + 2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, s = mx === mn ? 0 : (mx - mn) / (1 - Math.abs(2 * l - 1));
        if (s < .18 || l < .07 || l > .95) { if (l > .3) gri++; continue; }
        let h = mx === r ? ((g - b) / (mx - mn)) % 6 : mx === g ? (b - r) / (mx - mn) + 2 : (r - g) / (mx - mn) + 4; h = (h * 60 + 360) % 360;
        const w = s * (1 - Math.abs(l - .5)), k = Math.floor(h / 24), q = B[k] = B[k] || { w: 0, h: 0, s: 0, l: 0 }; q.w += w; q.h += h * w; q.s += s * w; q.l += l * w;
      }
      const T2 = Object.values(B).sort((p, q) => q.w - p.w), prag = Math.max(4, (T2[0] ? T2[0].w : 0) * .06);
      let v = T2.filter(q => q.w > prag).slice(0, 4).map(q => `hsl(${Math.round(q.h / q.w)} ${Math.round(Math.min(92, Math.max(38, q.s / q.w * 100)))}% ${Math.round(Math.min(72, Math.max(50, q.l / q.w * 100)))}%)`);
      if (!v.length) v = ['#f2f1ee', '#6d6b75', '#c9c7cf', '#4a4852'];
      else { if (v.length < 4 && gri > n * n * .12) v.push('#efeee9'); for (let i = 0; v.length < 4; i++) v.push(`color-mix(in oklab,${v[i]} 55%,${i % 2 ? '#fff' : '#000'})`); }
      cb(PAL[it.id] = v);
    } catch (e) { cb(rez); }
  };
  img.src = size(it.art, 100);
}

/* ---------- mișcări: panouri care își schimbă mărimea lin, numere care curg ---------- */
const LIN = matchMedia('(prefers-reduced-motion: reduce)'), ARCJ = 'cubic-bezier(.22,.9,.24,1)';
function opresteA(el) { if (el._a) { el._a.onfinish = null; el._a.cancel(); el._a = null; } }
function inaltime(el, de, la, ms, gata) {
  el.style.overflow = 'clip';
  const a = el._a = el.animate([de, la], { duration: ms, easing: ARCJ, fill: 'forwards' });
  a.onfinish = () => { el.style.overflow = ''; if (gata) gata(); a.cancel(); el._a = null; };
}
// deschide sau închide un panou; dacă apeși din nou la jumătatea drumului, se întoarce de acolo
function pliere(el, v) {
  if (v ? !el.hidden && !el._inchide : el.hidden || el._inchide) return;
  const h = el.hidden ? 0 : el.offsetHeight; opresteA(el); el._inchide = !v; el.hidden = false;
  if (LIN.matches) { el.hidden = !v; el._inchide = false; return; }
  const cs = getComputedStyle(el), plin = { height: el.offsetHeight + 'px', paddingTop: cs.paddingTop, paddingBottom: cs.paddingBottom, marginTop: cs.marginTop, opacity: 1 }, gol = { height: '0px', paddingTop: '0px', paddingBottom: '0px', marginTop: '0px', opacity: 0 };
  inaltime(el, h ? Object.assign({}, plin, { height: h + 'px' }) : gol, v ? plin : gol, v ? 480 : 340, () => { el._inchide = false; if (!v) el.hidden = true; });
}
// fn schimbă ce e în panou, iar panoul crește sau se strânge până la noua mărime
function mareste(el, fn, ms = 420) {
  const h = el.offsetHeight; opresteA(el); fn(); const H = el.offsetHeight;
  if (!LIN.matches && Math.abs(H - h) > 1) inaltime(el, { height: h + 'px' }, { height: H + 'px' }, ms);
}
function numara(el, de, la, ms = 480) {
  if (LIN.matches || de === la) { el.textContent = la; return; }
  const t0 = performance.now(), n = el._n = (el._n || 0) + 1;
  const f = t => { if (el._n !== n) return; const p = Math.min(1, Math.max(0, (t - t0) / ms)); el.textContent = Math.round(de + (la - de) * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(f); };
  f(t0); requestAnimationFrame(f);
}

/* slider-ul site-ului („Alege-mi” și piesele păstrate): cel adevărat e invizibil deasupra, iar ce se vede îl urmărește ca un arc.
   Se poate opri oriunde cât îl tragi și se așază la cel mai apropiat pas. da(v) = valoarea nouă, nr(n) = numărul care curge cât alunecă */
function glisor(sl, o) {
  const R = $('input', sl); let min = o.min, max = o.max, v = o.v, trag = false, apas = 0, vit = 0, raf = 0, ult = 0;
  const poz = m => max > min ? (m - min) / (max - min) : 0; let x = poz(v), tinta = x;
  const arata = () => {
    sl.style.setProperty('--p', Math.min(1, Math.max(0, x)).toFixed(4)); sl.style.setProperty('--st', Math.min(.34, Math.abs(vit) * .11).toFixed(3));
    if (o.nr) { const n = Math.round(min + x * (max - min)); o.nr(trag || !raf || Math.abs(n - v) < 1 ? v : Math.min(max, Math.max(min, vit > 0 ? Math.min(n, v) : Math.max(n, v)))); }
    $$('s', sl).forEach(t => t.classList.toggle('on', poz(+t.dataset.m) <= x + .002));
  };
  const pas = t => {
    let dt = Math.min(.034, (t - ult) / 1000 || .016) / 4; ult = t; const k = trag ? 1500 : 150, c = trag ? 78 : 21;
    for (let i = 0; i < 4; i++) { vit += (k * (tinta - x) - c * vit) * dt; x += vit * dt; }
    if (Math.abs(tinta - x) < .0006 && Math.abs(vit) < .006) { x = tinta; vit = 0; raf = 0; arata(); return; }
    arata(); raf = requestAnimationFrame(pas);
  };
  const spre = p => { tinta = p; if (LIN.matches) { x = p; vit = 0; arata(); return; } if (!raf) { ult = performance.now(); raf = requestAnimationFrame(pas); } };
  const rot = m => Math.min(max, Math.max(min, Math.round(m / o.pas) * o.pas));
  const pune = (m, zi, p) => { m = Math.min(max, Math.max(min, m)); v = m; if (p == null) R.value = m; spre(p == null ? poz(m) : p); if (zi) o.da(m); };
  R.onpointerdown = () => { apas = performance.now(); sl.classList.add('tin'); };
  R.oninput = () => { const n = +R.value, m = rot(n); if (performance.now() - apas > 90) trag = true; pune(m, m !== v || sl.classList.contains('gol'), poz(n)); };
  R.onchange = () => { trag = false; pune(rot(+R.value), true); };
  R.onpointerup = R.onpointercancel = R.onblur = () => { trag = false; sl.classList.remove('tin'); pune(v); };
  R.onkeydown = e => { const d = { ArrowRight: o.pas, ArrowUp: o.pas, ArrowLeft: -o.pas, ArrowDown: -o.pas, PageUp: o.sar, PageDown: -o.sar, Home: -1e4, End: 1e4 }[e.key]; if (d) { e.preventDefault(); pune(v + d, true); } };
  arata();
  return { pune, max(n) { max = n; R.max = n; pune(Math.min(v, n)); } };
}
const glisH = (id, min, max, v, et, puncte) => `<div class="pk-sl" id="${id}" style="--p:${max > min ? (v - min) / (max - min) : 0}"><div class="tr"><i class="pl"></i>${puncte.map(m => `<s data-m="${m}" style="--x:${max > min ? (m - min) / (max - min) : 0}"></s>`).join('')}</div><input type="range" id="${id === 'pSl' ? 'pR' : id + 'R'}" min="${min}" max="${max}" step="any" value="${v}" aria-label="${et}"><span class="th" aria-hidden="true"></span></div>`;

/* butonul „Ascultat”: se umple cu culoarea albumului din locul în care apeși */
const ascH = (on, id) => `<button class="asc ${on ? 'on' : ''}" id="${id}" aria-pressed="${!!on}"><span class="oc" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="m5.5 12.6 4.4 4.4L18.8 7.6"/></svg></span><span class="at"><b class="nu">${_t('Bifează ca ascultat')}</b><b class="da">${_t('Ascultat')}</b></span></button>`;
function ascPune(b, on, e) {
  if (e && e.clientX) { const q = b.getBoundingClientRect(); b.style.setProperty('--x', (e.clientX - q.left) / q.width * 100 + '%'); b.style.setProperty('--y', (e.clientY - q.top) / q.height * 100 + '%'); }
  b.classList.toggle('on', on); b.setAttribute('aria-pressed', on);
}

/* ---------- pe telefon „Scorul tău” stă într-o bulă la marginea ecranului și se deschide din ea ---------- */
const MIC = matchMedia('(max-width:900px)');
MIC.addEventListener('change', () => { if ($('#alp') && dlgId) { const y = scrollY; renderAlbum(dlgId, true); window.scrollTo({ top: y, behavior: 'instant' }); } });
function scorBula(P, it, col) {
  const vechi = $('#scp'), era = vechi && vechi.classList.contains('on') && vechi.dataset.id === it.id; if (vechi) vechi.remove();
  const o = document.createElement('div'); o.id = 'scp'; o.className = 'scp'; o.dataset.id = it.id; o.style.setProperty('--c', col);
  o.innerHTML = `<button class="scb" id="scB" aria-expanded="false" aria-label="${_t('Scorul tău')}"><svg viewBox="0 0 24 24"><path d="m14.5 6-6 6 6 6"/></svg><b id="scV"></b><span>${_t('Scorul tău')}</span></button><div class="scd"></div><div class="alp-body"></div>`;
  $('.alp-body', o).appendChild(P); document.body.appendChild(o); P.setAttribute('role', 'dialog'); P.setAttribute('aria-label', _t('Scorul tău'));
  const B = $('#scB', o), sec = () => [...P.children]; let mers = null;
  const din = () => { const p = P.getBoundingClientRect(), b = B.getBoundingClientRect(), n = v => Math.max(0, v) + 'px'; return `inset(${n(b.top - p.top)} ${n(p.right - b.right)} ${n(p.bottom - b.bottom)} ${n(b.left - p.left)} round 22px)`; };
  const misca = (v, gata) => { // panoul crește din bulă și se strânge înapoi în ea
    if (mers) { mers.onfinish = null; mers.cancel(); mers = null; } P.style.transform = ''; if (LIN.matches) return gata();
    const a = [{ clipPath: din(), opacity: v ? 1 : 0 }, { opacity: 1, offset: .3 }, { clipPath: 'inset(0px 0px 0px 0px round 28px)', opacity: 1 }]; mers = P.animate(v ? a : a.reverse(), { duration: v ? 480 : 300, easing: v ? ARCJ : 'cubic-bezier(.5,0,.7,.4)', fill: 'both' }); mers.onfinish = () => { gata(); mers.cancel(); mers = null; };
    if (v) sec().forEach((e, i) => e.animate([{ opacity: 0, transform: 'translateX(34px)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: 30 + i * 30, easing: ARCJ, fill: 'backwards' }));
  };
  const deschide = () => { if (o.classList.contains('on')) return; o.classList.remove('spune', 'pleaca'); o.classList.add('on'); B.setAttribute('aria-expanded', 'true'); document.body.style.overflow = 'hidden'; misca(true, () => { }); };
  const inchide = () => { if (!o.classList.contains('on') || o.classList.contains('pleaca')) return; o.classList.add('pleaca'); B.setAttribute('aria-expanded', 'false'); if (!layer.innerHTML) document.body.style.overflow = ''; if (document.activeElement && P.contains(document.activeElement)) document.activeElement.blur(); misca(false, () => { o.classList.remove('on', 'pleaca'); P.scrollTop = 0; }); };
  B.onclick = deschide; $('.scd', o).onclick = inchide; $('#scX', P).onclick = inchide; o.onkeydown = e => { if (e.key === 'Escape' && $('#dCal').hidden && o.classList.contains('on')) { e.stopPropagation(); inchide(); B.focus({ preventScroll: true }); } };
  // tras cu degetul spre margine: se închide
  let x0 = 0, y0 = 0, ax = 0;
  P.addEventListener('touchstart', e => { ax = e.target.closest('.pk-sl,textarea,.cal') || e.touches.length > 1 ? 2 : 0; x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  P.addEventListener('touchmove', e => { if (ax === 2) return; const dx = e.touches[0].clientX - x0, dy = e.touches[0].clientY - y0; if (!ax && Math.hypot(dx, dy) > 9) ax = dx > Math.abs(dy) * 1.5 ? 1 : 2; if (ax === 1) P.style.transform = `translateX(${Math.max(0, dx)}px)`; }, { passive: true });
  P.addEventListener('touchend', e => { if (ax !== 1) return; const dx = e.changedTouches[0].clientX - x0; if (dx > 80) return inchide(); P.style.transform = ''; P.animate([{ transform: `translateX(${Math.max(0, dx)}px)` }, { transform: 'none' }], { duration: 320, easing: ARCJ }); });
  // bula își spune numele: de primele ori când intri pe un album și după ce îl bifezi
  scorBula.cheama = () => { if (o.classList.contains('on')) return; o.classList.add('spune'); clearTimeout(o._t); o._t = setTimeout(() => o.classList.remove('spune'), 2600); };
  if (era) { o.classList.add('on'); B.setAttribute('aria-expanded', 'true'); document.body.style.overflow = 'hidden'; }
  else if (!vechi) { let n = 9; try { n = +localStorage.getItem('lada-bula') || 0; if (n < 4) localStorage.setItem('lada-bula', n + 1); } catch (e) { } if (n < 4) setTimeout(() => { if (o.isConnected) scorBula.cheama(); }, 700); }
}
scorBula.cheama = () => { };

/* ---------- calendarul site-ului, în locul celui din browser ---------- */
const ziua = v => { const [y, m, d] = v.split('-'); return new Date(+y, m - 1, +d); };
const mare = t => t.charAt(0).toUpperCase() + t.slice(1);
function calendar(btn, box, o) { // o: val() = ziua aleasă sau '', alege(ymd), lans = ziua lansării
  let an, luna, luni = false, inchis = null;
  const azi = () => ziua(today()), sf = (y, m) => { const a = azi(); return y > a.getFullYear() || (y === a.getFullYear() && m > a.getMonth()); };
  const zile = Array.from({ length: 7 }, (_, i) => mare(new Date(2024, 0, 1 + i).toLocaleDateString(LOC, { weekday: 'long' })).slice(0, 2));
  const titlu = () => luni ? String(an) : mare(new Date(an, luna, 1).toLocaleDateString(LOC, { month: 'long', year: 'numeric' }));
  const corp = () => {
    const v = o.val(), T0 = today();
    if (luni) return `<div class="cal-l">${MONTHS.map((m, i) => `<button data-cm="${i}" class="${v && v.startsWith(`${an}-${String(i + 1).padStart(2, '0')}`) ? 'on' : ''}" ${sf(an, i) ? 'disabled' : ''}>${mare(m)}</button>`).join('')}</div>`;
    const p = new Date(an, luna, 1), st0 = (p.getDay() + 6) % 7;
    return `<div class="cal-z">${zile.map(z => `<span aria-hidden="true">${z}</span>`).join('')}${Array.from({ length: 42 }, (_, i) => { const d = new Date(an, luna, 1 - st0 + i), k = ymd(d); return `<button data-cd="${k}" class="${d.getMonth() !== luna ? 'alt' : ''}${k === T0 ? ' azi' : ''}${k === v ? ' on' : ''}${k === o.lans ? ' lans' : ''}" ${k > T0 ? 'disabled' : ''} tabindex="${k === (v || T0) ? 0 : -1}" aria-label="${fmtDate(k)}${k === o.lans ? ', ' + _t('ziua lansării') : ''}" ${k === v ? 'aria-current="date"' : ''}>${d.getDate()}</button>`; }).join('')}</div>`;
  };
  const deseneaza = sens => {
    $('.cal-t b', box).textContent = titlu(); $('.cal-t', box).classList.toggle('sus', luni); const b = $('.cal-b', box), vechi = b.lastElementChild;
    $('[data-cn="1"]', box).disabled = luni ? sf(an + 1, 0) : sf(luna === 11 ? an + 1 : an, (luna + 1) % 12);
    b.insertAdjacentHTML('beforeend', corp()); const nou = b.lastElementChild; if (!vechi) return;
    if (LIN.matches || sens == null) return vechi.remove();
    const mv = q => sens ? `translateX(${q * sens * 46}px)` : `scale(${q > 0 ? .9 : 1.08})`; $$('.pleaca', b).forEach(e => e.remove()); vechi.classList.add('pleaca');
    vechi.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: mv(-1) }], { duration: 200, easing: 'ease-out', fill: 'forwards' }).onfinish = () => vechi.remove();
    nou.animate([{ opacity: 0, transform: mv(1) }, { opacity: 1, transform: 'none' }], { duration: 340, easing: ARCJ });
  };
  const muta = n => { if (luni) { an += n; } else { const d = new Date(an, luna + n, 1); an = d.getFullYear(); luna = d.getMonth(); } deseneaza(n > 0 ? 1 : -1); };
  const inchide = f => {
    if (box.hidden || inchis) return; btn.setAttribute('aria-expanded', 'false'); document.removeEventListener('pointerdown', afara, true); if (f) btn.focus({ preventScroll: true });
    if (LIN.matches) { box.hidden = true; return; } inchis = box.animate([{}, { opacity: 0, scale: .96 }], { duration: 150, fill: 'forwards' }); inchis.onfinish = () => { box.hidden = true; inchis.cancel(); inchis = null; };
  };
  const afara = e => { if (!box.isConnected) return document.removeEventListener('pointerdown', afara, true); if (!box.contains(e.target) && !btn.contains(e.target)) inchide(); };
  const deschide = tast => {
    if (inchis) { inchis.onfinish = null; inchis.cancel(); inchis = null; }
    const d = ziua(o.val() || today()); an = d.getFullYear(); luna = d.getMonth(); luni = false;
    box.innerHTML = `<div class="cal-h"><button class="ib" data-cn="-1" aria-label="${_t('Înainte cu o lună')}"><svg viewBox="0 0 24 24"><path d="m14.5 6-6 6 6 6"/></svg></button><button class="cal-t" data-ct="1" title="${_t('Alege luna și anul')}"><b aria-live="polite"></b><svg viewBox="0 0 24 24"><path d="m7 10 5 5 5-5"/></svg></button><button class="ib" data-cn="1" aria-label="${_t('După o lună')}"><svg viewBox="0 0 24 24"><path d="m9.5 6 6 6-6 6"/></svg></button></div><div class="cal-b"></div>${o.lans ? `<button class="cal-f" data-cd="${o.lans}">${_t('Ziua lansării')} · <b>${fmtDate(o.lans)}</b></button>` : ''}`;
    box.hidden = false; box.classList.remove('susp'); box.style.top = ''; deseneaza(); btn.setAttribute('aria-expanded', 'true');
    // unde e loc: sub buton sau deasupra lui; dacă nu e nicăieri, pagina coboară cât trebuie
    const z0 = +getComputedStyle(document.documentElement).zoom || 1, inalt = box.offsetHeight * z0, pan = box.closest('.scp') && box.closest('.panel').getBoundingClientRect(), sus = pan ? pan.top + 12 : 82, jos = pan ? pan.bottom - 12 : innerHeight - ($('#tabbar') && $('#tabbar').offsetHeight ? 104 : 14), b = btn.getBoundingClientRect(), afar = b.bottom + 8 * z0 + inalt - jos;
    if (afar > 0) { if (b.top - inalt - 14 > sus + (pan ? 0 : 14)) box.classList.add('susp'); else if (innerWidth > 900 || pan) box.style.top = `calc(100% + 8px - ${Math.min(afar, b.bottom + 8 * z0 - sus) / z0}px)`; else window.scrollBy({ top: afar, behavior: LIN.matches ? 'auto' : 'smooth' }); } // pe desktop panoul stă lipit de sus, deci urcă doar calendarul
    document.addEventListener('pointerdown', afara, true); if (tast) { const z = $('[data-cd][tabindex="0"]', box); if (z) z.focus({ preventScroll: true }); }
  };
  btn.onclick = e => box.hidden || inchis ? deschide(e.detail === 0) : inchide();
  box.onclick = e => {
    const t = e.target.closest('button'); if (!t || t.disabled) return; const x = t.dataset;
    if (x.cn) return muta(+x.cn); if (x.ct) { luni = !luni; return deseneaza(0); }
    if (x.cm) { luna = +x.cm; luni = false; return deseneaza(0); }
    if (x.cd) { o.alege(x.cd); $$('.cal-z .on', box).forEach(b => b.classList.remove('on')); const z = $(`.cal-z [data-cd="${x.cd}"]`, box); if (z) z.classList.add('on'); setTimeout(() => inchide(e.detail === 0), LIN.matches ? 0 : 170); }
  };
  btn.onkeydown = e => { if (e.key === 'Escape' && !box.hidden) { e.stopPropagation(); inchide(true); } };
  box.onkeydown = e => {
    e.stopPropagation(); if (e.key === 'Escape') { e.preventDefault(); return inchide(true); }
    const z = e.target.closest('.cal-z [data-cd]'), d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key], l = { PageUp: -1, PageDown: 1 }[e.key]; if (!z || (!d && !l)) return; e.preventDefault();
    const n = ziua(z.dataset.cd); if (d) n.setDate(n.getDate() + d); else { const zi = n.getDate(); n.setDate(1); n.setMonth(n.getMonth() + l); n.setDate(Math.min(zi, new Date(n.getFullYear(), n.getMonth() + 1, 0).getDate())); }
    let k = ymd(n); if (k > today()) k = today(); const w = ziua(k), dif = (w.getFullYear() - an) * 12 + w.getMonth() - luna; if (dif) { an = w.getFullYear(); luna = w.getMonth(); deseneaza(dif > 0 ? 1 : -1); }
    const f = $(`.cal-z:not(.pleaca) [data-cd="${k}"]`, box); if (f) { $$('[data-cd]', f.parentNode).forEach(b => { b.tabIndex = -1; }); f.tabIndex = 0; f.focus({ preventScroll: true }); }
  };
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
    box.querySelector('.apg').innerHTML = L.artists.filter(a => !q || a.name.toLowerCase().includes(q)).map(a => `<button type="button" class="apt ${sel.has(a.key) ? 'on' : ''} ${opt.exclude === a.key ? 'dis' : ''}" data-k="${a.key}" style="--c:${a.color}">${aThumb(a)}<b>${esc(a.name)}</b>${multi ? '<s></s>' : ''}</button>`).join('');
  };
  box.innerHTML = `<div class="aph"><input placeholder="${_t('Caută artist…')}" autocomplete="off">${multi ? `<a href="#" data-all>${_t('toți')}</a><a href="#" data-none>${_t('niciunul')}</a>` : ''}</div><div class="apg"></div>${multi ? `<div class="apf"><button class="btn sm pri" data-ok>${_t('Gata')}</button></div>` : ''}`;
  anchor.style.position = anchor.style.position || 'relative';
  (opt.host || anchor).appendChild(box); draw();
  const inp = box.querySelector('input'); inp.oninput = draw; inp.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); const b = box.querySelector('.apt:not(.dis)'); if (b && inp.value.trim() && !multi) b.click(); } }; setTimeout(() => inp.focus({ preventScroll: true }), 30);
  box.onclick = e => {
    e.stopPropagation();
    const b = e.target.closest('.apt');
    if (b && !b.classList.contains('dis')) { const k = b.dataset.k; if (!multi) { box.remove(); return opt.onPick(k); } sel.has(k) ? sel.delete(k) : sel.add(k); draw(); opt.onChange && opt.onChange(sel); return; }
    if (e.target.closest('[data-all]')) { e.preventDefault(); L.artists.forEach(a => sel.add(a.key)); draw(); opt.onChange && opt.onChange(sel); }
    if (e.target.closest('[data-none]')) { e.preventDefault(); sel.clear(); draw(); opt.onChange && opt.onChange(sel); }
    if (e.target.closest('[data-ok]')) { box.remove(); opt.onClose && opt.onClose(sel); }
  };
  const off = e => { if (!box.contains(e.target) && !anchor.contains(e.target)) { if (opt.onClose || LIN.matches) box.remove(); else { box.style.pointerEvents = 'none'; box.animate([{}, { opacity: 0, scale: .96 }], { duration: 150, fill: 'forwards' }).onfinish = () => box.remove(); } document.removeEventListener('pointerdown', off, true); opt.onClose && opt.onClose(sel); } };
  setTimeout(() => document.addEventListener('pointerdown', off, true), 0);
  return box;
}
// lista de albume (profil → album preferat): întâi ce ai pus sus în tier list și ce ai bifat, apoi albume cunoscute; căutarea merge după titlu sau artist
const ALB_CUN = 'drake-p-album-take-care-2011 travis-scott-p-album-astroworld-2018 kendrick-lamar-p-album-damn-2017 eminem-p-album-the-eminem-show-2002 kanye-west-p-album-graduation-2007 playboi-carti-p-album-whole-lotta-red-2020 future-p-album-ds2-2015 yeat-p-album-2093-2024 j-cole-p-album-2014-forest-hills-drive-2014 21-savage-p-collab-savage-mode-ii-2020 tyler-the-creator-p-album-igor-2019 lil-uzi-vert-p-album-luv-is-rage-2-2017 juice-wrld-p-album-goodbye-good-riddance-2018 xxxtentacion-p-album-17-2017 metro-boomin-p-album-heroes-villains-2022 don-toliver-p-album-heaven-or-hell-2020 lil-baby-p-album-my-turn-2020 gunna-p-album-ds4ever-2022 young-thug-p-album-so-much-fun-2019 asap-rocky-p-album-long-live-a-ap-deluxe-version-2013 lil-wayne-p-album-tha-carter-iii-2008 50-cent-p-album-get-rich-or-die-tryin-2003 2pac-p-album-all-eyez-on-me-1996 biggie-p-album-ready-to-die-1994'.split(' ');
function albPop(anchor, opt) {
  document.querySelectorAll('.apop').forEach(x => x.remove());
  const box = document.createElement('div'), nrm = x => x.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\$/g, 's').toLowerCase(), TV = { S: 0, A: 1, B: 2 }; box.className = 'apop apalb';
  const toate = uq(ALL.filter(it => it.kind === 'p' && !it.nosp && it.art)), ale = toate.filter(it => done(it.id)).sort((x, y) => (TV[S.tiers[CK(x.id)]] ?? 3) - (TV[S.tiers[CK(y.id)]] ?? 3)), deArt = opt.art ? toate.filter(it => it.a === opt.art && it.ty === 'album') : [];
  const start = [...new Set([...(opt.sel ? [ITEM[opt.sel]] : []), ...deArt.filter(it => done(it.id)), ...ale, ...deArt, ...ALB_CUN.map(id => ITEM[id])].filter(Boolean))].slice(0, 36);
  box.innerHTML = `<div class="aph"><input placeholder="${_t('Caută albumul sau artistul…')}" autocomplete="off"></div><div class="abg"></div>`;
  const inp = $('input', box), G = $('.abg', box);
  const draw = () => {
    const v = nrm(inp.value.trim()), l = !v ? start : toate.filter(it => nrm(it.t + ' ' + A[it.a].name).includes(v)).sort((x, y) => (nrm(x.t).startsWith(v) ? 0 : 1) - (nrm(y.t).startsWith(v) ? 0 : 1) || y.y - x.y).slice(0, 48); G.scrollTop = 0;
    G.innerHTML = l.length ? l.map(it => `<button type="button" class="abt ${it.id === opt.sel ? 'on' : ''}" data-id="${esc(it.id)}" style="--c:${A[it.a].color}"><i>${cover(it, 200)}</i><b>${esc(it.t)}</b><small>${esc(A[it.a].name)} · ${it.y}</small></button>`).join('') : `<p class="d small">${_t('Nimic găsit.')}</p>`;
  };
  const inchide = () => { document.removeEventListener('pointerdown', afara, true); box.remove(); }, afara = e => { if (!box.isConnected) return inchide(); if (!box.contains(e.target) && !(e.target.closest && e.target.closest('[data-fv]'))) inchide(); };
  inp.oninput = draw; box.onkeydown = e => { e.stopPropagation(); if (e.key === 'Escape') { e.preventDefault(); inchide(); } if (e.key === 'Enter' && e.target === inp) { e.preventDefault(); const p = $('.abt', G); if (p && inp.value.trim()) p.click(); } };
  box.onclick = e => { e.stopPropagation(); const b = e.target.closest('.abt'); if (b) { inchide(); opt.onPick(b.dataset.id); } };
  anchor.style.position = anchor.style.position || 'relative'; anchor.appendChild(box); draw(); if (!TEL) setTimeout(() => inp.focus({ preventScroll: true }), 30); setTimeout(() => document.addEventListener('pointerdown', afara, true), 0);
  return box;
}

/* ---------- selectorul de culoare, din același material cu calendarul ---------- */
function culoare(btn, box, o) { // o: val() = #rrggbb, alege(#rrggbb) la fiecare mișcare
  let h = 0, s = 0, v = 1; const lim = (x, a, b) => Math.min(b, Math.max(a, x));
  const hex = () => { const f = n => { const k = (n + h / 60) % 6; return Math.round((v - v * s * Math.max(0, Math.min(k, 4 - k, 1))) * 255).toString(16).padStart(2, '0'); }; return '#' + f(5) + f(3) + f(1); };
  const din = c => { const [r, g, b] = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255), M = Math.max(r, g, b), d = M - Math.min(r, g, b); v = M; s = M ? d / M : 0; if (d) h = 60 * (M === r ? ((g - b) / d + 6) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4); };
  const arata = (trimite, scris) => {
    const c = hex(); box.style.setProperty('--c', c); box.style.setProperty('--h', h.toFixed(1)); const P = $('.cul-p', box), H = $('.cul-h', box), i = $('input', box);
    $('i', P).style.cssText = `left:${s * 100}%;top:${(1 - v) * 100}%`; $('i', H).style.left = h / 3.6 + '%'; P.setAttribute('aria-valuetext', c); H.setAttribute('aria-valuenow', Math.round(h)); if (!scris) { i.value = c.slice(1).toUpperCase(); i.classList.remove('rau'); } if (trimite) o.alege(c);
  };
  const inchide = f => { if (box.hidden) return; btn.setAttribute('aria-expanded', 'false'); document.removeEventListener('pointerdown', afara, true); if (f) btn.focus({ preventScroll: true }); if (LIN.matches) { box.hidden = true; return; } const a = box.animate([{}, { opacity: 0, scale: .96 }], { duration: 150 }); a.onfinish = () => { box.hidden = true; }; };
  const afara = e => { if (!box.isConnected) return document.removeEventListener('pointerdown', afara, true); if (!box.contains(e.target) && !btn.contains(e.target)) inchide(); };
  const tras = (el, f) => { // trage cu mouse-ul sau cu degetul, oriunde pe suprafață
    const m = e => { const r = el.getBoundingClientRect(); f(lim((e.clientX - r.left) / r.width, 0, 1), lim((e.clientY - r.top) / r.height, 0, 1)); arata(true); };
    el.onpointerdown = e => { if (e.button) return; e.preventDefault(); el.focus({ preventScroll: true }); try { el.setPointerCapture(e.pointerId); } catch (x) {} el.classList.add('tras'); m(e); el.onpointermove = m; }; el.onpointerup = el.onpointercancel = () => { el.onpointermove = null; el.classList.remove('tras'); };
  };
  btn.onclick = () => {
    if (!box.hidden) return inchide(); din(o.val());
    box.innerHTML = `<div class="cul-p" tabindex="0" role="slider" aria-label="${_t('Cât de tare e culoarea')}" aria-valuenow="0"><i></i></div><div class="cul-h" tabindex="0" role="slider" aria-label="${_t('Nuanța')}" aria-valuemin="0" aria-valuemax="360"><i></i></div><div class="cul-r"><span class="cul-m"></span><label class="cul-x"><span>#</span><input maxlength="7" spellcheck="false" autocomplete="off" autocapitalize="characters" aria-label="${_t('Codul culorii')}"></label><button type="button" class="btn sm pri" data-gata>${_t('Gata')}</button></div>`;
    tras($('.cul-p', box), (x, y) => { s = x; v = 1 - y; }); tras($('.cul-h', box), x => { h = Math.min(359.9, x * 360); if (s < .02 || v < .02) { s = Math.max(s, .75); v = Math.max(v, .95); } });
    const i = $('input', box); i.oninput = () => { let t = i.value.replace(/[^0-9a-f]/gi, '').toLowerCase(); i.value = t.slice(0, 6).toUpperCase(); if (t.length === 3) t = t.replace(/./g, '$&$&'); const bun = t.length === 6; i.classList.toggle('rau', !bun && t.length > 0 && document.activeElement !== i); if (bun && i.value.length === 6) { din('#' + t); arata(true, true); } };
    i.onblur = () => { const t = i.value.toLowerCase(); if (t.length === 3) { din('#' + t.replace(/./g, '$&$&')); arata(true); } else arata(false); };
    box.hidden = false; btn.setAttribute('aria-expanded', 'true'); arata(false); box.scrollIntoView({ block: 'nearest', behavior: LIN.matches ? 'auto' : 'smooth' }); document.addEventListener('pointerdown', afara, true);
  };
  box.onclick = e => { if (e.target.closest('[data-gata]')) inchide(true); };
  box.onkeydown = e => {
    e.stopPropagation(); if (e.key === 'Escape') { e.preventDefault(); return inchide(true); } if (e.key === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); e.target.blur(); return inchide(true); }
    const x = { ArrowLeft: -1, ArrowRight: 1 }[e.key] || 0, y = { ArrowDown: -1, ArrowUp: 1 }[e.key] || 0, q = e.shiftKey ? 5 : 1; if ((!x && !y) || e.target.tagName === 'INPUT') return; e.preventDefault();
    if (e.target.closest('.cul-h')) h = (h + (x + y) * 2 * q + 360) % 360; else { s = lim(s + x * .02 * q, 0, 1); v = lim(v + y * .02 * q, 0, 1); } arata(true);
  };
}
function renderVsPick(k1, k2) {
  const slot = (n, k) => { const a = A[k]; return `<div class="vslot ${a ? 'set' : ''}" data-slot="${n}" style="--c:${a ? a.color : 'var(--w10)'}">${a ? `<div class="vth">${aThumb(a, 300)}</div><b>${esc(a.name)}</b><span>${_t('schimbă ▾')}</span>` : `<div class="vth empty">+</div><b>${n === 1 ? _t('Primul artist') : _t('Al doilea artist')}</b><span>${_t('alege ▾')}</span>`}</div>`; };
  app.innerHTML = `<section class="vs"><h1 class="pt">${_t('Comparații')}</h1>
    <p style="color:var(--mut);margin:-6px 0 26px">${_t('Alege doi artiști și îți arăt cum stau unul față de altul în lada ta: cât ai ascultat, scoruri, ore, ce au făcut împreună.')}</p>
    <div class="vpickwrap">${slot(1, k1)}<div class="vbadge orb static"><span>VS</span></div>${slot(2, k2)}</div>
    <p class="vhint">${A[k1] || A[k2] ? _t('Mai alege unul și comparația apare imediat.') : _t('Apasă pe un pătrat ca să alegi.')}</p>
    <div class="vquick"><h4 class="bh">${_t('Sau încearcă direct')}</h4><div class="chips" style="justify-content:flex-start">${[['yeat', 'playboi-carti'], ['drake', 'future'], ['kendrick-lamar', 'drake'], ['kanye-west', 'jay-z'], ['eminem', 'lil-wayne'], ['young-thug', 'gunna'], ['lil-baby', '21-savage'], ['travis-scott', 'don-toliver']].filter(([x, y]) => A[x] && A[y]).map(([x, y]) => `<a class="chip" href="#/vs/${x}/${y}">${esc(A[x].name)} vs ${esc(A[y].name)}</a>`).join('')}</div></div>
  </section>`;
  $$('[data-slot]').forEach(el => el.onclick = e => {
    if (e.target.closest('.apop')) return;
    const n = +el.dataset.slot, other = n === 1 ? k2 : k1;
    artPop(el, { exclude: other, sel: new Set([n === 1 ? k1 : k2].filter(Boolean)), onPick: k => { const a = n === 1 ? k : k1, b = n === 1 ? k2 : k; if (A[a] && A[b]) location.hash = `#/vs/${a}/${b}`; else renderVsPick(a, b); } });
  });
}
function renderVs(k1, k2, fara) {
  if (!A[k1] || !A[k2] || k1 === k2) return renderVsPick(A[k1] ? k1 : null, A[k2] && k2 !== k1 ? k2 : null);
  const d = vsDate(k1, k2), V0 = $('.vs[data-vs]', app); vsNr++;
  if (fara && V0 && V0.dataset.vs === k1 + '/' + k2) { V0.classList.remove('intra'); $('.vverdict', V0).innerHTML = vsVerdict(d); $('.sgrid', V0).innerHTML = vsJos(d); return vsPune(d, LIN.matches ? 0 : 700); } // a venit progresul din cont sau s-a închis o fereastră: doar valorile se mută
  app.innerHTML = `<section class="vs" data-vs="${k1}/${k2}" style="--c1:${d.a[0].color};--c2:${d.a[1].color}">
    <h1 class="pt">${_t('Comparații')}</h1>
    <div class="vhead">${vsLat(d, 1)}${vsOrb(k1, k2)}${vsLat(d, 2)}</div>
    <div class="vtug" aria-hidden="true"><i class="t1"></i><i class="t2"></i><s></s></div>
    <p class="vverdict">${vsVerdict(d)}</p>
    <div class="vrows">${d.R.map((x, i) => `<div class="vr ${x.comp ? '' : 'info'}" style="--i:${i}"><div class="vv l"><span></span><i></i></div><div class="vl">${x.l}</div><div class="vv r"><i></i><span></span></div></div>`).join('')}</div>
    <div class="sgrid" style="margin-top:34px">${vsJos(d)}</div></section>`;
  vsLeaga();
  if (fara || LIN.matches) return vsPune(d, 0);
  vsJoaca(d);
}
/* comparația: datele, bucățile din care se face pagina și „meciul” (rândurile se joacă pe rând, iar punctele zboară la scor) */
let vsNr = 0; // crește la fiecare schimbare, ca un meci vechi să nu mai scrie peste cel nou
function vsDate(k1, k2) {
  const a1 = A[k1], a2 = A[k2];
  const m = a => { const s = aStats(a); const ys = a.projects.map(p => p.y); return { ...s, share: s.p ? s.pd / s.p : 0, sf: s.sd + s.fd, top: a.projects.filter(p => ['S', 'A'].includes(S.tiers[CK(p.id)])).length, y0: Math.min(...ys), y1: Math.max(...ys) }; };
  const m1 = m(a1), m2 = m(a2), pc = v => Math.round(v * 100) + '%', int = v => Math.round(v), ore = v => v.toFixed(1) + ' h';
  const R = [
    [_t('Cât ai ascultat din discografie'), m1.share, m2.share, pc, 1],
    [_t('Proiecte ascultate'), m1.pd, m2.pd, int, 1],
    [_t('Scor mediu'), m1.avg, m2.avg, pc, 1],
    [_t('Piese păstrate în total'), m1.kept, m2.kept, int, 1],
    [_t('Ore ascultate (proiecte)'), m1.min / 60, m2.min / 60, ore, 1],
    [_t('Single-uri și feat. bifate'), m1.sf, m2.sf, int, 1],
    [_t('Albume în tier S sau A'), m1.top, m2.top, int, 1],
    [_t('Mai ai de ascultat'), m1.leftMin / 60, m2.leftMin / 60, ore, 0],
    [_t('Proiecte în discografie'), m1.p, m2.p, int, 0],
    [_t('Activ (primul – ultimul proiect)'), `${m1.y0}–${m1.y1}`, `${m2.y0}–${m2.y1}`, null, 0]
  ].map(([l, v1, v2, f, comp]) => {
    const n1 = v1 ?? -1, n2 = v2 ?? -1, mx = Math.max(Math.abs(n1), Math.abs(n2), 1e-9), w = !comp || n1 === n2 ? 0 : n1 > n2 ? 1 : 2;
    return { l, v: [v1, v2], f, comp, w, b: comp ? [Math.max(0, n1) / mx * 100, Math.max(0, n2) / mx * 100] : [0, 0] };
  });
  return { k: [k1, k2], a: [a1, a2], R, s: [R.filter(x => x.w === 1).length, R.filter(x => x.w === 2).length] };
}
const vsLat = (d, n) => { const a = d.a[n - 1]; return `<div class="vside ${n === 2 ? 'r' : ''}" data-l="${n}" style="--c:${a.color}">${vsFata(a, n)}</div>`; };
const vsFata = (a, n) => `<span class="vbg" aria-hidden="true">${aThumb(a, 200)}</span><span class="inel" aria-hidden="true"><i></i></span><a class="vth" href="#/a/${a.key}" tabindex="-1" aria-hidden="true">${aThumb(a, 300)}</a><div class="vm"><a href="#/a/${a.key}" class="vn${a.name.length > 13 ? ' lung' : ''}">${esc(a.name)}</a><button class="vsel" data-vsel="${n}">${_t('schimbă artistul ▾')}</button></div><div class="vsc">0</div>`;
const vsOrb = (k1, k2) => `<a class="vbadge orb" href="#/vs/${k2}/${k1}" title="${_t('Schimbă părțile')}"><span>VS</span><small>⇄</small></a>`;
const vsVerdict = d => { const [x, y] = d.s, a = d.a[x > y ? 0 : 1]; return x === y ? _t('Egalitate. Mai ascultă ceva ca să decizi.') : _t('{a} câștigă {x}–{y} la tine în ladă.', { a: `<b style="color:${a.color}">${esc(a.name)}</b>`, x: Math.max(x, y), y: Math.min(x, y) }); };
function vsJos(d) {
  const [a1, a2] = d.a, best = a => a.projects.filter(p => pct(p) != null).sort((x, y) => pct(y) - pct(x)).slice(0, 4);
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const mentions = (it, b) => norm(`${it.w || ''} ${it.lead || ''}`).includes(norm(b.name));
  const links = [...a1.projects, ...a1.singles, ...a1.features].filter(x => mentions(x, a2)).concat([...a2.projects, ...a2.singles, ...a2.features].filter(x => mentions(x, a1)));
  const seen = new Set(); const shared = links.filter(x => { const k = norm(x.t); if (seen.has(k)) return false; seen.add(k); return true; }).sort((x, y) => y.y - x.y);
  const top = a => `<div class="box"><h3 style="color:${a.color}">Top ${esc(a.name)}</h3><p class="d">${_t('Cele mai bune scoruri ale tale')}</p><div class="vbest">${best(a).map(p => `<div class="res" data-open="${esc(p.id)}"><div class="rc">${cover(p, 300)}</div><b>${esc(p.t)}</b><span>${Math.round(pct(p) * 100)}%</span></div>`).join('') || `<p class="d">${_t('Încă nu ai scoruri.')}</p>`}</div></div>`;
  return top(a1) + top(a2) + `<div class="box w"><h3>${_t('Împreună')}</h3><p class="d">${_t('Proiecte, single-uri și featuring-uri unde apar amândoi')}</p>${shared.length ? `<div class="rows">${shared.map(row).join('')}</div>` : `<p class="d">${_t('N-am găsit nimic în care să apară amândoi.')}</p>`}</div>`;
}
function vsLeaga() {
  $$('[data-vsel]', app).forEach(b => b.onclick = e => { if (e.target.closest('.apop')) return; const side = +b.dataset.vsel, l = b.closest('.vside'), k = $('.vs', app).dataset.vs.split('/'), [k1, k2] = k; artPop(l, { host: l, exclude: side === 1 ? k2 : k1, sel: new Set([k[side - 1]]), onPick: x => location.hash = side === 1 ? `#/vs/${x}/${k2}` : `#/vs/${k1}/${x}` }); });
}
// un rând ajunge la valorile lui: barele cresc din mijloc, numerele curg de unde erau
function vsRand(e, x, d, ms) {
  $$('.vv', e).forEach((v, j) => {
    const sp = $('span', v), n = x.v[j], de = +sp.dataset.v || 0; v.style.setProperty('--c', d.a[j].color); v.classList.toggle('win', x.w === j + 1); $('i', v).style.width = x.b[j] + '%';
    const nr = sp._n = (sp._n || 0) + 1;
    if (n == null || !x.f) { const t = n == null ? '—' : n; if (ms && sp.textContent !== t) sp.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300 }); sp.textContent = t; sp.dataset.v = 0; return; }
    sp.dataset.v = n; if (!ms) { sp.textContent = x.f(n); return; }
    const t0 = performance.now(), f = t => { if (sp._n !== nr) return; const p = Math.min(1, Math.max(0, (t - t0) / ms)); sp.textContent = x.f(de + (n - de) * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(f); }; f(t0);
  });
}
// scorul mare, bara dintre cei doi și cine e în față
function vsScor(s, bum) {
  $$('.vside', app).forEach((l, j) => {
    const e = $('.vsc', l), v = String(s[j]); if (e.textContent !== v) { e.textContent = v; if (bum) e.animate([{ transform: 'scale(1.7)', filter: 'brightness(1.8)' }, { transform: 'none', filter: 'none' }], { duration: 480, easing: ARCJ }); }
  });
  const t = s[0] + s[1]; $('.vtug', app).style.setProperty('--sp', (t ? 50 + (s[0] - s[1]) / t * 42 : 50) + '%');
}
const vsCastig = s => $$('.vside', app).forEach((l, j) => l.classList.toggle('cast', s[j] > s[1 - j]));
function vsPune(d, ms) {
  { const V = $('.vs', app); V.style.setProperty('--c1', d.a[0].color); V.style.setProperty('--c2', d.a[1].color); } $$('.vr', app).forEach((e, i) => { e.classList.add('on'); vsRand(e, d.R[i], d, ms); });
  vsScor(d.s, ms); vsCastig(d.s); $('.vverdict', app).classList.add('on');
}
function vsJoaca(d) {
  const nr = vsNr, V = $('.vs', app), viu = () => vsNr === nr && V.isConnected, s = [0, 0], rows = $$('.vr', app), T0 = 560; V.classList.add('intra');
  vsScor(s);
  d.R.forEach((x, i) => setTimeout(() => {
    if (!viu()) return; const e = rows[i]; e.classList.add('on'); vsRand(e, x, d, 620); if (!x.w) return;
    const j = x.w - 1, gata = () => { if (!viu()) return; s[j]++; vsScor(s, 1); }, a = $$('.vv span', e)[j].getBoundingClientRect(), b = $$('.vsc', app)[j].getBoundingClientRect();
    if (a.top > innerHeight || b.bottom < 60) return setTimeout(gata, 420); // nu se vede drumul, deci doar crește scorul
    const p = document.createElement('i'), z = +getComputedStyle(document.documentElement).zoom || 1, X = a.left + a.width / 2, Y = a.top + a.height / 2, dx = (b.left + b.width / 2 - X) / z, dy = (b.top + b.height / 2 - Y) / z;
    p.className = 'vpct'; p.style.cssText = `left:${X / z}px;top:${Y / z}px;--c:${d.a[j].color}`; document.body.appendChild(p);
    const an = p.animate([{ transform: 'scale(.3)', opacity: 0 }, { transform: 'scale(1.3)', opacity: 1, offset: .2 }, { transform: `translate(${dx * .5 + (j ? 60 : -60)}px,${dy * .55}px) scale(1)`, opacity: 1, offset: .6 }, { transform: `translate(${dx}px,${dy}px) scale(.6)`, opacity: .9 }], { duration: 520, delay: 160, easing: 'cubic-bezier(.45,0,.4,1)', fill: 'both' });
    an.onfinish = () => { p.remove(); gata(); };
  }, T0 + i * 150));
  setTimeout(() => { if (!viu()) return; vsScor(d.s); vsCastig(d.s); $('.vverdict', app).classList.add('on'); }, T0 + d.R.length * 150 + 560);
}
// alt artist sau părțile schimbate: se mișcă doar ce diferă
function vsGo(k1, k2) {
  const V = $('.vs', app), [v1, v2] = V.dataset.vs.split('/'), d = vsDate(k1, k2), L = $$('.vside', V), nr = ++vsNr, inv = v1 === k2 && v2 === k1; V.dataset.vs = k1 + '/' + k2; V.classList.remove('intra'); $$('.vpct').forEach(e => e.remove());
  const pune = (l, i) => { const sc = $('.vsc', l).textContent, a = A[V.dataset.vs.split('/')[i]]; l.style.setProperty('--c', a.color); l.innerHTML = vsFata(a, i + 1); // artistul de acum, chiar dacă între timp s-a ales altul
     $('.vsc', l).textContent = sc; };
  $('.vbadge', V).setAttribute('href', `#/vs/${k2}/${k1}`);
  if (inv) {
    const r = L.map(l => l.getBoundingClientRect()), z = +getComputedStyle(document.documentElement).zoom || 1, dx = (r[1].left - r[0].left) / z, dy = (r[1].top - r[0].top) / z, sc = L.map(l => $('.vsc', l).textContent);
    L.forEach((l, i) => { pune(l, i); $('.vsc', l).textContent = sc[1 - i]; const g = i ? -1 : 1; l.style.zIndex = i ? 1 : 3; l.animate([{ transform: `translate(${g * dx}px,${g * dy}px)` }, { transform: `translate(${g * dx / 2}px,${g * dy / 2 + (i ? 26 : -26)}px) scale(${i ? .9 : 1.05})` }, { transform: 'none' }], { duration: 640, easing: 'cubic-bezier(.5,0,.2,1)' }).onfinish = () => { l.style.zIndex = ''; }; });
  } else [k1 !== v1, k2 !== v2].forEach((da, i) => {
    if (!da) return; const l = L[i], g = i ? -1 : 1; new Image().src = d.a[i].img || '';
    l.animate([{ transform: 'perspective(1200px)' }, { transform: `perspective(1200px) rotateY(${g * 90}deg)` }], { duration: 210, easing: 'cubic-bezier(.5,0,.9,.5)', fill: 'forwards' }).onfinish = function () { if (!l.isConnected) return; this.cancel(); pune(l, i); vsLeaga(); l.animate([{ transform: `perspective(1200px) rotateY(${-g * 90}deg)` }, { transform: `perspective(1200px) rotateY(${g * 8}deg)`, offset: .6 }, { transform: 'perspective(1200px)' }], { duration: 560, easing: 'cubic-bezier(.2,.7,.3,1)' }); };
  });
  vsLeaga(); L.forEach(l => l.classList.remove('cast'));
  $('.vbadge', V).animate([{ transform: 'none' }, { transform: `rotate(${inv ? 180 : 0}deg) scale(1.18)` }, { transform: `rotate(${inv ? 360 : 0}deg)` }], { duration: 640, easing: 'ease-in-out' });
  const ve = $('.vverdict', V), jos = $('.sgrid', V); ve.classList.remove('on'); jos.style.transition = 'opacity .2s'; jos.style.opacity = 0;
  setTimeout(() => { if (vsNr !== nr || !V.isConnected) return; ve.innerHTML = vsVerdict(d); jos.innerHTML = vsJos(d); jos.style.opacity = ''; vsPune(d, 700); }, inv ? 260 : 330);
}

/* ---------- vizitatori: se uită liber, contul apare doar când e nevoie de el ---------- */
const WHY = {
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
// fără cont merge tot ce ține de ladă; aici îi spun doar că stă în browserul ăsta și cum o păstrează
function guestDecor(pg) {
  if (!oaspete() || !['stats', 'top', 'vs'].includes(pg) || $('.gnote', app)) return;
  if (nrDone(S)) { if (pg !== 'vs') app.insertAdjacentHTML('afterbegin', `<div class="gnote"><span>${_t('Lada ta stă doar în browserul ăsta. Cu un cont gratuit nu se pierde și o ai pe orice dispozitiv.')}</span><button class="btn sm pri" data-act="join">${_t('Salvează-ți lada')}</button><button class="btn sm ghost" data-act="golesc">${_t('Șterge tot')}</button></div>`); }
  else if (pg === 'vs') app.insertAdjacentHTML('afterbegin', `<div class="gnote"><span>${_t('Bifează câteva albume și comparația arată și scorurile tale. Nu-ți trebuie cont.')}</span><a class="btn sm pri" href="#/start">${_t('Umple lada')}</a></div>`);
}
const LADAM = '<span class="stl" aria-hidden="true"><i></i><i></i><i></i><b>LADA</b></span>';
// primul ecran pentru cine n-a bifat încă nimic: ce face Lada, fără note publice, și lada cu câteva albume știute de toată lumea
const HLADA = ['eminem-p-album-the-eminem-show-2002', 'drake-p-album-take-care-2011', 'travis-scott-p-album-astroworld-2018', 'kendrick-lamar-p-album-damn-2017', 'kanye-west-p-album-graduation-2007'];
function heroNou(g) {
  const l = HLADA.map(id => ITEM[id]).filter(p => p && p.art), nr = L.artists.length;
  return `<section class="hero nou"><div><div class="kick">${_t('Trackerul tău personal de discografii rap')}</div><h1>Lada cu<br><em>discografii</em></h1>
      <p>${_t('Bifezi ce ai ascultat de la {n} de artiști, pui scorul tău și vezi ce îți mai rămâne. <b>Fără note publice și fără review-uri</b>, deci nu te influențează nimeni.', { n: nr })}</p>
      <div class="cta"><a class="btn pri" href="#/start">${_t('Umple-ți lada')}</a><button class="btn" data-act="pick">${ic.play} ${_t('Alege-mi un album')}</button></div>
      ${USER ? '' : `<p class="hmic">${_t('Gratuit, și nu-ți trebuie cont.')} <a href="#" data-act="login">${_t('Am deja cont')}</a></p>`}</div>
    <a class="ring hl" href="#/start" aria-label="${_t('Umple-ți lada')}">${l.map((p, i) => { const k = i - (l.length - 1) / 2; return `<span class="hc" style="--u:${k * 17}deg;--i:${i};--z:${9 - Math.abs(k)}">${cover(p, 300).replace('loading="lazy" ', '')}</span>`; }).join('')}<span class="hf"><i></i><b>LADA</b></span></a></section>
  <div class="kpis"><div class="kpi"><b>${nr}</b><span>${_t('artiști de hip-hop, rap și trap')}</span></div><div class="kpi"><b>${fmtN(g.p)}</b><span>${_t('albume, EP-uri, mixtape-uri')}</span></div><div class="kpi"><b>${fmtN(g.s + g.f)}</b><span>${_t('single-uri și featuring-uri')}</span></div><div class="kpi"><b>0</b><span>${_t('note publice, și așa rămâne')}</span></div></div>`;
}
function guestBand() { // a bifat ceva fără cont: îi spun unde stă lada și cum o păstrează
  const n = gStats().pd, are = nrDone(S); if (!oaspete() || !are) return '';
  try { const x = +localStorage.getItem('lada-gband-s') || 0; if (x && are < x + 10) return ''; } catch (e) {} // închisă: revine abia după încă 10 bife
  return `<div class="gband stband">${LADAM}<div class="gbt"><b>${n ? _n(n, 'Ai un album în ladă', 'Ai {n} albume în ladă', 'Ai {n} de albume în ladă') : _t('Lada ta a prins viață')}</b><span>${_t('Lada ta stă doar în browserul ăsta. Cu un cont gratuit nu se pierde și o ai pe orice dispozitiv.')}</span></div>
    <div class="gbb"><button class="btn pri" data-act="join">${_t('Salvează-ți lada')}</button><button class="btn ghost" data-act="login">${_t('Am deja cont')}</button></div>
    <button class="ib x" data-act="gbx" aria-label="${_t('Ascunde')}">${ic.x}</button></div>`;
}
function backSave() { try { localStorage.setItem('lada-back', JSON.stringify({ h: location.hash.startsWith('#/start') && nrDone(S) ? '#/' : location.hash, t: Date.now() })); } catch (e) {} }
function backGo() { try { const b = JSON.parse(localStorage.getItem('lada-back') || 'null'); localStorage.removeItem('lada-back'); if (b && Date.now() - b.t < 7200000 && b.h && b.h !== location.hash && b.h !== '#/') location.hash = b.h; } catch (e) {} }

/* ---------- onboarding & profil ---------- */
// Browserul din Instagram, TikTok, Facebook etc.: Google refuză logarea acolo (403 disallowed_useragent), deci trimitem omul în browserul lui sau la email.
const INAPP = (u => { const m = [['Instagram', /Instagram/], ['TikTok', /musical_ly|Bytedance|TikTok/i], ['Facebook', /FBAN|FBAV|FB_IAB/], ['LinkedIn', /LinkedInApp/], ['Snapchat', /Snapchat/], ['X', /Twitter for|TwitterAndroid/]].find(([, r]) => r.test(u)); return m ? m[0] : /Android.*; wv\)/.test(u) ? _t('aplicația asta') : ''; })(navigator.userAgent);
const ANDROID = /Android/.test(navigator.userAgent);
const inappBox = () => { const l = location.origin + location.pathname; return `<div class="inapp"><b>${esc(_t('Google nu te lasă să intri din {a}', { a: INAPP }))}</b><p>${ANDROID ? _t('Deschide site-ul în browserul tău, sau folosește emailul, care merge și aici.') : _t('Apasă pe meniul ··· și alege „Deschide în browser”, sau folosește emailul, care merge și aici.')}</p><div>${ANDROID ? `<a class="btn sm pri" href="intent://${location.host}${location.pathname}#Intent;scheme=https;action=android.intent.action.VIEW;category=android.intent.category.BROWSABLE;S.browser_fallback_url=${encodeURIComponent(l)};end">${_t('Deschide în browser')}</a>` : ''}<button class="btn sm" type="button" data-ob="copy">${_t('Copiază linkul')}</button></div></div>`; };
function onboarding(mode, why) {
  mode = mode || 'in';
  if (why !== undefined) onboarding.why = why; else if (!$('.onb', layer)) onboarding.why = '';
  why = onboarding.why || (mode === 'up' && oaspete() && nrDone(S) ? _t('Ce ai bifat până acum intră direct în contul tău.') : '');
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
    ${asteapta() ? `<button class="obpend" type="button" data-ob="pend">${ic.plic}<span><b>${_t('Mai ai un pas: confirmă emailul')}</b><small>${esc(asteapta().e)}</small></span></button>` : ''}
    <form class="aform" autocomplete="on">
      ${mode === 'up' ? `<input class="obi" name="name" placeholder="${_t('Cum să-ți spunem?')}" maxlength="24" autocomplete="nickname" required>` : ''}
      <input class="obi" name="email" type="email" placeholder="Email" autocomplete="email" required>
      ${mode !== 'reset' ? `<input class="obi" name="pass" type="password" placeholder="${mode === 'up' ? _t('Parolă (minim 8 caractere)') : _t('Parolă')}" minlength="${mode === 'up' ? 8 : 1}" autocomplete="${mode === 'up' ? 'new-password' : 'current-password'}" required>` : ''}
      <div class="amsg" id="aMsg" role="status"></div>
      <button class="btn pri" type="submit">${mode === 'up' ? _t('Fă-mi cont') : mode === 'reset' ? _t('Trimite-mi link de resetare') : _t('Intră')}</button>
    </form>
    <p class="obnote">${mode === 'in' ? `<a href="#" data-am="reset">${_t('Am uitat parola')}</a>` : mode === 'reset' ? `<a href="#" data-am="in">${_t('← Înapoi la login')}</a>` : _t('Îți trimitem un email de confirmare.')}</p>`
    : `<div class="amsg err" style="display:block">Site-ul nu e încă legat de Supabase (lipsește config.js). Pune adresa proiectului și cheia publică în config.js.</div>`}
  </div></div>`;
  document.body.style.overflow = 'hidden';
  const o = $('.onb', layer); if (!SB) return; let vazut = '';
  o.addEventListener('mousedown', e => { if (e.target === o) closeLayer(); });
  const msg = (t, ok) => { const m = $('#aMsg', o); m.textContent = t; m.className = 'amsg ' + (ok ? 'ok' : 'err'); m.style.display = t ? 'block' : 'none'; };
  o.addEventListener('click', async e => {
    if (e.target.closest('[data-obx]')) return closeLayer();
    const am = e.target.closest('[data-am]'); if (am) { e.preventDefault(); return onboarding(am.dataset.am); }
    if (e.target.closest('[data-ob="copy"]')) { const l = location.origin + location.pathname; try { await navigator.clipboard.writeText(l); toast(_t('Link copiat')); } catch (err) { prompt(_t('Copiază link-ul:'), l); } return; }
    if (e.target.closest('[data-ob="pend"]')) return confirma(asteapta().e);
    const co = e.target.closest('[data-ob="corect"]'); if (co) { $('.aform', o).elements.email.value = co.dataset.m; msg(''); $('button[type=submit]', o).focus(); return; }
    if (e.target.closest('[data-ob="google"]')) {
      const { error } = await SB.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin + location.pathname } });
      if (error) msg(error.message.includes('provider is not enabled') ? _t('Login-ul cu Google nu e activat încă în Supabase.') : error.message);
    }
  });
  $('.aform', o).onsubmit = async e => {
    e.preventDefault();
    const f = new FormData(e.target), email = (f.get('email') || '').trim(), pass = f.get('pass') || '', btn = $('button[type=submit]', o);
    if (mode === 'up' && email !== vazut) { // o literă greșită la domeniu și emailul nu mai ajunge niciodată
      const c = corecteaza(email); vazut = email;
      if (c) { msg(_t('Ai vrut să scrii {m}?', { m: c }) + ' '); const m = $('#aMsg', o); m.className = 'amsg info'; m.insertAdjacentHTML('beforeend', `<button class="btn sm pri" type="button" data-ob="corect" data-m="${esc(c)}">${_t('Da, corectează')}</button>`); return; }
    }
    btn.disabled = true; msg('');
    try {
      if (mode === 'up') {
        const { data, error } = await SB.auth.signUp({ email, password: pass, options: { data: { name: (f.get('name') || '').trim(), ...((b => b ? { lada: b } : {})(bagaj())) }, emailRedirectTo: location.origin + location.pathname } });
        if (error) throw error;
        if (!data.session) {
          if (data.user && data.user.identities && !data.user.identities.length) throw new Error('already registered'); // Supabase nu trimite nimic dacă emailul are deja cont
          pune(email, Date.now()); return confirma(email, pass, 'nou');
        }
      } else if (mode === 'reset') {
        const { error } = await SB.auth.resetPasswordForEmail(email, { redirectTo: location.origin + location.pathname });
        if (error) throw error;
        msg(_t('Dacă există un cont pe adresa asta, ai primit un email cu link de resetare.'), true);
      } else {
        const { error } = await SB.auth.signInWithPassword({ email, password: pass });
        if (error) throw error;
      }
    } catch (err) {
      if (/not confirmed/i.test(String(err.message || err))) { const a = asteapta(); if (!a || a.e !== email) pune(email, 0); return confirma(email, pass, 'login'); }
      msg(erCont(err));
    }
    btn.disabled = false;
  };
}
/* ---------- confirmarea emailului ---------- */
// ține minte 7 zile, doar pe dispozitivul ăsta, că emailul așteaptă confirmarea (e = adresa, t = când s-a trimis ultimul email, c = de când)
function asteapta() { try { const a = JSON.parse(localStorage.getItem('lada-confirm') || 'null'); if (a && a.e && Date.now() - a.c < 6048e5) return a; localStorage.removeItem('lada-confirm'); } catch (e) {} return null; }
function pune(e, t) { const a = asteapta(); try { localStorage.setItem('lada-confirm', JSON.stringify({ e, t, c: a && a.e === e ? a.c : Date.now() })); } catch (x) {} }
function erCont(err) {
  const m = String((err && err.message) || err), s = /after (\d+) sec/i.exec(m);
  return /Invalid login/i.test(m) ? _t('Email sau parolă greșită.') : /not confirmed/i.test(m) ? _t('Contul nu e confirmat. Verifică emailul (și Spam).') : /already registered/i.test(m) ? _t('Există deja un cont pe emailul ăsta. Intră în cont.') : /different from the old/i.test(m) ? _t('Alege o parolă diferită de cea veche.') : /Password should/i.test(m) ? _t('Parola e prea scurtă sau prea simplă.')
    : s ? _t('Mai așteaptă {n} secunde și încearcă din nou.', { n: s[1] }) : /rate limit/i.test(m) ? _t('S-au trimis prea multe emailuri deodată. Încearcă din nou peste câteva minute.') : /invalid format|is invalid/i.test(m) ? _t('Adresa de email nu pare bună.') : /fetch|network/i.test(m) ? _t('Nu merge conexiunea. Ești online?') : m;
}
const DOMGRES = { 'gmail.com': 'gmial.com gmal.com gamil.com gmai.com gmail.co gmail.cm gmail.om gmaill.com gnail.com gmil.com gmeil.com gmali.com gmail.ro', 'yahoo.com': 'yaho.com yahooo.com yahoo.co yahoo.cm yhaoo.com yhoo.com yahho.com', 'hotmail.com': 'hotmial.com hotmai.com hotmal.com hotmail.co', 'outlook.com': 'outlok.com outloook.com outlook.co', 'icloud.com': 'iclod.com icoud.com icloud.co iclould.com' };
function corecteaza(m) {
  const i = m.lastIndexOf('@'), d = m.slice(i + 1).toLowerCase(); if (i < 1) return '';
  const b = Object.keys(DOMGRES).find(k => DOMGRES[k].split(' ').includes(d)) || (/\.(con|cmo|ocm|comm)$/.test(d) ? d.replace(/\.\w+$/, '.com') : '');
  return b ? m.slice(0, i + 1) + b : '';
}
const cutia = m => { const d = m.split('@').pop().toLowerCase(); return TEL ? null : /^(gmail|googlemail)\.com$/.test(d) ? ['Gmail', 'https://mail.google.com/mail/u/0/#search/from%3Anoreply%40ladacudiscografii.com+in%3Aanywhere'] : /^(yahoo|ymail)\./.test(d) ? ['Yahoo Mail', 'https://mail.yahoo.com/'] : /^(outlook|hotmail|live|msn)\./.test(d) ? ['Outlook', 'https://outlook.live.com/mail/'] : /^(icloud|me|mac)\.com$/.test(d) ? ['iCloud Mail', 'https://www.icloud.com/mail'] : null; };
// fel: 'nou' (tocmai și-a făcut cont), 'login' (parola e bună, dar emailul neconfirmat), 'expirat' (linkul din email nu mai merge). Parola stă doar în memorie, cât e deschisă fereastra.
function confirma(email, pass, fel) {
  const exp = fel === 'expirat', cu = cutia(email || ''), A0 = asteapta();
  let pana = A0 && A0.e === email ? A0.t + 60000 : 0, ceas = 0, incerc = 0, ultima = 0;
  layer.innerHTML = `<div class="ovl onb"><div class="ob auth cfm"><button class="ib x obx" data-obx aria-label="${_t('Închide')}">${ic.x}</button>
    <div class="cfi${exp ? ' exp' : ''}" aria-hidden="true">${ic.plic}</div>
    <h1>${exp ? _t('Linkul nu<br><em>mai merge</em>') : _t('Verifică-ți<br><em>emailul</em>')}</h1>
    <p>${exp ? _t('A expirat sau a fost deja folosit. Dacă ți-ai confirmat emailul, intră direct în cont. Dacă nu, îți trimitem alt link.') : fel === 'nou' ? _t('Ți-am trimis un link pe {m}. Apasă pe el și contul e gata.', { m: `<b>${esc(email)}</b>` }) : _t('Contul tău există, mai trebuie doar să confirmi adresa {m}. Apasă pe linkul din emailul de la noi.', { m: `<b>${esc(email)}</b>` })}</p>
    <form class="aform">
      ${email ? '' : `<input class="obi" name="email" type="email" placeholder="Email" autocomplete="email" required>`}
      <div class="amsg" id="aMsg" role="status"></div>
      ${cu && !exp ? `<a class="btn pri" href="${cu[1]}" target="_blank" rel="noopener">${_t('Deschide {x}', { x: cu[0] })}</a>` : ''}
      ${exp ? `<button class="btn pri" type="button" data-am="in">${_t('Intră în cont')}</button>` : ''}
      <button class="btn" type="submit" id="cfT"></button>
    </form>
    ${exp ? '' : `<p class="cfs">${_t('Emailul vine de la {a}. Dacă nu-l vezi într-un minut, uită-te în Spam sau la Promoții.', { a: '<b>noreply@ladacudiscografii.com</b>' })}${pass ? ' ' + _t('După ce confirmi, întoarce-te aici și intri singur în cont.') : ''}</p>
    <p class="obnote"><a href="#" data-am="up">${_t('Am greșit adresa')}</a> · <a href="#" data-am="in">${_t('Intră în cont')}</a></p>`}
  </div></div>`;
  document.body.style.overflow = 'hidden';
  const o = $('.onb', layer), T = $('#cfT', o), viu = () => o.isConnected;
  const msg = (t, ok) => { const m = $('#aMsg', o); m.textContent = t; m.className = 'amsg ' + (ok ? 'ok' : 'err'); m.style.display = t ? 'block' : 'none'; };
  const bat = () => { if (!viu()) return clearInterval(ceas); const n = Math.ceil((pana - Date.now()) / 1000); T.disabled = n > 0; T.textContent = n > 0 ? _t('Trimite din nou ({n}s)', { n }) : exp ? _t('Trimite-mi alt link') : _t('Trimite din nou'); if (n <= 0) { clearInterval(ceas); ceas = 0; } };
  const porneste = () => { clearInterval(ceas); ceas = setInterval(bat, 500); bat(); }; porneste();
  o.addEventListener('mousedown', e => { if (e.target === o) closeLayer(); });
  o.addEventListener('click', e => {
    if (e.target.closest('[data-obx]')) return closeLayer();
    const am = e.target.closest('[data-am]'); if (!am) return;
    e.preventDefault(); if (am.dataset.am === 'up') { try { localStorage.removeItem('lada-confirm'); } catch (x) {} } onboarding(am.dataset.am, '');
  });
  $('.aform', o).onsubmit = async e => {
    e.preventDefault(); const inp = $('.obi', o), m = email || inp.value.trim(); T.disabled = true; msg('');
    const { error } = await SB.auth.resend({ type: 'signup', email: m, options: { emailRedirectTo: location.origin + location.pathname } }).catch(error => ({ error }));
    if (!viu()) return;
    if (error) { const s = /after (\d+) sec/i.exec(error.message || ''); msg(erCont(error)); pana = s ? Date.now() + s[1] * 1000 : 0; return porneste(); }
    pune(m, Date.now()); pana = Date.now() + 60000;
    msg(email && !exp ? _t('Am trimis alt email. Folosește linkul din cel mai nou.') : _t('Dacă adresa asta are un cont neconfirmat, i-am trimis alt link.'), true); porneste();
  };
  // confirmă pe alt dispozitiv sau în alt browser: când se întoarce aici, intră singur
  if (pass) {
    const vino = async () => {
      if (!viu() || USER || incerc > 14) { document.removeEventListener('visibilitychange', vino); removeEventListener('focus', vino); return; }
      if (document.hidden || Date.now() - ultima < 4000) return; ultima = Date.now(); incerc++;
      try { const { error } = await SB.auth.signInWithPassword({ email, password: pass }); if (error && /Invalid login/i.test(error.message)) incerc = 99; } catch (x) {}
    };
    ultima = Date.now(); document.addEventListener('visibilitychange', vino); addEventListener('focus', vino);
  }
}
// linkul din email, după ce știm dacă omul e deja în cont
async function linkEmail(ses) {
  if (!LINK || !SB) return;
  if (LINK.th) {
    const rec = LINK.tip === 'recovery', o = document.createElement('div'); o.className = 'cfw'; o.setAttribute('role', 'status'); o.innerHTML = `<span class="cfr"></span>${rec ? _t('Verific linkul…') : _t('Îți confirm emailul…')}`; document.body.appendChild(o);
    const { error } = await SB.auth.verifyOtp({ token_hash: LINK.th, type: LINK.tip }).catch(error => ({ error })); o.remove();
    if (!error) { if (!rec) toast(_t('Email confirmat')); return; }
    if (/fetch|network/i.test(error.message || '')) { layer.innerHTML = `<div class="ovl onb"><div class="ob auth cfm"><div class="cfi exp" aria-hidden="true">${ic.plic}</div><h1>${_t('Nu merge<br><em>conexiunea</em>')}</h1><p>${_t('N-am putut verifica linkul. Linkul e încă bun, mai încearcă o dată.')}</p><button class="btn pri" type="button">${_t('Încearcă din nou')}</button></div></div>`; $('.btn', layer).onclick = () => { layer.innerHTML = ''; linkEmail(ses); }; return; }
    if (ses) return toast(_t('Linkul nu mai merge, dar ești deja în cont'));
    if (rec) return onboarding('reset', _t('Linkul de resetare a expirat sau a fost deja folosit. Scrie emailul și îți trimitem altul.'));
    return confirma((asteapta() || {}).e, '', 'expirat');
  }
  if (LINK.er) {
    if (LINK.er === 'access_denied') return; // a apăsat „Anulează” la Google
    if (ses) return toast(_t('Linkul nu mai merge, dar ești deja în cont'));
    return LINK.er === 'otp_expired' ? confirma((asteapta() || {}).e, '', 'expirat') : onboarding('in', _t('Logarea n-a mers. Mai încearcă o dată.'));
  }
  if (ses) return;
  // linkul vechi (fără token_hash), deschis în alt browser decât cel din care s-a făcut contul: emailul e confirmat, dar aici nu poate intra singur
  if (LINK.cod) { const u = new URL(location.href); u.searchParams.delete('code'); try { history.replaceState(history.state, '', u.pathname + u.search + u.hash); } catch (e) {} }
  try { localStorage.removeItem('lada-confirm'); } catch (e) {}
  onboarding('in', _t('Linkul s-a deschis în alt browser. Dacă voiai să-ți confirmi emailul, e gata: intră cu adresa și parola ta.'));
}
function newPassword() {
  layer.innerHTML = `<div class="ovl onb" data-keep><div class="ob auth"><h1>${_t('Parolă nouă')}</h1><p>${_t('Alege o parolă nouă pentru cont.')}</p>
    <form class="aform"><input class="obi" name="pass" type="password" minlength="8" placeholder="${_t('Parola nouă (minim 8 caractere)')}" autocomplete="new-password" required><div class="amsg" id="aMsg"></div><button class="btn pri" type="submit">${_t('Salvează parola')}</button></form></div></div>`;
  document.body.style.overflow = 'hidden';
  $('.aform', layer).onsubmit = async e => { e.preventDefault(); const { error } = await SB.auth.updateUser({ password: new FormData(e.target).get('pass') }); if (error) { const m = $('#aMsg'); m.textContent = erCont(error); m.className = 'amsg err'; m.style.display = 'block'; } else { layer.innerHTML = ''; document.body.style.overflow = ''; toast(_t('Parola a fost schimbată')); } };
}
function openMe() {
  const m = me(); if (!m) return onboarding('in');
  const r = $('#bMe').getBoundingClientRect();
  const stTxt = _t({ ok: 'Sincronizat cu contul', wait: 'Se sincronizează…', off: 'Offline: se sincronizează când revine netul', err: 'Eroare la sincronizare, reîncerc' }[syncSt]);
  layer.innerHTML = `<div class="ovl" style="background:transparent;backdrop-filter:none;display:block"><div class="menu" style="top:${r.bottom + 8}px">
    <div class="mehead">${avHtml(m.name, m.avatar, 'big', '', m.user)}<div><b>${esc(m.name)}</b><small>${m.user ? '@' + esc(m.user) : esc(m.email || '')}</small></div></div>
    <div class="syl"><i class="sy ${syncSt}"></i>${stTxt}</div>
    ${m.user ? `<a href="#/u/${esc(m.user)}">${_t('Profilul meu')}</a><a href="#/prieteni">${_t('Prieteni')} <i class="frn" style="margin-left:auto"></i></a><a href="#/start">${_t('Umple lada rapid')}</a>` : ''}
    <button data-act="editprof">${m.user ? _t('Editează profilul și confidențialitatea') : _t('Fă-ți profilul')}</button>
    <hr>
    <button data-act="theme">${document.documentElement.dataset.theme === 'light' ? _t('Temă întunecată') : _t('Temă luminoasă')} <kbd style="margin-left:auto">L</kbd></button>
    <button data-act="sticla">${sticlaTxt()}</button>
    <button data-act="export">${_t('Salvează o copie a progresului (.json)')}</button>
    <label>${_t('Încarcă progresul dintr-un fișier')}<input type="file" accept=".json,application/json" id="imp" hidden></label>
    <button data-act="help" class="tast">${_t('Scurtături de la tastatură')} <kbd style="margin-left:auto">?</kbd></button>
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
    if (!confirm(_t('Ștergi TOT progresul din cont (bife, scoruri, tier list), pe toate dispozitivele? Nu se poate anula.'))) return;
    const r = Date.now(); S = fresh(); S.resetAt = r; snap(); save(); closeLayer(); refresh(); toast(_t('Progresul a fost șters'));
  }
}

/* ---------- profiluri (faza 1) ---------- */
let PROF = null, ADMIN = false, AUTHK = false;
const PRIV = [['progress', _t('Progres și statistici'), _t('Ce ai ascultat și câte ore')], ['tiers', _t('Tier list și scoruri'), _t('Tier list-ul și cât ai păstrat din fiecare album')], ['activity', _t('Activitate'), _t('Ce ai ascultat recent, în feed-ul prietenilor. Pe „Doar eu” nu ești numărat nici în topul anonim „Ce ascultă lumea”')], ['notes', _t('Notele de la albume'), _t('Ce scrii la „Notă” pe fiecare album')]];
const PDEF = { progress: 'friends', tiers: 'friends', activity: 'friends', notes: 'private', insta: 'friends' };
PRIV.push(['insta', 'Instagram', _t('Butonul spre contul tău de Instagram, dacă l-ai pus')]);
/* profil v2: culoare, favorite, Instagram, vitrina de insigne */
const PCOL = ['#5fd4ff', '#5fb4ff', '#8a7dff', '#c08cff', '#ff6ad5', '#ff5a6e', '#ff8a5b', '#ffa24c', '#ffd84c', '#7ee08a', '#2fd3a8', '#f1efe9'];
const okCol = c => /^#[0-9a-f]{6}$/.test(c || '') ? c : null;
const igName = v => { v = String(v || '').trim().toLowerCase(); const m = v.match(/instagram\.com\/([^/?#\s]+)/); if (m) v = m[1]; v = v.replace(/^@/, ''); return /^[a-z0-9._]{1,30}$/.test(v) ? v : null; };
const igLink = u => `https://www.instagram.com/${encodeURIComponent(u)}/`;
const IGI = '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.3" cy="6.7" r=".6" fill="currentColor"/></svg>';
const BTIERN = ['', _t('bronz'), _t('argint'), _t('aur'), _t('diamant')];
function medal(b, on, cls = '') { return `<span class="medal t${b.tier || 1} ${on ? 'on' : ''} ${cls}" style="--c:${b.c || 'var(--ac)'}" title="${esc(b.t)}${on ? '' : ' ' + _t('(blocată)')}"><span class="mi">${b.secret && !on ? '❔' : b.ic}</span></span>`; }
function vitrina(bl, unl, pins) { // insignele din vitrină: cele alese de om, altfel cele mai rare și mai noi
  const isOn = b => !!(unl[b.id] || b.cur >= b.max);
  const got = bl.filter(isOn), by = Object.fromEntries(got.map(b => [b.id, b]));
  const chosen = (Array.isArray(pins) ? pins : []).map(id => by[id]).filter(Boolean).slice(0, 3);
  if (chosen.length) return { list: chosen, auto: false };
  return { list: got.slice().sort((x, y) => (y.tier || 1) - (x.tier || 1) || String(unl[y.id] || '').localeCompare(String(unl[x.id] || ''))).slice(0, 3), auto: true };
}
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
function avHtml(name, url, cls = '', extra = '', user = '') { // user = username, pentru casca echipei pe tema „spatiu”
  const i = esc((name || '?').trim()[0] || '?').toUpperCase();
  const c = cls ? ' ' + cls : '';
  const pic = url ? `<img src="${esc(url)}" alt="" data-i="${i}" referrerpolicy="no-referrer">` : i;
  // .avh nu taie pălăria sezonieră; .av taie doar poza după forma avatarului (cerc / pătrat rotunjit)
  return `<span class="avh${c}${echCls(echOf(user))}"><span class="av${url ? ' img' : ''}${c}">${pic}</span>${extra}<i class="hat" aria-hidden="true"></i></span>`;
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
  // artistul și albumul preferat: două plăcuțe la fel, fiecare deschide lista ei
  const fTile = (tip, v) => v ? `<button type="button" class="fvb plin" data-fv="${tip}" style="--c:${A[tip === 'art' ? v : ITEM[v].a].color}"><i class="th">${tip === 'art' ? aThumb(A[v], 120) : cover(ITEM[v], 120)}</i><b>${esc(tip === 'art' ? A[v].name : ITEM[v].t)}${tip === 'alb' ? `<small>${esc(A[ITEM[v].a].name)}</small>` : ''}</b></button><button type="button" class="ib fvx" data-scot="${tip}" aria-label="${_t('Scoate')}" title="${_t('Scoate')}">${ic.x}</button>` : `<button type="button" class="fvb" data-fv="${tip}"><i class="th gol"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg></i><b>${tip === 'art' ? _t('Alege artistul') : _t('Alege albumul')}</b></button>`;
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
    <div class="pf"><span>${_t('Culoarea profilului')}</span><div class="pcol" id="pfCol">${PCOL.map(c => `<button type="button" class="cs ${fCol === c || (!fCol && c === HOMEC) ? 'on' : ''}" data-col="${c}" style="--sw:${c}" title="${c}"></button>`).join('')}<button type="button" class="cs cust ${fCol && !PCOL.includes(fCol) ? 'on' : ''}" id="pfColC" title="${_t('Altă culoare')}" aria-label="${_t('Altă culoare')}" aria-haspopup="dialog" aria-expanded="false" style="--sw:${fCol && !PCOL.includes(fCol) ? fCol : 'transparent'}"></button></div><div class="cal cul" id="pfCul" role="dialog" aria-label="${_t('Altă culoare')}" hidden></div></div>
    <div class="fav" id="pfFav"><div class="pf"><span>${_t('Artist preferat')}</span><div class="fv" id="pfArtW">${fTile('art', fArt)}</div></div><div class="pf"><span>${_t('Album preferat')}</span><div class="fv" id="pfAlbW">${fTile('alb', fAlb)}</div></div></div>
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
  culoare($('#pfColC', f), $('#pfCul', f), { val: () => fCol || HOMEC, alege: setCol });
  f.addEventListener('keydown', e => { if (e.key !== 'Escape') return; const c = !$('#pfCul', f).hidden, p = $('.apop', f); if (!c && !p) return; e.preventDefault(); e.stopPropagation(); if (c) $('#pfColC', f).click(); if (p) p.remove(); }); // Escape închide întâi tabelul deschis, nu tot formularul
  const pune = (tip, v) => { if (tip === 'art') fArt = v; else fAlb = v; const w = $(tip === 'art' ? '#pfArtW' : '#pfAlbW', f); w.innerHTML = fTile(tip, v); if (v && !LIN.matches) $('.fvb', w).animate([{ transform: 'scale(.94)' }, { transform: 'none' }], { duration: 420, easing: ARCJ }); $('.fvb', w).focus({ preventScroll: true }); };
  f.addEventListener('click', e => {
    const sw = e.target.closest('[data-col]'); if (sw) return setCol(sw.dataset.col === HOMEC ? '' : sw.dataset.col);
    const sc = e.target.closest('[data-scot]'); if (sc) return pune(sc.dataset.scot, ''); // numele „data-fx” e luat: nivelul de efecte stă pe <html>, deci closest() îl găsea la orice click
    const fv = e.target.closest('[data-fv]'); if (fv) {
      const tip = fv.dataset.fv, w = $('#pfFav', f), era = $('.apop', w); if (era) { era.remove(); if (era.dataset.tip === tip) return; }
      const box = tip === 'art' ? artPop(w, { host: w, sel: new Set([fArt]), onPick: k => pune('art', k) }) : albPop(w, { sel: fAlb, art: fArt, onPick: id => pune('alb', id) });
      box.dataset.tip = tip; box.scrollIntoView({ block: 'nearest', behavior: LIN.matches ? 'auto' : 'smooth' }); return;
    }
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
      toast(first ? _t('Bun venit, @{u}!', { u: PROF.username }) : _t('Profil salvat')); if (first) { loadFriends(); if (gStats().pd < 5 && !adopta.n) { XT.start0 = location.hash; location.hash === '#/start' ? route() : location.hash = '#/start'; return; } }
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
const SHI = [['s', _t('Statistici')], ['b', _t('Vitrina')], ['f', _t('Favorite')], ['t', 'Tier S'], ['r', _t('Ascultate recent')]].filter(x => INSIGNE || x[0] !== 'b');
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
  const tok = ++renderProfile.t;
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
      const bl = badgeList(), got = bl.filter(b => (O.unl || {})[b.id] || b.cur >= b.max);
      const recent = uq(Object.keys(O.checks).map(id => ITEM[id]).filter(it => it && it.kind === 'p' && (O.checks[CK(it.id)] || {}).done)).sort((x, y) => (O.checks[CK(y.id)].ts || 0) - (O.checks[CK(x.id)].ts || 0)).slice(0, 12);
      const tiers = showT ? TIERS.map(([t, c]) => [t, c, uq(Object.keys(O.tiers).filter(id => O.tiers[id] === t).map(id => ITEM[id]).filter(Boolean))]) : null;
      const notes = uq(Object.keys(O.checks).filter(id => O.checks[id].note && ITEM[id]).map(id => ITEM[id])).map(it => [it, O.checks[CK(it.id)]]).sort((x, y) => (y[1].ts || 0) - (x[1].ts || 0)).slice(0, 6);
      const vit = vitrina(bl, O.unl || {}, (O.meta || {}).pins);
      return { g, arts, bl, got, recent, tiers, notes, vit };
    });
    const g = R.g;
    body += `<div class="kpis pk4">
      <div class="kpi"><b>${g.pd}<small>/${g.p}</small></b><span>${_t('proiecte ascultate')}</span></div>
      <div class="kpi"><b>${fmtMin(g.min) || '0 min'}</b><span>${_t('de muzică (proiecte)')}</span></div>
      <div class="kpi"><b>${g.sd + g.fd}</b><span>${_t('single-uri și featuring-uri')}</span></div>
      ${INSIGNE ? `<div class="kpi"><b>${R.got.length}<small>/${R.bl.length}</small></b><span>${_t('insigne')}</span></div>` : `<div class="kpi"><b>${g.tot ? Math.round(g.kept / g.tot * 100) + '%' : '—'}</b><span>${_t('piese păstrate în medie')}</span></div>`}</div>`;
    if (INSIGNE && R.vit.list.length) body += `<div class="pvit"><div class="pvh"><h2 class="sec">${_t('Vitrina')}</h2>${mine ? `<button class="btn sm ghost" data-pa="pins">${R.vit.auto ? _t('📌 Alege ce arăți') : _t('📌 Schimbă')}</button>` : ''}</div>
      <div class="pvg">${R.vit.list.map(b => `<div class="pvb t${b.tier || 1}" style="--c:${b.c || pc}">${medal(b, true, 'xl')}<b>${esc(b.t)}</b><span>${esc(b.d)}</span><em>${BTIER[b.tier || 1]}</em></div>`).join('')}</div></div>`;
    if (R.recent.length && (mine || can.activity)) body += `<h2 class="sec">${_t('Ascultate recent')}</h2><div class="prec" id="prec">${R.recent.map(it => `<a class="prc" href="#/al/${esc(it.id)}" style="--c:${A[it.a].color}"><span class="cv">${cover(it, 200)}</span><b>${esc(it.t)}</b><span>${esc(A[it.a].name)}</span></a>`).join('')}</div>`;
    if (R.tiers) body += `<h2 class="sec">Tier list</h2>${R.tiers.some(x => x[2].length) ? `<div class="ptiers">${R.tiers.map(([t, c, L2]) => `<div class="ptr" style="--tc:${c}"><b>${t}</b><div>${L2.map(it => `<a href="#/al/${esc(it.id)}" title="${esc(it.t)} · ${esc(A[it.a].name)}">${cover(it, 120)}</a>`).join('') || '<em>—</em>'}</div></div>`).join('')}</div>` : `<p class="d">${_t('Încă nimic în tier list.')}</p>`}`;
    else body += lockCard(_t('Tier list-ul și scorurile'), P, can.tiers, true);
    if (R.notes.length) body += `<h2 class="sec">${_t('Note')}</h2><div class="pnotes">${R.notes.map(([it, c]) => `<a class="pnote" href="#/al/${esc(it.id)}" style="--c:${A[it.a].color}"><span class="cv">${cover(it, 120)}</span><span><b>${esc(it.t)}</b><small>${esc(A[it.a].name)}</small><q>${esc(c.note)}</q></span></a>`).join('')}</div>`;
    if (INSIGNE && R.got.length) {
      const byT = [4, 3, 2, 1].map(t => [t, R.got.filter(b => (b.tier || 1) === t)]).filter(x => x[1].length);
      body += `<h2 class="sec">${_t('Insigne')} <small>${_t('{a} din {b}', { a: R.got.length, b: R.bl.length })}</small></h2><div class="pcol2">${byT.map(([t, L2]) => `<div class="pct t${t}"><h4><i></i>${BTIER[t]} <small>${L2.length}</small></h4><div class="pcm">${L2.map((b, i) => `<span class="pcb ${i >= 10 ? 'x' : ''}" title="${esc(b.d)}">${medal(b, true)}<b>${esc(b.t)}</b></span>`).join('')}${L2.length > 10 ? `<button class="pcmore" data-pa="bmore">+${L2.length - 10}</button>` : ''}</div></div>`).join('')}</div>`;
    }
    if (!g.pd && !g.sd && !g.fd) body += `<div class="pempty"><b>${_t('Lada e goală deocamdată')}</b><p>${mine ? _t('Bifează primele albume și apar aici.') : _t('{n} n-a bifat încă nimic.', { n: esc(P.name) })}</p></div>`;
  } else body += lockCard(_t('Progresul'), P, can.progress);
  app.innerHTML = `<section class="prof" style="--ac:${pc}">
    <div class="phead">${avHtml(P.name, P.avatar, 'xl', '', P.username)}<div class="pht">
      <h1>${esc(P.name)}${P.verified ? VCHK : ''}</h1><p class="pu">@${esc(P.username)}${P.banned ? ` <span class="pban">${_t('suspendat')}</span>` : ''}</p>
      ${tagsHtml(P.tags)}${echPill(P.username)}
      ${P.bio ? `<p class="pbio">${esc(P.bio)}</p>` : ''}
      <p class="psince">${_t('Pe Lada din {d}', { d: fmtDate(String(P.since || '').slice(0, 10)) })}${P.friends != null ? ` · ${mine ? '<a href="#/prieteni">' : '<b>'}${_n(P.friends, '{n} prieten', '{n} prieteni', '{n} de prieteni')}${mine ? '</a>' : '</b>'}` : ''}</p>
      <div class="pact">${mine ? `<button class="btn sm pri" data-pa="edit">${_t('Editează profilul')}</button>` : ''}
        ${!mine && USER && PROF && P.rel ? frBtns(P.rel, P.id, P.username) : ''}
        ${!mine && USER && !PROF ? `<button class="btn sm pri" data-act="editprof">${_t('Fă-ți profil ca să-l adaugi')}</button>` : ''}
        ${P.instagram ? `<a class="btn sm ig" href="${igLink(P.instagram)}" target="_blank" rel="noopener nofollow">${IGI}<span>@${esc(P.instagram)}</span></a>` : ''}
        <button class="btn sm" data-pa="share"><svg viewBox="0 0 24 24"><path d="M12 3v13M7 8l5-5 5 5M5 14v6h14v-6"/></svg> ${_t('Distribuie')}</button>
        ${!mine && USER ? `<button class="btn sm ghost" data-pa="report">${_t('⚑ Raportează')}</button>` : ''}
        ${ADMIN && !mine ? `<button class="btn sm ghost danger" data-pa="${P.banned ? 'unban' : 'ban'}">${P.banned ? _t('Ridică ban-ul') : 'Ban'}</button>` : ''}</div>
    </div></div>
    ${mine ? `<div class="pmine">${_t('Tu vezi tot. Ceilalți văd:')} ${PRIV.map(([k, t]) => `<span>${_t(({ progress: 'Progres', tiers: 'Tier', activity: 'Activitate', notes: 'Notele', insta: 'Instagram' })[k] || k)}: <b>${PLV.find(x => x[0] === ((P.privacy || PDEF)[k] || PDEF[k]))[1]}</b></span>`).join('')} <a href="#" data-pa="edit">${_t('schimbă')}</a></div>` : ''}
    ${!USER ? `<div class="pcta"><span>${_t('Și tu poți avea lada ta: bifezi albume, faci tier list, vezi statistici.')}</span><button class="btn pri sm" data-pa="join">${_t('Fă-ți cont gratuit')}</button></div>` : ''}
    ${body}</section>`;
  randPlin($('#prec'));
  app.onclick = async e => {
    if (!location.hash.startsWith('#/u/')) return;
    const fb = e.target.closest('[data-fa]');
    if (fb) { e.preventDefault(); fb.disabled = true; await frAct(fb.dataset.fa, fb.dataset.fid, fb.dataset.fu); return renderProfile(P.username); }
    const b = e.target.closest('[data-pa]'); if (!b) return; e.preventDefault();
    const k = b.dataset.pa;
    if (k === 'edit') return openProfileEdit(false);
    if (k === 'pins') return openPins(P);
    if (k === 'bmore') { b.closest('.pcm').classList.add('open'); b.remove(); return; }
    if (k === 'join') return onboarding('up');
    if (k === 'share') return openShare(P);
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
// „Ascultate recent”: pe ecran mare un singur rând, pe telefon doar rânduri pline, oricâte coloane încap
function randPlin(g) {
  if (!g) return; const f = () => { const c = getComputedStyle(g).gridTemplateColumns.split(' ').length, n = g.children.length, k = innerWidth > 760 ? c : n > c ? n - n % c : n; [...g.children].forEach((e, i) => { e.hidden = i >= k; }); };
  f(); new ResizeObserver(f).observe(g);
}
function openPins(P) { // alege până la 3 insigne pentru vitrină (se salvează în progres, la meta.pins)
  const bl = badgeList(), unl = S.unl || {}, got = bl.filter(b => unl[b.id] || b.cur >= b.max);
  let sel = (vitrina(bl, unl, (S.meta || {}).pins).auto ? [] : (S.meta.pins || []).filter(id => got.some(b => b.id === id)));
  const o = openLayer(`<div class="dlg pins" style="width:min(720px,100%)"><button class="ib x" data-close>${ic.x}</button>
    <h2>${_t('Vitrina ta')}</h2><p class="d">${_t('Alege până la 3 insigne pe care le văd ceilalți primele pe profilul tău. Dacă nu alegi, arăt automat cele mai rare.')}</p>
    <div class="pin-g">${got.sort((x, y) => (y.tier || 1) - (x.tier || 1)).map(b => `<button class="pin ${sel.includes(b.id) ? 'on' : ''}" data-pin="${b.id}">${medal(b, true)}<b>${esc(b.t)}</b><small>${BTIER[b.tier || 1]}</small></button>`).join('')}</div>
    <div class="pfb"><button class="btn ghost" data-pin-auto>${_t('Automat')}</button><button class="btn pri" data-pin-ok>${_t('Salvează')}</button></div></div>`, okCol(P.color) || HOMEC);
  const upd = () => $$('[data-pin]', o).forEach(x => x.classList.toggle('on', sel.includes(x.dataset.pin)));
  o.addEventListener('click', e => {
    const b = e.target.closest('[data-pin]');
    if (b) { const id = b.dataset.pin; if (sel.includes(id)) sel = sel.filter(x => x !== id); else { if (sel.length >= 3) return toast(_t('Maxim 3 insigne în vitrină')); sel.push(id); } return upd(); }
    const auto = e.target.closest('[data-pin-auto]');
    if (auto || e.target.closest('[data-pin-ok]')) { S.meta = S.meta || {}; S.meta.pins = auto ? [] : sel.slice(0, 3); S.meta.pinsTs = Date.now(); save(); closeLayer(); toast(_t('Vitrina e salvată')); renderProfile(P.username); }
  });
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
  return `<div class="frw"><a href="#/u/${esc(f.username)}" class="frp">${avHtml(f.name, f.avatar, '', '', f.username)}<span><b><span class="nm">${esc(f.name)}</span>${f.verified ? VCHK : ''}</b><small>@${esc(f.username)}</small>${tg ? `<span class="frt">${tg}</span>` : ''}</span></a>${btns ? `<div class="frb">${frBtns(f.rel, f.id, f.username)}</div>` : ''}</div>`;
}
async function renderFriends() {
  feedN = 5; lbTot = false;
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
    if (e.target.closest('[data-fmore]')) return feedMai();
    if (e.target.closest('[data-lbt]')) { lbTot = !lbTot; return lbGo(); }
    const b = e.target.closest('[data-fa]'); if (!b) return; e.preventDefault();
    if (b.dataset.fa === 'copy') { try { await navigator.clipboard.writeText(profLink(PROF.username)); toast(_t('Link copiat')); } catch (err) { prompt(_t('Copiază link-ul:'), profLink(PROF.username)); } return; }
    b.disabled = true;
    await frAct(b.dataset.fa, b.dataset.fid, b.dataset.fu);
    if (location.hash === '#/prieteni') { const y = scrollY; draw(); window.scrollTo({ top: y, behavior: 'instant' }); }
  };
  bindLb(app);
  await Promise.all([loadFriends(), loadFeed(true)]); if (location.hash === '#/prieteni') { const y = scrollY; draw(); window.scrollTo({ top: y, behavior: 'instant' }); }
}
let feedN = 5;
function feedHtml() {
  const ev = feedEvents(feedN + 1);
  if (ev.length) return ev.slice(0, feedN).map(evHtml).join('') + (ev.length > feedN && feedN < 20 ? `<button class="btn sm fmore" data-fmore>${_t('Mai multe')}</button>` : '');
  return FR.some(f => f.rel === 'friends') ? `<p class="d">${_t('Prietenii tăi n-au bifat nimic de curând (sau își țin activitatea privată).')}</p>` : `<p class="d">${_t('Aici apare ce ascultă prietenii tăi. Adaugă câțiva mai jos.')}</p>`;
}

// cele noi intră pe rând sub cele de acum, iar lista crește lin
function feedMai() {
  const B = $('#fdx'), n0 = $$('.fev', B).length; feedN = Math.min(20, feedN + 5);
  mareste(B, () => { const t = document.createElement('div'); t.innerHTML = feedHtml(); const b = $('.fmore', B); if (b) b.remove(); [...t.children].slice(n0).forEach((e, i) => { B.append(e); if (!LIN.matches) e.animate([{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'none' }], { duration: 480, delay: 60 + i * 60, easing: ARCJ, fill: 'backwards' }); }); }, 560);
}

/* ---------- feed și clasament (faza 3–4) ---------- */
let FEED = null, feedT = 0, lbPer = 'month', lbMet = 'p', lbTot = false;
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
    <a class="fev-av" href="#/u/${esc(e.p.username)}">${avHtml(e.p.name, e.p.avatar, '', '', e.p.username)}</a>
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
const LBN = 5, lbNr = v => lbMet === 'p' ? String(v) : v.toFixed(1).replace(/\.0$/, '') + ' h';
// primii 5 cu ceva bifat, plus tu, dacă ești mai jos; restul se văd la „Arată toți”
function lbVede() {
  const R = lbRows().map((r, i) => ({ ...r, i })).filter(r => r.v || r.p.me), alt = R.some(r => !r.p.me);
  return { R, alt, V: lbTot ? R : R.filter((r, k) => k < LBN || r.p.me), mx: Math.max(1, ...R.map(r => r.v)) };
}
const lbRand = r => `<a class="lbr" data-u="${esc(r.p.username)}" href="#/u/${esc(r.p.username)}"><span class="lbn"></span>${avHtml(r.p.name, r.p.avatar, '', '', r.p.username)}<b>${esc(r.p.me ? _t('Tu') : r.p.name)}</b><span class="bar"><i style="width:0"></i></span><em></em></a>`;
function lbPune(e, r, mx) { $('.lbn', e).textContent = ['🥇', '🥈', '🥉'][r.i] || r.i + 1; $('.bar i', e).style.width = r.v / mx * 100 + '%'; $('em', e).textContent = lbNr(r.v); e.classList.toggle('mine', !!r.p.me); e.classList.toggle('sar', !lbTot && r.i >= LBN) }
function lbHtml() {
  return `<div class="lbh"><div class="seg" data-lbp>${[['month', _t('Luna asta')], ['all', _t('Total')]].map(([v, l]) => `<button data-v="${v}" class="${lbPer === v ? 'on' : ''}">${l}</button>`).join('')}</div>
    <div class="seg" data-lbm>${[['p', _t('Proiecte')], ['h', _t('Ore')]].map(([v, l]) => `<button data-v="${v}" class="${lbMet === v ? 'on' : ''}">${l}</button>`).join('')}</div></div><div id="lbC">${lbCorp()}</div>`;
}
function lbCorp() {
  if (feedPeople().filter(p => p.prog).length < 2) return `<p class="d">${_t('Clasamentul apare când ai prieteni care își arată progresul.')}</p>`;
  const { R, alt, V, mx } = lbVede(); if (!alt && !R.some(r => r.v)) return `<p class="d">${_t('Nimeni n-a bifat încă nimic aici.')}</p>`;
  const t = document.createElement('div'); t.innerHTML = `<div class="lb">${V.map(lbRand).join('')}</div>${R.length > V.length || lbTot && R.length > LBN ? `<button class="btn sm lbt" data-lbt aria-expanded="${lbTot}">${lbTot ? _t('Mai puțini') : _t('Arată toți ({n})', { n: R.length })}</button>` : ''}`;
  $$('.lbr', t).forEach((e, i) => lbPune(e, V[i], mx)); return t.innerHTML;
}
// alt clasament: fiecare rând alunecă la locul lui nou, barele și cifrele curg, iar lista crește sau se strânge lin
function lbGo() {
  const C = $('#lbC'), B = C && $('.lb', C); if (!C) return; if (!B || LIN.matches) { mareste(C, () => { C.innerHTML = lbCorp(); }); return; }
  const v = new Map($$('.lbr', B).map(e => [e.dataset.u, { e, y: e.offsetTop, w: $('.bar i', e).style.width, n: parseFloat($('em', e).textContent.replace(',', '.')) || 0 }]));
  mareste(C, () => {
    C.innerHTML = lbCorp(); const N = $('.lb', C); if (!N) return; let k = 0;
    $$('.lbr', N).forEach(e => {
      const o = v.get(e.dataset.u), y = e.offsetTop, i = $('.bar i', e), em = $('em', e), la = em.textContent;
      if (o) { v.delete(e.dataset.u); const a = $('.avh', e), b = $('.avh', o.e); if (a && b) a.replaceWith(b); } // aceeași poză, ca să nu clipească
      e.animate([o ? { transform: `translateY(${o.y - y}px)` } : { transform: 'translateY(22px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 620, delay: o ? 0 : 90 + Math.min(k++, 14) * 45, easing: ARCJ, fill: 'backwards' });
      if (o && Math.abs(o.y - y) > 1) { e.style.zIndex = o.y > y ? 3 : 1; e.style.position = 'relative'; }
      i.animate([{ width: o ? o.w : '0%' }, { width: i.style.width }], { duration: 760, easing: ARCJ, fill: 'backwards' });
      const de = o ? o.n : 0, spre = parseFloat(la) || 0, h = lbMet === 'h', t0 = performance.now(); if (de === spre) return;
      const f = t => { if (!em.isConnected) return; const q = Math.min(1, Math.max(0, (t - t0) / 620)), x = de + (spre - de) * (1 - Math.pow(1 - q, 3)); em.textContent = q < 1 ? (h ? x.toFixed(1) + ' h' : String(Math.round(x))) : la; if (q < 1) requestAnimationFrame(f); }; f(t0); requestAnimationFrame(f);
    });
    v.forEach(({ e, y }) => { e.classList.add('pleaca'); e.style.top = y + 'px'; N.append(e); e.animate([{ opacity: 1 }, { opacity: 0, transform: 'scale(.97)' }], { duration: 260, easing: 'ease-out', fill: 'forwards' }).onfinish = () => e.remove(); });
  }, 620);
}
function bindLb(root) {
  if (root.dataset.lb) return; root.dataset.lb = 1;
  root.addEventListener('click', e => {
    const b = e.target.closest('[data-lbp] button,[data-lbm] button'); if (!b || b.classList.contains('on')) return;
    if (b.closest('[data-lbp]')) lbPer = b.dataset.v; else lbMet = b.dataset.v;
    $$('button', b.parentNode).forEach(x => x.classList.toggle('on', x === b)); lbGo();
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
  box.innerHTML = `<div class="alfr-in"><span class="avs">${who.slice(0, 5).map(p => `<a href="#/u/${esc(p.username)}" title="${esc(p.name)}">${avHtml(p.name, p.avatar, '', '', p.username)}</a>`).join('')}</span><span>${who.length === 1 ? _t('{n} l-a ascultat', { n: `<b>${esc(who[0].name)}</b>` }) : _n(who.length - 1, '{who} și încă {n} prieten l-au ascultat', '{who} și încă {n} prieteni l-au ascultat', '{who} și încă {n} de prieteni l-au ascultat').replace('{who}', `<b>${esc(who[0].name)}</b>`)}</span></div>`;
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

/* ---------- insigne ---------- */
function badgeList() {
  const g = gStats();
  const pd = uq(L.artists.flatMap(a => a.projects.filter(p => done(p.id))));
  const pcts = pd.map(pct).filter(x => x != null);
  const tiers = Object.keys(S.tiers).filter(id => ITEM[id]);
  const B = S.blind || {}, M = S.meta || {};
  const ck = Object.entries(S.checks).filter(([id, c]) => c.done && ITEM[id]);
  const night = ck.filter(([, c]) => c.ts && new Date(c.ts).getHours() < 5).length;
  const perDay = {}; ck.filter(([id, c]) => ITEM[id].kind === 'p' && (c.date || c.ts)).forEach(([, c]) => { const k = c.date || ymd(new Date(c.ts)); perDay[k] = (perDay[k] || 0) + 1; });
  const binge = Math.max(0, ...Object.values(perDay));
  const perArt = Math.max(0, ...L.artists.map(a => a.projects.filter(p => done(p.id)).length));
  const tourist = L.artists.filter(a => a.projects.some(p => done(p.id))).length;
  // [id, icon, titlu, descriere, curent, țintă, categorie, raritate(1-4), secretă]
  const list = [
    ['first', '🎧', 'Primul disc', 'Bifează primul proiect', g.pd, 1, 'asc', 1],
    ['p10', '💿', 'Colecționar', '10 proiecte ascultate', g.pd, 10, 'asc', 1],
    ['p25', '📀', 'Raft plin', '25 de proiecte ascultate', g.pd, 25, 'asc', 2],
    ['p50', '🗄️', 'Arhivar', '50 de proiecte ascultate', g.pd, 50, 'asc', 2],
    ['p100', '🏛️', 'Muzeu', '100 de proiecte ascultate', g.pd, 100, 'asc', 3],
    ['p250', '🌌', 'Biblioteca din Alexandria', '250 de proiecte ascultate', g.pd, 250, 'asc', 4],
    ['h10', '⏱️', '10 ore', '10 ore de proiecte ascultate', Math.floor(g.min / 60), 10, 'ore', 1],
    ['h24', '🌙', 'O zi întreagă', '24 de ore de proiecte ascultate', Math.floor(g.min / 60), 24, 'ore', 2],
    ['h50', '🔋', 'Maratonist', '50 de ore de proiecte ascultate', Math.floor(g.min / 60), 50, 'ore', 3],
    ['h100', '🌍', 'Turneu mondial', '100 de ore de proiecte ascultate', Math.floor(g.min / 60), 100, 'ore', 4],
    ['perf1', '💯', 'Fără skip', 'Un album cu toate piesele păstrate', pcts.filter(x => x >= 1).length, 1, 'gust', 1],
    ['perf5', '✨', 'Gust impecabil', '5 albume cu toate piesele păstrate', pcts.filter(x => x >= 1).length, 5, 'gust', 3],
    ['critic', '🧊', 'Critic dur', 'Un album cu sub 40% piese păstrate', pcts.filter(x => x < .4).length, 1, 'gust', 2],
    ['tier10', '🏆', 'Tier master', '10 albume puse în tier list', tiers.length, 10, 'gust', 2],
    ['tierS', '👑', 'Doar legende', '3 albume în tier S', tiers.filter(id => S.tiers[CK(id)] === 'S').length, 3, 'gust', 2],
    ['sf50', '🎯', 'Vânător de single-uri', '50 de single-uri și featuring-uri bifate', g.sd + g.fd, 50, 'sf', 2],
    ['sf200', '📻', 'Radio ambulant', '200 de single-uri și featuring-uri bifate', g.sd + g.fd, 200, 'sf', 3],
    ['sf500', '🛰️', 'Antena satelit', '500 de single-uri și featuring-uri bifate', g.sd + g.fd, 500, 'sf', 4],
    ['old', '🦕', 'Arheolog', 'Un proiect de dinainte de 2012', pd.filter(p => p.y < 2012).length, 1, 'expl', 2],
    ['fresh', '📅', 'La zi', 'Toate proiectele din {y} ale unui artist', L.artists.filter(a => { const n = a.projects.filter(p => p.y === YEAR); return n.length && n.every(p => done(p.id)); }).length, 1, 'expl', 2],
    ['tour', '🧳', 'Turistul', 'Câte un proiect de la fiecare din cei {n} artiști', tourist, L.artists.length, 'expl', 3],
    ['pick3', '🎲', 'Lasă soarta', 'Folosește „Alege-mi ce să ascult” de 3 ori', M.picks || 0, 3, 'expl', 1],
    ['vs', '⚔️', 'Duelist', 'Compară doi artiști', M.vs || 0, 1, 'expl', 1],
    ['bl10', '👂', 'Ureche fină', '10 răspunsuri corecte în blind test', B.correct || 0, 10, 'blind', 1],
    ['bl50', '🎼', 'Shazam uman', '50 de răspunsuri corecte în blind test', B.correct || 0, 50, 'blind', 2],
    ['st5', '🔥', 'În formă', '5 răspunsuri corecte la rând', B.streakBest || 0, 5, 'blind', 2],
    ['st10', '☄️', 'De neoprit', '10 răspunsuri corecte la rând', B.streakBest || 0, 10, 'blind', 3],
    ['bl6k', '🧠', 'Enciclopedie', 'Peste 6.000 de puncte într-un joc', B.best || 0, 6000, 'blind', 4],
    ['night', '🦉', 'Bufnița', 'Ai bifat ceva între miezul nopții și 5 dimineața', night, 1, 'sec', 2, 1],
    ['binge', '🍿', 'Binge', '3 proiecte ascultate în aceeași zi', binge, 3, 'sec', 2, 1],
    ['loyal', '🫡', 'Fan devotat', '10 proiecte de la același artist', perArt, 10, 'sec', 3, 1],
  ].map(([id, ic2, t, d, cur, max, cat, tier, secret]) => ({ id, ic: ic2, t: _t(t), d: _t(d, { n: L.artists.length, y: YEAR }), cur: Math.min(cur, max), max, cat, tier, secret: !!secret }));
  L.artists.forEach(a => {
    const s = aStats(a);
    list.push({ id: 'half-' + a.key, ic: '🌗', t: _t('Jumătate din {a}', { a: a.name }), d: _t('50% din proiectele lui {a}', { a: a.name }), cur: Math.min(s.pd, Math.ceil(s.p / 2)), max: Math.ceil(s.p / 2), c: a.color, cat: 'art', a: a.key, tier: 2 });
    list.push({ id: 'all-' + a.key, ic: '🏁', t: _t('Discografia lui {a}', { a: a.name }), d: _t('Ai ascultat toate proiectele lui {a}', { a: a.name }), cur: s.pd, max: s.p, c: a.color, cat: 'art', a: a.key, tier: 4 });
  });
  return list;
}
let bT = null;
function queueBadges() { clearTimeout(bT); bT = setTimeout(checkBadges, 350); }
function checkBadges() {
  if (!me()) return;
  const list = badgeList(), first = !S.unl;
  S.unl = S.unl || {};
  const fresh = list.filter(b => b.cur >= b.max && b.max > 0 && !S.unl[b.id]);
  if (!fresh.length) { if (first) save(); return; }
  fresh.forEach(b => S.unl[b.id] = today());
  save();
  if (!first && INSIGNE) fresh.slice(0, 3).forEach((b, i) => setTimeout(() => badgePop(b), i * 2600));
}
function badgePop(b) {
  const el = document.createElement('div'); el.className = 'bpop'; el.style.setProperty('--c', b.c || 'var(--ac)');
  el.innerHTML = `<span class="bi">${b.ic}</span><span><small>${_t('Insignă nouă')}</small><b>${esc(b.t)}</b><em>${esc(b.d)}</em></span>`;
  el.onclick = () => { location.hash = '#/insigne'; el.remove(); };
  document.body.appendChild(el);
  const r = el.getBoundingClientRect(); confetti(r.left + 40, r.top + 30, '#ffd84c');
  setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 500); }, 4200);
}
const BCATS = [['asc', 'Ascultare', 'Câte proiecte ai bifat'], ['ore', 'Ore', 'Cât timp ai stat cu căștile pe urechi'], ['gust', 'Gust', 'Scoruri și tier list'], ['sf', 'Single-uri', 'Single-uri și featuring-uri'], ['expl', 'Explorare', 'Prin toată lada'], ['blind', 'Blind test', 'Cât de bine recunoști piesele'], ['sec', 'Secrete', 'Le afli doar când le deblochezi']].map(([k, t, d]) => [k, _t(t), _t(d)]);
const BTIER = ['', _t('Bronz'), _t('Argint'), _t('Aur'), _t('Diamant')];
let bFilter = 'all';
function renderBadges() {
  const list = badgeList(); S.unl = S.unl || {};
  const isOn = b => !!(S.unl[b.id] || b.cur >= b.max);
  const main = list.filter(b => b.cat !== 'art'), arts = list.filter(b => b.cat === 'art');
  const got = list.filter(isOn), share = got.length / list.length;
  const near = main.filter(b => !isOn(b) && !b.secret && b.cur > 0).sort((x, y) => y.cur / y.max - x.cur / x.max).slice(0, 3);
  const tierCnt = [1, 2, 3, 4].map(t => got.filter(b => b.tier === t).length);
  const show = b => bFilter === 'all' || (bFilter === 'on' ? isOn(b) : !isOn(b));
  const cardH = (b, i) => { const on = isOn(b), hid = b.secret && !on; return `<div class="bdg t${b.tier || 1} ${on ? 'on' : ''} ${hid ? 'hid' : ''}" data-b="${b.id}" style="--c:${b.c || 'var(--ac)'};--i:${Math.min(i, 30)}"><div class="bin">
      <div class="bf">${medal(b, on, 'lg')}<b>${hid ? '???' : esc(b.t)}</b><span class="bd">${hid ? _t('Insignă secretă. Continuă să asculți.') : esc(b.d)}</span>
        ${on ? `<span class="bdt">${_t('deblocată')}${S.unl[b.id] ? ' · ' + fmtDate(S.unl[b.id]) : ''}</span>` : hid ? `<span class="bdt">${_t('secretă')}</span>` : `<span class="bar"><i style="width:${b.cur / b.max * 100}%"></i></span><span class="bdt">${b.cur.toLocaleString(LOC)}/${b.max.toLocaleString(LOC)}</span>`}<span class="rar">${BTIER[b.tier || 1]}</span></div>
      <div class="bk">${medal(b, on)}<b>${hid ? '???' : esc(b.t)}</b><p>${hid ? _t('Nu-ți spun cum se ia. Asta e ideea.') : esc(b.d)}</p><p class="bk2">${on ? (S.unl[b.id] ? _t('Ai luat-o pe {d}.', { d: fmtDate(S.unl[b.id]) }) : _t('Ai luat-o.')) + ' ' + _t('Raritate: <b>{r}</b>.', { r: BTIER[b.tier || 1] }) : hid ? _t('Raritate: {r}.', { r: BTIER[b.tier || 1] }) : _t('Mai ai <b>{n}</b> până la ea.', { n: fmtN(b.max - b.cur) }) + ' ' + _t('Raritate: <b>{r}</b>.', { r: BTIER[b.tier || 1] })}</p></div>
    </div></div>`; };
  app.innerHTML = `<section class="ins">
    <div class="ins-hero">
      <div class="ins-ring">${ringSvg(share, '#ffd84c')}<div class="rc"><b>${got.length}</b><span>${_t('din {n}<br>insigne', { n: list.length })}</span></div></div>
      <div class="ins-txt"><h1 class="pt" style="margin:0">${_t('Insigne')}</h1><p>${_t('Se deblochează singure când bifezi, dai scoruri sau joci blind test. Apasă pe o insignă ca s-o întorci.')}</p>
        <div class="ins-tiers">${tierCnt.map((n, i) => `<span class="tt t${i + 1}"><i></i>${n} ${BTIER[i + 1].toLowerCase()}</span>`).join('')}</div></div>
      ${near.length ? `<div class="ins-near"><h4 class="bh">${_t('Aproape')}</h4>${near.map(b => `<div class="nr" data-b="${b.id}"><span>${b.ic}</span><div><b>${esc(b.t)}</b><span class="bar"><i style="width:${b.cur / b.max * 100}%"></i></span><small>${b.cur}/${b.max} · ${esc(b.d)}</small></div></div>`).join('')}</div>` : ''}
    </div>
    <div class="ins-f"><div class="seg">${[['all', _t('Toate')], ['on', _t('Deblocate')], ['off', _t('De deblocat')]].map(([k, l]) => `<button data-bfl="${k}" class="${bFilter === k ? 'on' : ''}">${l}</button>`).join('')}</div></div>
    ${BCATS.map(([c, t, d]) => { const L2 = main.filter(b => b.cat === c && show(b)); return L2.length ? `<h2 class="sec">${t} <small>${d} · ${main.filter(b => b.cat === c && isOn(b)).length}/${main.filter(b => b.cat === c).length}</small></h2><div class="bgrid">${L2.map(cardH).join('')}</div>` : ''; }).join('')}
    <h2 class="sec">${_t('Artiști')} <small>${_t('jumătate din discografie, apoi toată')}</small></h2>
    <div class="artb">${L.artists.map(a => { const h = arts.find(b => b.id === 'half-' + a.key), f = arts.find(b => b.id === 'all-' + a.key); if ((bFilter === 'on' && !isOn(h)) || (bFilter === 'off' && isOn(f))) return ''; const pc2 = f.max ? f.cur / f.max : 0; return `<a class="abr ${isOn(f) ? 'full' : isOn(h) ? 'half' : ''}" href="#/a/${a.key}" style="--c:${a.color}"><span class="th">${aThumb(a)}</span><div><b>${esc(a.name)}</b><div class="trk2"><i style="width:${pc2 * 100}%"></i><em class="n1 ${isOn(h) ? 'on' : ''}" title="${esc(h.t)}">🌗</em><em class="n2 ${isOn(f) ? 'on' : ''}" title="${esc(f.t)}">🏁</em></div><small>${_t('{a}/{b} proiecte', { a: f.cur, b: f.max })}</small></div></a>`; }).join('')}</div>
  </section>`;
  $$('.bdg').forEach(el => {
    el.onclick = () => el.classList.toggle('flip');
    el.onpointermove = e => { const r = el.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; el.style.setProperty('--rx', (-y * 14).toFixed(1) + 'deg'); el.style.setProperty('--ry', (x * 16).toFixed(1) + 'deg'); el.style.setProperty('--mx', ((x + .5) * 100).toFixed(0) + '%'); };
    el.onpointerleave = () => { el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg'); };
  });
  $$('.nr').forEach(el => el.onclick = () => { const t = $(`.bdg[data-b="${el.dataset.b}"]`); if (t) { t.scrollIntoView({ behavior: 'smooth', block: 'center' }); t.classList.add('pulse'); setTimeout(() => t.classList.remove('pulse'), 1400); } });
  $$('[data-bfl]').forEach(b => b.onclick = () => { bFilter = b.dataset.bfl; renderBadges(); });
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
/* ---------- duelul (public/extra.js) și pornirea rapidă (public/start.js): se încarcă doar când e nevoie ---------- */
const XT = {
  get S() { return S; }, get USER() { return USER; }, get VOL() { return VOL; }, en: LANG === 'en', L, A, ITEM, app, $, $$, _t, _n, esc, cover, aThumb, ic, CK, uq, done, toast, confetti, hasPv, okCol, au, accent, coverColor, size, paleta, ARCJ, numara, loadA, trkReady, unlockAudio, save, fmtMin,
  taste: [], start0: '', // taste: scurtăturile modulelor; start0: pagina pe care erai când ți-ai făcut cont
  alegeDin(l) { pickSet.arts = new Set(l); pickSet.seen.clear(); pickPending = 'go'; location.hash = '#/'; },
  puneTier(T) { for (const id in T) S.tiers[CK(id)] = T[id]; save(); },
  arataCard(blob, fn, t, c, link) { arataCard({ t, alt: t, d: _t('Pentru story pe Instagram sau TikTok. Pune și link-ul ca sticker.'), c, fn, link, ia: async () => blob }); }
};
const XI = {}, xP = {};
function modul(n) { // n.js + n.css, o singură dată
  if (xP[n]) return xP[n];
  const pune = (t, o) => new Promise((ok, no) => { const e = document.createElement(t); Object.assign(e, o); e.onload = ok; e.onerror = no; document.head.appendChild(e); });
  return xP[n] = Promise.all([pune('script', { src: `/${n}.js` }), pune('link', { rel: 'stylesheet', href: `/${n}.css` })]).then(() => { XI[n] = window['LADA_' + n.toUpperCase()](XT); }).catch(e => { delete xP[n]; throw e; });
}
function extra(n, fn, ...a) {
  if (XI[n]) return XI[n][fn](...a);
  const h0 = location.hash; app.innerHTML = `<div class="ldg" role="status" aria-label="${_t('Se încarcă')}"><span></span><span></span><span></span></div>`;
  modul(n).then(() => { if (location.hash === h0) XI[n][fn](...a); }, () => { if (location.hash !== h0) return; app.innerHTML = `<div class="ldg err"><p>${_t('Nu am putut încărca datele. Ești online?')}</p><button class="btn pri" data-act="retry">${_t('Încearcă din nou')}</button></div>`; });
}
// lada e goală sau aproape goală: o invitație spre pornirea rapidă (pe Acasă se poate ascunde; în paginile goale rămâne)
function startBand(gol) {
  if (USER ? !PROF : !gol || !oaspete()) return '';
  if (!gol) { try { if (localStorage.getItem('lada-start-x')) return ''; } catch (e) {} if (gStats().pd >= 5) return ''; }
  return `<div class="gband stband">${LADAM}<div class="gbt"><b>${gol ? _t('Încă n-ai nimic aici') : _t('Lada ta e aproape goală')}</b><span>${_t('Alegi artiștii pe care îi știi, spui ce ai ascultat și ai de unde porni. Durează cam un minut.')}</span></div>
    <div class="gbb"><a class="btn pri" href="#/start">${_t('Umple lada')}</a></div>${gol ? '' : `<button class="ib x" data-act="stx" aria-label="${_t('Ascunde')}">${ic.x}</button>`}</div>`;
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
const bsH = pool => `<b class="bcount">${pool.P.length}</b><span>${_t('proiecte în joc')}</span>
        ${BL.easy && pool.P === pool.all && pool.P.length ? `<small>${_t('Ai prea puține ascultate cu filtrele astea, joc cu toată discografia.')}</small>` : ''}
        ${pool.P.length < 4 ? `<small>${_t('Prea puține proiecte cu preview. Lărgește filtrele.')}</small>` : ''}
        <button class="btn pri big" data-act="bstart" ${pool.P.length < 4 ? 'disabled' : ''}>${ic.play} ${_t('Start')}</button>`;
// un filtru schimbat: se mișcă pastila și numărul de proiecte, fără să redesenez pagina
function blindSet(k, v) {
  BL[k] = v; const st = $('.bstart', app); if (!st) return renderBlind();
  $$('[data-bf]', app).forEach(b => { const [q, w] = b.dataset.bf.split(':'); if (q === k) b.classList.toggle('on', w === (k === 'easy' ? (v ? '1' : '0') : String(v))); });
  const c = $('.bcount', st), de = +c.textContent || 0, pool = blindPool(); $$(':scope>:not(.bdisc)', st).forEach(e => e.remove()); st.insertAdjacentHTML('beforeend', bsH(pool));
  numara($('.bcount', st), de, pool.P.length);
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
        ${bsH(pool)}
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
  window.scrollTo({ top: 0, behavior: 'instant' });
  app.innerHTML = `<section class="bgame" style="--c:${a.color}">
    <div class="bhud"><span>${_t('Runda')} <b>${G.i + 1}</b>/${G.rounds.length}</span><span class="bpts"><b id="bScore">${G.score.toLocaleString(LOC)}</b> ${_t('puncte')}</span><span>${_t('Serie')} <b>${G.streak}</b>${G.streak >= 2 ? ' 🔥' : ''}</span><button class="btn sm" data-act="bquit">${_t('Ieși')}</button></div>
    <div class="bstage"><div class="bdisc spin" id="bDisc"><span class="q">?</span></div><div class="btime"><i id="bT"></i></div><p class="bwho">${BL.mode === 'album' ? _t('Din ce album e piesa asta?') : `${_t('Ce piesă e asta?')} <small>${_t('de pe {a}', { a: esc(p.t) })} · ${esc(a.name)}</small>`}</p></div>
    <div class="bopts ${BL.mode}">${R.opts.map((o, k) => BL.mode === 'album' ? `<button class="bo" data-bo="${k}"><span class="rc">${cover(ITEM[o.id], 300)}<i class="nr">${k + 1}</i></span><b>${esc(ITEM[o.id].t)}</b><span>${esc(A[ITEM[o.id].a].name)} · ${ITEM[o.id].y}</span></button>` : `<button class="bo txt" data-bo="${k}"><span class="k">${k + 1}</span><b>${esc(o.name)}</b></button>`).join('')}</div>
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
  G.res.push({ p: R.p, t: R.t, ok, pts });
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
  B.best = Math.max(B.best || 0, G.score); B.games = (B.games || 0) + 1; B.correct = (B.correct || 0) + c; B.streakBest = Math.max(B.streakBest || 0, G.best);
  save();
  setTimeout(() => { if (!USER && SB) app.insertAdjacentHTML('afterbegin', gnote(_t('Ca să-ți păstrezi recordul de la blind test, ai nevoie de cont.'))); });
  app.innerHTML = `<section class="bgame"><h1 class="pt">${rec ? _t('Record nou!') : _t('Gata jocul')}</h1>
    <div class="kpis"><div class="kpi"><b>${G.score.toLocaleString(LOC)}</b><span>${_t('puncte')}${rec ? ' · ' + _t('record') : ''}</span></div><div class="kpi"><b>${c}/${G.res.length}</b><span>${_t('răspunsuri corecte')}</span></div><div class="kpi"><b>${G.best}</b><span>${_t('cea mai lungă serie')}</span></div><div class="kpi"><b>${(B.best).toLocaleString(LOC)}</b><span>${_t('recordul tău')}</span></div></div>
    <div class="rows">${G.res.map((r, i) => { const p = ITEM[r.p]; return `<div class="row" data-open="${esc(p.id)}" style="--c:${A[p.a].color};grid-template-columns:28px 48px 1fr auto"><span class="rk" style="font:20px var(--disp);color:var(--dim)">${i + 1}</span>${p.art ? `<img src="${esc(size(p.art, 120))}" alt="" data-fb="${esc(p.id)}">` : `<span class="ph">${gen(p)}</span>`}<div class="rt"><b>${esc(p.tr[r.t][0])}</b><span>${esc(p.t)} · ${esc(A[p.a].name)}</span></div><span class="yr" style="color:${r.ok ? 'var(--ok)' : 'var(--bad)'}">${r.ok ? '+' + r.pts : '✗'}</span></div>`; }).join('')}</div>
    <div style="display:flex;gap:10px;margin-top:20px"><button class="btn pri" data-act="bstart">${ic.play} ${_t('Încă o dată')}</button><button class="btn" data-act="bsetup">${_t('Schimbă setările')}</button></div></section>`;
  if (rec) confetti(innerWidth / 2, 160, '#ffd84c');
  G = null; countUp();
}

/* ---------- evenimente globale ---------- */
/* blind test: răspunsul se ia din apăsare, nu din „click”. La click-uri rapide browserul credea că tragi de poză sau că selectezi textul și pierdea răspunsul */
let boT = null;
document.addEventListener('pointerdown', e => {
  const b = G && e.target.closest && e.target.closest('[data-bo]'); if (!b || b.disabled || e.button) return;
  if (e.pointerType === 'touch') { boT = { k: +b.dataset.bo, x: e.clientX, y: e.clientY }; return; } // pe telefon poate fi început de scroll, deci aștept să ridice degetul
  e.preventDefault(); bAnswer(+b.dataset.bo);
});
document.addEventListener('pointerup', e => { const s = boT; boT = null; if (s && G && Math.hypot(e.clientX - s.x, e.clientY - s.y) < 28) bAnswer(s.k); });
document.addEventListener('pointercancel', () => { boT = null; });
document.addEventListener('dragstart', e => { if (e.target.closest && e.target.closest('.bgame,.xp,.card')) e.preventDefault(); });
document.addEventListener('click', e => {
  const t = e.target;
  const tick = t.closest('[data-tick]'); if (tick) { e.stopPropagation(); e.preventDefault(); return quickTick(tick.dataset.tick, tick); }
  const lk = t.closest('[data-like]'); if (lk) { e.stopPropagation(); e.preventDefault(); return quickLike(lk.dataset.like, lk); }
  const pl = t.closest('[data-play]'); if (pl) { e.stopPropagation(); e.preventDefault(); const id = pl.dataset.play; if (nowId === id && !au.paused) au.pause(); else playItem(id, 0); return; }
  if (t.closest('[data-close]')) return closeLayer();
  const buc = t.closest('.chart rect'); if (buc) { const e = $('.cht', buc.closest('.box')); $$('.chart rect').forEach(x => x.classList.toggle('on', x === buc)); e.textContent = $('title', buc).textContent; return; }
  const tab = t.closest('[data-tab]'); if (tab) { view.tab = tab.dataset.tab; history.replaceState(history.state, '', `#/a/${view.artist}${view.tab === 'p' ? '' : '/' + view.tab}`); $$('.tab').forEach(x => x.classList.toggle('on', x === tab)); renderList(); return; }
  const f = t.closest('[data-filt]'); if (f) { view.filt = f.dataset.filt; $$('[data-filt]').forEach(x => x.classList.toggle('on', x === f)); renderList(); return; }
  const bo = t.closest('[data-bo]'); if (bo && G) return bAnswer(+bo.dataset.bo);
  const bf = t.closest('[data-bf]'); if (bf) { const [k, v] = bf.dataset.bf.split(':'); return blindSet(k, k === 'easy' ? v === '1' : k === 'rounds' ? +v : v); }
  const bx = t.closest('[data-bx]'); if (bx) { BL.arts.delete(bx.dataset.bx); if (!BL.arts.size) L.artists.forEach(a => BL.arts.add(a.key)); return renderBlind(); }
  const bm = t.closest('[data-bm]'); if (bm) { BL.mode = bm.dataset.bm; return renderBlind(); }
  const be = t.closest('[data-be]'); if (be) { BL.easy = be.dataset.be === '1'; return renderBlind(); }
  const br = t.closest('[data-br]'); if (br) { BL.rounds = +br.dataset.br; return renderBlind(); }
  const ba = t.closest('[data-ba]'); if (ba) { const k = ba.dataset.ba; BL.arts.has(k) ? BL.arts.delete(k) : BL.arts.add(k); if (!BL.arts.size) BL.arts.add(k); return renderBlind(); }
  const go = t.closest('[data-go]'); if (go) { location.hash = go.dataset.go; return; }
  const rs = t.closest('[data-rs]'); if (rs) return rankGo(rs.dataset.rs);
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
    if (k === 'sticla') return closeLayer(); // schimbarea o face sticla.js
    if (['rename', 'logout', 'delprof', 'delacc'].includes(k)) return profAct(k);
    if (k === 'removed') { closeLayer(); return openRemoved(); }
    if (k === 'reshuf') { e.preventDefault(); const y = scrollY; renderHome(); window.scrollTo({ top: y, behavior: 'instant' }); return; }
    if (k === 'fb') { e.preventDefault(); closeLayer(); return needAcc('fb') || openFeedback(act.dataset.id); }
    if (k === 'fbartist') { e.preventDefault(); closeLayer(); return needAcc('fb') || openFeedback(null, 'artist'); }
    if (k === 'join') { e.preventDefault(); return onboarding('up', ''); }
    if (k === 'golesc') { if (USER || !confirm(_t('Ștergi tot ce ai bifat în browserul ăsta? Nu se poate anula.'))) return; try { localStorage.removeItem(GK); } catch (e2) {} S = fresh(); snap(); route(); return toast(_t('Am șters tot')); }
    if (k === 'login') { e.preventDefault(); return onboarding('in', ''); }
    if (k === 'biomore') { const b = $('#abio'), o = !b.classList.contains('open'); act.textContent = o ? _t('Mai puțin') : _t('Citește tot'); mareste(b, () => b.classList.toggle('open', o)); return; }
    if (k === 'hbmore') { const b = act.closest('.hbl'), o = !b.classList.contains('open'); act.setAttribute('aria-expanded', o); act.textContent = o ? _t('Arată mai puțini') : _t('Arată toți ({n})', { n: $$('.hb', b).length }); return listaToata(b, o); }
    if (k === 'topmore') { // rândurile noi se adaugă sub cele vechi, animat
      const n0 = topN, y = scrollY, B = $('#rkB'); topN += 60; if (!B) return renderTop('rank'); B.innerHTML = rankH(uq(L.artists.flatMap(a => a.projects.filter(p => done(p.id))))); window.scrollTo({ top: y, behavior: 'instant' });
      if (!LIN.matches) $$('.row', B).slice(n0, n0 + 16).forEach((e, i) => e.animate([{ opacity: 0, transform: 'translateY(22px)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: i * 28, easing: ARCJ, fill: 'backwards' })); return; }
    if (k === 'lang') { e.preventDefault(); closeLayer(); return setLang(LANG === 'en' ? 'ro' : 'en'); }
    if (k === 'stx') { try { localStorage.setItem('lada-start-x', '1'); } catch (e2) {} const b = act.closest('.gband'); inaltime(b, { height: b.offsetHeight + 'px', opacity: 1 }, { height: '0px', opacity: 0, paddingTop: 0, paddingBottom: 0, marginBottom: 0 }, 380, () => b.remove()); return; }
    if (k === 'gbx') { try { localStorage.setItem('lada-gband-s', nrDone(S)); } catch (e2) {} const b = act.closest('.gband'); if (b) b.remove(); return; }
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
    if (k === 'echipa') return echDlg();
    if (k === 'bnext') return bNext();
    if (k === 'bsetup') return renderBlind();
    if (k === 'bquit') { bau.pause(); clearInterval(bTimer); G = null; renderBlind(); window.scrollTo({ top: 0, behavior: 'instant' }); return; }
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
  if (XT.taste.some(f => f(e))) return;
  if (G && document.body.dataset.page === 'blind') { if (/^[1-4]$/.test(k)) return bAnswer(+k - 1); if (k === 'enter' && $('[data-act="bnext"]')) return bNext(); }
  if (document.body.dataset.page === 'al' && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { const b = $$('.alp-nav .nb')[e.key === 'ArrowLeft' ? 0 : 1] || null; const all = $$('.alp-nav .nb'); const tgt = all.find(x => x.textContent.includes(e.key === 'ArrowLeft' ? _t('Mai nou') : _t('Mai vechi'))); if (tgt) location.hash = tgt.getAttribute('href'); return; }
  if (k === '/') { e.preventDefault(); openSearch(); }
  else if (k === 'r') openPick();
  else if (k === 'h') location.hash = '#/';
  else if (k === 's') location.hash = '#/stats';
  else if (k === 't') location.hash = '#/top';
  else if (k === 'c') location.hash = '#/vs';
  else if (k === 'b' && BLIND) location.hash = '#/blind';
  else if (k === 'i' && INSIGNE) location.hash = '#/insigne';
  else if (k === 'd') location.hash = '#/duel';
  else if (k === 'a') openArtists();
  else if (k === 'l') toggleTheme();
  else if (k === '?') openHelp();
  else if (k === 'n') $('#plNext').click();
  else if (k === 'p') $('#plPrev').click();
  else if (k === '+' || k === '=') { setVol(VOL + .1); toast(_t('Volum {n}%', { n: Math.round(VOL * 100) })); }
  else if (k === '-') { setVol(VOL - .1); toast(_t('Volum {n}%', { n: Math.round(VOL * 100) })); }
  else if (/^[1-9]$/.test(k) && L.artists[+k - 1]) location.hash = '#/a/' + L.artists[+k - 1].key;
});
window.addEventListener('storage', e => { if (e.key !== (USER ? ckey() : GK) || (USER ? !e.newValue : !oaspete())) return; try { S = e.newValue ? norm(JSON.parse(e.newValue)) : fresh(); snap(); refresh(); } catch (err) {} });

if (LANG === 'en') { // textele fixe din index.html; cheile sunt textele românești de acolo
  $$('[data-t]').forEach(el => { el.innerHTML = _t(el.innerHTML.trim()); });
  $$('#foot a[href="/discografie"]').forEach(a => { a.href = '/discography'; });
  const fd = $('#fdate'), RM = ['ianuarie', 'februarie', 'martie', 'aprilie', 'mai', 'iunie', 'iulie', 'august', 'septembrie', 'octombrie', 'noiembrie', 'decembrie'];
  const bm = String(L.built || '').match(/(\d+)?\s*([a-zăâîșț]+)\s+(\d{4})/i), EM = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  if (fd && bm && RM.includes(bm[2].toLowerCase())) fd.textContent = _t('Date de pe Spotify și research propriu, actualizate în {d}.', { d: EM[RM.indexOf(bm[2].toLowerCase())] + ' ' + bm[3] });
  $$('#top [title], #player [title], #player [aria-label], #tabbar[aria-label]').forEach(el => { if (el.title) el.title = _t(el.title); const al = el.getAttribute('aria-label'); if (al) el.setAttribute('aria-label', _t(al)); });
}
if (document.fonts) document.fonts.ready.then(navFit);
let rzT, rzW = innerWidth; addEventListener('resize', () => { clearTimeout(rzT); rzT = setTimeout(() => { navFit(); if (innerWidth === rzW) return; rzW = innerWidth; /* pe telefon bara de adrese schimbă doar înălțimea: nu redesenăm, altfel dispare rezultatul de la „Alege-mi” */ if (document.body.dataset.page === 'home' && !layer.innerHTML && !($('#pOut') && $('#pOut').innerHTML) && !($('#pPop') && !$('#pPop').hidden)) { const y = scrollY; renderHome(); window.scrollTo({ top: y, behavior: 'instant' }); } }, 300); });
route();
async function setLang(l, sync = true) {
  try { localStorage.setItem('lada-lang', l); } catch (e) {}
  if (sync && SB && USER && (USER.user_metadata || {}).lang !== l) { try { await Promise.race([SB.auth.updateUser({ data: { lang: l } }), sleep(2500)]); } catch (e) {} }
  const path = l === 'en' ? '/en' : '/';
  if (location.pathname.replace(/\/$/, '') === path.replace(/\/$/, '')) location.reload(); else location.href = path + location.hash;
}
// cine are cont, dar nimic bifat, ajunge singur la pornirea rapidă când deschide Acasă. Doar după ce progresul a venit sigur din cont (syncSt „ok”), altfel pe un dispozitiv nou oricine ar părea că are 0.
// Cine apasă „Sar peste” sau ascunde invitația nu mai e dus acolo (pe Acasă rămâne invitația); linkurile spre un album sau un artist nu sunt întrerupte.
function startSingur() {
  if (!PROF || PROF.banned || syncSt !== 'ok' || !/^#?\/?$/.test(location.hash) || layer.innerHTML || scrollY > 500 || Object.values(S.checks).some(c => c.done)) return;
  try { if (localStorage.getItem('lada-start-sar') || localStorage.getItem('lada-start-x')) return; } catch (e) { return; }
  location.hash = '#/start';
}
async function onUser(u, ev) {
  const was = USER && USER.id;
  USER = u || null;
  AUTHK = true;
  if (!USER) { const out = !!was; if (!out) { if (SES0 && !onUser.o) { onUser.o = 1; loadState(); layer.innerHTML || route(); } echLoad(); echAsk(); return; } PROF = null; ADMIN = false; FR = []; FEED = null; frBadge(); loadState(); nav(''); refresh(); if (out) { toast(_t('Ai ieșit din cont')); route(); } return; }
  const alMeu = ((asteapta() || {}).e || '').toLowerCase() === (USER.email || '?').toLowerCase();
  try { localStorage.removeItem('lada-confirm'); } catch (e) {}
  if (was !== USER.id) {
    const ml = (USER.user_metadata || {}).lang; // limba aleasă în cont, pe orice dispozitiv
    if ((ml === 'en' || ml === 'ro') && ml !== LANG) return setLang(ml, false);
    loadState(); if ($('.onb', layer)) { layer.innerHTML = ''; document.body.style.overflow = ''; }
    if (ev === 'SIGNED_IN') backGo(); if (location.hash.startsWith('#/start') && progresOasp()) location.hash = '#/'; // tocmai și-a umplut lada
    await loadProfile(); route(); loadFriends();
    if (ECH_ON) { // echipa aleasă înainte de cont trece pe profil; apoi iau echipele celorlalți
      const e = echMine(); if (PROF && !PROF.echipa && e) { const q = await SB.from('profiles').update({ echipa: e }).eq('id', USER.id); if (!q.error) { PROF.echipa = e; try { localStorage.removeItem('lada-echipa'); } catch (x) {} } }
      await echLoad(); if (!layer.innerHTML) route(); echAsk();
    }
    await pull(true); await adopta(alMeu); checkBadges();
    if (!PROF && loadProfile.ok) openProfileEdit(true); else { if (!was && ev === 'SIGNED_IN' && !adopta.n) toast(_t('Salut, {n}!', { n: me().name })); startSingur(); }
  }
  else { nav(document.body.dataset.page === 'a' ? view.artist : ''); echLoad(); echAsk(); }
}
if (!SB) onboarding();
else {
  SB.auth.onAuthStateChange((ev, session) => {
    if (ev === 'PASSWORD_RECOVERY') return setTimeout(newPassword, 50); // contul se încarcă după ce salvează parola (USER_UPDATED)
    setTimeout(() => onUser(session && session.user, ev), 0);
  });
  SB.auth.getSession().then(({ data }) => { if (!data.session) onUser(null); setTimeout(() => linkEmail(data.session), 0); });
}
/* verificarea Apple oprită: datele vin acum de pe Spotify */
}
// pornire: pentru engleză încarc întâi dicționarul (scriptul din <head> l-a cerut deja cu preload)
(function () {
  if (window.LADA_LANG === 'en' && !window.LADA_EN) {
    const s = document.createElement('script'); s.src = '/i18n/en.js'; s.onload = s.onerror = ladaMain; document.head.appendChild(s);
  } else ladaMain();
})();
