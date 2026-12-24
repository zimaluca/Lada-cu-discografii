"""Lansări noi pentru Lada: caută săptămânal ce au scos artiștii și le propune într-un issue pe GitHub.

Rulează singur din GitHub Actions (.github/workflows/lansari.yml):
  python tools/actualizari/lansari.py cauta    caută lansările din ultimele ZILE zile și deschide un issue cu ele
  python tools/actualizari/lansari.py aplica   la închiderea issue-ului: pune pe site ce a rămas bifat

Surse:
  Apple Music (API-ul public iTunes, fără cheie): albume, EP-uri, mixtape-uri, single-uri, cu piese și preview-uri.
  Spotify (opțional, doar dacă există secretele SPOTIFY_CLIENT_ID și SPOTIFY_CLIENT_SECRET): featuring-uri, link-uri Spotify
  și linkul pozei de profil a fiecărui artist.

Starea (id-urile Apple ale artiștilor, ce ai respins, modul automat) stă în tools/actualizari/stare.json.
Doar Python 3, fără pachete în plus.
"""
import base64, datetime, json, os, re, subprocess, sys, time, unicodedata, urllib.error, urllib.parse, urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(ROOT, 'tools', 'scripturi'))
import date_lada  # noqa: E402

STARE = os.path.join(HERE, 'stare.json')
ZILE = int(os.environ.get('LADA_ZILE', '60'))      # cât de departe în urmă caută
TARA = 'ro'
LABEL = 'lansari'
TIPURI = {'album': 'album', 'mixtape': 'mixtape', 'ep': 'ep', 'colaborare': 'collab', 'collab': 'collab',
          'compilatie': 'compilation', 'compilație': 'compilation', 'compilation': 'compilation',
          'extinsa': 'other', 'extinsă': 'other', 'deluxe': 'other', 'other': 'other',
          'soundtrack': 'soundtrack', 'single': 'single', 'feat': 'feat'}
TIP_RO = {'album': 'album', 'mixtape': 'mixtape', 'ep': 'ep', 'collab': 'colaborare', 'compilation': 'compilatie',
          'other': 'extinsa', 'soundtrack': 'soundtrack', 'single': 'single', 'feat': 'feat'}
LUNI = ['ianuarie', 'februarie', 'martie', 'aprilie', 'mai', 'iunie', 'iulie', 'august', 'septembrie', 'octombrie', 'noiembrie', 'decembrie']
JUNK = re.compile(r'sped up|slowed|chopped|screwed|club mix|extended mix|instrumental|a ?cappella|acapella|\bskit\b|sampler|ringtone|'
                  r'commentary|karaoke|clean version|edited version|nightcore|\(clean\)|radio edit|set ?list|remix|(?<!to )\blive\b|lofi|'
                  r'premix|promo|super slowed|8d audio|interview', re.I)
DELUXE = re.compile(r'deluxe|expanded|edition|bonus|anniversary|complete|reloaded|extended|\(more\)|version\)', re.I)


def log(*a):
    print(*a, flush=True)


# ---------- texte și potriviri ----------
def slug(s):
    s = unicodedata.normalize('NFD', str(s).lower())
    s = ''.join(c for c in s if unicodedata.category(c) != 'Mn')
    return re.sub(r'[^a-z0-9]+', '-', s).strip('-')


def curat(t):
    """Titlul fără „ - Single”, „ - EP” și fără (feat. …)."""
    t = re.sub(r'\s+-\s+(Single|EP)$', '', t.strip())
    return re.sub(r'\s*[\(\[](feat|with|ft)\.?[^\)\]]*[\)\]]', '', t, flags=re.I).strip()


def nt(t):
    """Cheia de comparat: fără paranteze, diacritice, semne; $ = s."""
    t = re.sub(r'\s+-\s+(Single|EP)$', '', t.strip()).replace('$', 's')
    t = re.sub(r'\s*[\(\[][^\)\]]*[\)\]]', '', t)
    return slug(t).replace('-', '')


def nt_full(t):
    """Ca nt, dar păstrează parantezele (ca „Album” și „Album (Deluxe)” să fie diferite)."""
    t = re.sub(r'\s+-\s+(Single|EP)$', '', t.strip()).replace('$', 's')
    t = re.sub(r'\s*[\(\[](feat|with|ft)\.?[^\)\]]*[\)\]]', '', t, flags=re.I)
    return slug(t).replace('-', '')


def zi_ro(d):
    return f'{d.day} {LUNI[d.month - 1]} {d.year}'


def scurt_ro(iso):
    y, m, z = iso[:10].split('-')
    return f'{int(z)} {LUNI[int(m) - 1][:3]} {y}'


def azi():
    return datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=2))).date()


# ---------- HTTP ----------
_last = {'it': 0.0}


def http(url, data=None, headers=None, method=None, pauza=None, incercari=4):
    for i in range(incercari):
        if pauza:   # iTunes primește ~20 de cereri pe minut
            w = _last['it'] + pauza - time.time()
            if w > 0: time.sleep(w)
            _last['it'] = time.time()
        req = urllib.request.Request(url, data=data, headers=headers or {}, method=method)
        req.add_header('User-Agent', 'lada-cu-discografii (github actions)')
        try:
            with urllib.request.urlopen(req, timeout=40) as r:
                b = r.read()
                return json.loads(b) if b else {}
        except urllib.error.HTTPError as e:
            if e.code in (403, 429, 500, 502, 503) and i < incercari - 1:
                time.sleep(int(e.headers.get('Retry-After') or 0) or 20 * (i + 1)); continue
            raise
        except (urllib.error.URLError, TimeoutError):
            if i < incercari - 1: time.sleep(10 * (i + 1)); continue
            raise


def itunes(path, **q):
    q.setdefault('country', TARA)
    return http('https://itunes.apple.com/' + path + '?' + urllib.parse.urlencode(q), pauza=3.2).get('results', [])


class Spotify:
    def __init__(s):
        s.tok = None
        cid, sec = os.environ.get('SPOTIFY_CLIENT_ID'), os.environ.get('SPOTIFY_CLIENT_SECRET')
        if not (cid and sec): return
        try:
            auth = base64.b64encode(f'{cid}:{sec}'.encode()).decode()
            r = http('https://accounts.spotify.com/api/token', data=b'grant_type=client_credentials',
                     headers={'Authorization': 'Basic ' + auth, 'Content-Type': 'application/x-www-form-urlencoded'})
            s.tok = r.get('access_token')
        except Exception as e:
            log('Spotify: nu am primit token, merg fără Spotify:', e)

    def get(s, path, **q):
        u = 'https://api.spotify.com/v1/' + path + ('?' + urllib.parse.urlencode(q) if q else '')
        return http(u, headers={'Authorization': 'Bearer ' + s.tok})


# ---------- stare ----------
def stare():
    try: st = json.load(open(STARE, encoding='utf-8'))
    except FileNotFoundError: st = {}
    st.setdefault('automat', False); st.setdefault('aid', {}); st.setdefault('respinse', [])
    return st


def scrie_stare(st):
    st['respinse'] = sorted(set(st['respinse']))
    open(STARE, 'w', encoding='utf-8').write(json.dumps(st, ensure_ascii=False, indent=1, sort_keys=True) + '\n')


# ---------- Apple: id-ul artistului ----------
def titluri_cunoscute(a):
    return {nt(p['t']) for k in ('projects', 'singles') for p in a[k]}


def gaseste_aid(a):
    """Caută artistul în Apple Music și îl acceptă doar dacă discografia lui seamănă cu ce e deja pe Lada."""
    stiu = titluri_cunoscute(a)
    need = 3 if len(stiu) >= 6 else 1
    best, scor = None, 0
    for c in itunes('search', term=a['name'], entity='musicArtist', attribute='artistTerm', limit=5)[:4]:
        cols = itunes('lookup', id=c['artistId'], entity='album', limit=200)
        s = len({nt(x.get('collectionName', '')) for x in cols if x.get('wrapperType') == 'collection'} & stiu)
        if s > scor: best, scor = c['artistId'], s
        if scor >= max(need, 5): break
    return best if scor >= need else None


# ---------- Apple: propuneri ----------
def art600(u):
    return re.sub(r'/\d+x\d+bb\.', '/600x600bb.', u or '') or None


def fara_uo(u):
    return re.sub(r'[?&]uo=\d+', '', u) if u else None


def piese(cid):
    r = itunes('lookup', id=cid, entity='song', limit=200)
    tr = [x for x in r if x.get('wrapperType') == 'track' and x.get('kind') == 'song']
    tr.sort(key=lambda x: (x.get('discNumber') or 1, x.get('trackNumber') or 0))
    return [[x['trackName'], round((x.get('trackTimeMillis') or 0) / 1000), x.get('previewUrl')] for x in tr]


def alti_artisti(artist, nume):
    """„Yeat & Drake” -> „Drake”; artistul nostru scos din listă."""
    parti = [p.strip() for p in re.split(r',|&|\band\b|\bx\b', artist or '') if p.strip()]
    rest = [p for p in parti if nt(p) != nt(nume)]
    return ', '.join(rest) if rest and len(rest) < len(parti) else None


def ghiceste_tip(c, a, cunoscute_full):
    n, tc = c['collectionName'], c.get('trackCount') or 0
    if n.endswith(' - Single') or tc <= 3: return 'single'
    if DELUXE.search(n) and nt(n) in {nt(p['t']) for p in a['projects']}: return 'other'
    if re.search(r'soundtrack|motion picture|from the (film|movie|series)', n, re.I): return 'soundtrack'
    if alti_artisti(c.get('artistName'), a['name']): return 'collab'
    if n.endswith(' - EP') or tc <= 6: return 'ep'
    if DELUXE.search(n): return 'other'
    return 'album'


def propuneri_apple(a, aid, st, deja, cutoff, today):
    cols = [c for c in itunes('lookup', id=aid, entity='album', limit=60, sort='recent') if c.get('wrapperType') == 'collection']
    if not cols:
        cols = [c for c in itunes('lookup', id=aid, entity='album', limit=60, sort='recent', country='us') if c.get('wrapperType') == 'collection']
    proj_full = {nt_full(p['t']) for p in a['projects']}
    proj = {nt(p['t']) for p in a['projects']}
    sing = {nt(p['t']) for p in a['singles']}
    am_ids = {m.group(1) for k in ('projects', 'singles', 'features') for p in a[k] for m in [re.search(r'/(\d+)(?:\?|$)', p.get('am') or '')] if m}
    out, vazute = [], set()
    rank = {'explicit': 0, 'notExplicit': 1, 'cleaned': 2}
    cols.sort(key=lambda c: (rank.get(c.get('collectionExplicitness'), 3), -(c.get('trackCount') or 0)))
    for c in cols:
        d = (c.get('releaseDate') or '')[:10]
        if not d or d < cutoff or d > today: continue
        if c.get('artistId') != aid and nt(a['name']) not in nt(c.get('artistName') or ''): continue
        n, cid = c.get('collectionName') or '', str(c['collectionId'])
        key = 'it:' + cid
        if key in st['respinse'] or key in deja or cid in am_ids: continue
        if c.get('collectionExplicitness') == 'cleaned' or JUNK.search(n): continue
        tip = ghiceste_tip(c, a, proj_full)
        cheie = (tip == 'single', nt_full(n) if tip == 'other' else nt(n))
        if cheie in vazute: continue
        vazute.add(cheie)
        if tip == 'single' and (nt(n) in sing or nt(n) in proj): continue
        if tip == 'other' and nt_full(n) in proj_full: continue
        if tip not in ('single', 'other') and nt(n) in proj: continue
        out.append(dict(src='it', k=a['key'], ref=cid, tip=tip, t=curat(n), d=d, n=c.get('trackCount') or 0,
                        url=fara_uo(c.get('collectionViewUrl'))))
    return out


# ---------- Spotify: featuring-uri ----------
def propuneri_spotify(sp, a, st, deja, cutoff, today, toate):
    if not (sp.tok and a.get('sp')): return []
    try:
        r = sp.get(f"artists/{a['sp']}/albums", include_groups='appears_on', market='RO', limit=10)
    except Exception as e:
        log('  Spotify appears_on:', e); return []
    albs = [x for x in r.get('items', []) if cutoff <= (x.get('release_date') or '')[:10] <= today and len(x.get('release_date') or '') == 10]
    if not albs: return []
    try:
        full = sp.get('albums', ids=','.join(x['id'] for x in albs[:20]), market='RO').get('albums', [])
    except Exception as e:
        log('  Spotify albums:', e); return []
    feats = {(nt(p['t']), nt(p.get('lead') or '')) for p in a['features']}
    out = []
    for al in full:
        if not al: continue
        lead = (al.get('artists') or [{}])[0].get('name') or ''
        if nt(lead) == nt(a['name']): continue
        for t in al.get('tracks', {}).get('items', []):
            if a['sp'] not in [x.get('id') for x in t.get('artists', [])]: continue
            if (t.get('artists') or [{}])[0].get('id') == a['sp']: continue   # piesa e a lui, nu featuring
            key = 'sp:' + t['id']
            if key in st['respinse'] or key in deja or (nt(t['name']), nt(lead)) in feats: continue
            out.append(dict(src='sp', k=a['key'], ref=f"{al['id']}:{t['id']}", tip='feat', t=curat(t['name']), d=al['release_date'][:10],
                            lead=lead, alb=None if al.get('album_type') == 'single' else al.get('name'), url=al['external_urls']['spotify']))
    return out


# ---------- construirea intrărilor ----------
def gaseste_sp(sp, titlu, nume, an):
    if not sp.tok: return None
    try:
        r = sp.get('search', q=f'album:{titlu} artist:{nume}', type='album', market='RO', limit=5)
    except Exception:
        return None
    for x in r.get('albums', {}).get('items', []):
        if nt(x['name']) == nt(titlu) and str(x.get('release_date', ''))[:4] in (str(an), str(an - 1), str(an + 1)):
            return x['external_urls']['spotify']
    return None


def preview_apple(titlu, lead):
    try:
        r = itunes('search', term=f'{lead} {titlu}', entity='song', limit=10)
    except Exception:
        return None
    for x in r:
        if nt(x.get('trackName', '')) == nt(titlu) and nt(lead) in nt(x.get('artistName', '')):
            return x
    return None


def id_unic(baza, folosite):
    i, n = baza, 2
    while i in folosite: i, n = f'{baza}-{n}', n + 1
    return i


def construieste(p, a, sp, folosite):
    """Din propunere face intrarea pentru lada.json. Întoarce (lista, intrare)."""
    tip = p['tip']
    if p['src'] == 'it':
        c = [x for x in itunes('lookup', id=p['ref']) if x.get('wrapperType') == 'collection']
        if not c: raise RuntimeError('nu mai găsesc albumul pe Apple Music')
        c = c[0]
        tr = piese(p['ref'])
        t, d = curat(c['collectionName']), (c.get('releaseDate') or '')[:10]
        y = int(d[:4])
        base = dict(t=t, y=y, d=d, art=art600(c.get('artworkUrl100')), am=fara_uo(c.get('collectionViewUrl')), av='am', unc=False)
        spu = gaseste_sp(sp, t, a['name'], y)
        if spu: base['sp'] = spu
        w = alti_artisti(c.get('artistName'), a['name'])
        if tip == 'single':
            it = dict(base, id=id_unic(f"{a['key']}-s-{slug(t)}-{y}", folosite))
            if tr: it['pv'], it['sec'] = tr[0][2], tr[0][1]
            if w: it['w'] = w
            al = next((q['t'] for q in a['projects'] if any(nt(x[0]) == nt(t) for x in q.get('tr') or [])), None)
            if al: it['alb'] = al
            return 'singles', it
        it = dict(base, id=id_unic(f"{a['key']}-p-{tip}-{slug(t)}-{y}", folosite), ty=tip, n=len(tr) or c.get('trackCount') or 0)
        if tr: it['tr'] = tr; it['min'] = round(sum(x[1] for x in tr) / 60)
        if w and tip == 'collab': it['w'] = w
        return 'projects', it
    # featuring de pe Spotify
    alb_id, tr_id = p['ref'].split(':')
    al = sp.get(f'albums/{alb_id}', market='RO') if sp.tok else None
    if not al: raise RuntimeError('fără Spotify nu pot construi featuring-ul')
    t = next((x for x in al['tracks']['items'] if x['id'] == tr_id), None)
    if not t: raise RuntimeError('piesa nu mai e pe album')
    lead = al['artists'][0]['name']
    titlu, d = curat(t['name']), al['release_date'][:10]
    y = int(d[:4])
    imgs = sorted(al.get('images') or [], key=lambda i: -(i.get('width') or 0))
    it = dict(t=titlu, y=y, d=d, lead=lead, art=imgs[0]['url'] if imgs else None, sp=al['external_urls']['spotify'], av='sp',
              sec=round(t.get('duration_ms', 0) / 1000), unc=False, id=id_unic(f"{a['key']}-f-{slug(titlu)}-{y}-{slug(lead)[:12]}", folosite))
    if al.get('album_type') != 'single': it['alb'] = al['name']
    ap = preview_apple(titlu, lead)
    if ap:
        it.update(am=fara_uo(ap.get('collectionViewUrl')), av='am', pv=ap.get('previewUrl'), sec=round((ap.get('trackTimeMillis') or 0) / 1000) or it['sec'])
        if ap.get('artworkUrl100'): it['art'] = art600(ap['artworkUrl100'])
    return 'features', it


def insereaza(lst, it):
    k = it.get('d') or f"{it['y']}-12-31"
    for i, x in enumerate(lst):
        if (x.get('d') or f"{x['y']}-12-31") < k:
            lst.insert(i, it); return
    lst.append(it)


# ---------- GitHub ----------
def gh(path, data=None, method=None):
    repo, tok = os.environ['GITHUB_REPOSITORY'], os.environ['GITHUB_TOKEN']
    h = {'Authorization': 'Bearer ' + tok, 'Accept': 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28'}
    if data is not None: h['Content-Type'] = 'application/json'
    return http(f'https://api.github.com/repos/{repo}/{path}', data=json.dumps(data).encode() if data is not None else None, headers=h, method=method)


MARK = re.compile(r'<!--lada:(it|sp):([a-z0-9-]+):([^>]+?)-->')


def din_issue(body):
    """Liniile din issue: (bifat, tip, src, artist, ref)."""
    out = []
    for ln in (body or '').splitlines():
        m = MARK.search(ln)
        b = re.match(r'\s*[-*] \[([ xX])\]\s*([^\s·]+)\s*·', ln)
        if m and b:
            out.append((b.group(1).lower() == 'x', TIPURI.get(b.group(2).lower().strip('*_')), m.group(1), m.group(2), m.group(3)))
    return out


def linie(p, nume):
    tip = TIP_RO[p['tip']]
    if p['tip'] == 'feat':
        txt = f"{p['t']} (piesa lui {p['lead']}{', de pe ' + p['alb'] if p.get('alb') else ''})"
        sursa = 'Spotify'
    else:
        txt = p['t'] + (f" · {p['n']} piese" if p['tip'] != 'single' and p.get('n') else '')
        sursa = 'Apple Music'
    return f"- [x] {tip} · {txt} · {scurt_ro(p['d'])} · [{sursa}]({p['url']}) <!--lada:{p['src']}:{p['k']}:{p['ref']}-->"


def corp_issue(props, D):
    nume = {a['key']: a['name'] for a in D['artists']}
    L = [f"Am găsit **{len(props)}** {'lansare nouă' if len(props) == 1 else 'lansări noi'} din ultimele {ZILE} de zile, care nu sunt încă pe Lada.", '',
         '**Cum aprobi:**',
         '1. Debifează ce nu vrei pe site (pe telefon: apasă pe ⋯ → Edit, schimbă `[x]` în `[ ]`).',
         '2. Dacă tipul e greșit, schimbă primul cuvânt din rând: `album`, `mixtape`, `ep`, `colaborare`, `compilatie`, `extinsa` (deluxe), `soundtrack`, `single`.',
         '3. Apasă **Close issue** („Close as completed”). Ce e bifat apare pe site în câteva minute.',
         '', 'Dacă închizi cu „Close as not planned”, nu se adaugă nimic și nu ți le mai propun. Ce debifezi nu-ți mai propun nici el.', '']
    for k in sorted({p['k'] for p in props}, key=lambda k: nume[k].lower()):
        L.append(f'### {nume[k]}')
        L += [linie(p, nume[k]) for p in sorted((p for p in props if p['k'] == k), key=lambda p: p['d'], reverse=True)]
        L.append('')
    return '\n'.join(L)


# ---------- pașii ----------
def reface_site():
    for s in ('link_dupes.py', 'gen_seo.py'):
        subprocess.run([sys.executable, os.path.join(ROOT, 'tools', 'scripturi', s)], check=True, cwd=ROOT)


def adauga(D, props, sp):
    A = {a['key']: a for a in D['artists']}
    folosite = {p['id'] for a in D['artists'] for k in ('projects', 'singles', 'features') for p in a[k]}
    puse, erori = [], []
    for p in props:
        a = A.get(p['k'])
        if not a: continue
        try:
            lista, it = construieste(p, a, sp, folosite)
        except Exception as e:
            erori.append(f"{a['name']} · {p.get('t') or p['ref']}: {e}"); continue
        insereaza(a[lista], it); folosite.add(it['id'])
        puse.append(f"{a['name']} · {it['t']} ({TIP_RO.get(it.get('ty') or {'singles': 'single', 'features': 'feat'}[lista])})")
    if puse:
        D['built'] = zi_ro(azi())
        date_lada.save(D)
        reface_site()
    return puse, erori


def poze(sp, D):
    """Poza de profil a fiecărui artist, prin API-ul oficial Spotify. Păstrăm doar linkul (câmpul „img”), nu și o copie
    a pozei: termenii Spotify nu permit copii permanente. Se verifică la fiecare rulare, deci linkul e mereu cel de acum.
    Fără poză sau dacă Spotify nu răspunde, site-ul arată coperta celui mai nou proiect, ca înainte."""
    if not sp.tok: log('Poze artiști: sar peste, nu am Spotify.'); return 0
    noi, la_rand = [], 0
    for a in D['artists']:
        if not a.get('sp'): continue
        try:
            im = [x for x in sp.get('artists/' + a['sp']).get('images') or [] if str(x.get('url', '')).startswith('https://i.scdn.co/image/')]
            la_rand = 0
        except Exception as e:
            log(f"  {a['name']}: nu am putut verifica poza ({e})"); la_rand += 1
            if la_rand >= 3: log('Poze artiști: Spotify nu răspunde, mai încerc la următoarea rulare.'); break
            continue
        # cea mai mică poză de cel puțin 300 px (de obicei cea de 320)
        im.sort(key=lambda x: ((x.get('width') or 0) < 300, abs((x.get('width') or 0) - 320)))
        url = im[0]['url'] if im else None
        if url != a.get('img'):
            if url: a['img'] = url
            else: a.pop('img', None)
            noi.append(a['name'])
        time.sleep(.15)
    log(f"Poze artiști: {len(noi)} schimbate" + (': ' + ', '.join(noi) if noi else '.'))
    if noi: date_lada.save(D)
    return len(noi)


def cauta():
    st, D = stare(), date_lada.load()
    today = azi().isoformat()
    cutoff = (azi() - datetime.timedelta(days=ZILE)).isoformat()
    sp = Spotify()
    log(f'Caut lansări între {cutoff} și {today}. Spotify: {"da" if sp.tok else "nu"}. Mod automat: {st["automat"]}.')
    poze(sp, D)
    deja = set()
    if not st['automat'] and os.environ.get('GITHUB_TOKEN'):
        for iss in gh(f'issues?state=open&labels={LABEL}&per_page=50'):
            deja |= {f'{s}:{r.split(":")[-1] if s == "sp" else r}' for _, _, s, _, r in din_issue(iss.get('body'))}
    props, schimbat = [], False
    for a in D['artists']:
        aid = a.get('aid') or st['aid'].get(a['key'])
        if not aid and a['key'] not in st['aid']:
            try:
                aid = gaseste_aid(a)
                st['aid'][a['key']] = aid; schimbat = True   # null = nu e pe Apple Music; șterge rândul ca să mai caute o dată
                log(f"  {a['name']}: id Apple {aid or 'negăsit'}")
            except Exception as e:
                log(f"  {a['name']}: căutarea în Apple a eșuat, reîncerc săptămâna viitoare ({e})"); aid = None
        ps = []
        if aid:
            try: ps += propuneri_apple(a, int(aid), st, deja, cutoff, today)
            except Exception as e: log(f"  {a['name']}: Apple a eșuat ({e})")
        ps += propuneri_spotify(sp, a, st, deja, cutoff, today, D)
        for p in ps: deja.add(f"{p['src']}:{p['ref'].split(':')[-1] if p['src'] == 'sp' else p['ref']}")
        if ps: log(f"  {a['name']}: {len(ps)} noi")
        props += ps
    if schimbat: scrie_stare(st)
    log(f'Total: {len(props)} propuneri.')
    rez = os.environ.get('GITHUB_STEP_SUMMARY')
    if not props:
        if rez: open(rez, 'a').write('Nicio lansare nouă săptămâna asta.\n')
        return
    if st['automat']:
        puse, erori = adauga(D, props, sp)
        txt = '\n'.join(['Adăugate automat:'] + ['- ' + x for x in puse] + (['', 'Nu au mers:'] + ['- ' + x for x in erori] if erori else []))
        log(txt)
        if rez: open(rez, 'a').write(txt + '\n')
        return
    body = corp_issue(props, D)
    if not os.environ.get('GITHUB_TOKEN'):
        print(body); return
    try: gh('labels', {'name': LABEL, 'color': '5fd4ff', 'description': 'Lansări noi propuse pentru Lada'})
    except urllib.error.HTTPError: pass   # există deja
    iss = gh('issues', {'title': f"Lansări noi · {scurt_ro(today)} ({len(props)})", 'body': body, 'labels': [LABEL]})
    log('Issue deschis:', iss.get('html_url'))
    if rez: open(rez, 'a').write(f"Am deschis [issue-ul cu {len(props)} lansări]({iss.get('html_url')}).\n")


def aplica():
    ev = json.load(open(os.environ['GITHUB_EVENT_PATH'], encoding='utf-8'))
    iss = ev['issue']
    rows = din_issue(iss.get('body'))
    if not rows: log('Issue fără propuneri.'); return
    st, D = stare(), date_lada.load()
    toate_nu = iss.get('state_reason') == 'not_planned'
    alese, resp, gresite = [], [], []
    for bif, tip, src, k, ref in rows:
        key = f"{src}:{ref.split(':')[-1] if src == 'sp' else ref}"
        if not bif or toate_nu:
            resp.append(key)
        elif src == 'sp':
            alese.append(dict(src=src, k=k, ref=ref, tip='feat'))
        elif tip and tip != 'feat':
            alese.append(dict(src=src, k=k, ref=ref, tip=tip))
        else:
            gresite.append(f'{k} · {ref}: nu recunosc tipul; ți-l propun din nou săptămâna viitoare')
    st['respinse'] += resp
    puse, erori = adauga(D, alese, Spotify()) if alese else ([], [])
    erori += gresite
    scrie_stare(st)
    L = []
    if puse: L += [f'Am pus pe site {len(puse)}:'] + ['- ' + x for x in puse]
    if resp: L += ['', f'Nu ți le mai propun: {len(resp)}.']
    if erori: L += ['', 'Nu au mers (încearcă cu Claude):'] + ['- ' + x for x in erori]
    if not L: L = ['Nimic de adăugat.']
    txt = '\n'.join(L).strip()
    log(txt)
    if os.environ.get('GITHUB_TOKEN'):
        gh(f"issues/{iss['number']}/comments", {'body': txt + ('\n\nSite-ul se actualizează în câteva minute.' if puse else '')})


if __name__ == '__main__':
    cmd = sys.argv[1] if len(sys.argv) > 1 else ''
    if cmd == 'cauta': cauta()
    elif cmd == 'aplica': aplica()
    else: print(__doc__)
