# Genereaza paginile statice pentru SEO: /discografie, /discografie/<artist>, sitemap.xml, robots.txt
import json, os, html, datetime, re

SITE = 'https://ladacudiscografii.com'
CONTACT = 'contact@ladacudiscografii.com'
def jld(x): return json.dumps(x, ensure_ascii=False).replace('<', '\\u003c')   # un titlu cu </script> nu poate ieși din blocul JSON-LD
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))  # folderul proiectului
WEB = os.path.join(ROOT, 'public')  # ce se publică pe site
D = json.load(open(os.path.join(ROOT, 'tools', 'date', 'lada.json'), encoding='utf-8'))  # master-ul complet
ARTS = D['artists']
# ce nu e pe Spotify RO e ascuns și în aplicație
for _a in ARTS:
    for _k in ('projects','singles','features'): _a[_k] = [x for x in _a[_k] if not x.get('nosp')]
TODAY = datetime.date.today().isoformat()
AUTHOR_URL = 'https://zimaluca.ro/'
PERSON = {'@type': 'Person', '@id': AUTHOR_URL + '#luca', 'name': 'Luca Zima', 'alternateName': 'Zima Luca', 'url': AUTHOR_URL,
          'sameAs': ['https://www.instagram.com/zimaluca', 'https://www.facebook.com/zimaluca', 'https://www.linkedin.com/in/zimaluca'],
          'nationality': {'@type': 'Country', 'name': 'Romania'},
          'description': 'Developer român, creatorul Lada cu discografii. Face site-uri și proiecte web din pasiune.'}
ROMANIA = {'@type': 'Country', 'name': 'Romania'}
GENRES = ['Hip-hop', 'Rap', 'Trap']
e = lambda s: html.escape(str(s or ''), quote=True)


def fit(parts, lim=160):
    # descrierea pentru Google: adaugă bucățile în ordine cât încap în lim caractere (Google taie restul)
    out = parts[0]
    for x in parts[1:]:
        if len(out) + 1 + len(x) <= lim: out += ' ' + x
    if len(out) > lim: out = out[:lim - 1].rsplit(' ', 1)[0].rstrip(',;:') + '…'
    return out

TYPE = {'album': 'Album', 'mixtape': 'Mixtape', 'ep': 'EP', 'collab': 'Colaborare', 'compilation': 'Compilație',
        'soundtrack': 'Soundtrack', 'other': 'Ediție extinsă', 'remix': 'Remix', 'playlist': 'Playlist'}
GROUPS = [('Albume de studio', ['album']), ('Mixtape-uri', ['mixtape']), ('EP-uri', ['ep']),
          ('Colaborări', ['collab']), ('Compilații și soundtrack-uri', ['compilation', 'soundtrack', 'playlist', 'remix']),
          ('Ediții deluxe și extinse', ['other'])]
PLURAL = {'album': ('album', 'albume'), 'mixtape': ('mixtape', 'mixtape-uri'), 'ep': ('EP', 'EP-uri')}


def num(n, one, many):
    return f"{n} {one if n == 1 else ('de ' if n % 100 >= 20 or n % 100 == 0 else '') + many}"


def size(u, n):
    return re.sub(r'\d+x\d+bb', f'{n}x{n}bb', u) if u else ''


def poza(a, cov, n, cls='', extra='loading="lazy"'):
    # poza artistului (linkul de profil Spotify din lada.json); fără ea, coperta. Coperta stă și ca fundal, dacă poza nu se mai încarcă
    c = size(cov['art'], n) if cov and cov.get('art') else ''
    src = a.get('img') or c
    if not src: return ''
    alt = a['name'] if a.get('img') else f"{cov['t']}, {a['name']}"
    st = f' style="background:#16161b url({e(c)}) center/cover"' if a.get('img') and c else ''
    return f'<img{cls} src="{e(src)}" alt="{e(alt)}" {extra} width="320" height="320"{st}>'


def mmss(s):
    return f"{s // 60}:{s % 60:02d}" if s else ''


def year_sort(p):
    return (p.get('d') or f"{p.get('y', 0)}-01-01")


FONTS = '<link rel="preload" href="/fonts/manrope-latin.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="/fonts/fonts.css">'
ICONS = '<link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="icon" href="/icon-192.png" sizes="192x192"><link rel="apple-touch-icon" href="/apple-touch-icon.png"><link rel="manifest" href="/site.webmanifest"><meta name="theme-color" content="#0b0b0d">'


# ---------- cele două limbi: /discografie/<artist> (română) și /discography/<artist> (engleză) ----------
BASE = {'ro': '/discografie', 'en': '/discography'}
APP = {'ro': '/', 'en': '/en'}
TX = {
 'ro': {'html': 'ro', 'locale': 'ro_RO', 'disc': 'Discografii', 'open': 'Deschide aplicația', 'home': 'Acasă', 'other': 'English', 'proj': 'proiecte', 'sing': 'single-uri',
        'feat': 'featuring-uri', 'trk': 'piese pe proiecte', 'mom': 'Momente importante', 'singles': 'Single-uri', 'feats': 'Featuring-uri și apariții',
        'others': 'Alte discografii', 'tracks': 'piese', 'tl': 'Tracklist'},
 'en': {'html': 'en', 'locale': 'en_US', 'disc': 'Discographies', 'open': 'Open the app', 'home': 'Home', 'other': 'Română', 'proj': 'projects', 'sing': 'singles',
        'feat': 'features', 'trk': 'tracks on projects', 'mom': 'Key moments', 'singles': 'Singles', 'feats': 'Features and appearances',
        'others': 'More discographies', 'tracks': 'tracks', 'tl': 'Tracklist'},
}
TYPE_EN = {'album': 'Album', 'mixtape': 'Mixtape', 'ep': 'EP', 'collab': 'Collab', 'compilation': 'Compilation',
           'soundtrack': 'Soundtrack', 'other': 'Expanded edition', 'remix': 'Remix', 'playlist': 'Playlist'}
GROUPS_EN = ['Studio albums', 'Mixtapes', 'EPs', 'Collabs', 'Compilations and soundtracks', 'Deluxe and expanded editions']
PLURAL_EN = {'album': ('album', 'albums'), 'mixtape': ('mixtape', 'mixtapes'), 'ep': ('EP', 'EPs')}
num_en = lambda n, one, many: f"{n} {one if n == 1 else many}"
tx = lambda o, k, L: (o.get(k + '_en') or o.get(k)) if L == 'en' else o.get(k)  # textul în engleză, dacă există


def head(title, desc, path, ld, color='#5fd4ff', img='/og.png', L='ro', alt=None):
    url = SITE + path
    T = TX[L]
    if img == '/og.png' and L == 'en': img = '/og-en.png'
    if '@graph' in ld and not any(n.get('@id') == PERSON['@id'] for n in ld['@graph']): ld['@graph'].append(PERSON)
    # alt = adresa aceleiași pagini în cealaltă limbă (pentru hreflang și butonul de limbă)
    ro_u, en_u = (path, alt) if L == 'ro' else (alt, path)
    hl = (f'<link rel="alternate" hreflang="ro" href="{SITE + ro_u}"><link rel="alternate" hreflang="en" href="{SITE + en_u}">'
          f'<link rel="alternate" hreflang="x-default" href="{SITE + en_u}">\n') if alt else ''
    return f'''<!DOCTYPE html>
<html lang="{T['html']}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(title)}</title>
<meta name="description" content="{e(desc)}">
<link rel="canonical" href="{url}">
{hl}<meta name="robots" content="index, follow, max-image-preview:large">
<meta name="author" content="Luca Zima">
<link rel="author" href="{AUTHOR_URL}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Lada cu discografii">
<meta property="og:locale" content="{T['locale']}">
<meta property="og:title" content="{e(title)}">
<meta property="og:description" content="{e(desc)}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{SITE + img if img.startswith('/') else img}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{e(title)}">
<meta name="twitter:description" content="{e(desc)}">
<meta name="twitter:image" content="{SITE + img if img.startswith('/') else img}">
{ICONS}
{FONTS}
<link rel="stylesheet" href="/seo.css">
<style>:root{{--c:{color}}}</style>
<script type="application/ld+json">{jld(ld)}</script>
<script defer src="/vizite.js"></script>
</head>
<body>
<header class="top"><a class="brand" href="{APP[L]}"><span class="logo"><i></i></span><span class="bt">Lada<b> cu discografii</b></span></a>
<nav><a href="{BASE[L]}">{T['disc']}</a>{f'<a href="{alt}" hreflang="{"en" if L == "ro" else "ro"}" lang="{"en" if L == "ro" else "ro"}" data-s="{"EN" if L == "ro" else "RO"}">{T["other"]}</a>' if alt else ''}<a class="go" href="{APP[L]}">{T['open']}</a></nav></header>
'''


def foot(L):
    if L == 'en':
        return f'''<footer><p><b>Lada cu discografii</b> is your tracker for hip-hop, rap and trap discographies: check off what you've heard, give your own scores and see your stats. There are no public ratings or reviews, so nothing sways you and nobody judges you. If you want, add friends and show them what you're listening to.</p>
<p>Data from Spotify, Apple Music and my own research, updated {e(BUILT_EN)}. <a href="/confidentialitate">Privacy</a> · <a href="mailto:{CONTACT}">Contact</a></p>
<p>A Romanian hobby project, made and kept up to date by <a href="{AUTHOR_URL}" rel="author">Luca Zima</a>. I built it for myself and wanted to share it with everyone. Right now it covers hip-hop, rap and trap, with other genres coming as soon as possible.</p></footer>
</body></html>'''
    return f'''<footer><p><b>Lada cu discografii</b> e trackerul tău pentru discografiile de hip-hop, rap și trap: bifezi ce ai ascultat, îți dai propriile note și vezi statistici. Nu există note publice sau review-uri, deci nimic nu te influențează și nimeni nu te judecă. Dacă vrei, îți adaugi prieteni și le arăți ce asculți.</p>
<p>Date de pe Spotify, Apple Music și research propriu, actualizate în {e(D.get("built", ""))}. <a href="/confidentialitate">Confidențialitate</a> · <a href="mailto:{CONTACT}">Contact</a></p>
<p>Un proiect-hobby românesc, făcut și actualizat de <a href="{AUTHOR_URL}" rel="author">Luca Zima</a>. L-am construit pentru mine și am vrut să-l împart cu toată lumea. Momentan e pentru hip-hop, rap și trap, iar alte genuri vin cât mai curând.</p></footer>
</body></html>'''


RM = ['ianuarie', 'februarie', 'martie', 'aprilie', 'mai', 'iunie', 'iulie', 'august', 'septembrie', 'octombrie', 'noiembrie', 'decembrie']
EM = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
_bm = re.search(r'([a-zăâîșț]+)\s+(\d{4})', str(D.get('built', '')), re.I)
BUILT_EN = f'{EM[RM.index(_bm.group(1).lower())]} {_bm.group(2)}' if _bm and _bm.group(1).lower() in RM else str(D.get('built', ''))
_bd = re.search(r'(\d+)\s+([a-zăâîșț]+)\s+(\d{4})', str(D.get('built', '')), re.I)
BUILT_ISO = f"{_bd.group(3)}-{RM.index(_bd.group(2).lower()) + 1:02d}-{int(_bd.group(1)):02d}" if _bd and _bd.group(2).lower() in RM else TODAY
FOOT = foot('ro')

# lastmod per artist: data se schimbă doar când se schimbă datele artistului (amprenta lor), ca Google să știe ce pagini să recitească
import hashlib
_LMF = os.path.join(ROOT, 'tools', 'date', 'lastmod.json')
_lm = json.load(open(_LMF, encoding='utf-8')) if os.path.exists(_LMF) else {}
LASTMOD = {}
_first = not _lm   # prima rulare: toți pornesc de la data datelor, nu de la azi
for _a in ARTS:
    _h = hashlib.sha1(json.dumps({k: v for k, v in _a.items() if k != 'img'}, sort_keys=True, ensure_ascii=False).encode()).hexdigest()[:12]
    _old = _lm.get(_a['key'])
    LASTMOD[_a['key']] = _old['d'] if _old and _old['h'] == _h else (BUILT_ISO if _first else TODAY)
    _lm[_a['key']] = {'h': _h, 'd': LASTMOD[_a['key']]}
_lm = {k: _lm[k] for k in sorted(_lm) if k in LASTMOD}
open(_LMF, 'w', encoding='utf-8').write(json.dumps(_lm, ensure_ascii=False, indent=0) + '\n')
LASTMOD_MAX = max(LASTMOD.values()) if LASTMOD else BUILT_ISO


def crumbs(items):
    return {'@type': 'BreadcrumbList', 'itemListElement': [
        {'@type': 'ListItem', 'position': i + 1, 'name': n, 'item': SITE + u} for i, (n, u) in enumerate(items)]}


pages = []  # (adresa, prioritate, adresa în cealaltă limbă)


# ---------- texte pentru rezumat și întrebări (pentru Google, AI Overviews, ChatGPT, Perplexity) ----------
PROD = {'album': 'StudioAlbum', 'mixtape': 'MixtapeAlbum', 'ep': 'StudioAlbum', 'collab': 'StudioAlbum', 'compilation': 'CompilationAlbum',
        'soundtrack': 'SoundtrackAlbum', 'remix': 'RemixAlbum', 'playlist': 'CompilationAlbum'}
REL = {'album': 'AlbumRelease', 'mixtape': 'AlbumRelease', 'ep': 'EPRelease', 'collab': 'AlbumRelease', 'compilation': 'AlbumRelease', 'soundtrack': 'AlbumRelease'}
KIND_EN = {'album': 'a studio album', 'mixtape': 'a mixtape', 'ep': 'an EP', 'collab': 'a collaborative album', 'compilation': 'a compilation',
           'soundtrack': 'a soundtrack', 'other': 'an expanded edition', 'remix': 'a remix album', 'playlist': 'a compilation'}
KIND_RO = {'album': 'un album de studio', 'mixtape': 'un mixtape', 'ep': 'un EP', 'collab': 'un album colaborativ', 'compilation': 'o compilație',
           'soundtrack': 'un soundtrack', 'other': 'o ediție extinsă', 'remix': 'un album de remixuri', 'playlist': 'o compilație'}


def when(p, L):
    d = p.get('d')
    if d and len(d) == 10:
        y, m, z = d.split('-')
        return f'{EM[int(m) - 1]} {int(z)}, {y}' if L == 'en' else f'{int(z)} {RM[int(m) - 1]} {y}'
    return str(p.get('y') or '')


def and_list(xs, L):
    xs = [x for x in xs if x]
    if len(xs) <= 1: return ''.join(xs)
    return ', '.join(xs[:-1]) + (' and ' if L == 'en' else ' și ') + xs[-1]


def gen_of(a):
    f = a.get('first') or min([p['y'] for p in a['projects'] if p.get('y')] or [2020])
    return (f // 10) * 10 if f >= 2000 else 1990


def artist_page(a, L):
    k, name, col = a['key'], a['name'], a.get('color') or '#5fd4ff'
    T, en, base, other = TX[L], L == 'en', BASE[L], BASE['ro' if L == 'en' else 'en']
    app = APP[L] + '#'
    P = sorted(a['projects'], key=year_sort, reverse=True)
    S = sorted(a['singles'], key=year_sort, reverse=True)
    F = sorted(a['features'], key=year_sort, reverse=True)
    cnt = {g: sum(1 for p in P if p['ty'] == g) for g in TYPE}
    core = [num_en(cnt[g], *PLURAL_EN[g]) if en else num(cnt[g], *PLURAL[g]) for g in ('album', 'mixtape', 'ep') if cnt[g]]
    if en: core = [x.replace(' album', ' studio album', 1) if x.split(' ', 1)[1] in ('album', 'albums') else x for x in core]
    tracks = sum(len(p.get('tr') or []) for p in P)
    py = [p['y'] for p in P if p.get('y') and p['ty'] != 'other'] or [p['y'] for p in P if p.get('y')] or [p['y'] for p in P + S + F if p.get('y')]
    span = f"{min(py)}–{max(py)}" if py and min(py) != max(py) else (str(py[0]) if py else '')
    latest = next((p for p in P if p['ty'] in ('album', 'mixtape', 'ep')), P[0] if P else None)
    newest = next((p for p in P if p['ty'] != 'other'), P[0] if P else None)   # ediția deluxe nu e „cea mai nouă lansare”
    SA = sorted([p for p in P if p['ty'] == 'album'], key=year_sort)           # albumele de studio, de la primul la ultimul
    ORD = SA or sorted([p for p in P if p['ty'] in ('mixtape', 'ep', 'collab')], key=year_sort)
    real, frm = tx(a, 'real', L), tx(a, 'from', L)
    url = f'{SITE}{base}/{k}'
    alb_en = lambda n: num_en(n, 'studio album', 'studio albums')
    alb_ro = lambda n: num(n, 'album de studio', 'albume de studio')

    # titlu și descriere: cuvântul cheie la început, cu răspunsul direct în descriere
    if en:
        title = f"{name} Discography: All Albums in Order ({span})" if span else f"{name} Discography: All Albums in Order"
        if len(title) > 60: title = f"{name} Discography: Albums in Order"
        if len(title) > 60: title = f"{name} Discography"
        desc = f"{name} has released {and_list(core, 'en') or num_en(len(P), 'project', 'projects')}"
        desc += f" ({span})." if span else "."
        desc = fit([desc, f"Latest: {newest['t']} ({newest.get('y')})." if newest else '',
                    f"Full tracklists, {num_en(len(S), 'single', 'singles')} and {num_en(len(F), 'feature', 'features')}."])
    else:
        title = f"Discografie {name}: toate albumele în ordine ({span})" if span else f"Discografie {name}: toate albumele în ordine"
        if len(title) > 60: title = f"Discografie {name}: albumele în ordine"
        if len(title) > 60: title = f"Discografie {name}"
        core_ro = [x.replace('albume', 'albume de studio', 1) if x.endswith('albume') else (x + ' de studio' if x.endswith(' album') else x) for x in core]
        desc = f"{name} a scos {and_list(core_ro, 'ro') or num(len(P), 'proiect', 'proiecte')}"
        desc += f" ({span})." if span else "."
        desc = fit([desc, f"Cel mai nou: {newest['t']} ({newest.get('y')})." if newest else '',
                    f"Cu tracklist, {num(len(S), 'single', 'single-uri')} și {num(len(F), 'featuring', 'featuring-uri')}."])

    # rezumatul de sus (primul paragraf pe care îl citesc Google și asistenții AI)
    # colaborările intră lângă albume, iar dacă mai sunt alte proiecte (deluxe, compilații) se spune și totalul
    lead = core + ([num_en(cnt['collab'], 'collaborative album', 'collaborative albums') if en else num(cnt['collab'], 'album colaborativ', 'albume colaborative')] if cnt['collab'] else [])
    rest = len(P) - sum(cnt[g] for g in ('album', 'mixtape', 'ep', 'collab'))
    if en:
        summ = f"{name} has released {and_list(lead, 'en') or num_en(len(P), 'project', 'projects')}"
        summ += f" between {min(py)} and {max(py)}" if py and min(py) != max(py) else ''
        if rest > 0 and lead: summ += f" ({num_en(len(P), 'project', 'projects')} in total, counting deluxe editions and other releases)"
        summ += f", plus {num_en(len(S), 'single', 'singles')} and {num_en(len(F), 'feature', 'features')}."
        if SA and newest is SA[0]: summ += f" {SA[0]['t']}, out {'on' if SA[0].get('d') else 'in'} {when(SA[0], 'en')}, is both the debut studio album and the most recent release."; newest_done = True
        else: newest_done = False
        if SA and not newest_done: summ += f" The first studio album was {SA[0]['t']} ({SA[0]['y']})"
        if newest_done: pass
        elif newest: summ += (", and the" if SA else " The") + f" most recent release is {newest['t']}, {KIND_EN.get(newest['ty'], 'a project')} out {'on' if newest.get('d') else 'in'} {when(newest, 'en')}."
        elif SA: summ += '.'
    else:
        lead_ro = core_ro + ([num(cnt['collab'], 'album colaborativ', 'albume colaborative')] if cnt['collab'] else [])
        summ = f"{name} a scos {and_list(lead_ro, 'ro') or num(len(P), 'proiect', 'proiecte')}"
        summ += f" între {min(py)} și {max(py)}" if py and min(py) != max(py) else ''
        if rest > 0 and lead_ro: summ += f" ({num(len(P), 'proiect', 'proiecte')} în total, cu tot cu edițiile deluxe și alte lansări)"
        summ += f", plus {num(len(S), 'single', 'single-uri')} și {num(len(F), 'featuring', 'featuring-uri')}."
        newest_done = bool(SA) and newest is SA[0]
        if newest_done: summ += f" {SA[0]['t']}, apărut {'pe' if SA[0].get('d') else 'în'} {when(SA[0], 'ro')}, e și primul album de studio, și cea mai nouă lansare."
        if SA and not newest_done: summ += f" Primul album de studio a fost {SA[0]['t']} ({SA[0]['y']})"
        if newest_done: pass
        elif newest: summ += (", iar" if SA else " Cea") + f"{' cea' if SA else ''} mai nouă lansare e {newest['t']}, {KIND_RO.get(newest['ty'], 'un proiect')} apărut{'ă' if KIND_RO.get(newest['ty'], '').startswith('o ') else ''} {'pe' if newest.get('d') else 'în'} {when(newest, 'ro')}."
        elif SA: summ += '.'

    # întrebări frecvente despre artist, cu răspunsuri din date
    faq = []
    lastSA = SA[-1] if SA else None
    if en:
        if SA:
            faq.append((f"How many albums does {name} have?", f"{name} has {alb_en(len(SA))}: " + and_list([f"{p['t']} ({p['y']})" for p in SA[:12]], 'en') +
                        ('' if len(SA) <= 12 else ' and more') + f". Counting mixtapes, EPs and other projects too, the discography has {num_en(len(P), 'project', 'projects')}."))
            faq.append((f"What is {name}'s latest album?", f"{lastSA['t']}, released {'on' if lastSA.get('d') else 'in'} {when(lastSA, 'en')}." +
                        (f" The most recent release overall is {newest['t']} ({when(newest, 'en')}), {KIND_EN.get(newest['ty'], 'a project')}." if newest and newest is not lastSA else '')))
            faq.append((f"What was {name}'s first album?", f"{SA[0]['t']} ({SA[0]['y']}) was the first studio album." +
                        (f" Before it came {ORD_ALL[0]['t']} ({ORD_ALL[0]['y']}), {KIND_EN.get(ORD_ALL[0]['ty'], 'a project')}." if (ORD_ALL := sorted(P, key=year_sort)) and ORD_ALL[0] is not SA[0] else '')))
        elif P:
            faq.append((f"How many albums does {name} have?", f"{name} hasn't released a studio album yet. The discography has {and_list(core, 'en') or num_en(len(P), 'project', 'projects')}."))
            faq.append((f"What is {name}'s latest project?", f"{newest['t']}, {KIND_EN.get(newest['ty'], 'a project')} out {'on' if newest.get('d') else 'in'} {when(newest, 'en')}."))
        if real: faq.append((f"What is {name}'s real name?", f"{name}'s real name is {real}." + (f" {name} is from {frm}." if frm else '')))
        elif frm: faq.append((f"Where is {name} from?", f"{name} is from {frm}."))
        faq.append((f"Where can I keep track of the {name} albums I've heard?", f"On Lada cu discografii: make a free account, check off every {name} album, mixtape, single and feature you've listened to, give your own scores and see how much of the discography is left."))
    else:
        if SA:
            faq.append((f"Câte albume are {name}?", f"{name} are {alb_ro(len(SA))}: " + and_list([f"{p['t']} ({p['y']})" for p in SA[:12]], 'ro') +
                        ('' if len(SA) <= 12 else ' și altele') + f". Cu tot cu mixtape-uri, EP-uri și alte proiecte, discografia are {num(len(P), 'proiect', 'proiecte')}."))
            faq.append((f"Care e cel mai nou album al lui {name}?", f"{lastSA['t']}, apărut {'pe' if lastSA.get('d') else 'în'} {when(lastSA, 'ro')}." +
                        (f" Cea mai nouă lansare, în general, e {newest['t']} ({when(newest, 'ro')}), {KIND_RO.get(newest['ty'], 'un proiect')}." if newest and newest is not lastSA else '')))
            faq.append((f"Care a fost primul album al lui {name}?", f"{SA[0]['t']} ({SA[0]['y']}) a fost primul album de studio." +
                        (f" Înainte de el a venit {ORD_ALL[0]['t']} ({ORD_ALL[0]['y']}), {KIND_RO.get(ORD_ALL[0]['ty'], 'un proiect')}." if (ORD_ALL := sorted(P, key=year_sort)) and ORD_ALL[0] is not SA[0] else '')))
        elif P:
            faq.append((f"Câte albume are {name}?", f"{name} n-a scos încă un album de studio. Discografia are {and_list(core, 'ro') or num(len(P), 'proiect', 'proiecte')}."))
            faq.append((f"Care e cel mai nou proiect al lui {name}?", f"{newest['t']}, {KIND_RO.get(newest['ty'], 'un proiect')}, {'pe' if newest.get('d') else 'în'} {when(newest, 'ro')}."))
        if real: faq.append((f"Cum îl cheamă pe {name} în realitate?", f"Numele real al lui {name} e {real}." + (f" Este din {frm}." if frm else '')))
        elif frm: faq.append((f"De unde e {name}?", f"{name} e din {frm}."))
        faq.append((f"Unde țin evidența albumelor lui {name} pe care le-am ascultat?", f"Pe Lada cu discografii: îți faci cont gratuit, bifezi fiecare album, mixtape, single și featuring al lui {name} pe care l-ai ascultat, îți dai propriile note și vezi cât îți mai rămâne din discografie."))

    def mk_album(p):
        o = {'@type': 'MusicAlbum', '@id': f"{url}#{p['id']}", 'name': p['t'], 'url': f"{SITE}{APP[L].rstrip('/')}/#/al/{p['id']}",
             'byArtist': {'@id': f'{url}#artist'}}
        if p.get('y'): o['datePublished'] = p.get('d') or str(p['y'])
        if p.get('n'): o['numTracks'] = p['n']
        if p.get('art'): o['image'] = size(p['art'], 600)
        if PROD.get(p['ty']): o['albumProductionType'] = 'https://schema.org/' + PROD[p['ty']]
        if REL.get(p['ty']): o['albumReleaseType'] = 'https://schema.org/' + REL[p['ty']]
        return o

    img = size(latest['art'], 1200) if latest and latest.get('art') else SITE + '/og.png'
    mod = LASTMOD[k]
    artist = {'@type': 'MusicGroup', '@id': f'{url}#artist', 'name': name,
              **({'alternateName': real} if real else {}),
              **({'foundingLocation': {'@type': 'Place', 'name': frm}} if frm else {}),
              'genre': ['Hip hop', 'Rap', 'Trap'], 'url': url, 'image': a.get('img') or img,
              **({'description': tx(a, 'bio', L)} if tx(a, 'bio', L) else {}),
              **({'sameAs': [f"https://open.spotify.com/artist/{a['sp']}"]} if a.get('sp') and not a['sp'].startswith('http') else {}),
              'album': [mk_album(p) for p in P]}
    ld = {'@context': 'https://schema.org', '@graph': [
        artist,
        {'@type': 'WebPage', '@id': url, 'name': title, 'url': url, 'inLanguage': L, 'description': desc,
         'datePublished': '2026-12-11', 'dateModified': mod, 'about': {'@id': f'{url}#artist'}, 'mainEntity': {'@id': f'{url}#artist'},
         'primaryImageOfPage': {'@type': 'ImageObject', 'url': img}, 'isPartOf': {'@id': SITE + ('/en#site' if en else '/#site')},
         'author': {'@id': PERSON['@id']}},
        *([{'@type': 'ItemList', '@id': f'{url}#order', 'name': (f'{name} albums in order' if en else f'Albumele lui {name} în ordine'),
         'itemListOrder': 'https://schema.org/ItemListOrderAscending', 'numberOfItems': len(ORD),
         'itemListElement': [{'@type': 'ListItem', 'position': i + 1, 'item': {'@id': f"{url}#{p['id']}"}} for i, p in enumerate(ORD)]}] if ORD else []),
        {'@type': 'FAQPage', '@id': f'{url}#faq', 'mainEntity': [{'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': r}} for q, r in faq]},
        crumbs([('Lada cu discografii', APP[L]), (T['disc'], base), (name, f'{base}/{k}')])]}

    h = [head(title, desc, f'{base}/{k}', ld, col, img, L, f'{other}/{k}')]
    h1 = f'{e(name)} discography' if en else f'Discografia lui {e(name)}'
    cta = f'Check off the {e(name)} discography →' if en else f'Bifează discografia lui {e(name)} →'
    upd = (f'Updated <time datetime="{mod}">{when({"d": mod}, "en")}</time>' if en
           else f'Actualizat <time datetime="{mod}">{when({"d": mod}, "ro")}</time>')
    h.append(f'''<main>
<nav class="bc"><a href="{APP[L]}">{T['home']}</a> / <a href="{base}">{T['disc']}</a> / <span>{e(name)}</span></nav>
<section class="hero">
  {poza(a, latest, 600, ' class="hcov"', 'fetchpriority="high"')}
  <div><h1>{h1}</h1>
  <p class="real">{e(real or '')}{' · ' if real and frm else ''}{e(frm or '')}</p>
  <p class="sum">{e(summ)}</p>
  <p class="bio">{e(tx(a, 'bio', L))}</p>
  <ul class="nums"><li><b>{len(P)}</b>{T['proj']}</li><li><b>{len(S)}</b>{T['sing']}</li><li><b>{len(F)}</b>{T['feat']}</li><li><b>{tracks}</b>{T['trk']}</li></ul>
  <a class="cta" href="{app}/a/{k}">{cta}</a>
  <p class="upd">{upd}</p></div>
</section>''')
    if ORD:
        oh = (f'{e(name)} albums in order' if SA else f'{e(name)} projects in order') if en else (f'Albumele lui {e(name)} în ordine' if SA else f'Proiectele lui {e(name)} în ordine')
        h.append(f'<section class="ord"><h2>{oh}</h2><ol>' + ''.join(
            f'<li><a href="#{e(p["id"])}">{e(p["t"])}</a> <span>({e(when(p, L))}{"" if SA else " · " + e((TYPE_EN if en else TYPE).get(p["ty"], ""))})</span></li>' for p in ORD) + '</ol></section>')
    mom = tx(a, 'moments', L)
    if mom:
        h.append(f'<section><h2>{T["mom"]}</h2><ol class="tl">' + ''.join(f'<li><b>{e(y)}</b>{e(m)}</li>' for y, m in mom) + '</ol></section>')

    for gi, (gname, tys) in enumerate(GROUPS):
        G = [p for p in P if p['ty'] in tys]
        if not G: continue
        h.append(f'<section><h2>{GROUPS_EN[gi] if en else gname} <small>{len(G)}</small></h2><div class="grid">')
        for p in G:
            tr = p.get('tr') or []
            tl = ''.join(f'<li>{e(x[0])}<span>{mmss(x[1]) if len(x) > 1 else ""}</span></li>' for x in tr)
            im = f'<img src="{e(size(p["art"], 300))}" alt="{e(p["t"])} – {e(name)}" loading="lazy" decoding="async" width="300" height="300">' if p.get('art') else f'<span class="ph">{e(p["t"][:1])}</span>'
            meta = ' · '.join(x for x in [when(p, L), (TYPE_EN if en else TYPE).get(p['ty'], ''), f"{p['n']} {T['tracks']}" if p.get('n') else '', f"{p['min']} min" if p.get('min') else ''] if x)
            note = tx(p, 'note', L)
            h.append(f'''<article class="pj" id="{e(p['id'])}"><a href="{app}/al/{e(p['id'])}" class="cv">{im}</a><div>
<h3><a href="{app}/al/{e(p['id'])}">{e(p['t'])}</a></h3><p class="m">{meta}</p>{f'<p class="n">{e(note)}</p>' if note else ''}
{f'<details><summary>{T["tl"]}</summary><ol>{tl}</ol></details>' if tl else ''}</div></article>''')
        h.append('</div></section>')

    if S:
        h.append(f'<section><h2>{T["singles"]} <small>{len(S)}</small></h2><ul class="list">' + ''.join(
            f'<li><a href="{app}/al/{e(s["id"])}">{e(s["t"])}</a><span>{e(s.get("y"))}</span></li>' for s in S if s.get('id')) + '</ul></section>')
    if F:
        h.append(f'<section><h2>{T["feats"]} <small>{len(F)}</small></h2><ul class="list">' + ''.join(
            f'<li><a href="{app}/al/{e(f["id"])}">{e(f["t"])}</a><span>{e(f.get("lead") or "")}{" · " if f.get("lead") else ""}{e(f.get("y"))}</span></li>' for f in F if f.get('id')) + '</ul></section>')

    h.append(f'<section class="faq"><h2>{f"Questions about the {e(name)} discography" if en else f"Întrebări despre discografia lui {e(name)}"}</h2>' +
             ''.join(f'<h3>{e(q)}</h3><p>{e(r)}</p>' for q, r in faq) + '</section>')

    g = gen_of(a)
    same = [b for b in ARTS if b['key'] != k and gen_of(b) == g]
    gl = {2020: ('the 2020s', 'anii 2020'), 2010: ('the 2010s', 'anii 2010'), 2000: ('the 2000s', 'anii 2000'), 1990: ('the ’90s', 'anii ’90')}[g]
    if same:
        h.append(f'<section><h2>{f"More rappers from {gl[0]}" if en else f"Alți rapperi din {gl[1]}"}</h2><div class="arts">' + ''.join(
            f'<a href="{base}/{b["key"]}" style="--c:{b.get("color") or "#5fd4ff"}">{e(b["name"])} {"discography" if en else ""}</a>'.replace(' </a>', '</a>') if en else
            f'<a href="{base}/{b["key"]}" style="--c:{b.get("color") or "#5fd4ff"}">Discografia {e(b["name"])}</a>' for b in same) + '</div></section>')
    rest = [b for b in ARTS if b['key'] != k and b not in same]
    h.append(f'<section><h2>{T["others"]}</h2><div class="arts">' + ''.join(
        f'<a href="{base}/{b["key"]}" style="--c:{b.get("color") or "#5fd4ff"}">{e(b["name"])}</a>' for b in rest) + '</div></section>')
    end = (f"Want to keep track of what you've heard from the {e(name)} discography? Make a free account, check off albums and songs, give scores and compare yourself with friends."
           if en else f'Vrei să ții evidența a ce ai ascultat din discografia lui {e(name)}? Fă-ți cont gratuit, bifează albume și piese, dă note și compară-te cu prietenii.')
    h.append(f'<section class="end"><p>{end}</p><a class="cta" href="{app}/a/{k}">{"Open in Lada cu discografii →" if en else "Deschide în Lada cu discografii →"}</a></section></main>')
    h.append(foot(L))
    os.makedirs(os.path.join(WEB, base.strip('/')), exist_ok=True)
    open(os.path.join(WEB, base.strip('/'), f'{k}.html'), 'w', encoding='utf-8').write('\n'.join(h))
    pages.append((f'{base}/{k}', '0.8', f'{other}/{k}'))


for a in ARTS:
    artist_page(a, 'ro')
    artist_page(a, 'en')

# ---------- despre (vizibil pe hub, același text în llms.txt) ----------
NAMES = [a['name'] for a in ARTS]
MAILTO = f'<a href="mailto:{CONTACT}">{CONTACT}</a>'
FAQ = [
 ('Ce este Lada cu discografii?', f'Lada cu discografii e un tracker gratuit, făcut în România, pentru discografiile complete ale artiștilor de hip-hop, rap și trap ({len(ARTS)} acum). Bifezi albumele, mixtape-urile, EP-urile, single-urile și featuring-urile pe care le-ai ascultat, îți dai propriile note și vezi statistici.'),
 ('Cine a făcut Lada cu discografii?', 'Luca Zima (zimaluca.ro), un developer român. Lada e un proiect-hobby românesc pe care l-a făcut pentru el și a decis să-l împartă cu toată lumea. Tot el îl actualizează și adaugă artiști noi constant.'),
 ('Cum pot lua legătura?', f'Scrie la {CONTACT} pentru orice: o greșeală într-o discografie, un artist pe care l-ai vrea pe Lada, o idee sau o întrebare despre datele tale. Pentru greșelile din discografii poți folosi și butonul „Raportează o problemă” din site.'),
 ('E ca Letterboxd, dar pentru muzică?', 'La ținut evidența, da: vezi ce ai ascultat, ce note ți-ai dat și ce îți mai rămâne. Diferența e că Lada nu are note medii ale comunității și nici review-uri publice. E în primul rând trackerul tău, cu o parte mică de comunitate: prieteni, feed și clasament între prieteni.'),
 ('De ce nu are note publice sau review-uri?', 'Ca să nu fii influențat și să nu te simți judecat. Când asculți un album prima dată, o notă medie sau niște review-uri răutăcioase îți pot schimba părerea înainte să ți-o faci singur. Pe Lada notele tale sunt doar ale tale și nu există loc pentru hate, nici la adresa muzicii, nici a oamenilor.'),
 ('Cine vede ce ascult?', 'Tu alegi. Pentru progres, scoruri, activitate și notițe alegi separat Public, Prieteni sau Doar eu. Implicit le văd doar prietenii, iar notițele doar tu. Topul „Ce ascultă lumea” arată doar numere, fără nume, și un album apare acolo doar dacă l-au ascultat minim 3 oameni în aceeași săptămână.'),
 ('Ce genuri muzicale are?', 'Momentan hip-hop, rap și trap. Lucrez să adaug și alte genuri cât mai curând.'),
 ('Ce artiști sunt pe Lada?', ', '.join(NAMES) + '.'),
 ('În ce limbi e?', 'Română și engleză. Limba se alege singură după browser și o poți schimba oricând din subsolul site-ului sau din meniul contului.'),
 ('Am nevoie de cont?', 'Nu ca să începi. Bifezi, dai note și faci tier list fără cont, iar progresul stă în browserul tău. Când îți faci un cont gratuit, tot ce ai bifat trece în el și îl ai pe orice dispozitiv. Pentru prieteni și profil îți trebuie cont.'),
 ('Costă ceva?', 'Nu. Contul e gratuit, cu email și parolă sau cu Google, iar progresul se sincronizează pe orice dispozitiv. Piesele le asculți pe Spotify, Lada doar ține evidența.'),
]
FAQ_EN = [
 ('What is Lada cu discografii?', f"Lada cu discografii is a free tracker, made in Romania, for the complete discographies of hip-hop, rap and trap artists ({len(ARTS)} for now). You check off the albums, mixtapes, EPs, singles and features you've heard, give your own scores and see your stats."),
 ('Who made Lada cu discografii?', 'Luca Zima (zimaluca.ro), a Romanian developer. Lada is a Romanian hobby project he built for himself and decided to share with everyone. He keeps it updated and adds new artists all the time.'),
 ('How can I get in touch?', f'Email {CONTACT} about anything: a mistake in a discography, an artist you\'d like on Lada, an idea or a question about your data. For mistakes in a discography you can also use the “Report a problem” button on the site.'),
 ('Is it like Letterboxd, but for music?', "For keeping track, yes: you see what you've heard, how you scored it and what's left. The difference is that Lada has no community average ratings and no public reviews. It's your tracker first, with a small community side: friends, a feed and a friends leaderboard."),
 ('Why are there no public ratings or reviews?', "So you don't get swayed and don't feel judged. When you hear an album for the first time, an average score or a few nasty reviews can change your mind before you've made it up yourself. On Lada your scores are yours alone, and there's no room for hate, toward the music or toward people."),
 ('Who can see what I listen to?', 'You decide. For progress, scores, activity and notes you pick Public, Friends or Only me separately. By default only friends see them, and only you see your notes. The "What everyone\'s playing" chart shows numbers only, no names, and an album only shows up there if at least 3 people played it in the same week.'),
 ('Which genres does it cover?', "Hip-hop, rap and trap for now. I'm working on adding other genres as soon as possible."),
 ('Which artists are on Lada?', ', '.join(NAMES) + '.'),
 ('Which languages is it in?', 'English and Romanian. The language is picked from your browser, and you can switch it anytime from the site footer or your account menu.'),
 ('Do I need an account?', "Not to get started. You can tick albums, score them and build a tier list without one, and your progress stays in your browser. When you create a free account, everything you've ticked moves into it and works on any device. Friends and profiles need an account."),
 ('Does it cost anything?', 'No. Accounts are free, with email and password or with Google, and your progress syncs across every device. You play the music on Spotify; Lada just keeps track.'),
]


def hub_page(L):
    en, T, base, other = L == 'en', TX[L], BASE[L], BASE['ro' if L == 'en' else 'en']
    app = APP[L] + '#'
    faq = FAQ_EN if en else FAQ
    about = f'<section class="about"><h2>{"About Lada cu discografii" if en else "Despre Lada cu discografii"}</h2>' + ''.join(f'<h3>{e(q)}</h3><p>{e(a).replace(CONTACT, MAILTO)}</p>' for q, a in faq) + '</section>'
    if en:
        title = f'Rap Discographies: Albums in Order for {len(ARTS)} Artists'
        desc = fit([f"Complete discographies for {len(ARTS)} rap artists: {', '.join(a['name'] for a in ARTS[:4])} and more.",
                    f"{tot('projects')} projects, {tot('singles')} singles and {tot('features')} features, with tracklists."])
    else:
        title = f'Discografii rap: albumele în ordine pentru {len(ARTS)} de artiști'
        desc = fit([f"Discografiile complete pentru {len(ARTS)} de artiști de rap: {', '.join(a['name'] for a in ARTS[:4])} și alții.",
                    f"{tot('projects')} de proiecte, {tot('singles')} de single-uri și {tot('features')} de featuring-uri, cu tracklist."])
    ld = {'@context': 'https://schema.org', '@graph': [
        {'@type': 'CollectionPage', '@id': SITE + base + '#page', 'name': title, 'url': SITE + base, 'inLanguage': L, 'description': desc,
         'isPartOf': {'@id': SITE + ('/en#site' if en else '/#site')}, 'author': {'@id': PERSON['@id']}, 'dateModified': LASTMOD_MAX,
         'mainEntity': {'@type': 'ItemList', '@id': SITE + base + '#artists', 'itemListElement': [
             {'@type': 'ListItem', 'position': i + 1, 'url': f'{SITE}{base}/{a["key"]}', 'name': f'{a["name"]} discography' if en else f'Discografia {a["name"]}'} for i, a in enumerate(ARTS)]}},
        crumbs([('Lada cu discografii', APP[L]), (T['disc'], base)])]}
    h = [head(title, desc, base, ld, L=L, alt=other)]
    if en:
        h.append(f'''<main><nav class="bc"><a href="{APP[L]}">Home</a> / <span>Discographies</span></nav>
<section class="hero solo"><div><h1>Complete rap discographies</h1>
<p class="bio">Albums, mixtapes, EPs, deluxe editions, singles and features for {len(ARTS)} artists, with full tracklists. Pick an artist to see everything they've put out, or open the app to check off what you've heard.</p>
<ul class="nums"><li><b>{len(ARTS)}</b>artists</li><li><b>{tot('projects')}</b>projects</li><li><b>{tot('singles')}</b>singles</li><li><b>{tot('features')}</b>features</li></ul>
<a class="cta" href="{APP[L]}">Open Lada cu discografii →</a></div></section>
<section><div class="acards">''')
    else:
        h.append(f'''<main><nav class="bc"><a href="/">Acasă</a> / <span>Discografii</span></nav>
<section class="hero solo"><div><h1>Discografii rap complete</h1>
<p class="bio">Albume, mixtape-uri, EP-uri, ediții deluxe, single-uri și featuring-uri pentru {len(ARTS)} artiști, cu tracklist complet. Alege un artist ca să vezi tot ce a scos sau deschide aplicația ca să bifezi ce ai ascultat.</p>
<ul class="nums"><li><b>{len(ARTS)}</b>artiști</li><li><b>{tot('projects')}</b>proiecte</li><li><b>{tot('singles')}</b>single-uri</li><li><b>{tot('features')}</b>featuring-uri</li></ul>
<a class="cta" href="/">Deschide Lada cu discografii →</a></div></section>
<section><div class="acards">''')
    GEN = [(2020, 'The 2020s: rage, drill and the new school', 'Anii 2020: rage, drill și noua școală'),
           (2010, 'The 2010s: trap everywhere and the SoundCloud generation', 'Anii 2010: trap peste tot și generația SoundCloud'),
           (2000, 'The 2000s: the South takes over', 'Anii 2000: sudul la putere'),
           (1990, 'The ’90s: the golden age', 'Anii ’90: epoca de aur')]
    first = True
    for g, ten, tro in GEN:
        GA = sorted([a for a in ARTS if gen_of(a) == g], key=lambda a: a['name'].lower())
        if not GA: continue
        if not first: h.append(f'<section><h2>{e(ten if en else tro)}</h2><div class="acards">')
        else: h[-1] = h[-1][:-len('<section><div class="acards">')] + f'<section><h2>{e(ten if en else tro)}</h2><div class="acards">'; first = False
        for a in GA:
            P = sorted(a['projects'], key=year_sort, reverse=True)
            cov = next((p for p in P if p.get('art') and p['ty'] in ('album', 'mixtape')), None)
            h.append(f'''<a class="ac" href="{base}/{a['key']}" style="--c:{a.get('color') or '#5fd4ff'}">
{poza(a, cov, 300)}
<b>{e(a['name'])}</b><span>{len(a['projects'])} {T['proj']} · {len(a['singles'])} {T['sing']} · {len(a['features'])} feat.</span></a>''')
        h.append('</div></section>')
    h.append(about)
    h.append('</main>')
    h.append(foot(L))
    open(os.path.join(WEB, base.strip('/'), 'index.html'), 'w', encoding='utf-8').write('\n'.join(h))
    pages.insert(0, (base, '0.9', other))


tot = lambda key: sum(1 for a in ARTS for x in a[key] if not x.get('g'))  # colaborările se numără o singură dată, ca în aplicație
hub_page('ro')
hub_page('en')

# ---------- sitemap + robots ----------
urls = [('/', '1.0', '/en'), ('/en', '0.9', '/')] + pages + [('/confidentialitate', '0.2', None)]
def _alts(u, alt):
    if not alt: return ''
    ro_u, en_u = (alt, u) if u.startswith(('/en', '/discography')) else (u, alt)
    return f'<xhtml:link rel="alternate" hreflang="ro" href="{SITE}{ro_u}"/><xhtml:link rel="alternate" hreflang="en" href="{SITE}{en_u}"/>'
open(os.path.join(WEB, 'sitemap.xml'), 'w', encoding='utf-8').write(
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n' +
    ''.join(f'  <url><loc>{SITE}{u}</loc>{_alts(u, alt)}<lastmod>{LASTMOD.get(u.rsplit("/", 1)[-1], LASTMOD_MAX) if u.startswith(("/discografie/", "/discography/")) else LASTMOD_MAX}</lastmod><priority>{p}</priority></url>\n' for u, p, alt in urls) +
    '</urlset>\n')
open(os.path.join(WEB, 'robots.txt'), 'w', encoding='utf-8').write(
    '# Toată lumea e binevenită, inclusiv motoarele de căutare cu AI (ChatGPT, Claude, Perplexity, Gemini, Copilot).\n'
    'User-agent: *\nAllow: /\n\n' +
    ''.join(f'User-agent: {b}\n' for b in ('Googlebot', 'Bingbot', 'OAI-SearchBot', 'ChatGPT-User', 'GPTBot', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User',
                                            'PerplexityBot', 'Perplexity-User', 'Google-Extended', 'Applebot', 'Applebot-Extended', 'DuckAssistBot', 'meta-externalagent')) +
    'Allow: /\n\n'
    f'Sitemap: {SITE}/sitemap.xml\n')

# ---------- bloc static in index.html (pentru Google si fara JS) ----------
idx = open(os.path.join(WEB, 'index.html'), encoding='utf-8').read()
# începutul primului ecran, la fel ca heroNou() din app.js: se vede cât se încarcă aplicația. Aici doar textul, coperțile cad în ladă când pornește ea
HTXT = ('Trackerul tău personal de discografii rap', 'Bifezi ce ai ascultat de la {n} de artiști, pui scorul tău și vezi ce îți mai rămâne. <b>Fără note publice și fără review-uri</b>, deci nu te influențează nimeni.', 'Umple-ți lada', 'Alege-mi un album', 'Gratuit, și nu-ți trebuie cont.')
_app = open(os.path.join(WEB, 'app.js'), encoding='utf-8').read()
for _t in HTXT: assert _t in _app, 'Textul din HTXT nu mai e la fel ca în heroNou() din app.js: ' + _t
_play = re.search(r"play: '(<svg.*?</svg>)'", _app).group(1)
def hero(x=lambda s: s):
    k, p, b1, b2, m = (x(s) for s in HTXT)
    return (f'<section class="hero nou"><div><div class="kick">{k}</div><h1>Lada cu <br><em>discografii</em></h1><p>{p.replace("{n}", str(len(ARTS)))}</p>'
            f'<div class="cta"><a class="btn pri" href="#/start">{b1}</a><a class="btn" href="#/">{_play} {b2}</a></div><p class="hmic">{m}</p></div>'
            '<div class="ring hl" aria-hidden="true"><span class="hf"><i></i><b>LADA</b></span></div></section>')
static = ('<main id="app"><div class="seo-home">' + hero() + '<div class="seo-rest">'
          f'<p>Discografiile complete pentru {len(ARTS)} artiști de hip-hop și rap, cu {tot("projects")} de proiecte, {tot("singles")} de single-uri și {tot("features")} de featuring-uri. '
          'Lada e trackerul tău pentru hip-hop, rap și trap: bifezi albumele și piesele pe care le-ai ascultat, îți dai propriile note și vezi statistici. Fără note publice și fără review-uri, deci nimeni nu te judecă pentru ce asculți. Dacă vrei, adaugi prieteni și le arăți ce asculți. Poți începe fără cont, iar cu un cont gratuit ai progresul pe orice dispozitiv. Un proiect românesc făcut de Luca Zima.</p>'
          '<h2>Discografii</h2><ul>' + ''.join(f'<li><a href="/discografie/{a["key"]}">Discografia {e(a["name"])}</a></li>' for a in ARTS) +
          '</ul></div></div></main>')
idx = re.sub(r'<main id="app">.*?</main>', static, idx, flags=re.S)
big = ['Kendrick Lamar', 'Drake', 'Travis Scott', 'Yeat']
nbig = [n for n in big if n in NAMES]
hdesc = fit([f"Tracker de discografii hip-hop, rap și trap: {', '.join(nbig)} și alți {len(ARTS) - len(nbig)}{' de' if (len(ARTS) - len(nbig)) % 100 >= 20 else ''} rapperi.",
             "Bifezi ce ai ascultat și îți dai propriile note, fără note publice."])
hdesc_en = fit([f"Hip-hop, rap and trap discography tracker: {', '.join(nbig)} and {len(ARTS) - len(nbig)} more rappers.",
                "Check off what you've heard and give your own scores, with no public ratings."])
for pat in (r'(<meta name="description" content=")[^"]*(")', r'(<meta property="og:description" content=")[^"]*(")', r'(<meta name="twitter:description" content=")[^"]*(")'):
    idx = re.sub(pat, lambda m: m.group(1) + e(hdesc) + m.group(2), idx)
hld = {'@context': 'https://schema.org', '@graph': [
    {'@type': 'WebSite', '@id': SITE + '/#site', 'name': 'Lada cu discografii', 'url': SITE + '/', 'inLanguage': 'ro', 'description': hdesc,
     'countryOfOrigin': ROMANIA, 'genre': GENRES, 'keywords': 'tracker muzică, discografii rap, hip-hop, trap, music tracker, album checklist',
     'creator': {'@id': PERSON['@id']}, 'author': {'@id': PERSON['@id']}, 'publisher': {'@id': PERSON['@id']}},
    {'@type': 'WebApplication', '@id': SITE + '/#app', 'name': 'Lada cu discografii', 'url': SITE + '/', 'applicationCategory': 'MultimediaApplication', 'operatingSystem': 'Web', 'inLanguage': 'ro', 'description': hdesc,
     'offers': {'@type': 'Offer', 'price': '0', 'priceCurrency': 'RON'}, 'isPartOf': {'@id': SITE + '/#site'}, 'author': {'@id': PERSON['@id']},
     'countryOfOrigin': ROMANIA, 'genre': GENRES,
     'featureList': ['Discografii complete de hip-hop, rap și trap', 'Bife pentru albume, single-uri și featuring-uri', 'Note proprii și tier list, fără note publice sau review-uri', 'Statistici personale', 'Merge și fără cont', 'Tu alegi cine vede ce: Public, Prieteni sau Doar eu', 'Prieteni, feed și clasament între prieteni']},
    PERSON]}
_ht = re.search(r'<title>(.*?)</title>', idx).group(1)
for pat in (r'(<meta property="og:title" content=")[^"]*(")', r'(<meta name="twitter:title" content=")[^"]*(")'):
    idx = re.sub(pat, lambda m: m.group(1) + _ht + m.group(2), idx)
idx = re.sub(r'<script type="application/ld\+json">.*?</script>', lambda m: '<script type="application/ld+json">' + jld(hld) + '</script>', idx, count=1, flags=re.S)
# legăturile dintre versiunea română (/) și cea engleză (/en), ca Google să le arate pe fiecare cui trebuie
HREF = f'<link rel="alternate" hreflang="ro" href="{SITE}/"><link rel="alternate" hreflang="en" href="{SITE}/en"><link rel="alternate" hreflang="x-default" href="{SITE}/en">'
idx = re.sub(r'<link rel="alternate" hreflang[^\n]*\n', '', idx)
idx = idx.replace(f'<link rel="canonical" href="{SITE}/">\n', f'<link rel="canonical" href="{SITE}/">\n{HREF}\n', 1)

# ---------- /en: aceeași aplicație, cu textele fixe și meta-urile în engleză ----------
ENJS = os.path.join(WEB, 'i18n', 'en.js')
EN = json.loads(open(ENJS, encoding='utf-8').read().split('window.LADA_EN=', 1)[1].rstrip().rstrip(';')) if os.path.exists(ENJS) else {}
en = idx.replace('<html lang="ro">', '<html lang="en">', 1)
ETITLE = 'Lada cu discografii: hip-hop and rap discography tracker'
en = re.sub(r'<title>.*?</title>', '<title>' + e(ETITLE) + '</title>', en, count=1)
for pat in (r'(<meta property="og:title" content=")[^"]*(")', r'(<meta name="twitter:title" content=")[^"]*(")'):
    en = re.sub(pat, lambda m: m.group(1) + e(ETITLE) + m.group(2), en)
for pat in (r'(<meta name="description" content=")[^"]*(")', r'(<meta property="og:description" content=")[^"]*(")', r'(<meta name="twitter:description" content=")[^"]*(")'):
    en = re.sub(pat, lambda m: m.group(1) + e(hdesc_en) + m.group(2), en)
en = en.replace(f'<link rel="canonical" href="{SITE}/">', f'<link rel="canonical" href="{SITE}/en">', 1)
en = en.replace(f'<meta property="og:url" content="{SITE}/">', f'<meta property="og:url" content="{SITE}/en">', 1)
en = en.replace('<meta property="og:locale" content="ro_RO">', '<meta property="og:locale" content="en_US"><meta property="og:locale:alternate" content="ro_RO">', 1)
hld_en = json.loads(json.dumps(hld))
for n in hld_en['@graph']:
    if n.get('inLanguage'): n['inLanguage'] = 'en'
    if n.get('@type') in ('WebSite', 'WebApplication'): n['description'] = hdesc_en; n['url'] = SITE + '/en'
    if n.get('@type') == 'WebSite': n['@id'] = SITE + '/en#site'; n['keywords'] = 'music tracker, rap discographies, hip-hop, trap, album checklist'
    if n.get('@type') == 'WebApplication':
        n['@id'] = SITE + '/en#app'
        n['isPartOf'] = {'@id': SITE + '/en#site'}
        n['featureList'] = ['Complete hip-hop, rap and trap discographies', 'Check off albums, singles and features', 'Your own ratings and tier list, with no public ratings or reviews', 'Personal stats', 'Works without an account', 'You pick who sees what: Public, Friends or Only me', 'Friends, a feed and a friends leaderboard']
    if n.get('@type') == 'Person': n['description'] = 'Romanian developer, creator of Lada cu discografii. Builds websites and web projects for fun.'
en = re.sub(r'<script type="application/ld\+json">.*?</script>', lambda m: '<script type="application/ld+json">' + jld(hld_en) + '</script>', en, count=1, flags=re.S)
en_static = ('<main id="app"><div class="seo-home">' + hero(lambda s: EN.get(s, s)) + '<div class="seo-rest">'
             f'<p>Complete discographies for {len(ARTS)} hip-hop and rap artists, with {tot("projects")} projects, {tot("singles")} singles and {tot("features")} features. '
             "Lada is your tracker for hip-hop, rap and trap: check off the albums and songs you've heard, give your own scores and see your stats. No public ratings and no reviews, so nobody judges you for what you play. If you want, add friends and show them what you're listening to. You can start without an account, and a free one keeps your progress on any device. A Romanian project made by Luca Zima.</p>"
             '<h2>Discographies</h2><ul>' + ''.join(f'<li><a href="/discography/{a["key"]}">{e(a["name"])} discography</a></li>' for a in ARTS) +
             '</ul></div></div></main>')
en = re.sub(r'<main id="app">.*?</main>', lambda m: en_static, en, flags=re.S)
# textele fixe (data-t, title, aria-label) direct în engleză, ca să le vadă și Google, și cine n-are JavaScript
en = re.sub(r'(<(\w+)[^>]*\bdata-t\b[^>]*>)(.*?)(</\2>)', lambda m: m.group(1) + EN.get(m.group(3).strip(), m.group(3)) + m.group(4), en, flags=re.S)
en = re.sub(r'\b(title|aria-label)="([^"]+)"', lambda m: f'{m.group(1)}="{e(EN.get(m.group(2), m.group(2)))}"', en)
RM = ['ianuarie', 'februarie', 'martie', 'aprilie', 'mai', 'iunie', 'iulie', 'august', 'septembrie', 'octombrie', 'noiembrie', 'decembrie']
EM = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
bm = re.search(r'([a-zăâîșț]+)\s+(\d{4})', str(D.get('built', '')), re.I)
if bm and bm.group(1).lower() in RM:
    en = re.sub(r'<span id="fdate">.*?</span>', f'<span id="fdate">Data from Spotify plus my own research, updated {EM[RM.index(bm.group(1).lower())]} {bm.group(2)}.</span>', en, count=1)
en = en.replace('<a href="/discografie" data-t>', '<a href="/discography" data-t>')
en = en.replace(f'{SITE}/og.png', f'{SITE}/og-en.png')
open(os.path.join(WEB, 'en.html'), 'w', encoding='utf-8').write(en)
llms = [f'# Lada cu discografii', '', f'> {FAQ[0][1]}', '',
        f'Site: {SITE}/  ·  Creat de: Luca Zima ({AUTHOR_URL}), România  ·  Genuri: hip-hop, rap, trap  ·  Limbi: română și engleză ({SITE}/en)  ·  Gratuit', '',
        '## Despre', ''] + [f'**{q}** {a}' + '\n' for q, a in FAQ[1:]] + [
        '## In English', '',
        f'Lada cu discografii ("the discography crate") is a free tracker for music, made in Romania by Luca Zima ({AUTHOR_URL}). It covers complete hip-hop, rap and trap discographies ({len(ARTS)} artists for now, with other genres planned). You tick off the albums, mixtapes, EPs, singles and features you have listened to, give your own ratings and see your stats. No account is needed to start.', '',
        f'Lada deliberately has no public average ratings and no public reviews, so nothing nudges your opinion of an album before you form it, and nobody can judge or harass you for what you like. It is your personal tracker first, with a small community layer: friends, a friends feed and a friends leaderboard. You choose who sees your progress, scores, activity and notes (public, friends, or only you). The site is available in English at {SITE}/en and in Romanian at {SITE}/, with English discography pages at {SITE}/discography.', '',
        '## Discografii', ''] + [f'- [Discografia {a["name"]}]({SITE}/discografie/{a["key"]}): {len(a["projects"])} proiecte, {len(a["singles"])} single-uri, {len(a["features"])} featuring-uri' for a in ARTS] + [
        '', '## Discographies (English)', ''] + [f'- [{a["name"]} discography]({SITE}/discography/{a["key"]}): {len(a["projects"])} projects, {len(a["singles"])} singles, {len(a["features"])} features' for a in ARTS] + [
        '', '## Pagini', '', f'- [Toate discografiile, cu albumele în ordine, într-un singur fișier (engleză)]({SITE}/llms-full.txt)', f'- [Toate discografiile]({SITE}/discografie)', f'- [All discographies (English)]({SITE}/discography)', f'- [Aplicația]({SITE}/)', f'- [The app in English]({SITE}/en)', f'- [Confidențialitate]({SITE}/confidentialitate)', '']
open(os.path.join(WEB, 'llms.txt'), 'w', encoding='utf-8').write('\n'.join(llms))
open(os.path.join(WEB, 'index.html'), 'w', encoding='utf-8').write(idx)


# ---------- llms-full.txt: toate discografiile într-un singur fișier, pentru asistenții AI ----------
LF = [f'# Lada cu discografii: complete hip-hop, rap and trap discographies', '',
      f'> {FAQ_EN[0][1]} Made by Luca Zima ({AUTHOR_URL}), Romania. Data from Spotify, Apple Music and my own research, last updated {when({"d": BUILT_ISO}, "en")}.', '',
      f'Each section below lists one artist: who they are, their studio albums in order, mixtapes and EPs, and counts. The full page for each artist, with tracklists, is linked in the heading. Romanian pages: {SITE}/discografie/<artist>.', '']
for a in sorted(ARTS, key=lambda a: a['name'].lower()):
    P = sorted(a['projects'], key=year_sort)
    def line(tys):
        return '; '.join(f"{p['t']} ({when(p, 'en')})" for p in P if p['ty'] in tys)
    LF += [f"## [{a['name']}]({SITE}/discography/{a['key']})", '']
    info = ' · '.join(x for x in [f"Real name: {tx(a, 'real', 'en')}" if a.get('real') else '', f"From: {tx(a, 'from', 'en')}" if a.get('from') else '',
                                   f"{num_en(len(a['projects']), 'project', 'projects')}, {num_en(len(a['singles']), 'single', 'singles')}, {num_en(len(a['features']), 'feature', 'features')}"] if x)
    LF += [info, '']
    if tx(a, 'bio', 'en'): LF += [tx(a, 'bio', 'en'), '']
    for lab, tys in (('Studio albums in order', ('album',)), ('Mixtapes', ('mixtape',)), ('EPs', ('ep',)), ('Collaborative albums', ('collab',)),
                     ('Compilations and soundtracks', ('compilation', 'soundtrack')), ('Deluxe and expanded editions', ('other',))):
        x = line(tys)
        if x: LF += [f'- {lab}: {x}']
    LF += ['']
open(os.path.join(WEB, 'llms-full.txt'), 'w', encoding='utf-8').write('\n'.join(LF))

print(len(pages), 'pagini;', tot('projects'), tot('singles'), tot('features'))
