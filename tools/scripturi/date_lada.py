"""Datele Lada: un fișier master complet + varianta împărțită pe care o încarcă site-ul.

  tools/date/lada.json       master (tot: proiecte, piese, preview-uri, texte). Aici se fac modificările.
  public/data.js             index mic, încărcat la fiecare vizită (fără liste de piese și preview-uri)
  public/date/<artist>.<hash>.json  piesele, preview-urile, link-urile și biografia unui artist, încărcate doar când intri pe el
  public/date/piese.<hash>.json     doar titlurile pieselor, pentru căutare

Rulare (din folderul proiectului):  python tools/scripturi/date_lada.py
Refă public/data.js și folderul public/date/ din master. Celelalte scripturi (link_dupes, bilingv) o fac singure.
"""
import json, os, hashlib, glob, copy, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import date_mic  # scrierea compactă a lui data.js

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))  # folderul proiectului
WEB = os.path.join(ROOT, 'public')  # ce se publică pe site
MASTER = os.path.join(ROOT, 'tools', 'date', 'lada.json')
OUT = os.path.join(WEB, 'date')
KINDS = ('projects', 'singles', 'features')


def dump(o):
    return json.dumps(o, ensure_ascii=False, separators=(',', ':'))


def load():
    return json.load(open(MASTER, encoding='utf-8'))


def save(d):
    os.makedirs(os.path.dirname(MASTER), exist_ok=True)
    open(MASTER, 'w', encoding='utf-8').write(dump(d) + '\n')
    split(d)


def h8(s):
    return hashlib.sha1(s.encode('utf-8')).hexdigest()[:8]


def split(d):
    ix = copy.deepcopy(d)
    files, ver, titles = {}, {}, {}
    for a in ix['artists']:
        ch = {'t': {}, 'p': {}, 'x': {}, 'a': {}}
        for f in ('bio', 'bio_en', 'moments', 'moments_en'):  # textele artistului: doar pe pagina lui
            if f in a: ch['a'][f] = a.pop(f)
        for k in KINDS:
            for it in a.get(k, []):
                x = {f: it.pop(f) for f in ('sp', 'am') if it.get(f)}  # link-urile: doar la album / single deschis
                if x: ch['x'][it['id']] = x
                tr = it.pop('tr', None)
                pv = it.pop('pv', None)
                if tr:
                    ch['t'][it['id']] = tr
                    titles[it['id']] = [t[0] for t in tr]
                    n = sum(1 for t in tr if len(t) > 2 and t[2])
                    if n: it['hp'] = 1; it['pn'] = n
                if pv:
                    ch['p'][it['id']] = pv
                    it['hp'] = 1
        s = dump(ch)
        ver[a['key']] = h8(s)
        files[f"{a['key']}.{ver[a['key']]}.json"] = s
    s = dump(titles)
    ver['_piese'] = h8(s)
    files[f"piese.{ver['_piese']}.json"] = s
    ix['v'] = ver
    os.makedirs(OUT, exist_ok=True)
    keep = set(files)
    for f in glob.glob(os.path.join(OUT, '*.json')):
        if os.path.basename(f) not in keep:
            os.remove(f)
    for name, s in files.items():
        p = os.path.join(OUT, name)
        if not os.path.exists(p) or open(p, encoding='utf-8').read() != s:
            open(p, 'w', encoding='utf-8').write(s)
    p = os.path.join(WEB, 'data.js')
    open(p, 'w', encoding='utf-8').write(date_mic.scrie(ix))
    ok = date_mic.verifica(p, ix)
    if ok is False:  # plasă de siguranță: scrierea lungă merge oricând
        print('ATENȚIE: varianta compactă a data.js nu iese identică, scriu varianta lungă')
        open(p, 'w', encoding='utf-8').write('window.LADA=' + dump(ix) + ';\n')
    return ix


if __name__ == '__main__':
    split(load())
    print('Gata: public/data.js și public/date/ refăcute din', os.path.relpath(MASTER, ROOT))
