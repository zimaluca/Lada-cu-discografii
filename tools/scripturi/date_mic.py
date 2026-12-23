"""Scrierea compactă a indexului (public/data.js), folosită de date_lada.py.

Indexul e același ca înainte: window.LADA = { built, artists: [...], seed, v }. Doar felul în care e scris diferă:
  - în loc de {"t":…,"y":…} la fiecare proiect, câte o coloană pentru fiecare câmp (T.t = toate titlurile, T.y = toți anii…)
  - ce se repetă nu se mai scrie: începutul linkurilor de copertă, id-urile care se pot reface din titlu + an + artist
Desfacerea e scrisă chiar la începutul lui data.js, deci formatul și codul care îl citește merg mereu împreună.
Un câmp nou adăugat în master e luat automat (coloană de text, numere sau, dacă e altceva, scris ca atare).
"""
import base64, json, re, subprocess, collections

KINDS = (('projects', 'p'), ('singles', 's'), ('features', 'f'))
SPOT = 'https://i.scdn.co/image/ab67616d0000b273'
APPLE, APPLE_END = 'https://is1-ssl.mzstatic.com/image/thumb/', '/600x600bb.jpg'


def slug(s): return re.sub(r'[^a-z0-9]+', '-', s.lower()).strip('-')


def auto_id(key, c, it):  # la fel ca X() din DESFACE; doar pentru texte ASCII, ca Python și JavaScript să dea sigur același rezultat
    t, lead = it.get('t'), it.get('lead') or ''
    if not isinstance(t, str) or not (t + lead).isascii(): return None
    return f"{key}-{c}-{it['ty'] + '-' if c == 'p' else ''}{slug(t)}-{it.get('y')}{'-' + slug(lead)[:12].strip('-') if c == 'f' else ''}"


DESFACE = r"""/* Lada cu discografii: indexul discografiilor. Generat de tools/scripturi/date_lada.py, nu edita aici.
   Datele sunt scrise pe coloane, ca să fie mic; funcția le pune la loc ca window.LADA. */
window.LADA=(function(D){
var K=[["projects","p"],["singles","s"],["features","f"]],L=[],i=0,B="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
function S(s){return s.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")}
function H(s){var h="",n=0;for(;n<16;n+=4){var v=0;for(var j=0;j<4;j++)v=v*64+B.indexOf(s[n+j]);h+=("00000"+v.toString(16)).slice(-6)}return h}
D.artists.forEach(function(a){var n=a.n;delete a.n;K.forEach(function(k,j){a[k[0]]=[];for(var q=0;q<n[j];q++){var o={};a[k[0]].push(o);L.push([o,a.key,k[1]])}})});
Object.keys(D.T).forEach(function(f){var c=D.T[f],m=c[0],v=c[1].split("\n"),g=c[2],d=c[3],p=-1,e={};
if(g)g.split(",").forEach(function(x,j){p+=+(x||1);e[p]=v[j]});
L.forEach(function(r,j){var x=g?e[j]:v[j];if(x===undefined||(!g&&x==="")){if(d!==undefined)r[0][f]=d;return}
if(x==="")return;
r[0][f]=m==="n"?+x:m==="j"?JSON.parse(x):m==="d"?(x.length===4?r[0].y+"-"+x.slice(0,2)+"-"+x.slice(2):x):m==="a"?(x==="!"?null:x.indexOf("://")>0?x:x.indexOf("/")<0?"%SPOT%"+H(x):"%APPLE%"+x.replace(/^([^/]+\/v4\/)((..)(..)(..))/,"$1$3/$4/$5/$2")+"%END%"):x==="\t"?"":x})});
L.forEach(function(r){var o=r[0];if(!o.id)o.id=r[1]+"-"+r[2]+"-"+(r[2]==="p"?o.ty+"-":"")+S(o.t)+"-"+o.y+(r[2]==="f"?"-"+S(o.lead||"").slice(0,12).replace(/-$/,""):"")});
L.forEach(function(r){var o=r[0];if(typeof o.g==="number")o.g=L[o.g][0].id});
delete D.T;return D})(""".replace('%SPOT%', SPOT).replace('%APPLE%', APPLE).replace('%END%', APPLE_END)


def j(o): return json.dumps(o, ensure_ascii=False, separators=(',', ':'))


def art(u):  # 16 semne pentru copertele Spotify, calea scurtată pentru Apple, „!” = null; altfel linkul întreg
    if u is None: return '!'
    if u.startswith(SPOT) and re.fullmatch(r'[0-9a-f]{24}', u[len(SPOT):]): return base64.urlsafe_b64encode(bytes.fromhex(u[len(SPOT):])).decode()
    m = re.fullmatch(re.escape(APPLE) + r'([^/]+/v4/)(..)/(..)/(..)/((..)(..)(..).*)' + re.escape(APPLE_END), u)
    return m.group(1) + m.group(5) if m and m.group(2, 3, 4) == m.group(6, 7, 8) else u


def scrie(ix):
    """indexul (dict) -> textul fișierului data.js"""
    D = {k: v for k, v in ix.items() if k != 'artists'}
    D['artists'], items = [], []
    for a in ix['artists']:
        D['artists'].append({**{k: v for k, v in a.items() if k not in dict(KINDS)}, 'n': [len(a[k]) for k, _ in KINDS]})
        items += [(it, a['key'], c) for k, c in KINDS for it in a[k]]
    poz = {}
    for n, (it, _, _) in enumerate(items): poz.setdefault(it['id'], n)
    fields = list(dict.fromkeys(f for it, _, _ in items for f in it))
    fields.sort(key=lambda f: f != 'y')  # anul primul: data se scurtează cu el
    T, N = {}, len(items)
    for f in fields:
        val = [it.get(f, scrie) for it, _, _ in items]  # „scrie” = lipsește
        if f == 'id': val = [scrie if auto_id(k, c, it) == it['id'] else it['id'] for it, k, c in items]
        if f == 'g': val = [poz[v] if v in poz else v for v in val]
        prez = [v for v in val if v is not scrie]
        if not prez: continue
        tip = {type(v) for v in prez}
        if f == 'art' and all(v is None or '://' in v and '\n' not in v for v in prez): m, enc = 'a', art
        elif f == 'd' and tip == {str}: m, enc = 'd', None
        elif tip == {int}: m, enc = 'n', str
        elif tip == {str} and not any('\n' in v or '\t' in v for v in prez): m, enc = 's', lambda v: v or '\t'
        else: m, enc = 'j', j
        if m == 'd': col = ['' if v is scrie else (v[5:7] + v[8:]) if re.fullmatch(r'\d{4}-\d\d-\d\d', v) and v[:4] == str(it.get('y')) else v for v, (it, _, _) in zip(val, items)]
        else: col = ['' if v is scrie else enc(v) for v in val]
        com, cat = collections.Counter(j(v) for v in prez).most_common(1)[0]
        if cat > N * .6:  # aproape toate la fel: scriem valoarea o dată și doar excepțiile
            com = json.loads(com); ex = [n for n, v in enumerate(val) if v is scrie or v != com or type(v) is not type(com)]
            g = [b - a for a, b in zip([-1] + ex, ex)]
            T[f] = [m, '\n'.join(col[n] for n in ex), ','.join('' if x == 1 else str(x) for x in g) or '0', com] if ex else [m, '', '0', com]
        elif sum(map(bool, col)) > N * .5: T[f] = [m, '\n'.join(col)]
        else:
            ex = [n for n, v in enumerate(col) if v]
            g = [b - a for a, b in zip([-1] + ex, ex)]
            T[f] = [m, '\n'.join(col[n] for n in ex), ','.join('' if x == 1 else str(x) for x in g)]
    D['T'] = T
    return DESFACE + j(D).replace('\u2028', '\\u2028').replace('\u2029', '\\u2029') + ');\n'


def verifica(cale, ix):
    """Rulează data.js cu Node și compară cu indexul. True = identic, False = diferă, None = nu există Node."""
    js = "const w={};new Function('window',require('fs').readFileSync(process.argv[1],'utf8'))(w);process.stdout.write(JSON.stringify(w.LADA))"
    try: r = subprocess.run(['node', '-e', js, cale], capture_output=True, encoding='utf-8')
    except FileNotFoundError: return None
    if r.returncode: print(r.stderr[-600:]); return False
    return json.loads(r.stdout) == ix
