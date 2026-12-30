"""Textele interfeței în engleză (meniuri, butoane, mesaje).

  python interfata.py check  -> spune ce texte din app.js / index.html n-au încă engleză (și ce traduceri nu mai sunt folosite)
  python interfata.py build  -> scrie public/i18n/en.js din interfata-en.json (apoi rulează gen_seo.py, ca să se refacă și en.html)

Cum funcționează: în app.js fiecare text e scris în română într-un _t('...') sau _n(n, '...', '...', '...').
Textul românesc e cheia; în interfata-en.json pui traducerea lui. Ce nu e tradus apare în română, nu se strică nimic.
"""
import json, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
WEB = os.path.join(ROOT, 'public')  # ce se publică pe site
SRC = os.path.join(HERE, 'interfata-en.json')
LIT = r"'((?:\\.|[^'\\])*)'"


def keys():
    src = ''.join(open(os.path.join(WEB, f), encoding='utf-8').read() for f in ('app.js', 'extra.js', 'start.js'))
    idx = open(os.path.join(WEB, 'index.html'), encoding='utf-8').read()
    cal = open(os.path.join(WEB, 'teme', 'calendar.js'), encoding='utf-8').read()
    out = []
    def add(k):
        k = k.replace("\\'", "'").replace('\\n', '\n').replace('\\\\', '\\')
        if k not in out and k not in ('Text', 'Ai {n} albume'): out.append(k)
    for m in re.finditer(r"_t\(\s*" + LIT, src): add(m.group(1))
    for m in re.finditer(r"_t\(\s*([\w.]+)\s*\?\s*" + LIT + r"\s*:\s*" + LIT, src): add(m.group(2)); add(m.group(3))
    for m in re.finditer(r"_n\([^,]+,\s*" + LIT + r"\s*,\s*" + LIT + r"(?:\s*,\s*" + LIT + r")?", src):
        for g in m.groups():
            if g is not None: add(g)
    blk = src[src.index('const list = ['):src.index('].map(([id, ic2, t, d'):]  # insignele
    for m in re.finditer(r"\['\w+', '[^']*', " + LIT + r", " + LIT, blk): add(m.group(1)); add(m.group(2))
    blk = src[src.index('const BCATS = ['):]; blk = blk[:blk.index('\n')]
    for m in re.finditer(r"\['\w+', " + LIT + r", " + LIT + r"\]", blk): add(m.group(1)); add(m.group(2))
    blk = src[src.index("${[[_t('/ sau Ctrl+K')"):]; blk = blk[:blk.index('.map(r =>')]  # scurtăturile
    for m in re.finditer(r"\[(?:_t\()?'[^']*'\)?, " + LIT + r"\]", blk): add(m.group(1))
    blk = src[src.index("_t({ ok: "):]; blk = blk[:blk.index('}[syncSt]')]
    for m in re.finditer(LIT, blk): add(m.group(1))
    blk = src[src.index("_t(({ progress: "):]; blk = blk[:blk.index('})[k]')]
    for m in re.finditer(LIT, blk): add(m.group(1))
    for m in re.finditer(r'<(\w+)[^>]*\bdata-t\b[^>]*>(.*?)</\1>', idx, re.S): add(m.group(2).strip())
    for m in re.finditer(r'(?:title|aria-label)="([^"]+)"', idx): add(m.group(1))
    for row in json.loads(re.search(r'var T=(\[\[.*?\]\]);', cal, re.S).group(1)):  # mesajele temelor
        for part in row[3].split('|'): add(part)
    add('Date de pe Spotify și research propriu, actualizate în {d}.')
    return out


def check():
    D = json.load(open(SRC, encoding='utf-8')); K = keys()
    miss = [k for k in K if k not in D]; unused = [k for k in D if k not in K]
    bad = [k for k in K if k in D and set(re.findall(r'\{\w+\}', k)) != set(re.findall(r'\{\w+\}', D[k]))]
    print(f'{len(K)} texte; fără engleză: {len(miss)}; nefolosite: {len(unused)}; cu {{...}} diferite: {len(bad)}')
    for k in miss: print('  LIPSEȘTE:', k)
    for k in bad: print('  VERIFICĂ {..}:', k)
    for k in unused: print('  nefolosit:', k)
    return not miss and not bad


def build():
    D = json.load(open(SRC, encoding='utf-8'))
    os.makedirs(os.path.join(WEB, 'i18n'), exist_ok=True)
    js = ('/* Lada cu discografii: textele interfeței în engleză. Cheia e textul românesc din app.js / index.html.\n'
          '   Nu edita aici: se generează din tools/traduceri/interfata-en.json cu interfata.py build. */\n'
          'window.LADA_EN=' + json.dumps(D, ensure_ascii=False, separators=(',', ':')) + ';\n')
    open(os.path.join(WEB, 'i18n', 'en.js'), 'w', encoding='utf-8').write(js)
    print('public/i18n/en.js scris:', len(D), 'texte. Rulează și gen_seo.py ca să se refacă en.html.')


if __name__ == '__main__':
    cmd = sys.argv[1] if len(sys.argv) > 1 else 'check'
    if cmd == 'check': sys.exit(0 if check() else 1)
    elif cmd == 'build': check(); build()
    else: print(__doc__)
